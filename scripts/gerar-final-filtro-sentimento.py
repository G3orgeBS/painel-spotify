#!/usr/bin/env python3
"""FINAL aprovada por George em 28/12/2026: filtro (funil) no canto superior
direito + sentimento das faixas duplicado no Início (mantém em Sons).
Mesma camada do exemplo aprovado, sem selo EXEMPLO. Não publica."""
import hashlib, pathlib, shutil, zipfile

DIR = pathlib.Path(__file__).resolve().parent
SRC = DIR / "index.html"
BACKUP = DIR / "index-anterior-2026-12-28-v2.html"
ZIP = DIR / "painel-spotify-cloudflare.zip"

html = SRC.read_text(encoding="utf-8")
antes = hashlib.md5(html.encode()).hexdigest()
shutil.copyfile(SRC, BACKUP)
assert hashlib.md5(BACKUP.read_bytes()).hexdigest() == antes, "backup divergiu"

FUNIL = (
    '<button class="iconbtn filtro-topo" id="btnFiltro" '
    'aria-label="Filtros e dados" title="Filtros e dados">'
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" '
    'stroke="currentColor" stroke-width="2" stroke-linecap="round" '
    'stroke-linejoin="round" aria-hidden="true">'
    '<path d="M3 5h18l-7 8v5l-4 2v-7L3 5z"/></svg></button>'
)
VELHO = '<button class="iconbtn" id="btnFiltro" aria-label="Filtros">⚙</button>'
assert VELHO in html, "botão de engrenagem não encontrado no oficial"
html = html.replace(VELHO, FUNIL, 1)

LAYER = r"""
<!-- ===== Filtro no canto superior direito + sentimento no Início (28/12/2026) ===== -->
<style>
/* filtro (funil) fixo no canto superior direito, desktop e mobile */
#btnFiltro.filtro-topo{position:fixed;top:10px;right:14px;z-index:45;margin:0;
  width:44px;height:44px;display:flex;align-items:center;justify-content:center;
  border-radius:13px;background:rgba(30,30,30,.94);color:var(--txt);
  box-shadow:0 6px 18px rgba(0,0,0,.35);
  transition:border-color .18s,color .18s,transform .18s}
#btnFiltro.filtro-topo:hover{border-color:var(--grn);color:var(--grn2);transform:translateY(-1px)}
#btnFiltro.filtro-topo:focus-visible{outline:2px solid var(--grn2);outline-offset:2px}
header .hrow{padding-right:58px} /* reserva o canto: título/logo sem cobertura */
@media(min-width:1024px){
  #btnFiltro.filtro-topo{top:16px;right:40px;width:46px;height:46px;border-radius:14px}
  header .hrow{padding-right:0}
}
</style>
<script>
(function(){
  /* Sentimento das faixas também no Início (duplicado: continua em Sons).
     Mesmo card, mesmos dados/rótulos da aba Sons; só uma aba é renderizada
     por vez, então os ids do donut nunca coexistem. */
  function sentimentoNoInicio(){
    var artist=document.getElementById('artistCard');
    if(!artist||document.getElementById('donut'))return;
    var cartao=artist.closest('.card');
    if(!cartao)return;
    var F=feats();
    var fonteRecco="Fonte: ReccoBeats — "+fmt(F.length)+" faixas das playlists/biblioteca (15/12/2026) com dado; sem dado = fora do cálculo.";
    var tmp=document.createElement('div');
    tmp.innerHTML=card("Sentimento das faixas",
      "Donut animado do clima das suas faixas nas playlists (positividade via ReccoBeats, "+fmt(F.length)+" faixas com dado). Toque numa fatia ou na legenda. Positividade é o quanto a música soa pra cima e alegre, em vez de melancólica — de 0 (bem introspectiva) a 100 (bem luminosa); estimativa do som, não da letra.",
      '<div class="gx-donutwrap"><svg id="donut" width="150" height="150" viewBox="0 0 150 150" role="img" aria-label="Sentimento das faixas"></svg><div class="gx-legend" id="legend4"></div></div><div class="detail gx-detail" id="g4det" style="margin-top:14px">Toque numa fatia 👆</div>',
      fonteRecco);
    var node=tmp.firstElementChild;
    node.classList.add('sentimento-inicio');
    cartao.style.marginTop='0';
    cartao.parentNode.insertBefore(node,cartao);
    initG4();
  }
  sentimentoNoInicio();
  new MutationObserver(sentimentoNoInicio)
    .observe(document.getElementById('main'),{childList:true});
})();
</script>
"""

assert "</body>" in html
out = html.replace("</body>", LAYER + "</body>", 1)
assert "EXEMPLO" not in out, "selo EXEMPLO vazou para a final"
assert "⚙" not in out, "engrenagem ainda presente"
SRC.write_text(out, encoding="utf-8")

with zipfile.ZipFile(ZIP, "w", zipfile.ZIP_DEFLATED) as z:
    z.writestr("index.html", out)

print("backup:", BACKUP.name, antes)
print("final:", SRC, len(out.encode()), "bytes, md5",
      hashlib.md5(out.encode()).hexdigest())
print("zip:", ZIP, ZIP.stat().st_size, "bytes, conteúdo:",
      zipfile.ZipFile(ZIP).namelist())
