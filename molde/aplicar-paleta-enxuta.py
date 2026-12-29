#!/usr/bin/env python3
"""Paleta enxuta aprovada pelo autor (29/12/2026) — aplicação auditável.

Preto Caixa #0B0A10 + Marfim #F5EFE3 em ~90% da tela; Dourado Âmbar
#E3A72F só em número-herói, seleção e CTA; violeta não aparece como cor
(só temperatura do fundo); Verde Spotify #1DB954 só no botão
"Ouvir no Spotify" (.spotlink, .cb-vlink, .preview-player__spotify).
Modo claro: marfim, tinta escura, dourado escuro #B97E16.

Este script transformou molde v1.1.0 -> v1.2.0 e o guia. Rodar de novo
sobre arquivos já transformados é idempotente o bastante para cores
(a paleta nova mapeia para si mesma), mas o uso esperado é histórico/
documentação: a fonte da verdade agora são os arquivos do molde.
Bandeiras do mapa e capas reais NÃO são recoloridas.
"""
import base64, colorsys, io, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent  # spotify-painel/
MOLDE = ROOT / "molde"

# Bandeiras (fatos, não identidade) — preservar exatamente.
FLAGS = {"#009739", "#fedd00", "#012169", "#006aa7", "#fecc02", "#00247d",
         "#c8102e", "#d80621", "#b22234", "#3c3b6e"}

def hx(r, g, b):
    return "#%02x%02x%02x" % (round(r * 255), round(g * 255), round(b * 255))

def parse(h):
    h = h.lstrip("#")
    if len(h) in (3, 4):
        h = "".join(c * 2 for c in h[:3]) + (h[3] * 2 if len(h) == 4 else "")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)), (h[6:8] if len(h) == 8 else "")

def mix(a, b, t):
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))

BLACK = (0x0B / 255, 0x0A / 255, 0x10 / 255)
SURFACE = (0x2A / 255, 0x24 / 255, 0x33 / 255)
IVORY = (0xF5 / 255, 0xEF / 255, 0xE3 / 255)
TAUPE = (0xA7 / 255, 0x9E / 255, 0x91 / 255)
GOLD = (0xE3 / 255, 0xA7 / 255, 0x2F / 255)

def transform(rgb):
    r, g, b = rgb
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    hue = h * 360
    # já é da paleta nova (preto caixa / marfim / dourado / spotify)
    if hx(r, g, b) in ("#0b0a10", "#f5efe3", "#e3a72f", "#f2c14e", "#b97e16"):
        return rgb
    if l < 0.30:
        # superfícies/fundos escuros: preto caixa com temperatura violeta
        return mix(BLACK, SURFACE, max(0.0, min(1.0, l / 0.30)) ** 1.3)
    if l > 0.82:
        # brancos/cremes/tintas claras -> marfim quente, mesma luminosidade
        return colorsys.hls_to_rgb(40 / 360, l, max(min(s, 0.30), 0.22) if l < 0.98 else 0.22)
    if 22 <= hue <= 58 and s > 0.25:
        # amarelos/âmbar/laranjas existentes -> escala dourada
        return colorsys.hls_to_rgb(38 / 360, max(0.28, min(0.68, l)), min(0.82, 0.45 + s * 0.4))
    # demais acentos (verde/azul/violeta/rosa/vermelho/teal) e neutros:
    # taupe/marfim quente preservando a luminosidade — sem cor nova.
    return colorsys.hls_to_rgb(38 / 360, l, 0.10 + min(s, 0.5) * 0.12)

def sub_hex(m):
    token = m.group(0)
    if token.lower() in FLAGS:
        return token
    rgb, alpha = parse(token)
    return hx(*transform(rgb)) + alpha

def sub_rgba(m):
    r, g, b = (int(m.group(i)) / 255 for i in (1, 2, 3))
    a = m.group(4)
    if hx(r, g, b) in FLAGS:
        return m.group(0)
    nr, ng, nb = transform((r, g, b))
    return "rgba(%d,%d,%d,%s)" % (round(nr * 255), round(ng * 255), round(nb * 255), a)

def recolor(s):
    # não tocar em base64 (imagens embutidas) — hex/rgba não ocorrem lá,
    # mas %23xxxxxx de SVG embutido deve ser recolorido:
    s = re.sub(r"%23([0-9a-fA-F]{6})\b", lambda m: "%23" + sub_hex(type("M", (), {"group": lambda self, i=0: "#" + m.group(1)})())[1:], s)
    s = re.sub(r"#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{4}\b|#[0-9a-fA-F]{3}\b", sub_hex, s)
    s = re.sub(r"rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([0-9.]+)\s*\)", sub_rgba, s)
    return s

# --- substituições semânticas (variáveis e séries categóricas) ---
SEMANTIC = [
    # variáveis base (escuro): --grn vira dourado (seleção/CTA/herói)
    ("--bg:#0d0c12;--card:#110f17;--card2:#14121a;--line:#191620;--txt:#f5f3ef;--mut:#b0a99e;--grn:#7c705a;--grn2:#8e8067;--blu:#b4aa98;--amb:#eeb451;--red:#c1b8a9",
     "--bg:#0b0a10;--card:#141118;--card2:#1b1722;--line:#2a2433;--txt:#f5efe3;--mut:#a79e91;--grn:#e3a72f;--grn2:#f2c14e;--blu:#a79e91;--amb:#e3a72f;--red:#8a7d68;--spot:#1db954"),
    ("--yel:#e9a124;--pur:#cdc6ba;--org:#eeb654;--teal:#95866c",
     "--yel:#e3a72f;--pur:#a79e91;--org:#e3a72f;--teal:#a79e91"),
    # variáveis claro: marfim, tinta escura, dourado escuro
    ("--bg:#f4f1ea;--card:#ffffff;--card2:#f0ece4;--line:#e3dccf;",
     "--bg:#f7f1e3;--card:#fffdf6;--card2:#f1e8d5;--line:#e0d3b8;"),
    ("--txt:#131119;--mut:#6d6557;--grn:#5a5142;--grn2:#221d2a;",
     "--txt:#1b1620;--mut:#6e6455;--grn:#b97e16;--grn2:#8f610e;"),
    ("--blu:#9b8d75;--amb:#ab7312;--red:#95866d;",
     "--blu:#6e6455;--amb:#b97e16;--red:#8a7d68;"),
    ("--yel:#99660f;--pur:#a59882;--org:#8f8067;--teal:#25202d;",
     "--yel:#b97e16;--pur:#6e6455;--org:#b97e16;--teal:#6e6455;"),
    # caixa: variáveis próprias (escuro)
    ("--bg:#0d0c12;--card:rgba(18,16,24,.72);--card2:rgba(21,19,28,.78);--line:rgba(204,197,184,.16);--line2:rgba(255,255,255,.07);--txt:#f8f6f2;--mut:#beb7ab;--grn:#8e8067;--grn2:#ccc5b8;--yel:#f0bf6a;--pink:#c7bfb2;--blue:#c2baab",
     "--bg:#0b0a10;--card:rgba(20,17,24,.72);--card2:rgba(27,23,34,.78);--line:rgba(227,167,47,.16);--line2:rgba(245,239,227,.07);--txt:#f5efe3;--mut:#a79e91;--grn:#e3a72f;--grn2:#f2c14e;--yel:#f2c14e;--pink:#e3a72f;--blue:#a79e91;--spot:#1db954"),
    # guia: variáveis
    ("--green:#8e8067; --green-dark:#7c705a", "--green:#e3a72f; --green-dark:#b97e16"),
]

FILES = ["molde/base/template.html", "molde/caixa/caixa.css", "molde/caixa/caixa.html",
         "molde/caixa/caixa.js", "molde/player/player.css", "molde/player/player.js",
         "molde/integracao.css", "molde/integracao.js", "guia/index.html"]

if __name__ == "__main__":
    for rel in FILES:
        p = ROOT / rel
        s = p.read_text(encoding="utf-8")
        out = recolor(s)
        for a, b in SEMANTIC:
            out = out.replace(a, b)
        p.write_text(out, encoding="utf-8")
        print(rel, len(s), "->", len(out))
