#!/usr/bin/env python3
"""Cobertura de ID Spotify das faixas exibidas (oficial + página de teste).

Conta, só a partir dos arquivos locais, quantas faixas exibidas têm ID do
Spotify — é o ID que habilita a prévia de 30s via Spotify Embed:

  1. DATA.tracks  (payload P do oficial; ID em t[5])
  2. EX.faixas    (payload P do oficial; ID no uri spotify:track:...)
  3. HIST tops    (top_faixas_plays + top_faixas_minutos; sem ID no payload,
                   casados por nome+artista normalizados com DATA/EX)
  4. Links da página de teste (open.spotify.com/track/<id>)

preview_url: 0 disponível — não existe nos arquivos locais e a Web API
descontinuou o campo para apps novos (retorna null). Não inventar preview_url;
a prévia é pelo Embed, que só precisa do ID.

Faixa sem ID nunca vira botão morto: o play dela leva à busca no Spotify
(PreviewPlayer.play sem id abre open.spotify.com/search/<faixa artista>).

Uso: python3 cobertura.py [--oficial CAMINHO] [--teste CAMINHO] [--saida cobertura.json]
"""
import argparse
import json
import re
import sys
import unicodedata
from collections import Counter
from pathlib import Path

ID_RE = re.compile(r"^[A-Za-z0-9]{22}$")
TRACK_LINK_RE = re.compile(r"open\.spotify\.com/track/([A-Za-z0-9]{22})")


def norm(texto):
    """Nome/artista comparável: sem acento, minúsculo, só [a-z0-9 ]."""
    s = unicodedata.normalize("NFKD", str(texto or ""))
    s = "".join(c for c in s if not unicodedata.combining(c)).casefold()
    s = re.sub(r"[^a-z0-9]+", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def id_valido(valor):
    return isinstance(valor, str) and bool(ID_RE.match(valor))


def id_do_uri(uri):
    if isinstance(uri, str) and uri.startswith("spotify:track:"):
        candidato = uri.split(":", 2)[2]
        if id_valido(candidato):
            return candidato
    return None


def ler_payload(caminho):
    """Extrai o objeto JSON de `var P={...}` do HTML do oficial."""
    texto = caminho.read_text(encoding="utf-8", errors="ignore")
    marcador = texto.find("var P=")
    if marcador < 0:
        raise SystemExit(f"payload 'var P=' não encontrado em {caminho}")
    payload, _ = json.JSONDecoder().raw_decode(texto[marcador + len("var P="):])
    return payload, texto


def resumo(total, com_id):
    return {
        "total": total,
        "com_id": com_id,
        "sem_id": total - com_id,
        "cobertura_pct": round(100.0 * com_id / total, 2) if total else 0.0,
    }


def main():
    aqui = Path(__file__).resolve().parent
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--oficial", type=Path,
                    default=aqui / "../../cloudflare/index.html")
    ap.add_argument("--teste", type=Path,
                    default=aqui / "../../teste-extrato/template-v3.html")
    ap.add_argument("--saida", type=Path, default=aqui / "cobertura.json")
    args = ap.parse_args()
    oficial = args.oficial.resolve()
    teste = args.teste.resolve()
    for caminho in (oficial, teste):
        if not caminho.is_file():
            raise SystemExit(f"arquivo não encontrado: {caminho}")

    payload, texto_oficial = ler_payload(oficial)
    texto_teste = teste.read_text(encoding="utf-8", errors="ignore")

    # 1) DATA.tracks — [faixa, artista, ?, ?, ?, id, features]
    tracks = payload["DATA"]["tracks"]
    data_ids = [t[5] if len(t) > 5 else None for t in tracks]
    data_com_id = [i for i in data_ids if id_valido(i)]
    data_sem_id = [
        {"faixa": t[0], "artista": t[1]}
        for t, i in zip(tracks, data_ids) if not id_valido(i)
    ]

    # 2) EX.faixas — dicts com uri spotify:track:<id>
    faixas_ex = payload["EX"]["faixas"]
    ex_ids = [id_do_uri(f.get("uri")) for f in faixas_ex]
    ex_com_id = [i for i in ex_ids if i]
    ex_sem_id = [
        {"faixa": f.get("faixa"), "artista": f.get("artista")}
        for f, i in zip(faixas_ex, ex_ids) if not i
    ]

    # Índice nome+artista -> ID. EX tem prioridade: EX.faixas vem do mesmo
    # histórico 2026 dos tops do HIST (ex.: "Measly Peace" tem um ID no EX e
    # outro, de outra versão, no DATA). DATA completa o que falta no EX.
    # Colisão de chave com IDs diferentes é registrada, não escondida.
    indice = {}
    for f, i in zip(faixas_ex, ex_ids):
        if i:
            indice.setdefault((norm(f.get("faixa")), norm(f.get("artista"))), i)
    candidatos_data = {}
    colisoes = []
    for t, i in zip(tracks, data_ids):
        if id_valido(i):
            chave = (norm(t[0]), norm(t[1]))
            candidatos_data.setdefault(chave, [])
            if i not in candidatos_data[chave]:
                if candidatos_data[chave]:
                    colisoes.append({"faixa": t[0], "artista": t[1]})
                candidatos_data[chave].append(i)
            indice.setdefault(chave, i)

    # 3) HIST tops — união das duas listas (ocorrências e faixas únicas)
    hist = payload["HIST"]
    ocorrencias_hist = []
    for chave_lista in ("top_faixas_plays", "top_faixas_minutos"):
        ocorrencias_hist.extend(hist.get(chave_lista) or [])
    unicas_hist = {}
    for item in ocorrencias_hist:
        unicas_hist.setdefault((item.get("faixa"), item.get("artista")), item)
    hist_casadas, hist_sem_id, hist_ambiguas = [], [], []
    for (faixa, artista) in unicas_hist:
        chave = (norm(faixa), norm(artista))
        track_id = indice.get(chave)
        if track_id:
            hist_casadas.append(
                {"faixa": faixa, "artista": artista, "id": track_id})
            # Sem EX e com 2+ IDs no DATA p/ o mesmo nome+artista: o ID
            # escolhido é o 1º do DATA; a prévia pode ser de outra versão.
            ex_tem = any(
                (norm(f.get("faixa")), norm(f.get("artista"))) == chave
                for f in faixas_ex)
            if not ex_tem and len(candidatos_data.get(chave, [])) > 1:
                hist_ambiguas.append({
                    "faixa": faixa, "artista": artista,
                    "id_escolhido": track_id,
                    "ids_candidatos_data": candidatos_data[chave],
                })
        else:
            hist_sem_id.append({"faixa": faixa, "artista": artista})

    # 4) Página de teste — links open.spotify.com/track/<id>
    links_teste = TRACK_LINK_RE.findall(texto_teste)
    ids_teste = sorted(set(links_teste))

    # Consolidado sem dupla contagem: IDs únicos de todas as fontes.
    ids_consolidados = (
        set(data_com_id) | set(ex_com_id) | set(ids_teste)
        | {c["id"] for c in hist_casadas}
    )
    sem_id_consolidado = data_sem_id + ex_sem_id + hist_sem_id
    total_consolidado = len(ids_consolidados) + len(sem_id_consolidado)

    # Soma por fonte (faixas únicas dentro de cada fonte; fontes se sobrepõem)
    por_fonte = {
        "DATA.tracks": resumo(len(tracks), len(data_com_id)),
        "EX.faixas": resumo(len(faixas_ex), len(ex_com_id)),
        "HIST tops (união plays+minutos)": resumo(
            len(unicas_hist), len(hist_casadas)),
        "teste-extrato links únicos": resumo(len(ids_teste), len(ids_teste)),
    }
    soma_fontes = resumo(
        sum(v["total"] for v in por_fonte.values()),
        sum(v["com_id"] for v in por_fonte.values()),
    )

    resultado = {
        "fontes": {
            "oficial": str(oficial),
            "teste": str(teste),
        },
        "preview_url": {
            "disponivel_localmente": texto_oficial.count("preview_url")
                                      + texto_teste.count("preview_url"),
            "observacao": (
                "preview_url = 0 nos arquivos locais e descontinuado na "
                "Web API para apps novos (retorna null). Prévia é via "
                "Spotify Embed, que só precisa do ID da faixa."
            ),
        },
        "por_fonte": por_fonte,
        "soma_das_fontes_faixas_unicas_por_fonte": soma_fontes,
        "consolidado_sem_dupla_contagem": {
            **resumo(total_consolidado, len(ids_consolidados)),
            "criterio": (
                "IDs únicos de DATA + EX + HIST casados + links do teste; "
                "sem ID = faixas das fontes que não casaram/têm ID inválido."
            ),
        },
        "detalhes": {
            "DATA.tracks": {
                "ids_unicos": len(set(data_com_id)),
                "ids_repetidos": len(data_com_id) - len(set(data_com_id)),
                "sem_id": data_sem_id,
            },
            "EX.faixas": {
                "ids_unicos": len(set(ex_com_id)),
                "ids_ja_no_DATA": len(set(ex_com_id) & set(data_com_id)),
                "sem_id": ex_sem_id,
            },
            "HIST tops": {
                "ocorrencias_nas_duas_listas": len(ocorrencias_hist),
                "faixas_unicas": len(unicas_hist),
                "casadas_por_nome_artista": len(hist_casadas),
                "sem_casamento": hist_sem_id,
                "casamento_ambiguo": hist_ambiguas,
                "colisoes_nome_artista_no_indice": colisoes,
            },
            "teste-extrato": {
                "ocorrencias_de_link": len(links_teste),
                "ids_unicos": len(ids_teste),
                "ids_ja_no_DATA": len(set(ids_teste) & set(data_com_id)),
                "ids_ja_no_EX": len(set(ids_teste) & set(ex_com_id)),
                "ids_novos_fora_de_DATA_e_EX": len(
                    set(ids_teste) - set(data_com_id) - set(ex_com_id)),
                "links_por_id_mais_repetidos": Counter(links_teste).most_common(5),
            },
        },
        "sem_id_destino": (
            "Faixa sem ID: play abre a busca no Spotify "
            "(open.spotify.com/search/<faixa artista>) — nunca botão morto."
        ),
    }

    args.saida.write_text(
        json.dumps(resultado, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8")

    print(f"oficial: {oficial}")
    print(f"teste:   {teste}")
    for nome, r in por_fonte.items():
        print(f"{nome:36s} total={r['total']:5d} com_id={r['com_id']:5d} "
              f"sem_id={r['sem_id']:3d} cobertura={r['cobertura_pct']:.2f}%")
    c = resultado["consolidado_sem_dupla_contagem"]
    print(f"{'CONSOLIDADO (IDs únicos)':36s} total={c['total']:5d} "
          f"com_id={c['com_id']:5d} sem_id={c['sem_id']:3d} "
          f"cobertura={c['cobertura_pct']:.2f}%")
    print(f"preview_url disponível localmente: "
          f"{resultado['preview_url']['disponivel_localmente']}")
    print(f"saída: {args.saida}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
