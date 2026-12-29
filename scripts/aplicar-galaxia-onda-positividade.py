#!/usr/bin/env python3
"""Aplica escolhas de Pessoa Exemplo (23/12/2026 18:16): galáxia de temas (8),
onda explorável de intensidade (5) e Valence->Positividade.
Transforma cloudflare/index.html no lugar, com backup v3. Sem deploy."""
import os, shutil, zipfile, hashlib

BASE = os.path.expanduser('~/workspace/spotify-painel')
CF = os.path.join(BASE, 'cloudflare')
SRC = os.path.join(CF, 'index.html')
BKP = os.path.join(CF, 'index-anterior-2026-12-23-v3.html')
html = open(SRC, encoding='utf-8').read()
orig = html

def rep(old, new, n=1):
    global html
    assert html.count(old) >= n, f'não achei: {old[:90]!r} (count={html.count(old)})'
    html = html.replace(old, new, n)

# ---------- CSS novo ----------
CSS = """
/* galáxia de temas (8) */
.gx-galaxy{position:relative;height:360px;background:radial-gradient(circle at 50% 45%,#10241a 0,#070d09 62%);border-radius:16px;overflow:hidden}
.gx-galaxy svg{position:absolute;inset:0;width:100%;height:100%}
.gx-star{position:absolute;transform:translate(-50%,-50%);white-space:nowrap;cursor:pointer;font-weight:700;background:none;border:0;text-shadow:0 0 12px rgba(94,224,138,.55);transition:opacity .35s,scale .35s;animation:gxTw 3.2s ease-in-out infinite alternate;padding:6px}
@keyframes gxTw{from{opacity:.72}to{opacity:1}}
.gx-star.gx-dim{opacity:.16!important}.gx-star.gx-sel{scale:1.22;color:#ffe27a!important}
.gx-alltemas[hidden]{display:none}
.gx-alltemas{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px}
.gx-alltemas button{background:#12241a;color:#cfe3d2;border:1px solid #2a4d34;border-radius:99px;padding:7px 11px;font-size:12.5px;font-weight:700;cursor:pointer}
.gx-alltemas button.gx-sel{background:#1db954;color:#04150a;border-color:#1db954}
.gx-temasbtn{margin-top:12px;background:#12241a;color:#cfe3d2;border:1px solid #2a4d34;border-radius:99px;padding:9px 14px;font-size:13px;font-weight:700;cursor:pointer}
/* onda explorável de intensidade (5) */
#waveInt{width:100%;height:170px;display:block;touch-action:none}
.gx-range{width:100%;accent-color:#1db954;height:34px}
.gx-wavetracks{display:flex;flex-direction:column;gap:8px;margin-top:10px}
@media (prefers-reduced-motion:reduce){.gx-star{animation:none!important}}
"""
rep('</style>', CSS + '</style>')

# ---------- Positividade (texto visível) ----------
rep('(valence via ReccoBeats, ', '(positividade via ReccoBeats, ')
rep('Energia × alegria (valência), quadrantes', 'Energia × positividade, quadrantes')
rep('{n:"Alegre",v:1564,c:"#1ed760",d:"valence alta: faixa pra cima, luminosa."}',
    '{n:"Alegre",v:1564,c:"#1ed760",d:"positividade alta: faixa pra cima, luminosa."}')
rep('{n:"Neutro",v:577,c:"#a7a7a7",d:"valence no meio: nem euforia, nem melancolia."}',
    '{n:"Neutro",v:577,c:"#a7a7a7",d:"positividade no meio: nem euforia, nem melancolia."}')
rep('{n:"Triste",v:448,c:"#4a9eff",d:"valence baixa: faixa introspectiva, melancólica."}',
    '{n:"Triste",v:448,c:"#4a9eff",d:"positividade baixa: faixa introspectiva, melancólica."}')
rep('{n:"Valence",v:avg(3),d:"o quanto soa positiva/alegre."}',
    '{n:"Positividade",v:avg(3),d:"o quanto a música soa pra cima e alegre, em vez de melancólica — de 0 (bem introspectiva) a 100 (bem luminosa). É uma estimativa do som, não da letra."}')
# ficha da faixa: Sentimento -> Positividade (só o rótulo visível)
assert html.count('<dt>Sentimento</dt>') == 1, html.count('<dt>Sentimento</dt>')
rep('<dt>Sentimento</dt>', '<dt>Positividade</dt>')
# explicação curta junto ao donut
rep('Toque numa fatia ou na legenda."',
    'Toque numa fatia ou na legenda. Positividade é o quanto a música soa pra cima e alegre, em vez de melancólica — de 0 (bem introspectiva) a 100 (bem luminosa); estimativa do som, não da letra."')
assert 'Valence' not in html and 'valência' not in html, 'sobrou Valence/valência visível'
assert '(valence' not in html and '"valence ' not in html

# ---------- cartão nuvem -> galáxia ----------
rep("""card("Nuvem de temas viva","Do que suas músicas falam, pelo título. Palavra maior = tema mais frequente. Toque numa palavra pra ver exemplos.",
  '<div class="gx-cloud" id="cloud10"></div><div class="detail gx-detail" id="g10det"></div>',""",
    """card("Galáxia de temas","Do que suas músicas falam, pelo título: cada tema é uma estrela, brilho e tamanho pela frequência, linhas ligando temas da mesma família. Toque numa estrela pra acender as conexões dela.",
  '<div class="gx-galaxy" id="galaxy10"></div><div class="detail gx-detail" id="g10det"></div><button class="gx-temasbtn" id="btnTodosTemas" aria-expanded="false">Ver todos os 30 temas</button><div class="gx-alltemas" id="todosTemas" hidden></div>',""")

# ---------- cartão intensidade -> onda explorável ----------
rep(''' '<div class="card"><h2>Intensidade: grave, médio e agudo</h2><p class="hint">Estimativa a partir de energia, volume e BPM — não é medição de frequência.</p><div class="quad" style="grid-template-columns:1fr 1fr 1fr">'+
 Object.keys(inten).map(function(k){return "<div><b>"+fmt(inten[k])+"</b><span>"+k+"</span></div>"}).join("")+"</div>"+
 '<p class="fonte">'+fonteRecco+"</p></div>"+''',
    ''' card("Intensidade: onda explorável","Arraste o dedo sobre a onda, do grave ao agudo: as faixas daquele ponto aparecem embaixo. Grave "+fmt(inten.grave)+" · médio "+fmt(inten["médio"])+" · agudo "+fmt(inten.agudo)+" faixas. Estimativa a partir de energia, volume e BPM — não é medição de frequência.",
  '<canvas id="waveInt" width="700" height="340" aria-label="Onda de intensidade explorável"></canvas><input class="gx-range" id="waveRange" type="range" min="25" max="98" value="55" aria-label="Intensidade"><div class="detail gx-detail" id="waveDet"></div><div class="gx-wavetracks" id="waveTracks"></div>',fonteRecco)+''')

# ---------- initG10: galáxia ----------
import re
start = html.index('/* 10 — nuvem de temas viva (Sons) */')
end = html.index('/* ===== integração exemplos 1–8', start)
GALAXY_JS = '''/* 10 — galáxia de temas (Sons), variante 8 aprovada */
var TEMA_FAM={'música e gêneros':'arte','amor':'afeto','pessoas e relações':'afeto','dia e sol':'natureza','natureza e mar':'natureza','cores':'arte','estrada e viagem':'movimento','tempo e memória':'tempo','espiritualidade':'alma','casa, lugar e pertencimento':'lugar','movimento e energia':'movimento','noite e lua':'natureza','vida':'alma','dinheiro e poder':'mundo','corpo e sentidos':'corpo','festa e dança':'corpo','animais':'natureza','dor, medo e solidão':'afeto','cidade e rua':'lugar','fogo e calor':'natureza','mundo':'mundo','morte':'alma','família':'afeto','liberdade':'alma','alegria':'afeto','sonho':'alma','paz':'alma','coração':'corpo','protesto e resistência':'mundo','saudade e distância':'tempo'};
var TEMA_COL={arte:'#5ee08a',afeto:'#ff9db1',natureza:'#6fd3e7',movimento:'#ffe27a',tempo:'#c3a6ff',alma:'#f2f0c9',lugar:'#ffb26f',corpo:'#ff8a7a',mundo:'#9db8ff'};
function temaDetail(det,t){
 det.innerHTML="<span><b>"+esc(t.tema)+"</b> — "+fmt(t.ocorrencias)+" títulos. Ex.: "+esc((t.exemplos||[]).slice(0,3).join(" · "))+"</span>";
}
function initG10(){
 var g=document.getElementById("galaxy10");if(!g)return;
 var det=document.getElementById("g10det");
 var temas=TEMAS.slice(0,18),pos=[];
 temas.forEach(function(t,i){var ang=i*2.39996,r=6+31*Math.sqrt(i/temas.length);
  pos.push({x:Math.min(80,Math.max(20,50+r*Math.cos(ang))),y:50+r*Math.sin(ang)*1.12,t:t})});
 var lines="";
 pos.forEach(function(p,i){pos.forEach(function(q,j){
  if(j>i&&TEMA_FAM[p.t.tema]===TEMA_FAM[q.t.tema]&&Math.hypot(p.x-q.x,p.y-q.y)<34)
   lines+='<line data-f="'+TEMA_FAM[p.t.tema]+'" x1="'+p.x+'%" y1="'+p.y+'%" x2="'+q.x+'%" y2="'+q.y+'%" stroke="'+TEMA_COL[TEMA_FAM[p.t.tema]]+'" stroke-opacity=".28" stroke-width="1"/>'})});
 g.innerHTML="<svg>"+lines+"</svg>"+pos.map(function(p,i){
  var s=9+Math.sqrt(p.t.ocorrencias)*.95;
  return '<button class="gx-star" data-i="'+i+'" style="left:'+p.x+'%;top:'+p.y+'%;font-size:'+s+'px;color:'+TEMA_COL[TEMA_FAM[p.t.tema]]+';animation-delay:'+(i%7*.4)+'s">'+esc(p.t.tema.split(" e ")[0].split(",")[0])+"</button>"}).join("");
 function pick(t,el){
  g.querySelectorAll(".gx-star").forEach(function(s){var q=pos[+s.dataset.i];
   s.classList.toggle("gx-dim",TEMA_FAM[q.t.tema]!==TEMA_FAM[t.tema]);
   s.classList.toggle("gx-sel",s===el)});
  g.querySelectorAll("line").forEach(function(l){
   l.setAttribute("stroke-opacity",l.dataset.f===TEMA_FAM[t.tema]?".85":".06")});
  var all=document.getElementById("todosTemas");
  if(all)all.querySelectorAll("button").forEach(function(b){
   b.classList.toggle("gx-sel",b.dataset.tema===t.tema)});
  temaDetail(det,t);
 }
 g.querySelectorAll(".gx-star").forEach(function(el){
  el.onclick=function(){pick(pos[+el.dataset.i].t,el)}});
 var btn=document.getElementById("btnTodosTemas"),all=document.getElementById("todosTemas");
 if(btn&&all){
  all.innerHTML=TEMAS.map(function(t){
   return '<button data-tema="'+esc(t.tema)+'">'+esc(t.tema)+" · "+fmt(t.ocorrencias)+"</button>"}).join("");
  all.querySelectorAll("button").forEach(function(b){
   b.onclick=function(){
    var t=TEMAS.filter(function(x){return x.tema===b.dataset.tema})[0];
    var star=null;
    g.querySelectorAll(".gx-star").forEach(function(s){
     if(pos[+s.dataset.i].t.tema===t.tema)star=s});
    pick(t,star);
   }});
  btn.onclick=function(){
   var open=all.hidden;all.hidden=!open;
   btn.setAttribute("aria-expanded",open?"true":"false");
   btn.textContent=open?"Esconder temas":"Ver todos os "+TEMAS.length+" temas";
  };
 }
 det.innerHTML="<span>Tema nº 1: <b>música e gêneros</b> (102 títulos). Toque numa estrela — ou abra todos os "+TEMAS.length+" temas.</span>";
}

/* intensidade — onda explorável (Sons), variante 5 aprovada */
function initOnda(){
 var cv=document.getElementById("waveInt");if(!cv)return;
 var ctx=cv.getContext("2d"),rg=document.getElementById("waveRange"),
     det=document.getElementById("waveDet"),list=document.getElementById("waveTracks");
 var F=feats().map(function(t){
  var s=t[6][4]*0.5+((t[6][10]+200)/2)*0.3+Math.min(t[6][2],200)/2*0.2;
  return{t:t,score:s}}).sort(function(a,b){return a.score-b.score});
 var BAND={grave:{c:"#4a9eff",d:"mais calmo e pesado"},"\u006d\u00e9dio":{c:"#1ed760",d:"o meio do caminho"},agudo:{c:"#f5d90a",d:"mais intenso e pra cima"}};
 var counts={grave:0,"\u006d\u00e9dio":0,agudo:0};
 F.forEach(function(x){counts[x.score<45?"grave":x.score<62?"\u006d\u00e9dio":"agudo"]++});
 function bandOf(v){return v<45?"grave":v<62?"\u006d\u00e9dio":"agudo"}
 function yAt(p){var amp=26+p*105;return 170+Math.sin(p*22)*amp*Math.sin(p*3.14)}
 function draw(v){
  ctx.clearRect(0,0,700,340);ctx.beginPath();
  for(var x=0;x<=700;x+=4){var p=x/700,y=yAt(p);x===0?ctx.moveTo(x,y):ctx.lineTo(x,y)}
  var gr=ctx.createLinearGradient(0,0,700,0);
  gr.addColorStop(0,"#4a9eff");gr.addColorStop(.5,"#1ed760");gr.addColorStop(1,"#f5d90a");
  ctx.strokeStyle=gr;ctx.lineWidth=5;ctx.stroke();
  var px=(v-25)/(98-25)*700,py=yAt(px/700);
  ctx.beginPath();ctx.arc(px,py,15,0,6.29);ctx.fillStyle="#fff";ctx.fill();
  ctx.beginPath();ctx.arc(px,py,9,0,6.29);ctx.fillStyle=BAND[bandOf(v)].c;ctx.fill();
 }
 function upd(){
  var v=+rg.value,b=bandOf(v);draw(v);
  det.innerHTML="<span>Intensidade <b>"+v+"</b> — faixa do <b>"+b+"</b> ("+BAND[b].d+"). "+fmt(counts[b])+" faixas suas aqui, de "+fmt(F.length)+" com dado.</span>";
  var near=F.slice().sort(function(a,c){return Math.abs(a.score-v)-Math.abs(c.score-v)}).slice(0,4);
  list.innerHTML=near.map(function(x){
   var t=x.t;
   var s=img("track",t[5])||(trackEntry(t[0],t[1])||{}).src||artistImg(t[1]);
   return '<button class="row" data-wave-track="'+esc(t[5])+'">'+
    (s?'<img class="ava sq" src="'+s+'" alt="" loading="lazy">':ini(t[0],true))+
    '<span class="mid"><span class="t">'+esc(t[0])+'</span><span class="s">'+esc(t[1])+" · "+fmt(t[6][2])+" BPM · Positividade "+fmt(t[6][3])+"</span></span>"+
    '<span class="num"><b>'+String(Math.round(x.score)).replace(".",",")+"</b><span>intensidade</span></span></button>"}).join("");
  list.querySelectorAll("[data-wave-track]").forEach(function(btn){
   btn.onclick=function(){fichaFaixa(btn.dataset.waveTrack)}});
 }
 rg.oninput=upd;upd();
 var drag=false;
 function posEv(e){
  var r=cv.getBoundingClientRect();
  var x=(e.touches?e.touches[0].clientX:e.clientX)-r.left;
  rg.value=Math.round(25+Math.max(0,Math.min(1,x/r.width))*73);upd();
 }
 cv.addEventListener("touchstart",function(e){drag=true;posEv(e);e.preventDefault()},{passive:false});
 cv.addEventListener("touchmove",function(e){if(drag){posEv(e);e.preventDefault()}},{passive:false});
 cv.addEventListener("touchend",function(){drag=false});
 cv.addEventListener("mousedown",posEv);
}

'''
html = html[:start] + GALAXY_JS + html[end:]

rep('initG4();initG5();initG9();initG10();', 'initG4();initG5();initG9();initG10();initOnda();')

assert html != orig
shutil.copyfile(SRC, BKP)
open(SRC, 'w', encoding='utf-8').write(html)
zpath = os.path.join(CF, 'painel-spotify-cloudflare.zip')
with zipfile.ZipFile(zpath, 'w', zipfile.ZIP_DEFLATED) as z:
    z.write(SRC, 'index.html')
print('backup', BKP, os.path.getsize(BKP))
print('index', os.path.getsize(SRC), hashlib.sha256(html.encode()).hexdigest()[:16])
print('zip', zpath, os.path.getsize(zpath))
print('valence visível restante:', html.count('Valence'), html.count('(valence'), html.count('valência'))
