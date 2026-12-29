# Player de prévia de 30s (molde, não integrado)

Prévia dentro do painel via **Spotify Embed** (iFrame API oficial
`https://open.spotify.com/embed/iframe-api/v1`), com fallback para iframe
embed simples se a API não carregar em 7s. Nada aqui foi publicado nem
injetado no oficial/privado/página de teste — é molde para aprovação.

Por que embed: `preview_url` da Web API foi descontinuado para apps novos
(retorna `null`), o conector Spotify não expõe prévia e há **0** `preview_url`
nos arquivos locais (ver `cobertura.json`). O embed só precisa do ID da faixa.

## Arquivos

- `player.css` — barra fixa embaixo, tema claro/escuro, botão de play.
- `player.js` — `window.PreviewPlayer` + delegação de clique.
- `cobertura.py` / `cobertura.json` — cobertura de ID das faixas exibidas.

## Como integrar (quando aprovado)

1. CSS: colar `player.css` num `<style>` **depois** dos estilos do oficial
   (ou `<link>` no `<head>`). Ele usa as variáveis do oficial
   (`--card`, `--line`, `--txt`, `--mut`, `--grn`, `--grn2`); o claro do
   oficial é `body.claro`, então o player acompanha os dois modos sozinho.
2. JS: colar `player.js` num `<script>` no fim do `<body>`, depois do script
   do app (ou `<script src="player.js"></script>`). Sem autoplay: a iFrame
   API do Spotify só é buscada no primeiro toque.
3. Marcar o play principal de cada música (botão vazio: o ícone ▶/❚❚ vem do
   CSS; `aria-pressed` e `.is-playing` são mantidos pelo JS):

```html
<button type="button" class="preview-play-btn"
        data-preview-id="EXEMPLO00000000000001"
        data-preview-title="Faixa Exemplo Um"
        data-preview-artist="Artista Exemplo C"
        data-preview-cover="https://…/capa.jpg"
        aria-label="Ouvir prévia de Faixa Exemplo Um"></button>
<a href="https://open.spotify.com/track/EXEMPLO00000000000001"
   target="_blank" rel="noopener">Ouvir no Spotify</a>
```

   - Clique em `[data-preview-id]` toca no player fixo e **não navega**;
     clicar de novo na mesma faixa pausa/retoma; outra faixa troca na hora.
   - Link sem `data-preview-id` fica intacto — é assim que o "Ouvir no
     Spotify" discreto ao lado continua abrindo o Spotify. Não ponha
     `data-preview-id` no card inteiro se ele tiver outros links/botões.
   - `data-preview-title/artist/cover` são opcionais (capa/título/artista da
     barra). Fontes de ID: `DATA.tracks[i][5]`, `EX.faixas[].uri`
     (`spotify:track:<id>`), HIST tops casados por nome+artista (EX primeiro,
     depois DATA — ver `cobertura.py`), links `open.spotify.com/track/<id>`
     da página de teste.
   - **Sem ID nunca é botão morto:** `data-preview-id=""` com título/artista
     (ou `PreviewPlayer.play({title, artist})`) abre a busca no Spotify.

API programática: `PreviewPlayer.play({id, title, artist, cover})`,
`PreviewPlayer.toggle()` (play/pause da faixa aberta), `PreviewPlayer.close()`
(também fecha no botão × e no Esc).

Layout: no mobile a barra fica **acima da tabbar** (`nav.tabs`, 62px +
safe-area) e o `body` ganha `padding-bottom` enquanto ela está aberta, para
não cobrir conteúdo (idem dentro da `.sheet`). No desktop (≥1024px) ela
respeita a sidebar de 252px (54px com `body.dcollapsed`) e fica na coluna do
conteúdo. Alvos de toque ≥44px; título/artista truncam com ellipsis.

## Cobertura (rodar `python3 cobertura.py`)

| Fonte | Total | Com ID | Sem ID |
|---|---:|---:|---:|
| `DATA.tracks` | 3.165 | 3.165 | 0 |
| `EX.faixas` | 48 | 48 | 0 |
| HIST tops (união plays+minutos) | 26 | 26 | 0 |
| Links únicos da página de teste (119 ocorrências) | 87 | 87 | 0 |
| **Consolidado (IDs únicos, sem dupla contagem)** | **3.224** | **3.224** | **0 (100%)** |

Ressalva: 1 casamento do HIST é ambíguo — "Children of the Sea" (Black
Sabbath) tem 2 IDs no DATA e nenhum no EX; o script escolhe o 1º e registra
os candidatos em `cobertura.json`. A prévia pode ser de outra versão da faixa.

## Limitações honestas do embed

- **Autoplay pode exigir toque dentro do player** em alguns aparelhos/
  navegadores (política de autoplay, ex.: Safari): o clique no play abre a
  barra e pede play à API, mas quem manda é o navegador — por isso a barra
  mostra "Se não começar, toque no play do player acima." Precisa de teste
  no aparelho real antes de ir ao oficial.
- Sem login (ou conta grátis): **prévia de 30s**. Premium logado naquele
  navegador: faixa inteira. Isso é comportamento do Spotify, não do molde.
- O interior do embed é do Spotify: a variante documentada é a escura
  (`theme=0`); no `body.claro` omitimos o parâmetro (padrão do Spotify) e
  quem acompanha o tema é o chrome da barra. Trocar de tema com o player
  aberto muda o chrome na hora; o embed interno só muda na próxima faixa
  (recarregar interromperia a música).
- Fallback (API falhou): iframe simples não aceita comando externo —
  pausar descarrega o iframe e retomar recarrega a prévia do início; o
  estado "tocando" do botão é presumido, sem eventos para confirmar.
- Se um dia a página ganhar CSP, liberar `script-src`/`frame-src` para
  `https://open.spotify.com` (hoje não há CSP no oficial nem no teste).
