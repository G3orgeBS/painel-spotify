#!/usr/bin/env python3
"""FINAL modo claro aprovado (28/12/2026): injeta camada clara + chave sol/lua
no oficial, sem selo. Escuro continua padrão. Onda recalibrada no desenho."""
import hashlib, pathlib

HERE = pathlib.Path(__file__).resolve().parent
SRC = HERE / "index-anterior-2026-12-28-v3.html"
html = SRC.read_text(encoding="utf-8")
antes = hashlib.md5(html.encode()).hexdigest()

CAMADA = r"""
<!-- ===== MODO CLARO (28/12/2026) — camada aditiva, escuro é o padrão ===== -->
<style>
/* chave sol/lua, ao lado do filtro no canto superior direito */
#btnTema{position:fixed;top:10px;right:66px;z-index:45;width:44px;height:44px;
  display:flex;align-items:center;justify-content:center;border-radius:13px;
  background:rgba(30,30,30,.94);color:#f2f2f2;border:1px solid var(--line);
  box-shadow:0 6px 18px rgba(0,0,0,.35);cursor:pointer;font-size:20px;line-height:1;
  transition:border-color .18s,transform .18s,background .25s,color .25s}
#btnTema:hover{border-color:var(--grn);transform:translateY(-1px)}
#btnTema:focus-visible{outline:2px solid var(--grn2);outline-offset:2px}
header .hrow{padding-right:112px}
@media(min-width:1024px){
  #btnTema{top:16px;right:96px;width:46px;height:46px;border-radius:14px}
  header .hrow{padding-right:0}
    body.dcollapsed }
@media(prefers-reduced-motion:reduce){#btnTema{transition:none}}

/* ===== paleta clara: off-white elegante, verde recalibrado p/ contraste ===== */
body.claro{
  --bg:#f4f1ea;--card:#ffffff;--card2:#f1ede3;--line:#e3ddcf;
  --txt:#17211a;--mut:#5c685f;--grn:#128a3e;--grn2:#0b6e31;
  --blu:#2563eb;--amb:#b45309;--red:#dc2626;
  --yel:#a16207;--pur:#7c3aed;--org:#ea580c;--teal:#0f766e;
}
body.claro header{background:rgba(244,241,234,.93)}
body.claro .logo,body.claro .dbrand img{box-shadow:0 2px 10px rgba(23,33,26,.22);
  outline:1px solid rgba(23,33,26,.14)}
body.claro .badge{background:#dff3e4;border-color:#b7dfc2}
body.claro .card,body.claro .kpi,body.claro .spot{
  box-shadow:0 1px 2px rgba(23,33,26,.05),0 10px 28px rgba(23,33,26,.06)}
body.claro .hero{background:linear-gradient(160deg,#dff3e4,#ffffff 68%);
  border-color:#b7dfc2;box-shadow:0 10px 28px rgba(18,138,62,.10)}
body.claro .hero .big small{color:#4c5a50}
body.claro .ava{background:#e7e1d3}
body.claro .ini{background:#d9ecdd}
body.claro .bar{background:#e7e1d3}
body.claro .seg button.on{color:#ffffff}
body.claro .bars i{background:#57b87e}
body.claro .tag{background:#e3ebff;color:#2b4acb}
body.claro .tag.jazz{background:#f7ead2;color:#8a5a12}
body.claro .tag.rock{background:#fbe3e8;color:#a11c3a}
body.claro .piano button{background:#fbf9f4}
body.claro .piano button.black{background:#2b2b2b}
body.claro nav.tabs{background:rgba(255,255,255,.96);
  box-shadow:0 -6px 24px rgba(23,33,26,.08)}
body.claro .back{background:rgba(244,241,234,.94)}
body.claro .fonte{color:#7a8478}
body.claro .gx-bar .gx-col{background:linear-gradient(180deg,#22b45e,#0d7a36)}
body.claro .gx-bar.gx-peak .gx-col{background:linear-gradient(180deg,#f2c94c,#d99a06)}
body.claro .gx-bar.gx-sel .gx-col{outline-color:rgba(0,0,0,.18)}
body.claro .gx-track{background:#e9e3d6}
body.claro .gx-fill{background:linear-gradient(90deg,#0d7a36,#22b45e)}
body.claro .gx-rrow.gx-leader .gx-fill{background:linear-gradient(90deg,#b45309,#f2c94c)}
body.claro .gx-leg.gx-on{border-color:rgba(0,0,0,.22)}
body.claro .gx-heat button{background:#ece6d9}
body.claro .gx-heat button.gx-sel{outline-color:#17211a}
body.claro .gx-word.gx-sel{color:#b45309!important}
body.claro .gx-htrack{background:#e9e3d6}
body.claro .gx-eq button{background:linear-gradient(180deg,#22b45e,#0d7a36)}
body.claro .gx-ring .gx-bgc{stroke:#e7e1d3}
body.claro .gx-ring .gx-fgc{stroke:#128a3e}
body.claro .heroimg{background:#e7e1d3}
body.claro .formula{background:#eaf6ed;border-color:#b7dfc2}
body.claro .orbit{background:radial-gradient(circle at 50% 48%,#e2f2e5 0,#f3efe4 46%,#fbf9f4 78%)}
body.claro .orbit:before,body.claro .orbit:after{border-color:rgba(23,33,26,.13)}
body.claro .orb{border-color:rgba(18,138,62,.55);background:#fff;
  box-shadow:0 6px 18px rgba(23,33,26,.16)}
body.claro .orb.top{border-color:#d99a06;box-shadow:0 0 26px rgba(217,154,6,.45)}
body.claro .clearbtn{background:#eaf6ed;border-color:#b7dfc2;color:#0b6e31}
body.claro .chiprow button.on{color:#ffffff}
body.claro .months i{background:linear-gradient(180deg,#a3c614,#128a3e)}
/* wrapped/poster seguem escuros de propósito: cartão de destaque sobre o claro */
body.claro .wrapped,body.claro .poster{color:#f5f5f5}
body.claro .wrapped .lab,body.claro .wrapped .huge{color:#1ed760}
body.claro .gx-galaxy{background:radial-gradient(circle at 50% 45%,#e7f3e9 0,#f7f3ea 66%)}
body.claro .gx-star{text-shadow:none}
body.claro .gx-star.gx-sel{color:#b45309!important}
body.claro .gx-alltemas button,body.claro .gx-temasbtn{
  background:#eaf6ed;color:#0b6e31;border-color:#b7dfc2}
body.claro .gx-alltemas button.gx-sel{background:#128a3e;color:#fff;border-color:#128a3e}
body.claro .gx-range{accent-color:#128a3e}
body.claro #btnFiltro.filtro-topo{background:rgba(255,255,255,.96);
  box-shadow:0 6px 18px rgba(23,33,26,.14)}
body.claro #btnTema{background:rgba(255,255,255,.96);color:#b45309;
  box-shadow:0 6px 18px rgba(23,33,26,.14)}
@media(min-width:1024px){
  body.claro nav.tabs{background:linear-gradient(180deg,#ffffff,#f4f1ea 58%)}
  body.claro nav.tabs button:hover{background:#f1ede3}
  body.claro nav.tabs button.on{background:#dff3e4}
  body.claro nav.tabs .dtoggle{background:#dff3e4}
  body.claro nav.tabs .dtoggle:hover{background:#cdeeda}
  body.claro .card:hover{border-color:#cfc7b4}
  body.claro .spot:hover{border-color:#b7dfc2}
  body.claro .row:hover{background:#f7f3ea}
  body.claro .motion .pause{background:rgba(255,255,255,.92)}
  body.claro .sheet{background:rgba(60,54,40,.45)}
  body.claro ::-webkit-scrollbar-thumb{background:#cfc7b4}
  body.claro ::-webkit-scrollbar-track{background:#f4f1ea}
}
</style>
<script>
(function(){
  var KEY='painel-spotify-tema';
  var btn=document.createElement('button');
  btn.id='btnTema';btn.type='button';
  document.body.appendChild(btn);

  /* cores fixas dos gráficos (SVG/inline) recalibradas p/ o claro;
     o original fica guardado e volta intacto no escuro */
  var MAP={
    '#2c2c2c':'#ddd6c8','#a7a7a7':'#5c685f','#f5f5f5':'#17211a',
    '#ffffff55':'rgba(0,0,0,.20)','#1c1c1c':'#ece6d9',
    '#1d2b1f':'#e2efe4','#14532d':'#a9d8b6','#7dffb0':'#0b6e31',
    '#1ed760':'#16a34a','#4a9eff':'#2563eb','#f5c518':'#d99a06',
    '#b388ff':'#7c3aed','#f5d90a':'#ca8a04',
    '#5ee08a':'#0b6e31','#ff9db1':'#d6336c','#6fd3e7':'#0284c7',
    '#ffe27a':'#b45309','#c3a6ff':'#7c3aed','#f2f0c9':'#a16207',
    '#ffb26f':'#ea580c','#ff8a7a':'#dc2626','#9db8ff':'#2563eb'
  };
  function troca(v){
    if(!v)return v;
    var out=v;
    Object.keys(MAP).forEach(function(k){
      out=out.split(k).join(MAP[k]);
      out=out.split(k.toUpperCase()).join(MAP[k]);
    });
    return out;
  }
  function recolore(){
    var claro=document.body.classList.contains('claro');
    document.querySelectorAll('main [fill],main [stroke],main [style],.sheet [fill],.sheet [stroke],.sheet [style]')
    .forEach(function(el){
      ['fill','stroke','style'].forEach(function(attr){
        var atual=el.getAttribute(attr);
        if(atual==null)return;
        var guardado=el.dataset['orig_'+attr];
        if(claro){
          if(guardado==null){
            var novo=troca(atual);
            if(novo!==atual){el.dataset['orig_'+attr]=atual;el.setAttribute(attr,novo);}
          }
        }else if(guardado!=null){
          el.setAttribute(attr,guardado);delete el.dataset['orig_'+attr];
        }
      });
    });
  }
  var timer=null;
  function agenda(){clearTimeout(timer);timer=setTimeout(recolore,60);}
  new MutationObserver(agenda).observe(document.getElementById('main'),
    {childList:true,subtree:true});

  function aplica(claro,salvar){
    document.body.classList.toggle('claro',claro);
    btn.textContent=claro?'☾':'☀';
    btn.setAttribute('aria-label',claro?'Voltar ao modo escuro':'Ativar modo claro');
    btn.title=claro?'Modo escuro':'Modo claro';
    btn.setAttribute('aria-pressed',claro?'true':'false');
    if(salvar){try{localStorage.setItem(KEY,claro?'claro':'escuro');}catch(e){}}
    recolore();
    var rg=document.getElementById('waveRange');
    if(rg)rg.dispatchEvent(new Event('input'));
  }
  btn.addEventListener('click',function(){
    aplica(!document.body.classList.contains('claro'),true);
  });
  var salvo=null;
  try{salvo=localStorage.getItem(KEY);}catch(e){}
  aplica(salvo==='claro',false); /* padrão: escuro */
})();
</script>
"""


# onda (canvas) recalibrada no desenho p/ o claro, sem filtro CSS
old_wave = """  var gr=ctx.createLinearGradient(0,0,700,0);
  gr.addColorStop(0,"#4a9eff");gr.addColorStop(.5,"#1ed760");gr.addColorStop(1,"#f5d90a");
  ctx.strokeStyle=gr;ctx.lineWidth=5;ctx.stroke();
  var px=(v-25)/(98-25)*700,py=yAt(px/700);
  ctx.beginPath();ctx.arc(px,py,15,0,6.29);ctx.fillStyle="#fff";ctx.fill();
  ctx.beginPath();ctx.arc(px,py,9,0,6.29);ctx.fillStyle=BAND[bandOf(v)].c;ctx.fill();"""
new_wave = """  var claro=document.body.classList.contains("claro");
  var gr=ctx.createLinearGradient(0,0,700,0);
  if(claro){gr.addColorStop(0,"#2563eb");gr.addColorStop(.5,"#16a34a");gr.addColorStop(1,"#ca8a04");}
  else{gr.addColorStop(0,"#4a9eff");gr.addColorStop(.5,"#1ed760");gr.addColorStop(1,"#f5d90a");}
  ctx.strokeStyle=gr;ctx.lineWidth=5;ctx.stroke();
  var px=(v-25)/(98-25)*700,py=yAt(px/700);
  ctx.beginPath();ctx.arc(px,py,15,0,6.29);ctx.fillStyle=claro?"#17211a":"#fff";ctx.fill();
  ctx.beginPath();ctx.arc(px,py,9,0,6.29);
  ctx.fillStyle=claro?{grave:"#2563eb","médio":"#16a34a",agudo:"#ca8a04"}[bandOf(v)]:BAND[bandOf(v)].c;ctx.fill();"""
assert old_wave in html, "trecho da onda não encontrado"
html = html.replace(old_wave, new_wave, 1)

assert "</body>" in html
out = html.replace("</body>", CAMADA + "\n</body>", 1)
(HERE / "index.html").write_text(out, encoding="utf-8")
depois = hashlib.md5(SRC.read_bytes()).hexdigest()
print("base md5:", antes)
print("base md5 depois:", depois, "| intocada:", antes == depois)
print("final bytes:", len(out.encode()))
