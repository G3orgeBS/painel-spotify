/* DADOS FICTÍCIOS DE EXEMPLO — nenhum número, artista ou faixa aqui é dado real de escuta; serve só para demonstrar a estrutura. */
/* Caixa Preta Sonora — modulo reutilizavel (extraido de teste-extrato/template-v3.html).
   Sem piano/toca, sem CTA, sem header/nav da pagina de teste.
   Build: substituir o placeholder de capas abaixo (objeto chave->dataURI, como no gerar-v3.py).
   Uso: inserir caixa.html na aba Meu 2026 e chamar initCaixaPreta() apos cada render.
   Idempotente: mesmo DOM nao duplica listeners; DOM novo desconecta observers antigos.
   window.CB_PLAY = campea por tonalidade (p/ o piano de Sons): [{nome,curto,root,minor,n,track,artist,plays,cover,url,id}].
   Links Ouvir de faixa levam data-preview-id="<spotify track id>" (href exato mantido). */
(function(){
'use strict';
const COVERS=__COVERS__;
const PLAY_ICON='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>';
function previewAttr(url){const m=/open\.spotify\.com\/track\/([A-Za-z0-9]+)/.exec(url||'');return m?' data-preview-id="'+m[1]+'"':''}
function countTo(el,target,fmt){const t0=performance.now(),dur=800;
function step(t){const p=Math.min((t-t0)/dur,1),e=1-Math.pow(1-p,3);el.textContent=fmt(target*e);if(p<1)requestAnimationFrame(step)}
requestAnimationFrame(step)}
const CDN='https://image-cdn-';
const keys=[
{nome:'Sol maior',curto:'Sol',root:'G',minor:false,n:42,track:'“Faixa Exemplo Um”',artist:'Artista Exemplo A',plays:6,cover:'',url:'https://example.invalid/faixa-exemplo-1'},
{nome:'Ré maior',curto:'Ré',root:'D',minor:false,n:38,track:'“Faixa Exemplo Dois”',artist:'Artista Exemplo B',plays:5,cover:'',url:'https://example.invalid/faixa-exemplo-2'},
{nome:'Dó maior',curto:'Dó',root:'C',minor:false,n:31,track:'“Faixa Exemplo Três”',artist:'Artista Exemplo C',plays:4,cover:'',url:'https://example.invalid/faixa-exemplo-3'}];
window.CB_PLAY=keys;
let cbObservers=[];
let cbHashHandled=false;
const IO=window.IntersectionObserver||class{constructor(cb){this.cb=cb}observe(el){this.cb([{isIntersecting:true,target:el}],this)}disconnect(){}};
const MO=window.MutationObserver||class{observe(){}disconnect(){}};
function initCaixaPreta(){
const root=document.getElementById('caixaPreta');
if(!root||root.dataset.cbReady)return;
root.dataset.cbReady='1';
cbObservers.forEach(o=>{try{o.disconnect()}catch(e){}});cbObservers=[];
const trackObs=o=>{cbObservers.push(o);return o};
let LINK_COVERS={}; /* preenchido no acabamento; enhance inicial usa vazio */
/* revelacao das secoes (era global na pagina de teste) */
const revealIO=trackObs(new IO(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');revealIO.unobserve(e.target)}}),{threshold:.08}));
root.querySelectorAll('section').forEach(sec=>revealIO.observe(sec));
const rateio=[
["Artista Exemplo A",18.00,15.0,'exemplo-a','“Faixa Exemplo Um”',6,'https://example.invalid/faixa-exemplo-1'],
["Artista Exemplo B",12.00,10.0,'exemplo-b','“Faixa Exemplo Dois”',5,'https://example.invalid/faixa-exemplo-2'],
["Outros artistas (exemplo)",90.00,75.0,'exemplo-outros',null,0,null]];
const rEl=document.getElementById('cb-rateio');rEl.innerHTML='';
rateio.forEach(([name,val,pct,img,track,plays,url])=>{
  const d=document.createElement('div');d.className='bar-row';d.setAttribute('role','button');d.tabIndex=0;
  const link=url?'<br><a class="spotlink" href="'+url+'"'+previewAttr(url)+'\" target="_blank" rel="noopener" onclick="event.stopPropagation()">'+PLAY_ICON+'<span>Ouvir '+track+' · '+plays+'x em 2026</span></a>':'';
  d.innerHTML='<img src="'+COVERS[img]+'" alt="'+name+'" loading="lazy"><span class="nm">'+name+' <span class="pct">'+pct.toLocaleString('pt-BR')+'% do ano</span></span><span class="val">R$ '+val.toLocaleString('pt-BR',{minimumFractionDigits:2})+'</span><span class="bar-track"><span class="bar-fill" data-w="'+Math.max(pct,1.2)+'" style="display:block"></span></span><span class="detail">'+(track?'Faixa que mais tocou: '+track+', '+plays+' vezes.':'92,1% do ano se espalhou por milhares de artistas.')+link+'</span>';
  d.onclick=()=>d.classList.toggle('open');
  d.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();d.classList.toggle('open')}};
  rEl.appendChild(d);
});
const conv=[
['Cafezinhos',20,v=>Math.round(v).toLocaleString('pt-BR'),'cafezinhos compram o ano de música do exemplo (premissa: R$ 6 cada).'],
['Shows',320,v=>Math.round(v).toLocaleString('pt-BR'),'shows de 2 horas cabem no que a Pessoa Exemplo ouviu.'],
['Anúncios evitados',21,v=>'≈'+Math.round(v)+'h','de anúncios evitados no exemplo (estimativa declarada).'],
['Descobertas',180,v=>Math.round(v).toLocaleString('pt-BR'),'artistas ouvidos no ano fictício de exemplo.']];
const cBtns=document.getElementById('cb-convBtns'),cBox=document.getElementById('cb-convBox');cBtns.innerHTML='';
function selConv(i){cBtns.querySelectorAll('.chip').forEach((c,j)=>c.classList.toggle('sel',i===j));
cBox.innerHTML='<div class="num">0</div><p>'+conv[i][3]+'</p>';cBox.classList.remove('fadein');void cBox.offsetWidth;cBox.classList.add('fadein');
countTo(cBox.querySelector('.num'),conv[i][1],conv[i][2])}
conv.forEach((c,i)=>{const b=document.createElement('button');b.className='chip';b.textContent=c[0];b.onclick=()=>selConv(i);cBtns.appendChild(b)});selConv(0);
const monthCost=[['janeiro',48.0,.21],['fevereiro',45.0,.22],['março',62.0,.16],['abril',55.0,.18],['maio',58.0,.17],['junho',40.0,.25],['julho',52.0,.19],['agosto',50.0,.20],['setembro',54.0,.19],['outubro',56.0,.18],['novembro',60.0,.17],['dezembro',60.0,.17]];
const mr=document.getElementById('cb-monthRange'),mcBox=document.getElementById('cb-monthCostBox');
function showMonthCost(){const m=monthCost[+mr.value];
mcBox.innerHTML='<div class="num">R$ '+m[2].toLocaleString('pt-BR',{minimumFractionDigits:2})+'</div><p>por hora em <b style="color:var(--txt)">'+m[0]+'</b> — '+m[1].toLocaleString('pt-BR')+' horas ouvidas no mês</p>'}
mr.addEventListener('input',showMonthCost);showMonthCost();
root.querySelector('#cb-extrato details').addEventListener('toggle',e=>{
  if(e.target.open)setTimeout(()=>root.querySelectorAll('.bar-fill').forEach(b=>b.style.width=b.dataset.w+'%'),60);
});
const SIGNS=[{"name": "Capricórnio", "glyph": "♑", "dates": "22/12–19/01", "hours": 50.0, "plays": 800, "owner": "Artista Exemplo A", "ownerMin": 120, "element": "terra", "phrase": "Leitura criativa de exemplo sobre dados fictícios.", "tracks": [{"t": "Faixa Exemplo Um", "a": "Artista Exemplo A", "plays": 6, "url": "https://example.invalid/faixa-exemplo-1", "id": "EXEMPLO00000000000001", "cover": ""}]}, {"name": "Aquário", "glyph": "♒", "dates": "20/01–18/02", "hours": 51.0, "plays": 810, "owner": "Artista Exemplo A", "ownerMin": 120, "element": "ar", "phrase": "Leitura criativa de exemplo sobre dados fictícios.", "tracks": [{"t": "Faixa Exemplo Um", "a": "Artista Exemplo A", "plays": 6, "url": "https://example.invalid/faixa-exemplo-1", "id": "EXEMPLO00000000000001", "cover": ""}]}, {"name": "Peixes", "glyph": "♓", "dates": "19/02–20/03", "hours": 52.0, "plays": 820, "owner": "Artista Exemplo A", "ownerMin": 120, "element": "água", "phrase": "Leitura criativa de exemplo sobre dados fictícios.", "tracks": [{"t": "Faixa Exemplo Um", "a": "Artista Exemplo A", "plays": 6, "url": "https://example.invalid/faixa-exemplo-1", "id": "EXEMPLO00000000000001", "cover": ""}]}, {"name": "Áries", "glyph": "♈", "dates": "21/03–19/04", "hours": 53.0, "plays": 830, "owner": "Artista Exemplo A", "ownerMin": 120, "element": "fogo", "phrase": "Leitura criativa de exemplo sobre dados fictícios.", "tracks": [{"t": "Faixa Exemplo Um", "a": "Artista Exemplo A", "plays": 6, "url": "https://example.invalid/faixa-exemplo-1", "id": "EXEMPLO00000000000001", "cover": ""}]}, {"name": "Touro", "glyph": "♉", "dates": "20/04–20/05", "hours": 54.0, "plays": 840, "owner": "Artista Exemplo A", "ownerMin": 120, "element": "terra", "phrase": "Leitura criativa de exemplo sobre dados fictícios.", "tracks": [{"t": "Faixa Exemplo Um", "a": "Artista Exemplo A", "plays": 6, "url": "https://example.invalid/faixa-exemplo-1", "id": "EXEMPLO00000000000001", "cover": ""}]}, {"name": "Gêmeos", "glyph": "♊", "dates": "21/05–20/06", "hours": 55.0, "plays": 850, "owner": "Artista Exemplo A", "ownerMin": 120, "element": "ar", "phrase": "Leitura criativa de exemplo sobre dados fictícios.", "tracks": [{"t": "Faixa Exemplo Um", "a": "Artista Exemplo A", "plays": 6, "url": "https://example.invalid/faixa-exemplo-1", "id": "EXEMPLO00000000000001", "cover": ""}]}, {"name": "Câncer", "glyph": "♋", "dates": "21/06–22/07", "hours": 56.0, "plays": 860, "owner": "Artista Exemplo A", "ownerMin": 120, "element": "água", "phrase": "Leitura criativa de exemplo sobre dados fictícios.", "tracks": [{"t": "Faixa Exemplo Um", "a": "Artista Exemplo A", "plays": 6, "url": "https://example.invalid/faixa-exemplo-1", "id": "EXEMPLO00000000000001", "cover": ""}]}, {"name": "Leão", "glyph": "♌", "dates": "23/07–22/08", "hours": 57.0, "plays": 870, "owner": "Artista Exemplo A", "ownerMin": 120, "element": "fogo", "phrase": "Leitura criativa de exemplo sobre dados fictícios.", "tracks": [{"t": "Faixa Exemplo Um", "a": "Artista Exemplo A", "plays": 6, "url": "https://example.invalid/faixa-exemplo-1", "id": "EXEMPLO00000000000001", "cover": ""}]}, {"name": "Virgem", "glyph": "♍", "dates": "23/08–22/09", "hours": 58.0, "plays": 880, "owner": "Artista Exemplo A", "ownerMin": 120, "element": "terra", "phrase": "Leitura criativa de exemplo sobre dados fictícios.", "tracks": [{"t": "Faixa Exemplo Um", "a": "Artista Exemplo A", "plays": 6, "url": "https://example.invalid/faixa-exemplo-1", "id": "EXEMPLO00000000000001", "cover": ""}]}, {"name": "Libra", "glyph": "♎", "dates": "23/09–22/10", "hours": 59.0, "plays": 890, "owner": "Artista Exemplo A", "ownerMin": 120, "element": "ar", "phrase": "Leitura criativa de exemplo sobre dados fictícios.", "tracks": [{"t": "Faixa Exemplo Um", "a": "Artista Exemplo A", "plays": 6, "url": "https://example.invalid/faixa-exemplo-1", "id": "EXEMPLO00000000000001", "cover": ""}]}, {"name": "Escorpião", "glyph": "♏", "dates": "23/10–21/11", "hours": 60.0, "plays": 900, "owner": "Artista Exemplo A", "ownerMin": 120, "element": "água", "phrase": "Leitura criativa de exemplo sobre dados fictícios.", "tracks": [{"t": "Faixa Exemplo Um", "a": "Artista Exemplo A", "plays": 6, "url": "https://example.invalid/faixa-exemplo-1", "id": "EXEMPLO00000000000001", "cover": ""}]}, {"name": "Sagitário", "glyph": "♐", "dates": "22/11–21/12", "hours": 61.0, "plays": 910, "owner": "Artista Exemplo A", "ownerMin": 120, "element": "fogo", "phrase": "Leitura criativa de exemplo sobre dados fictícios.", "tracks": [{"t": "Faixa Exemplo Um", "a": "Artista Exemplo A", "plays": 6, "url": "https://example.invalid/faixa-exemplo-1", "id": "EXEMPLO00000000000001", "cover": ""}]}];
function railDots(rail,dots){const n=rail.children.length;dots.innerHTML='';for(let i=0;i<n;i++)dots.appendChild(document.createElement('i'));
function upd(){const max=rail.scrollWidth-rail.clientWidth;const p=max>0?rail.scrollLeft/max:0;const idx=Math.round(p*(n-1));
dots.querySelectorAll('i').forEach((d,j)=>d.classList.toggle('on',j===idx))}
rail.addEventListener('scroll',()=>requestAnimationFrame(upd),{passive:true});upd()}
const signSelect=document.getElementById('cb-signSelect'),signRail=document.getElementById('cb-signRail'),signBox=document.getElementById('cb-signBox');signSelect.innerHTML='';signRail.innerHTML='';
const coverFetchCache={};
function fillSignCovers(root){
 root.querySelectorAll('img[data-track]').forEach(im=>{
  const id=im.dataset.track;
  const apply=url=>{if(url){im.src=url;im.classList.add('loaded')}};
  if(coverFetchCache[id]){apply(coverFetchCache[id]);return}
  fetch('https://open.spotify.com/oembed?url='+encodeURIComponent('https://open.spotify.com/track/'+id))
   .then(r=>r.ok?r.json():null).then(j=>{if(j&&j.thumbnail_url){coverFetchCache[id]=j.thumbnail_url;apply(j.thumbnail_url)}})
   .catch(()=>{});
 });
}
function selSign(i,scroll){
 signSelect.value=String(i);
 signRail.querySelectorAll('.signcard').forEach((c,j)=>{c.classList.toggle('sel',i===j);c.setAttribute('aria-pressed',i===j?'true':'false')});
 const g=SIGNS[i];
 signBox.innerHTML='<div class="fadein"><div class="m">'+g.glyph+'\uFE0E '+g.dates+' · elemento '+g.element+' · '+g.hours.toLocaleString('pt-BR')+'h no período</div><h3>'+g.name+'</h3><p class="phrase">'+g.phrase+'</p><p class="owner">Dono do período: <b>'+g.owner+'</b> · '+g.ownerMin.toLocaleString('pt-BR')+' min. As músicas desse signo no meu ano:</p><div class="signtracks">'+
 g.tracks.map(t=>'<div class="trackrow"><img '+(t.cover?'src="'+t.cover+'"':(t.fallback&&COVERS[t.fallback]?'src="'+COVERS[t.fallback]+'"':''))+' data-track="'+t.id+'" alt="Capa de '+t.t.replace(/"/g,'')+'" loading="lazy"><div class="info"><b>“'+t.t+'”</b><span>'+t.a+' · '+t.plays+'x no período</span></div><a class="spotlink" href="'+t.url+'"'+previewAttr(t.url)+'\" target="_blank" rel="noopener" aria-label="Ouvir '+t.t.replace(/"/g,'')+' no Spotify">'+PLAY_ICON+'<span>Ouvir</span></a></div>').join('')+'</div></div>';
 fillSignCovers(signBox);enhance(signBox);
 if(scroll){const card=signRail.children[i];if(card)card.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'})}
}
SIGNS.forEach((g,i)=>{
 const o=document.createElement('option');o.value=String(i);o.textContent=g.glyph+'\uFE0E '+g.name+' · '+g.dates;signSelect.appendChild(o);
 const b=document.createElement('button');b.className='signcard';b.type='button';
 b.innerHTML='<span class="glyph" aria-hidden="true">'+g.glyph+'\uFE0E</span><b>'+g.name+'</b><span>'+g.dates+'<br>'+g.owner+'</span>';
 b.setAttribute('aria-label',g.name+', '+g.dates+', dono do período '+g.owner);
 b.onclick=()=>selSign(i,true);signRail.appendChild(b);
});
signSelect.addEventListener('change',()=>selSign(+signSelect.value,true));
railDots(signRail,document.getElementById('cb-signDots'));
selSign(3,false);
const FLAGS={
uk:'<svg viewBox="0 0 30 21"><rect width="30" height="21" fill="#012169"/><path d="M0 0l30 21M30 0L0 21" stroke="#ffffff" stroke-width="4"/><path d="M0 0l30 21M30 0L0 21" stroke="#C8102E" stroke-width="1.6"/><path d="M15 0v21M0 10.5h30" stroke="#ffffff" stroke-width="7"/><path d="M15 0v21M0 10.5h30" stroke="#C8102E" stroke-width="4"/></svg>',
us:'<svg viewBox="0 0 30 21"><rect width="30" height="21" fill="#ffffff"/><g fill="#B22234"><rect width="30" height="3"/><rect y="6" width="30" height="3"/><rect y="12" width="30" height="3"/><rect y="18" width="30" height="3"/></g><rect width="14" height="11" fill="#3C3B6E"/><g fill="#ffffff"><circle cx="3" cy="3" r="1"/><circle cx="7" cy="3" r="1"/><circle cx="11" cy="3" r="1"/><circle cx="5" cy="6" r="1"/><circle cx="9" cy="6" r="1"/><circle cx="3" cy="9" r="1"/><circle cx="7" cy="9" r="1"/><circle cx="11" cy="9" r="1"/></g></svg>',
br:'<svg viewBox="0 0 30 21"><rect width="30" height="21" fill="#009739"/><path d="M15 2.5L27 10.5 15 18.5 3 10.5Z" fill="#FEDD00"/><circle cx="15" cy="10.5" r="4.2" fill="#012169"/></svg>',
se:'<svg viewBox="0 0 30 21"><rect width="30" height="21" fill="#006AA7"/><path d="M9 0v21M0 10.5h30" stroke="#FECC02" stroke-width="4.5"/></svg>',
au:'<svg viewBox="0 0 30 21"><rect width="30" height="21" fill="#00247D"/><path d="M0 0l14 10M14 0L0 10" stroke="#ffffff" stroke-width="2.4"/><path d="M7 0v10M0 5h14" stroke="#ffffff" stroke-width="3.4"/><path d="M7 0v10M0 5h14" stroke="#C8102E" stroke-width="1.8"/><g fill="#ffffff"><circle cx="7" cy="16" r="1.6"/><circle cx="22" cy="5" r="1.2"/><circle cx="25" cy="10" r="1.2"/><circle cx="21" cy="14" r="1.2"/><circle cx="24" cy="17" r="1"/></g></svg>',
ca:'<svg viewBox="0 0 30 21"><rect width="30" height="21" fill="#ffffff"/><rect width="7" height="21" fill="#D80621"/><rect x="23" width="7" height="21" fill="#D80621"/><path d="M15 4l1.2 3 2.8-1-1.4 2.8 2.4 1.2-3 .8.6 3h-5.2l.6-3-3-.8 2.4-1.2L11 6l2.8 1Z" fill="#D80621"/></svg>',
xx:'<svg viewBox="0 0 30 21"><rect width="30" height="21" fill="#1a1721"/><text x="15" y="15.5" text-anchor="middle" font-size="13" font-weight="800" fill="#ccc5b8">?</text></svg>'};
const geo=[
{pais:'País Exemplo',curto:'País Exemplo',flag:'xx',x:45.5,y:24,dx:-26,total:'40,0% · 400 min',artistas:[
['Artista Exemplo A','Cidade Exemplo','400 min · 40,0%','exemplo-a','https://example.invalid/artista-exemplo-a']]},
{pais:'Brasil (exemplo)',curto:'Brasil',flag:'br',x:28,y:71,total:'25,0% · 250 min',artistas:[
['Artista Exemplo B','Cidade Exemplo','250 min · 25,0%','exemplo-b','https://example.invalid/artista-exemplo-b']]}];
const gp=document.getElementById('cb-geoPins'),gbx=document.getElementById('cb-geoBox');gp.innerHTML='';
const mapInner=document.getElementById('cb-mapInner'),mapReset=document.getElementById('cb-mapReset'),geoLegend=document.getElementById('cb-geoLegend');geoLegend.innerHTML='';
let geoZoomed=false;
function selGeo(i,zoom){gp.querySelectorAll('.flagpin').forEach((c,j)=>c.classList.toggle('sel',i===j));
geoLegend.querySelectorAll('button').forEach((c,j)=>c.classList.toggle('sel',i===j));
const g=geo[i];
if(zoom){const tx=g.x<25?28:(g.x>75?-28:0);mapInner.style.transformOrigin=g.x+'% calc(var(--map-head) + (100% - var(--map-head)) * '+(g.y/100)+')';mapInner.style.transform='translate('+tx+'px,42px) scale(1.35)';geoZoomed=true;mapReset.classList.add('on')}
gbx.innerHTML='<div class="fadein"><div class="m">'+g.total+' do top 15</div><h3>'+g.pais+'</h3><div class="geolist">'+
g.artistas.map(a=>'<div class="geoartist"><img src="'+COVERS[a[3]]+'" alt="'+a[0]+'" loading="lazy"><div class="info"><b>'+a[0]+'</b><span>'+a[1]+' · '+a[2]+'</span></div><a class="spotlink" href="'+a[4]+'"'+previewAttr(a[4])+'\" target="_blank" rel="noopener" aria-label="Ouvir '+a[0]+' no Spotify">'+PLAY_ICON+'<span>Ouvir</span></a></div>').join('')+'</div></div>'}
geo.forEach((g,i)=>{const b=document.createElement('button');b.className='flagpin';b.style.left=g.x+'%';b.style.top='calc(var(--map-head) + (100% - var(--map-head)) * '+(g.y/100)+')';
b.setAttribute('aria-label',g.pais+': '+g.total);
b.innerHTML='<span class="chip"'+(g.dx?' style="transform:translateX('+g.dx+'px)"':'')+'><span class="flag">'+FLAGS[g.flag]+'</span><span class="pais">'+g.curto+'</span></span><span class="stem"></span><span class="dot"></span>';
b.onclick=()=>selGeo(i,true);gp.appendChild(b);
const l=document.createElement('button');l.innerHTML=g.pais+' <b>'+g.total.split(' · ')[0]+'</b>';
l.setAttribute('aria-label','Ver artistas: '+g.pais);
l.onclick=()=>selGeo(i,true);geoLegend.appendChild(l)});
mapReset.onclick=()=>{mapInner.style.transform='translate(0,0) scale(1)';geoZoomed=false;mapReset.classList.remove('on')};
selGeo(0,false);
const duelData={
util:["Dia útil — exemplo","Texto fictício de exemplo para o dia útil.",'exemplo-a','“Faixa Exemplo Um” — Artista Exemplo A, 6x (exemplo)','https://example.invalid/faixa-exemplo-1'],
fds:["Fim de semana — exemplo","Texto fictício de exemplo para o fim de semana.",'exemplo-b','“Faixa Exemplo Dois” — Artista Exemplo B, 5x (exemplo)','https://example.invalid/faixa-exemplo-2']};
const dbx=document.getElementById('cb-duelBox');
document.getElementById('cb-splitImgUtil').src=COVERS['exemplo-a'];
document.getElementById('cb-splitImgFds').src=COVERS['exemplo-b'];
let duelSide='util';
function selDuel(k){duelSide=k;
dbx.innerHTML='<div class="withcover fadein"><img src="'+COVERS[duelData[k][2]]+'" alt=""><div style="min-width:0"><h3>'+duelData[k][0]+'</h3><p>'+duelData[k][1]+'</p><a class="spotlink" href="'+duelData[k][4]+'"'+previewAttr(duelData[k][4])+'\" target="_blank" rel="noopener">'+PLAY_ICON+'<span>'+duelData[k][3]+'</span></a></div></div>'}
const split=document.getElementById('cb-split'),splitRange=document.getElementById('cb-splitRange');
function setSplit(pos){pos=Math.max(8,Math.min(92,pos));split.style.setProperty('--pos',pos+'%');splitRange.value=pos;
const side=pos>=50?'util':'fds';if(side!==duelSide)selDuel(side)}
let dragging=false;
function splitFromEvent(e){const r=split.getBoundingClientRect();setSplit((e.clientX-r.left)/r.width*100)}
split.addEventListener('pointerdown',e=>{dragging=true;split.setPointerCapture(e.pointerId);splitFromEvent(e)});
split.addEventListener('pointermove',e=>{if(dragging)splitFromEvent(e)});
['pointerup','pointercancel'].forEach(ev=>split.addEventListener(ev,()=>dragging=false));
splitRange.addEventListener('input',()=>setSplit(+splitRange.value));
selDuel('util');
const week=[["seg",2.10],["ter",1.90],["qua",2.00],["qui",2.20],["sex",2.40],["sáb",2.80],["dom",2.30]];
const dayData=[
['Segunda','Artista Exemplo A','120 min no ano (exemplo)','“Faixa Exemplo Um”',6,'https://example.invalid/faixa-exemplo-1','exemplo-a'],
['Terça','Artista Exemplo A','120 min no ano (exemplo)','“Faixa Exemplo Um”',6,'https://example.invalid/faixa-exemplo-1','exemplo-a'],
['Quarta','Artista Exemplo A','120 min no ano (exemplo)','“Faixa Exemplo Um”',6,'https://example.invalid/faixa-exemplo-1','exemplo-a'],
['Quinta','Artista Exemplo A','120 min no ano (exemplo)','“Faixa Exemplo Um”',6,'https://example.invalid/faixa-exemplo-1','exemplo-a'],
['Sexta','Artista Exemplo A','120 min no ano (exemplo)','“Faixa Exemplo Um”',6,'https://example.invalid/faixa-exemplo-1','exemplo-a'],
['Sábado','Artista Exemplo A','120 min no ano (exemplo)','“Faixa Exemplo Um”',6,'https://example.invalid/faixa-exemplo-1','exemplo-a'],
['Domingo','Artista Exemplo A','120 min no ano (exemplo)','“Faixa Exemplo Um”',6,'https://example.invalid/faixa-exemplo-1','exemplo-a'],];
const wk=document.getElementById('cb-weekBars'),dayBox=document.getElementById('cb-dayBox');wk.innerHTML='';
function selDay(i){wk.querySelectorAll('button').forEach((c,j)=>c.classList.toggle('sel',i===j));
const d=dayData[i];
dayBox.innerHTML='<div class="withcover fadein"><img src="'+COVERS[d[6]]+'" alt="'+d[1]+'"><div style="min-width:0"><div class="m">'+d[0]+' · dono do dia</div><h3>'+d[1]+'</h3><p>'+d[2]+' nas '+d[0].toLowerCase()+'s. Faixa mais repetida: '+d[3]+', '+d[4]+'x.</p><a class="spotlink" href="'+d[5]+'"'+previewAttr(d[5])+'\" target="_blank" rel="noopener">'+PLAY_ICON+'<span>Ouvir no Spotify</span></a></div></div>'}
week.forEach(([d,h],i)=>{const w=document.createElement('button');if(i>=5)w.className='fds';w.innerHTML='<i></i><span>'+d+'<br>'+h.toLocaleString('pt-BR')+'h</span>';w.title=d+': '+h+'h por dia';w.setAttribute('aria-label',dayData[i][0]+': dono '+dayData[i][1]);w.onclick=()=>{selDuel(i>=5?'fds':'util');selDay(i)};wk.appendChild(w)});
selDay(5);
trackObs(new IO((es,o)=>{if(es[0].isIntersecting){wk.querySelectorAll('i').forEach((b,i)=>b.style.height=(week[i][1]/2.80*72)+'%');o.disconnect()}},{threshold:.3})).observe(wk);
const skipped=[
['“Faixa Exemplo Um”','Artista Exemplo A',2,6,'https://example.invalid/faixa-exemplo-1',null,'exemplo-a'],
['“Faixa Exemplo Dois”','Artista Exemplo B',1,5,'https://example.invalid/faixa-exemplo-2',null,'exemplo-b']];
document.getElementById('cb-skipList').innerHTML=skipped.map(s=>
'<div class="trackrow"><img src="'+(s[5]||COVERS[s[6]])+'" alt="'+s[1]+'" loading="lazy"><div class="info"><b>'+s[0]+'</b><span>'+s[1]+' · pulada '+s[2]+' de '+s[3]+' vezes</span></div><a class="spotlink" href="'+s[4]+'"'+previewAttr(s[4])+'\" target="_blank" rel="noopener" aria-label="Ouvir '+s[0]+' no Spotify">'+PLAY_ICON+'<span>Ouvir</span></a></div>').join('');
const shuffleData={
escolho:[18.0,'Quando escolho, pulo <b style="color:var(--txt)">18,0%</b> das vezes (exemplo fictício).'],
aleatorio:[9.0,'No aleatório, pulo só <b style="color:var(--txt)">9,0%</b> (exemplo fictício).']};
const sFill=document.getElementById('cb-shuffleFill'),sTxt=document.getElementById('cb-shuffleTxt');
function selShuffle(k){root.querySelectorAll('#cb-shuffleToggle button').forEach(c=>c.classList.toggle('sel',c.dataset.k===k));
sFill.style.width=(shuffleData[k][0]/18.0*100)+'%';sTxt.innerHTML=shuffleData[k][1]}
root.querySelectorAll('#cb-shuffleToggle button').forEach(c=>c.onclick=()=>selShuffle(c.dataset.k));
trackObs(new IO((es,o)=>{if(es[0].isIntersecting){selShuffle('escolho');o.disconnect()}},{threshold:.4})).observe(sFill);
const strata=[
['<10 mil','40 artistas · 22%','Camada de exemplo: artistas pouco conhecidos.',[
['Artista Exemplo C','8.000 ouvintes/mês (exemplo)','“Faixa Exemplo Três”','https://example.invalid/faixa-exemplo-3','']]],
['10–100 mil','60 artistas · 33%','Camada de exemplo: cena independente.',[
['Artista Exemplo B','45.000 ouvintes/mês (exemplo)','“Faixa Exemplo Dois”','https://example.invalid/faixa-exemplo-2','']]],
['100 mil–1 mi','50 artistas · 28%','Camada de exemplo: meio do caminho.',[
['Artista Exemplo A','120.000 ouvintes/mês (exemplo)','“Faixa Exemplo Um”','https://example.invalid/faixa-exemplo-1','']]],
['>1 mi','30 artistas · 17%','Camada de exemplo: artistas grandes.',[
['Artista Exemplo D','2 milhões/mês (exemplo)','“Faixa Exemplo Quatro”','https://example.invalid/faixa-exemplo-4','']]]];
const stBtns=document.getElementById('cb-strataBtns'),stBox=document.getElementById('cb-strataBox');stBtns.innerHTML='';
function selStrata(i){stBtns.querySelectorAll('button').forEach((c,j)=>c.classList.toggle('sel',i===j));
const s=strata[i];
stBox.innerHTML='<div class="fadein"><div class="m">'+s[1]+' dos que sigo</div><p style="color:var(--mut);margin:5px 0 6px">'+s[2]+'</p>'+
s[3].map(a=>'<div class="trackrow"><img src="'+a[4]+'" alt="'+a[0]+'" loading="lazy"><div class="info"><b>'+a[0]+'</b><span>'+a[1]+' · '+a[2]+'</span></div><a class="spotlink" href="'+a[3]+'"'+previewAttr(a[3])+'\" target="_blank" rel="noopener" aria-label="Ouvir '+a[0]+' no Spotify">'+PLAY_ICON+'<span>Ouvir</span></a></div>').join('')+'</div>'}
strata.forEach((s,i)=>{const b=document.createElement('button');b.innerHTML=s[0]+'<small>'+s[1].split(' · ')[1]+'</small>';b.onclick=()=>selStrata(i);stBtns.appendChild(b)});selStrata(1);
const bpmBands=[
['Lento','<90 bpm · 90 faixas (exemplo)',82,'Texto fictício de exemplo.',[
['“Faixa Exemplo Um”','Artista Exemplo A · 82 bpm · 6x','https://example.invalid/faixa-exemplo-1','']]],
['Caminhada','90–110 · 140 faixas (exemplo)',100,'Texto fictício de exemplo.',[
['“Faixa Exemplo Dois”','Artista Exemplo B · 100 bpm · 5x','https://example.invalid/faixa-exemplo-2','']]],
['Trote','110–130 · 80 faixas (exemplo)',104,'Ritmo médio fictício de exemplo: 104 bpm.',[
['“Faixa Exemplo Três”','Artista Exemplo C · 104 bpm · 4x','https://example.invalid/faixa-exemplo-3','']]],
['Corrida','130+ · 60 faixas (exemplo)',145,'Texto fictício de exemplo.',[
['“Faixa Exemplo Quatro”','Artista Exemplo D · 145 bpm · 3x','https://example.invalid/faixa-exemplo-4','']]]];
const bpmBtns=document.getElementById('cb-bpmBtns'),bpmBox=document.getElementById('cb-bpmBox'),heart=root.querySelector('.heart');bpmBtns.innerHTML='';
function selBpm(i){bpmBtns.querySelectorAll('button').forEach((c,j)=>c.classList.toggle('sel',i===j));
const b=bpmBands[i];heart.style.animationDuration=(60/b[2])+'s';
bpmBox.innerHTML='<div class="fadein"><div class="m" style="color:var(--pink)">'+b[1]+'</div><p style="color:var(--mut);margin:5px 0 6px">'+b[3]+' Coração batendo a ≈'+b[2]+' bpm.</p>'+
b[4].map(a=>'<div class="trackrow"><img src="'+a[3]+'" alt="'+a[0]+'" loading="lazy"><div class="info"><b>'+a[0]+'</b><span>'+a[1]+'</span></div><a class="spotlink" href="'+a[2]+'"'+previewAttr(a[2])+'\" target="_blank" rel="noopener" aria-label="Ouvir '+a[0]+' no Spotify">'+PLAY_ICON+'<span>Ouvir</span></a></div>').join('')+'</div>'}
bpmBands.forEach((b,i)=>{const btn=document.createElement('button');btn.innerHTML=b[0]+'<small>'+b[1].split(' · ')[0]+'</small>';btn.onclick=()=>selBpm(i);bpmBtns.appendChild(btn)});selBpm(2);
trackObs(new IO((es,o)=>{if(es[0].isIntersecting){document.getElementById('cb-needle').style.left='35%';o.disconnect()}},{threshold:.4})).observe(document.getElementById('cb-needle'));


/* cartão de perfil compartilhável */
const card=document.getElementById('cb-profileCard'),ctx=card.getContext('2d');
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function loadImg(src){return new Promise(res=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src=src})}
async function drawCard(){
const W=1080,H=1350;
const bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#17131f');bg.addColorStop(.55,'#0b0a10');bg.addColorStop(1,'#120e18');
ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
let glow=ctx.createRadialGradient(920,60,40,920,60,560);glow.addColorStop(0,'rgba(227,167,47,.30)');glow.addColorStop(1,'rgba(227,167,47,0)');
ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
glow=ctx.createRadialGradient(40,1240,40,40,1240,520);glow.addColorStop(0,'rgba(242,193,78,.14)');glow.addColorStop(1,'rgba(242,193,78,0)');
ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
ctx.strokeStyle='rgba(227,167,47,.35)';ctx.lineWidth=2;rr(34,34,W-68,H-68,44);ctx.stroke();
/* equalizador decorativo */
const eq=[.35,.62,.45,.85,.58,1,.72,.4,.9,.55,.78,.48,.66,.95,.5,.7,.38,.82,.6,.44];
eq.forEach((v,i)=>{const bw=30,gap=14,x=86+i*(bw+gap),h=26+v*74;
const gr=ctx.createLinearGradient(0,1180-h,0,1180);gr.addColorStop(0,'rgba(245,239,227,.85)');gr.addColorStop(1,'rgba(138,125,104,.25)');
ctx.fillStyle=gr;rr(x,1180-h,bw,h,9);ctx.fill()});
const logoEl=document.getElementById('cb-logo');const logo=logoEl&&logoEl.src?await loadImg(logoEl.src):null;
if(logo){ctx.save();rr(86,82,104,104,26);ctx.clip();ctx.drawImage(logo,86,82,104,104);ctx.restore();
ctx.strokeStyle='rgba(255,255,255,.22)';ctx.lineWidth=2;rr(86,82,104,104,26);ctx.stroke()}
ctx.textBaseline='alphabetic';
ctx.fillStyle='#a79e91';ctx.font='800 30px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
ctx.fillText('C A I X A   P R E T A   S O N O R A',222,124);
ctx.fillStyle='#a79e91';ctx.font='600 29px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
ctx.fillText('meu perfil sonoro · 2026',222,166);
ctx.fillStyle='#f5efe3';ctx.font='900 118px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
ctx.fillText('Pessoa Exemplo',84,330);
ctx.fillStyle='#a79e91';ctx.font='650 34px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
ctx.fillText('@pessoa_exemplo',88,382);
ctx.fillStyle='#f5efe3';ctx.font='850 56px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
ctx.fillText('Meu ano soa em',86,486);
const tg=ctx.createLinearGradient(86,0,760,0);tg.addColorStop(0,'#e3a72f');tg.addColorStop(1,'#f2c14e');
ctx.fillStyle=tg;ctx.font='900 92px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
ctx.fillText('Sol maior.',84,580);
/* capas reais em círculos */
const faces=[]; /* capas de exemplo removidas */
for(let i=0;i<faces.length;i++){const im=await loadImg(faces[i]);if(!im)continue;
const cx=790+i*0,cy=300+i*118,r=74-i*8;
ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();
const sc=Math.max((r*2)/im.width,(r*2)/im.height);
ctx.drawImage(im,cx-im.width*sc/2,cy-im.height*sc/2,im.width*sc,im.height*sc);ctx.restore();
ctx.strokeStyle='rgba(227,167,47,.65)';ctx.lineWidth=4;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.stroke()}
/* grade de assinatura */
const stats=[['104 bpm','ritmo do ano (exemplo)'],['35%','underground (exemplo)'],['País Exemplo','onde o ouvido mora (exemplo)'],['R$ 0,19','por hora (exemplo)']];
stats.forEach((st,i)=>{const x=86+(i%2)*462,y=650+Math.floor(i/2)*196,w=432,h=168;
ctx.fillStyle='rgba(14,12,19,.66)';rr(x,y,w,h,30);ctx.fill();
ctx.strokeStyle='rgba(255,255,255,.10)';ctx.lineWidth=2;rr(x,y,w,h,30);ctx.stroke();
ctx.fillStyle='#f5efe3';ctx.font='900 62px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
ctx.fillText(st[0],x+34,y+78);
ctx.fillStyle='#a79e91';ctx.font='600 29px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
ctx.fillText(st[1],x+34,y+126)});
ctx.fillStyle='#a79e91';ctx.font='600 28px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
ctx.fillText('feito sob encomenda · @pessoa_exemplo',86,1268);
}
drawCard();
function cardBlob(){return new Promise(res=>card.toBlob(res,'image/png'))}
function saveCard(blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);
a.download='caixa-preta-sonora-exemplo.png';root.appendChild(a);a.click();a.remove();
setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
const shareStatus=document.getElementById('cb-shareStatus');
document.getElementById('cb-downloadCard').onclick=async()=>{const b=await cardBlob();if(b){saveCard(b);shareStatus.textContent='Imagem baixada. Pronta pra postar.'}};
document.getElementById('cb-shareCard').onclick=async()=>{
const blob=await cardBlob();if(!blob)return;
const file=new File([blob],'caixa-preta-sonora-exemplo.png',{type:'image/png'});
const data={files:[file],title:'Caixa Preta Sonora',text:'Assinatura sonora de exemplo (dados fictícios): Sol maior, 104 bpm, 35% underground. E a sua?'};
if(navigator.canShare&&navigator.canShare(data)){
try{await navigator.share(data);shareStatus.textContent='Compartilhado.'}
catch(e){if(e&&e.name!=='AbortError'){saveCard(blob);shareStatus.textContent='Compartilhar não rolou aqui — baixei a imagem pra você.'}}
}else{saveCard(blob);shareStatus.textContent='Neste aparelho, baixei a imagem pra você compartilhar.'}};

/* ===== acabamento: capas, Ouvir com capa, selecionado, âncora certa ===== */
LINK_COVERS={};
keys.forEach(k=>LINK_COVERS[k.url]=k.cover);
rateio.forEach(r=>{if(r[6])LINK_COVERS[r[6]]=COVERS[r[3]]});
geo.forEach(g=>g.artistas.forEach(a=>LINK_COVERS[a[4]]=COVERS[a[3]]));
Object.assign(LINK_COVERS,{}); /* capas reais removidas: exemplo */
function enhance(scope){
 if(!scope||!scope.querySelectorAll)return;
 scope.querySelectorAll('img').forEach(im=>{
  if(im.dataset.enh||im.id==='cb-logo')return;im.dataset.enh='1';
  if(im.closest('.flagpin'))return;
  im.classList.add('cover-img');im.decoding='async';
  if(!im.getAttribute('width')){im.setAttribute('width','240');im.setAttribute('height','240')}
  if(im.complete&&im.naturalWidth)im.classList.add('loaded');
  else im.addEventListener('load',()=>im.classList.add('loaded'),{once:true});
 });
 scope.querySelectorAll('a.spotlink').forEach(a=>{
  const m=/open\.spotify\.com\/track\/([A-Za-z0-9]+)/.exec(a.href||'');
  if(m&&!a.dataset.previewId)a.dataset.previewId=m[1];
  if(a.dataset.enh)return;a.dataset.enh='1';
  const host=a.closest('.trackrow,.geoartist,.bar-row,.withcover');
  if(host&&host.querySelector('img'))return; /* capa ja esta ao lado */
  const src=LINK_COVERS[a.href];if(!src)return;
  const im=document.createElement('img');im.className='spot-thumb cover-img';im.src=src;im.alt='';
  im.width=60;im.height=60;im.decoding='async';
  if(im.complete&&im.naturalWidth)im.classList.add('loaded');
  else im.addEventListener('load',()=>im.classList.add('loaded'),{once:true});
  a.prepend(im);
 });
}
enhance(root);
trackObs(new MO(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1)enhance(root)}))))
 .observe(root,{childList:true,subtree:true});
function syncPressed(){
 root.querySelectorAll('button.sel,button:not(.sel)').forEach(b=>{
  if(b.classList.contains('chip')||b.classList.contains('signcard')||b.classList.contains('flagpin')||
     b.closest('.signrail,.toggle,.strata,.bands,.geolegend,.wk'))
   b.setAttribute('aria-pressed',b.classList.contains('sel')?'true':'false')});
 root.querySelectorAll('.bar-row').forEach(d=>d.setAttribute('aria-expanded',d.classList.contains('open')?'true':'false'));
}
root.addEventListener('click',()=>setTimeout(syncPressed,0),true);
root.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>{
 const sm=d.querySelector('summary');if(sm)sm.setAttribute('aria-expanded',d.open?'true':'false')}));
syncPressed();
/* navegação marca o quadro atual */
const navLinks=[...root.querySelectorAll('.topnav a')];
const navIO=trackObs(new IO(es=>es.forEach(e=>{
 if(e.isIntersecting)navLinks.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id));
}),{rootMargin:'-38% 0px -52% 0px'}));
root.querySelectorAll('section[id]').forEach(sec=>navIO.observe(sec));
/* link com ancora cai no quadro certo (so ancoras do modulo, uma vez) */
if(!cbHashHandled&&location.hash.indexOf('#cb-')===0){
 cbHashHandled=true;
 const target=root.querySelector(location.hash);
 if(target){target.classList.add('on');
  requestAnimationFrame(()=>setTimeout(()=>target.scrollIntoView({block:'start'}),60));}
}
}
window.initCaixaPreta=initCaixaPreta;
})();
