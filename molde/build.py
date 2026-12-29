#!/usr/bin/env python3
"""Molde único do Painel Spotify / Caixa Preta Sonora.

Uso:
  python3 build.py --extrair-base   # (re)gera base/template.html e
                                    # clientes/george/dados.json a partir do
                                    # oficial atual cloudflare/index.html
  python3 build.py george           # gera saida/george/index.html + zip
  python3 build.py --todos          # regenera todos os clientes

Molde (desenho/quadros/interações) fica em base/ + caixa/ + player/ +
integracao.*; dados de cada cliente ficam em clientes/<slug>/ (config.json
+ dados.json com o payload P). Mudança de desenho entra no molde uma vez;
regenerar = rodar o build e republicar o zip no mesmo projeto/link.
Não publica nada.
"""
import base64, io, json, pathlib, re, sys, zipfile

BASE = pathlib.Path(__file__).resolve().parent          # molde/
ROOT = BASE.parent                                       # spotify-painel/
VERSION = (BASE / "VERSION").read_text().strip()

COVERS = {
 'ozric':'artista-ozric-tentacles.jpg','gil':'artista-gilberto-gil.jpg','bcc':'artista-black-country-communion.jpg',
 'purple':'artista-deep-purple.jpg','joanne':'artista-joanne-shaw-taylor.jpg','mmw':'artista-medeski-martin-wood.jpg',
 'sabbath':'artista-black-sabbath.jpg','siena':'artista-siena-root.jpg','matthew':'artista-matthew-scott.jpg',
 'crowes':'artista-the-black-crowes.jpg','whipping':'faixa-whipping-post-allman-brothers-band.jpg',
 'creepin':'faixa-creepin-joanne-shaw-taylor.jpg','extra':'album-extra-gilberto-gil.jpg','keepit':'album-keep-it-hid-dan-auerbach.jpg',
 'vintage':'artista-the-vintage-caravan.jpg','maiden':'artista-iron-maiden.jpg','ark':'album-burn-the-sun-ark.jpg',
 'mirrors':'album-mirrors-matthew-scott.jpg','amorica':'album-amorica-the-black-crowes.jpg',
 'electric':'artista-electric-mary.jpg','rush':'artista-rush.jpg','temperance':'artista-the-temperance-movement.jpg','stones':'artista-the-rolling-stones.jpg','gary':'artista-gary-clark-jr.jpg','criolo':'artista-criolo.jpg',
 'brant':'artista-brant-bjork.jpg','bruce':'artista-bruce-dickinson.jpg','jack':'artista-jack-doido.jpg','luiz':'artista-luiz-caldas.jpg','greta':'artista-greta-van-fleet.jpg','pantera':'artista-black-pantera.jpg','dream':'artista-dream-theater.jpg','froid':'artista-froid.jpg','aerosmith':'artista-aerosmith.jpg','newselph':'artista-newselph.jpg','cordel':'artista-cordel-do-fogo-encantado.jpg','seujorge':'artista-seu-jorge.jpg','dimelo':'artista-di-melo.jpg','baiana':'artista-baianasystem.jpg','goodbye':'artista-goodbye-june.jpg','magic':'artista-magic-in-threes.jpg','bach':'artista-johann-sebastian-bach.jpg','maglore':'artista-maglore.jpg',
}

def covers_js():
    from PIL import Image
    imgdir = ROOT / "exemplo-imagens-relevancia" / "imagens"
    out = {}
    for k, v in COVERS.items():
        im = Image.open(imgdir / v).convert("RGB")
        im.thumbnail((240, 240))
        buf = io.BytesIO(); im.save(buf, "JPEG", quality=78)
        out[k] = "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()
    return json.dumps(out)

def extrair_base():
    html = (ROOT / "cloudflare" / "index.html").read_text(encoding="utf-8")
    m = re.search(r"<script>(var P=\{.*?\});?\s*</script>", html, re.S)
    assert m, "payload P não encontrado no oficial"
    payload = m.group(1)[6:].rstrip().rstrip(";")
    json.loads(payload)  # valida
    tpl = html[:m.start()] + "<script>var P=__PAYLOAD__;</script>" + html[m.end():]
    assert "__MOLDE_CSS__" not in tpl and "__MOLDE_BODY__" not in tpl
    tpl = tpl.replace("</head>", "<style>\n__MOLDE_CSS__\n</style>\n</head>", 1)
    tpl = tpl.replace("</body>", "__MOLDE_BODY__\n</body>", 1)
    (BASE / "base").mkdir(exist_ok=True)
    (BASE / "base" / "template.html").write_text(tpl, encoding="utf-8")
    dados = BASE / "clientes" / "george" / "dados.json"
    dados.write_text(payload, encoding="utf-8")
    print(f"base/template.html {len(tpl)} bytes · clientes/george/dados.json {len(payload)} bytes")

def read(p):
    p = BASE / p
    return p.read_text(encoding="utf-8") if p.exists() else ""

def build(slug):
    cfg = json.loads((BASE / "clientes" / slug / "config.json").read_text(encoding="utf-8"))
    payload = (BASE / "clientes" / slug / "dados.json").read_text(encoding="utf-8")
    json.loads(payload)
    tpl = (BASE / "base" / "template.html").read_text(encoding="utf-8")

    logo = base64.b64encode((ROOT / "logo" / "painel-spotify-logo-dourado-192.png").read_bytes()).decode()
    covers = covers_js()
    def fill(s):
        return (s.replace("__LOGO__", logo).replace("__COVERS__", covers)
                 .replace("__MOLDE_VERSION__", VERSION)
                 .replace("__INSTAGRAM_HANDLE__", cfg.get("instagram", ""))
                 .replace("__GUIA_URL__", cfg.get("guia_url", "")))

    css = "\n".join([read("caixa/caixa.css"), read("player/player.css"), read("integracao.css")])
    caixa_html = fill(read("caixa/caixa.html")) if cfg.get("caixa_preta") else ""
    scripts = []
    if cfg.get("caixa_preta"):
        scripts.append(fill(read("caixa/caixa.js")))
    if cfg.get("player_previa"):
        scripts.append(fill(read("player/player.js")))
    scripts.append(fill(read("integracao.js")))
    body = (f'<template id="cbTemplate">{caixa_html}</template>\n' if caixa_html else "") + \
           "\n".join(f"<script>\n{s}\n</script>" for s in scripts)
    body = f"<!-- molde v{VERSION} · cliente {slug} -->\n" + body

    out = tpl.replace("__PAYLOAD__", payload).replace("__MOLDE_CSS__", css).replace("__MOLDE_BODY__", body)
    assert "__PAYLOAD__" not in out and "__MOLDE_" not in out and "__COVERS__" not in out
    dest = BASE / "saida" / slug
    dest.mkdir(parents=True, exist_ok=True)
    (dest / "index.html").write_text(out, encoding="utf-8")
    zpath = dest / f"painel-spotify-{slug}.zip"
    with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("index.html", out)
    print(f"{slug}: molde v{VERSION} · index.html {len(out)} bytes · {zpath} {zpath.stat().st_size} bytes"
          f" · projeto {cfg.get('projeto_cloudflare')} · {cfg.get('url')}")
    return zpath

if __name__ == "__main__":
    args = sys.argv[1:]
    if not args or args == ["--extrair-base"]:
        extrair_base()
        if not args:
            sys.exit(0)
    if args == ["--todos"]:
        for cfg in sorted((BASE / "clientes").glob("*/config.json")):
            build(cfg.parent.name)
    else:
        for slug in args:
            if slug != "--extrair-base":
                build(slug)
