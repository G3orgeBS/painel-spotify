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
{nome:'Sol maior',curto:'Sol',root:'G',minor:false,n:233,track:'“Heroes”',artist:'David Bowie',plays:15,cover:CDN+'fa.spotifycdn.com/image/ab67616d00001e02204f41d52743c6a9efd62985',url:'https://open.spotify.com/track/7Jh1bpe76CNTCgdgAdBw4Z',id:'7Jh1bpe76CNTCgdgAdBw4Z'},
{nome:'Ré maior',curto:'Ré',root:'D',minor:false,n:220,track:'“É D\u2019Oxum”',artist:'Geronimo Santana',plays:13,cover:CDN+'fa.spotifycdn.com/image/ab67616d00001e02ddd4453fd00465a97030dc29',url:'https://open.spotify.com/track/3ccyAYIzRKl75vpXzhYTlJ',id:'3ccyAYIzRKl75vpXzhYTlJ'},
{nome:'Dó maior',curto:'Dó',root:'C',minor:false,n:208,track:'“One Day”',artist:'Björk',plays:11,cover:CDN+'ak.spotifycdn.com/image/ab67616d00001e020e4537529239acaa1ef86cae',url:'https://open.spotify.com/track/1k9y7iGRJvg5Kdvd94SGTi',id:'1k9y7iGRJvg5Kdvd94SGTi'},
{nome:'Lá maior',curto:'Lá',root:'A',minor:false,n:167,track:'“Tom Sawyer”',artist:'Rush',plays:12,cover:CDN+'fa.spotifycdn.com/image/ab67616d00001e0272833c1ae3343cbfb4617073',url:'https://open.spotify.com/track/3QZ7uX97s82HFYSmQUAN1D',id:'3QZ7uX97s82HFYSmQUAN1D'},
{nome:'Fá maior',curto:'Fá',root:'F',minor:false,n:123,track:'“Um Sonho”',artist:'Nação Zumbi',plays:15,cover:CDN+'ak.spotifycdn.com/image/ab67616d00001e0217f98ef78d0b5c159ad785e8',url:'https://open.spotify.com/track/6LD3no7MTmPoyFoBh4UNDX',id:'6LD3no7MTmPoyFoBh4UNDX'},
{nome:'Si menor',curto:'Si m',root:'B',minor:true,n:155,track:'“6 Minutos”',artist:'Otto e Ilhan Ersahin',plays:11,cover:CDN+'fa.spotifycdn.com/image/ab67616d00001e02068c6bfc789f3bdf210c786c',url:'https://open.spotify.com/track/7HdukeWQLDCLWFHEOUYYR4',id:'7HdukeWQLDCLWFHEOUYYR4'},
{nome:'Mi menor',curto:'Mi m',root:'E',minor:true,n:142,track:'“I\u2019m Broke”',artist:'Black Joe Lewis & The Honeybears',plays:11,cover:CDN+'fa.spotifycdn.com/image/ab67616d00001e02dcb94702f79418db987c615b',url:'https://open.spotify.com/track/0SQs0HOHIQpnYzqCN1PSrU',id:'0SQs0HOHIQpnYzqCN1PSrU'},
{nome:'Lá menor',curto:'Lá m',root:'A',minor:true,n:135,track:'“The Last In Line”',artist:'Dio',plays:13,cover:CDN+'ak.spotifycdn.com/image/ab67616d00001e0220656ec399a0b212afc31d30',url:'https://open.spotify.com/track/5fIZDuxfuM4tANRHZ8Btju',id:'5fIZDuxfuM4tANRHZ8Btju'}];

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
["Ozric Tentacles",3.39,1.18,'ozric','“Sploosh!”',8,'https://open.spotify.com/track/1wiGzDppeSfxx40XWXUyZw'],
["Gilberto Gil",2.95,1.03,'gil','“Palco”',13,'https://open.spotify.com/track/2wL88cvKXUOfHuYVd62hji'],
["Black Country Communion",2.89,1.01,'bcc','“Sway”',9,'https://open.spotify.com/artist/7by60V2ChbeiVhwXK5Jk6l'],
["Deep Purple",2.27,.79,'purple','“Stormbringer”',12,'https://open.spotify.com/artist/568ZhdwyaiCyOGJRtNYhWf'],
["Joanne Shaw Taylor",2.16,.75,'joanne','“Creepin’”',165,'https://open.spotify.com/track/6Aag6dVH7JZtS8VkvGmofm'],
["Medeski, Martin & Wood",2.04,.71,'mmw','“I Wanna Ride You”',13,'https://open.spotify.com/track/1zJDoUYkc0nEE0uCeWOphX'],
["Black Sabbath",2.01,.70,'sabbath','“Children of the Sea”',14,'https://open.spotify.com/track/7MDBR4dEvtOGNyOBKNmP8n'],
["Siena Root",1.83,.64,'siena','“Secrets”',14,'https://open.spotify.com/track/1ss4bFTY8QsBBaefZul5W0'],
["Matthew Scott",1.63,.57,'matthew','“Where You Been”',7,'https://open.spotify.com/track/5cSGgY8J0U97bWhjjBeo9V'],
["The Black Crowes",1.61,.56,'crowes','“Hard To Handle”',5,'https://open.spotify.com/track/05NYcsjJwOYq4jIiKPVj9p'],
["Outros 4.979 artistas",264.04,92.1,'amorica',null,0,null]];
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
['Cafezinhos',48,v=>Math.round(v).toLocaleString('pt-BR'),'cafezinhos compram meu ano inteiro de música (premissa: R$ 6 cada) — e cada um rende 39 horas de som.'],
['Shows',942,v=>Math.round(v).toLocaleString('pt-BR'),'shows de 2 horas cabem no que eu ouvi em 2026. Um show por dia, por dois anos e meio.'],
['Anúncios evitados',63,v=>'≈'+Math.round(v)+'h','de anúncios que eu não ouvi por ser Premium (estimativa: ≈1 min a cada 30 min no grátis).'],
['Descobertas',4989,v=>Math.round(v).toLocaleString('pt-BR'),'artistas ouvidos no ano — cada descoberta custou 6 centavos da assinatura.']];
const cBtns=document.getElementById('cb-convBtns'),cBox=document.getElementById('cb-convBox');cBtns.innerHTML='';
function selConv(i){cBtns.querySelectorAll('.chip').forEach((c,j)=>c.classList.toggle('sel',i===j));
cBox.innerHTML='<div class="num">0</div><p>'+conv[i][3]+'</p>';cBox.classList.remove('fadein');void cBox.offsetWidth;cBox.classList.add('fadein');
countTo(cBox.querySelector('.num'),conv[i][1],conv[i][2])}
conv.forEach((c,i)=>{const b=document.createElement('button');b.className='chip';b.textContent=c[0];b.onclick=()=>selConv(i);cBtns.appendChild(b)});selConv(0);
const monthCost=[['janeiro',146.5,.16],['fevereiro',149.3,.16],['março',253.9,.09],['abril',197.1,.12],['maio',186.1,.13],['junho',104.8,.23],['julho',226.8,.11],['agosto',158.9,.15],['setembro',173.3,.14],['outubro',132.5,.18],['novembro',86.6,.28],['dezembro (parcial)',67.4,.35]];
const mr=document.getElementById('cb-monthRange'),mcBox=document.getElementById('cb-monthCostBox');
function showMonthCost(){const m=monthCost[+mr.value];
mcBox.innerHTML='<div class="num">R$ '+m[2].toLocaleString('pt-BR',{minimumFractionDigits:2})+'</div><p>por hora em <b style="color:var(--txt)">'+m[0]+'</b> — '+m[1].toLocaleString('pt-BR')+' horas ouvidas no mês</p>'}
mr.addEventListener('input',showMonthCost);showMonthCost();
root.querySelector('#cb-extrato details').addEventListener('toggle',e=>{
  if(e.target.open)setTimeout(()=>root.querySelectorAll('.bar-fill').forEach(b=>b.style.width=b.dataset.w+'%'),60);
});
const SIGNS=[{"name": "Capricórnio", "glyph": "♑", "dates": "22/12–19/01", "hours": 127.6, "plays": 1942, "owner": "The Vintage Caravan", "ownerMin": 464, "tracks": [{"t": "On the Run", "a": "The Vintage Caravan", "plays": 7, "url": "https://open.spotify.com/track/0jJqXjcy3LwwD7gFT5Ds7H", "cover": null, "id": "0jJqXjcy3LwwD7gFT5Ds7H", "fallback": "vintage"}, {"t": "Gunpowder", "a": "Black Joe Lewis & The Honeybears", "plays": 5, "url": "https://open.spotify.com/track/2LtaRljWKja3dwenn9DTWH", "cover": null, "id": "2LtaRljWKja3dwenn9DTWH", "fallback": null}, {"t": "Cissy Strut", "a": "The Meters", "plays": 5, "url": "https://open.spotify.com/track/0WSlOSMLJWoWUpWci9nnRb", "cover": "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02a93a02d8fbe0c68d22859506", "id": "0WSlOSMLJWoWUpWci9nnRb", "fallback": null}, {"t": "Outa-Space", "a": "Billy Preston", "plays": 4, "url": "https://open.spotify.com/track/17KFO56mkVEKR0v8qOPlkU", "cover": null, "id": "17KFO56mkVEKR0v8qOPlkU", "fallback": null}, {"t": "Future World - 2024 Remaster", "a": "Helloween", "plays": 4, "url": "https://open.spotify.com/track/1RJV0ehtxjfViTBsowIhEs", "cover": null, "id": "1RJV0ehtxjfViTBsowIhEs", "fallback": null}], "phrase": "Capricórnio não esperou o ano começar: entrou correndo, com The Vintage Caravan no volante.", "element": "Terra"}, {"name": "Aquário", "glyph": "♒", "dates": "20/01–18/02", "hours": 80.7, "plays": 1401, "owner": "Siena Root", "ownerMin": 248, "tracks": [{"t": "Lisa Never Wanted To Be Famous", "a": "Cory Wong", "plays": 10, "url": "https://open.spotify.com/track/61Yv0jbKiGOptr9Nb3f0B2", "cover": null, "id": "61Yv0jbKiGOptr9Nb3f0B2", "fallback": null}, {"t": "We (We Are Them) - Live", "a": "Siena Root", "plays": 7, "url": "https://open.spotify.com/track/3mjT2pP2CepFIR5RUFuQg3", "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e0272927e7b3d7581a0045e472a", "id": "3mjT2pP2CepFIR5RUFuQg3", "fallback": "siena"}, {"t": "Grande Vazio", "a": "Jack Doido", "plays": 7, "url": "https://open.spotify.com/track/6rsXdrhbtw7k4xm3P4yf1I", "cover": null, "id": "6rsXdrhbtw7k4xm3P4yf1I", "fallback": "jack"}, {"t": "Baianidade Nagô", "a": "Luiz Caldas", "plays": 7, "url": "https://open.spotify.com/track/6jGbIY8NFcFa9Eyvg1u605", "cover": null, "id": "6jGbIY8NFcFa9Eyvg1u605", "fallback": "luiz"}, {"t": "Sisters With Me", "a": "Tom Misch", "plays": 6, "url": "https://open.spotify.com/track/2ewg31VuWBIamb8f8APqw7", "cover": null, "id": "2ewg31VuWBIamb8f8APqw7", "fallback": null}], "phrase": "Aquário fugiu do óbvio: até a faixa campeã é de quem não queria ser famosa.", "element": "Ar"}, {"name": "Peixes", "glyph": "♓", "dates": "19/02–20/03", "hours": 271.3, "plays": 4580, "owner": "Ozric Tentacles", "ownerMin": 1162, "tracks": [{"t": "Keep It Hid", "a": "Dan Auerbach", "plays": 54, "url": "https://open.spotify.com/track/1ZSqvbKgFTls2KENmAye3N", "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02d3934f36aea56f5b990f52d4", "id": "1ZSqvbKgFTls2KENmAye3N", "fallback": "keepit"}, {"t": "I Wanna Ride You", "a": "Medeski, Martin & Wood", "plays": 9, "url": "https://open.spotify.com/track/1zJDoUYkc0nEE0uCeWOphX", "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02bb0315d0701ce5ac729f877b", "id": "1zJDoUYkc0nEE0uCeWOphX", "fallback": "mmw"}, {"t": "Shine It", "a": "Medeski, Martin & Wood", "plays": 6, "url": "https://open.spotify.com/track/69xdPh6CEOpwcP4ZpReWmH", "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02d13040a7598fcc219e86e4b6", "id": "69xdPh6CEOpwcP4ZpReWmH", "fallback": "mmw"}, {"t": "Measly Peace", "a": "Magic In Threes", "plays": 6, "url": "https://open.spotify.com/track/51k1RpDoAx4gzSM0KpIevR", "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02f88ba665968e13b81ed683d2", "id": "51k1RpDoAx4gzSM0KpIevR", "fallback": "magic"}, {"t": "Journey Into 1358", "a": "Eloy", "plays": 6, "url": "https://open.spotify.com/track/7rkkoUCzgp4VSbDPqiXB19", "cover": null, "id": "7rkkoUCzgp4VSbDPqiXB19", "fallback": null}], "phrase": "Peixes mergulhou fundo: Ozric Tentacles no comando e “Keep It Hid” em loop de maré.", "element": "Água"}, {"name": "Áries", "glyph": "♈", "dates": "21/03–19/04", "hours": 207.2, "plays": 3850, "owner": "Black Country Communion", "ownerMin": 1022, "tracks": [{"t": "Creepin'", "a": "Joanne Shaw Taylor", "plays": 162, "url": "https://open.spotify.com/track/6Aag6dVH7JZtS8VkvGmofm", "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02dbfb20a6369b1e6c79992006", "id": "6Aag6dVH7JZtS8VkvGmofm", "fallback": "creepin"}, {"t": "4CHORDS", "a": "Steve Jackson", "plays": 7, "url": "https://open.spotify.com/track/59SJkxK5QpbLpvOA48GXmS", "cover": "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02ff6c151bd15eb71b38b9c7aa", "id": "59SJkxK5QpbLpvOA48GXmS", "fallback": null}, {"t": "How Sweet It Is", "a": "Mr. Scruff", "plays": 7, "url": "https://open.spotify.com/track/2BuDoRqFOpQhIgtunarbur", "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02a7062480d5729d350c80612c", "id": "2BuDoRqFOpQhIgtunarbur", "fallback": null}, {"t": "Intersection", "a": "Peter Somuah", "plays": 7, "url": "https://open.spotify.com/track/5CqXOaDtcShPBtbAuFX9wR", "cover": "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02803c8bf74d5dfc897ef2d67b", "id": "5CqXOaDtcShPBtbAuFX9wR", "fallback": null}, {"t": "Token Chokin'", "a": "Cactus", "plays": 7, "url": "https://open.spotify.com/track/026u4legIOnPKS1Pu3M9IS", "cover": null, "id": "026u4legIOnPKS1Pu3M9IS", "fallback": null}], "phrase": "Áries não pediu licença: “Creepin’” 162 vezes, fogo em repetição.", "element": "Fogo"}, {"name": "Touro", "glyph": "♉", "dates": "20/04–20/05", "hours": 191.6, "plays": 3017, "owner": "The Black Crowes", "ownerMin": 347, "tracks": [{"t": "The Welterweight", "a": "All Them Witches", "plays": 6, "url": "https://open.spotify.com/track/4hwNAhUexLQBoklsa5MRov", "cover": null, "id": "4hwNAhUexLQBoklsa5MRov", "fallback": null}, {"t": "Black Smoke Rising", "a": "Greta Van Fleet", "plays": 4, "url": "https://open.spotify.com/track/32BEasyNQgqXQJKoVa0fUw", "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e0257b7f789d328c205b4d15893", "id": "32BEasyNQgqXQJKoVa0fUw", "fallback": "greta"}, {"t": "Solas", "a": "The Answer", "plays": 4, "url": "https://open.spotify.com/track/2luiN1L7rNW579AT3sPANj", "cover": null, "id": "2luiN1L7rNW579AT3sPANj", "fallback": null}, {"t": "Blues Keep Chasing Me", "a": "Kenny Neal", "plays": 4, "url": "https://open.spotify.com/track/1IP0cqeEZe2lWF2le0uN7w", "cover": null, "id": "1IP0cqeEZe2lWF2le0uN7w", "fallback": null}, {"t": "In The Garden", "a": "THE BAND FEEL", "plays": 4, "url": "https://open.spotify.com/track/19dZBZghLgwHZ6IlsQsyOO", "cover": null, "id": "19dZBZghLgwHZ6IlsQsyOO", "fallback": null}], "phrase": "Touro foi peso e constância: The Black Crowes no topo, sem pressa de sair do ringue.", "element": "Terra"}, {"name": "Gêmeos", "glyph": "♊", "dates": "21/05–20/06", "hours": 116.3, "plays": 1689, "owner": "Brant Bjork", "ownerMin": 342, "tracks": [{"t": "Orbits", "a": "Miles Davis", "plays": 5, "url": "https://open.spotify.com/track/5AO8TeKZeo6ouwNaDn8xVE", "cover": null, "id": "5AO8TeKZeo6ouwNaDn8xVE", "fallback": null}, {"t": "Lazy Wizards", "a": "Brant Bjork", "plays": 4, "url": "https://open.spotify.com/track/0yQpQxpKlkPkW6QmontZ5s", "cover": null, "id": "0yQpQxpKlkPkW6QmontZ5s", "fallback": "brant"}, {"t": "PERPÉTUO", "a": "Black Pantera", "plays": 4, "url": "https://open.spotify.com/track/2OIkwlfcRxzsAAX6CbIyYx", "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e028e9219e8cb27a20c185bd311", "id": "2OIkwlfcRxzsAAX6CbIyYx", "fallback": "pantera"}, {"t": "Plumajilla", "a": "Mondo Drag", "plays": 3, "url": "https://open.spotify.com/track/2sW8AhcUReD63KAqCXd2Cc", "cover": null, "id": "2sW8AhcUReD63KAqCXd2Cc", "fallback": null}, {"t": "Old Gods", "a": "Valley of the Sun", "plays": 3, "url": "https://open.spotify.com/track/6PfwU19vfQwcjOBxdsiAS3", "cover": null, "id": "6PfwU19vfQwcjOBxdsiAS3", "fallback": null}], "phrase": "Gêmeos orbitou entre mundos: Brant Bjork de um lado, Miles Davis do outro.", "element": "Ar"}, {"name": "Câncer", "glyph": "♋", "dates": "21/06–22/07", "hours": 230.7, "plays": 3812, "owner": "Gilberto Gil", "ownerMin": 799, "tracks": [{"t": "Bach, JS: Orchestral Suite No. 2 in B Minor, BWV 1067: VII. Badinerie", "a": "Johann Sebastian Bach", "plays": 42, "url": "https://open.spotify.com/track/0cHsQRp0exeZOOOvjaWYYu", "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e029b86fa7f68c2f0bcef9e57d3", "id": "0cHsQRp0exeZOOOvjaWYYu", "fallback": "bach"}, {"t": "Step Aside", "a": "Goodbye June", "plays": 22, "url": "https://open.spotify.com/track/5hmAx18RDdlqvN1ikcPCC1", "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e0288c69583746db7a0e997ae76", "id": "5hmAx18RDdlqvN1ikcPCC1", "fallback": "goodbye"}, {"t": "Virtual Insanity - Remastered 2013", "a": "Jamiroquai", "plays": 9, "url": "https://open.spotify.com/track/2Bxt2qamL6iu0XN0Td484J", "cover": null, "id": "2Bxt2qamL6iu0XN0Td484J", "fallback": null}, {"t": "Espírito Selvagem", "a": "Maglore", "plays": 6, "url": "https://open.spotify.com/track/2oqxsz92LecGAaks8LyYOx", "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e0250ce2bd6c21e3a293676a6a7", "id": "2oqxsz92LecGAaks8LyYOx", "fallback": "maglore"}, {"t": "The Tower - 2001 Remaster", "a": "Bruce Dickinson", "plays": 6, "url": "https://open.spotify.com/track/2vtndPqt85wg3Mz7ktTyAk", "cover": null, "id": "2vtndPqt85wg3Mz7ktTyAk", "fallback": "bruce"}], "phrase": "Câncer guardou a casa com Gilberto Gil — e Bach tocando 42 vezes na sala.", "element": "Água"}, {"name": "Leão", "glyph": "♌", "dates": "23/07–22/08", "hours": 168.1, "plays": 3486, "owner": "Iron Maiden", "ownerMin": 208, "tracks": [{"t": "E Se Livros Fossem Líquidos_ (Poeta Fora da Lei Pt II)", "a": "Criolo", "plays": 9, "url": "https://open.spotify.com/track/57TjhOsBp0xSPAGC8oLzDi", "cover": null, "id": "57TjhOsBp0xSPAGC8oLzDi", "fallback": "criolo"}, {"t": "Sábado à Noite", "a": "Seu Jorge", "plays": 7, "url": "https://open.spotify.com/track/7v1lJBUCnGA3tS41W9zXsI", "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02b93748504c32f0f7821ffce9", "id": "7v1lJBUCnGA3tS41W9zXsI", "fallback": "seujorge"}, {"t": "Andar com fé", "a": "Gilberto Gil", "plays": 6, "url": "https://open.spotify.com/track/2BvDFQOl4JieEGK2cgKOey", "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02369d09bf4a3e24e2fb38e598", "id": "2BvDFQOl4JieEGK2cgKOey", "fallback": "gil"}, {"t": "Barulho de Fafá", "a": "Di Melo", "plays": 6, "url": "https://open.spotify.com/track/1jW7LI1zMqBFXLdR7dViFi", "cover": "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02f778b68c7515c545352f6bb6", "id": "1jW7LI1zMqBFXLdR7dViFi", "fallback": "dimelo"}, {"t": "Lucro (Descomprimindo)", "a": "BaianaSystem", "plays": 6, "url": "https://open.spotify.com/track/5iRaOjjwXRAFWQCxCR6IY6", "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02bbea75e2b79982c0444932c0", "id": "5iRaOjjwXRAFWQCxCR6IY6", "fallback": "baiana"}], "phrase": "Leão rugiu com Iron Maiden, mas quem mais repetiu foi Criolo: juba com biblioteca.", "element": "Fogo"}, {"name": "Virgem", "glyph": "♍", "dates": "23/08–22/09", "hours": 175.8, "plays": 2792, "owner": "Medeski, Martin & Wood", "ownerMin": 293, "tracks": [{"t": "Bad Penny", "a": "Rory Gallagher", "plays": 8, "url": "https://open.spotify.com/track/3DmHaJ9zYKj5Snos05lkVF", "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02ad696fbe950f614e3a2c235c", "id": "3DmHaJ9zYKj5Snos05lkVF", "fallback": null}, {"t": "Scene Four: Beyond This Life", "a": "Dream Theater", "plays": 6, "url": "https://open.spotify.com/track/28IUH0VA4gT9jcBwd6mEtC", "cover": null, "id": "28IUH0VA4gT9jcBwd6mEtC", "fallback": "dream"}, {"t": "Fique Rico ou Moralismo 2", "a": "Froid", "plays": 5, "url": "https://open.spotify.com/track/0khmVL1esHvcZU9G3XLGin", "cover": null, "id": "0khmVL1esHvcZU9G3XLGin", "fallback": "froid"}, {"t": "Live Your Live", "a": "Pete Josef", "plays": 5, "url": "https://open.spotify.com/track/1CAr9UWLFSimJHouIEc089", "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02dcbf63088756d611bb98dc3a", "id": "1CAr9UWLFSimJHouIEc089", "fallback": null}, {"t": "Scene Eight: The Spirit Carries On", "a": "Dream Theater", "plays": 5, "url": "https://open.spotify.com/track/7ycz6sgZWp4wvF53BZVTjE", "cover": null, "id": "7ycz6sgZWp4wvF53BZVTjE", "fallback": "dream"}], "phrase": "Virgem organizou o caos: Medeski, Martin & Wood no topo e Dream Theater em duas cenas.", "element": "Terra"}, {"name": "Libra", "glyph": "♎", "dates": "23/09–22/10", "hours": 101.8, "plays": 1733, "owner": "Matthew Scott", "ownerMin": 586, "tracks": [{"t": "Combination", "a": "Aerosmith", "plays": 9, "url": "https://open.spotify.com/track/0b4nzqHtFuOkRpz82nNST9", "cover": null, "id": "0b4nzqHtFuOkRpz82nNST9", "fallback": "aerosmith"}, {"t": "Scars", "a": "The Temperance Movement", "plays": 6, "url": "https://open.spotify.com/track/3rLH2I3E70YUj0aoHlMmmU", "cover": null, "id": "3rLH2I3E70YUj0aoHlMmmU", "fallback": "temperance"}, {"t": "Silverlight Blues", "a": "The Temperance Movement", "plays": 6, "url": "https://open.spotify.com/track/47pBQimLio6AVhTuPbK150", "cover": null, "id": "47pBQimLio6AVhTuPbK150", "fallback": "temperance"}, {"t": "Eat You Alive", "a": "The Temperance Movement", "plays": 6, "url": "https://open.spotify.com/track/60xrz7M0Va34hNzilpOJ0B", "cover": null, "id": "60xrz7M0Va34hNzilpOJ0B", "fallback": "temperance"}, {"t": "Nobody's Fault", "a": "Aerosmith", "plays": 5, "url": "https://open.spotify.com/track/3Pu5aCn5aIAPx628zh8K1G", "cover": null, "id": "3Pu5aCn5aIAPx628zh8K1G", "fallback": "aerosmith"}], "phrase": "Libra pesou a balança pra contemplação: Matthew Scott somou 586 minutos no período.", "element": "Ar"}, {"name": "Escorpião", "glyph": "♏", "dates": "23/10–21/11", "hours": 109.4, "plays": 2780, "owner": "Bruce Dickinson", "ownerMin": 255, "tracks": [{"t": "Os Oim do Meu Amor", "a": "Cordel do Fogo Encantado", "plays": 14, "url": "https://open.spotify.com/track/3MnC7tDVwTcYtsWhXeCATX", "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e029f7e07d172a5061eb32fcbfc", "id": "3MnC7tDVwTcYtsWhXeCATX", "fallback": "cordel"}, {"t": "Darkside of Aquarius - 2026 Remix", "a": "Bruce Dickinson", "plays": 10, "url": "https://open.spotify.com/track/5uwifdMxXXkIdy6VCo6YX1", "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02a0eedbb8775c4d672aa5f3b3", "id": "5uwifdMxXXkIdy6VCo6YX1", "fallback": "bruce"}, {"t": "Heal the Waters", "a": "ARK", "plays": 7, "url": "https://open.spotify.com/track/5xyrceWQGgHaeqyzyvmWtS", "cover": null, "id": "5xyrceWQGgHaeqyzyvmWtS", "fallback": null}, {"t": "Accident of Birth - 2026 Remix", "a": "Bruce Dickinson", "plays": 7, "url": "https://open.spotify.com/track/4c795dDx8fW1QkHeYn0vgO", "cover": null, "id": "4c795dDx8fW1QkHeYn0vgO", "fallback": "bruce"}, {"t": "No Escape From Now (feat. Tony Iommi)", "a": "Ozzy Osbourne", "plays": 6, "url": "https://open.spotify.com/track/3EJAW7s7KWyiJvmKAtDTgA", "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02cbcb8d621802bca323ec01f7", "id": "3EJAW7s7KWyiJvmKAtDTgA", "fallback": null}], "phrase": "Escorpião foi fundo e direto: Bruce Dickinson no topo, Cordel do Fogo Encantado no coração.", "element": "Água"}, {"name": "Sagitário", "glyph": "♐", "dates": "22/11–21/12", "hours": 102.8, "plays": 1581, "owner": "The Black Crowes", "ownerMin": 267, "tracks": [{"t": "Whipping Post", "a": "Allman Brothers Band", "plays": 21, "url": "https://open.spotify.com/track/701oRFDRzsz3WdhCFOtUJj", "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e0281f19e21f6b2d06dd695719b", "id": "701oRFDRzsz3WdhCFOtUJj", "fallback": "whipping"}, {"t": "Greyed Out Doors", "a": "Newselph", "plays": 20, "url": "https://open.spotify.com/track/5nuqUaZ8KHvl5UV7bTAjA3", "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02ebc7d0e70d6328fa014dcf62", "id": "5nuqUaZ8KHvl5UV7bTAjA3", "fallback": "newselph"}, {"t": "Ponta Pólen", "a": "Curumin", "plays": 9, "url": "https://open.spotify.com/track/0OHm7sDLYrIECERsx5oolD", "cover": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02212ef3011b80447e92f2b2e8", "id": "0OHm7sDLYrIECERsx5oolD", "fallback": null}, {"t": "Sticks", "a": "Ulysses Owens Jr.", "plays": 5, "url": "https://open.spotify.com/track/39YF99UusIcNWX45udzDmb", "cover": null, "id": "39YF99UusIcNWX45udzDmb", "fallback": null}, {"t": "Midnight in Harlem", "a": "Tedeschi Trucks Band", "plays": 4, "url": "https://open.spotify.com/track/1ncSAZD0bzvU3cu0uPLbWd", "cover": null, "id": "1ncSAZD0bzvU3cu0uPLbWd", "fallback": null}], "phrase": "Sagitário apontou pra estrada: “Whipping Post” 21 vezes, sem olhar pra trás.", "element": "Fogo"}];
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
{pais:'Reino Unido',curto:'Reino Unido',flag:'uk',x:45.5,y:24,dx:-26,total:'42,7% · 5.093 min',artistas:[
['Ozric Tentacles','Somerset','1.337 min · 11,2%','ozric','https://open.spotify.com/artist/0Iv00ucAIqr5KVS7bXGFa9'],
['Deep Purple','Hertford','893 min · 7,5%','purple','https://open.spotify.com/artist/568ZhdwyaiCyOGJRtNYhWf'],
['Joanne Shaw Taylor','Wednesbury','850 min · 7,1%','joanne','https://open.spotify.com/track/6Aag6dVH7JZtS8VkvGmofm'],
['Black Sabbath','Birmingham','791 min · 6,6%','sabbath','https://open.spotify.com/artist/5M52tdBnJaKSvOpJGz8mfZ'],
['The Rolling Stones','Londres','617 min · 5,2%','stones','https://open.spotify.com/artist/22bE4uQ6baNwSHPVcDxLCe'],
['The Temperance Movement','Glasgow','606 min · 5,1%','temperance','https://open.spotify.com/artist/3SUI6pbPumjijbLHHY6vss']]},
{pais:'EUA',curto:'EUA',flag:'us',x:20.5,y:37,dx:10,total:'26,2% · 3.118 min',artistas:[
['Black Country Communion','Estados Unidos','1.138 min · 9,6%','bcc','https://open.spotify.com/artist/7by60V2ChbeiVhwXK5Jk6l'],
['Medeski, Martin & Wood','Nova York','802 min · 6,7%','mmw','https://open.spotify.com/track/1zJDoUYkc0nEE0uCeWOphX'],
['The Black Crowes','Atlanta','633 min · 5,3%','crowes','https://open.spotify.com/track/05NYcsjJwOYq4jIiKPVj9p'],
['Gary Clark Jr.','Austin','545 min · 4,6%','gary','https://open.spotify.com/track/2NTDt9Fiqp5wTBM6cLO6Bu']]},
{pais:'Brasil',curto:'Brasil',flag:'br',x:28,y:71,total:'9,8% · 1.162 min',artistas:[
['Gilberto Gil','Salvador','1.162 min · 9,8%','gil','https://open.spotify.com/artist/7oEkUINVIj1Nr3Wnj8tzqr']]},
{pais:'Suécia',curto:'Suécia',flag:'se',x:52.5,y:17,dx:30,total:'6,0% · 721 min',artistas:[
['Siena Root','Estocolmo','721 min · 6,0%','siena','https://open.spotify.com/artist/119lba2E5Wz6tQUlSu3Q1l']]},
{pais:'Austrália',curto:'Austrália',flag:'au',x:83.5,y:74,total:'5,2% · 617 min',artistas:[
['Electric Mary','Melbourne','617 min · 5,2%','electric','https://open.spotify.com/artist/5L1rOWU3saDGam8QkWPDqO']]},
{pais:'Canadá',curto:'Canadá',flag:'ca',x:16,y:24,dx:-2,total:'4,7% · 565 min',artistas:[
['Rush','Toronto','565 min · 4,7%','rush','https://open.spotify.com/artist/2Hkut4rAAyrQxRdof7FVJq']]},
{pais:'Sem origem confirmada',curto:'sem origem',flag:'xx',x:66,y:49,total:'5,4% · 640 min',artistas:[
['Matthew Scott','origem não confirmada','640 min · 5,4%','matthew','https://open.spotify.com/track/5cSGgY8J0U97bWhjjBeo9V']]}];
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
util:["Dia útil — eu no comando","Eu escolho o que toca — mas pulo mais: impaciência de quem tá trabalhando. Pico às 14h.",'gil','“Creepin’” — Joanne Shaw Taylor, 163x em dias úteis','https://open.spotify.com/track/6Aag6dVH7JZtS8VkvGmofm'],
fds:["Fim de semana — o aleatório manda","Entrego o ouvido pro destino — e pulo bem menos. Pico ao meio-dia, sem pressa.",'ozric','“Step Aside” — Goodbye June, 24x no fim de semana','https://open.spotify.com/track/5hmAx18RDdlqvN1ikcPCC1']};
const dbx=document.getElementById('cb-duelBox');
document.getElementById('cb-splitImgUtil').src=COVERS.gil;
document.getElementById('cb-splitImgFds').src=COVERS.ozric;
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
const week=[["seg",6.35],["ter",5.64],["qua",6.08],["qui",6.72],["sex",7.28],["sáb",8.09],["dom",6.43]];
const dayData=[
['Segunda','Joanne Shaw Taylor','592 min no ano','“Creepin’”',160,'https://open.spotify.com/track/6Aag6dVH7JZtS8VkvGmofm','creepin','https://open.spotify.com/track/6Aag6dVH7JZtS8VkvGmofm'],
['Terça','Black Country Communion','398 min no ano','“Any Way the Wind Blows” — The Cold Stares',6,'https://open.spotify.com/track/6b3AxcFd30h4dx7nPXraRF','bcc'],
['Quarta','Medeski, Martin & Wood','311 min no ano','“E Se Livros Fossem Líquidos” — Criolo',7,'https://open.spotify.com/track/57TjhOsBp0xSPAGC8oLzDi','mmw','https://open.spotify.com/track/28IUH0VA4gT9jcBwd6mEtC'],
['Quinta','Medeski, Martin & Wood','454 min no ano','“I Wanna Ride You” — Medeski, Martin & Wood',9,'https://open.spotify.com/track/1zJDoUYkc0nEE0uCeWOphX','mmw'],
['Sexta','Gilberto Gil','686 min no ano','“Ponta Pólen” — Curumin',10,'https://open.spotify.com/track/0OHm7sDLYrIECERsx5oolD','gil'],
['Sábado','Matthew Scott','592 min no ano','“Step Aside” — Goodbye June',22,'https://open.spotify.com/track/5hmAx18RDdlqvN1ikcPCC1','mirrors','https://open.spotify.com/track/5cSGgY8J0U97bWhjjBeo9V'],
['Domingo','Black Country Communion','452 min no ano','“Lisa Never Wanted To Be Famous” — Cory Wong',8,'https://open.spotify.com/track/61Yv0jbKiGOptr9Nb3f0B2','bcc']];
const wk=document.getElementById('cb-weekBars'),dayBox=document.getElementById('cb-dayBox');wk.innerHTML='';
function selDay(i){wk.querySelectorAll('button').forEach((c,j)=>c.classList.toggle('sel',i===j));
const d=dayData[i];
dayBox.innerHTML='<div class="withcover fadein"><img src="'+COVERS[d[6]]+'" alt="'+d[1]+'"><div style="min-width:0"><div class="m">'+d[0]+' · dono do dia</div><h3>'+d[1]+'</h3><p>'+d[2]+' nas '+d[0].toLowerCase()+'s. Faixa mais repetida: '+d[3]+', '+d[4]+'x.</p><a class="spotlink" href="'+d[5]+'"'+previewAttr(d[5])+'\" target="_blank" rel="noopener">'+PLAY_ICON+'<span>Ouvir no Spotify</span></a></div></div>'}
week.forEach(([d,h],i)=>{const w=document.createElement('button');if(i>=5)w.className='fds';w.innerHTML='<i></i><span>'+d+'<br>'+h.toLocaleString('pt-BR')+'h</span>';w.title=d+': '+h+'h por dia';w.setAttribute('aria-label',dayData[i][0]+': dono '+dayData[i][1]);w.onclick=()=>{selDuel(i>=5?'fds':'util');selDay(i)};wk.appendChild(w)});
selDay(5);
trackObs(new IO((es,o)=>{if(es[0].isIntersecting){wk.querySelectorAll('i').forEach((b,i)=>b.style.height=(week[i][1]/8.09*72)+'%');o.disconnect()}},{threshold:.3})).observe(wk);
const skipped=[
['“Whipping Post”','Allman Brothers Band',18,21,'https://open.spotify.com/track/701oRFDRzsz3WdhCFOtUJj','https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e0281f19e21f6b2d06dd695719b'],
['“Os Oim do Meu Amor”','Cordel do Fogo Encantado',11,15,'https://open.spotify.com/track/3MnC7tDVwTcYtsWhXeCATX','https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e029f7e07d172a5061eb32fcbfc'],
['“I Wanna Ride You”','Medeski, Martin & Wood',8,13,'https://open.spotify.com/track/1zJDoUYkc0nEE0uCeWOphX','https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02bb0315d0701ce5ac729f877b'],
['“Measly Peace”','Magic In Threes',7,17,'https://open.spotify.com/track/51k1RpDoAx4gzSM0KpIevR','https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02f88ba665968e13b81ed683d2'],
['“E Se Livros Fossem Líquidos”','Criolo',7,12,'https://open.spotify.com/track/57TjhOsBp0xSPAGC8oLzDi',null,'criolo'],
['“Perfect Man”','Buffalo Fuzz',6,8,'https://open.spotify.com/track/62AUjyLBcIPnpu8r6Onl1X','https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02cdde1b11fbc2192962befc66']];
document.getElementById('cb-skipList').innerHTML=skipped.map(s=>
'<div class="trackrow"><img src="'+(s[5]||COVERS[s[6]])+'" alt="'+s[1]+'" loading="lazy"><div class="info"><b>'+s[0]+'</b><span>'+s[1]+' · pulada '+s[2]+' de '+s[3]+' vezes</span></div><a class="spotlink" href="'+s[4]+'"'+previewAttr(s[4])+'\" target="_blank" rel="noopener" aria-label="Ouvir '+s[0]+' no Spotify">'+PLAY_ICON+'<span>Ouvir</span></a></div>').join('');
const shuffleData={
escolho:[25.5,'Quando eu escolho, pulo <b style="color:var(--txt)">25,5%</b> das vezes. Meu maior crítico sou eu mesmo.'],
aleatorio:[8.5,'No aleatório, pulo só <b style="color:var(--txt)">8,5%</b>. O destino escolhe melhor que eu — três vezes melhor.']};
const sFill=document.getElementById('cb-shuffleFill'),sTxt=document.getElementById('cb-shuffleTxt');
function selShuffle(k){root.querySelectorAll('#cb-shuffleToggle button').forEach(c=>c.classList.toggle('sel',c.dataset.k===k));
sFill.style.width=(shuffleData[k][0]/25.5*100)+'%';sTxt.innerHTML=shuffleData[k][1]}
root.querySelectorAll('#cb-shuffleToggle button').forEach(c=>c.onclick=()=>selShuffle(c.dataset.k));
trackObs(new IO((es,o)=>{if(es[0].isIntersecting){selShuffle('escolho');o.disconnect()}},{threshold:.4})).observe(sFill);
const strata=[
['<10 mil','211 artistas · 20%','O porão do ouvido: artistas que quase ninguém conhece — e eu sigo.',[
['Picanha de Chernobill','2.450 ouvintes/mês','“Anhangabablues”','https://open.spotify.com/track/0r1rdsmLA2JM6a7lBmeRb4','https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e028b135e1021805d484671f830']]],
['10–100 mil','293 artistas · 28%','A cena independente: nome conhecido no rolê, invisível no algoritmo.',[
['Maglore','98.834 ouvintes/mês','“Me Deixa Legal”','https://open.spotify.com/track/621ULqVzOVNajx6uO4IjiE','https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e0257f8930cc673cc71d95238f9'],
['Cascadura','27.221 ouvintes/mês','“Todas As Ondas”','https://open.spotify.com/track/6VlXoLLG4GPwDXn7uvknog','https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e024129a8d35df3d4f4d4d16d3f']]],
['100 mil–1 mi','292 artistas · 27%','O meio do caminho: carreira sólida, sem virar produto de massa.',[
['Di Melo','366.535 ouvintes/mês','“A Vida Em Seus Métodos Diz Calma”','https://open.spotify.com/track/6niY7onsGQgK2sgF9XrYir','https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e0235428e70f89fc95e0906df7b'],
['Scalene','149.762 ouvintes/mês','“Sublimação”','https://open.spotify.com/track/4wKgWW7AJa5rM2nViIvtoe','https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e025a2baa7d808020470ec09092']]],
['>1 mi','268 artistas · 25%','Os gigantes que eu também ouço — minoria na minha biblioteca.',[
['The Police','38,1 milhões/mês','“Roxanne”','https://open.spotify.com/track/3EYOJ48Et32uATr9ZmLnAo','https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e022043dd3544a339547d04b436'],
['The Rolling Stones','27,4 milhões/mês','“Gimme Shelter”','https://open.spotify.com/track/6H3kDe7CGoWYBabAeVWGiD','https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e022af30c881bb23cfb82a8cf99']]]];
const stBtns=document.getElementById('cb-strataBtns'),stBox=document.getElementById('cb-strataBox');stBtns.innerHTML='';
function selStrata(i){stBtns.querySelectorAll('button').forEach((c,j)=>c.classList.toggle('sel',i===j));
const s=strata[i];
stBox.innerHTML='<div class="fadein"><div class="m">'+s[1]+' dos que sigo</div><p style="color:var(--mut);margin:5px 0 6px">'+s[2]+'</p>'+
s[3].map(a=>'<div class="trackrow"><img src="'+a[4]+'" alt="'+a[0]+'" loading="lazy"><div class="info"><b>'+a[0]+'</b><span>'+a[1]+' · '+a[2]+'</span></div><a class="spotlink" href="'+a[3]+'"'+previewAttr(a[3])+'\" target="_blank" rel="noopener" aria-label="Ouvir '+a[0]+' no Spotify">'+PLAY_ICON+'<span>Ouvir</span></a></div>').join('')+'</div>'}
strata.forEach((s,i)=>{const b=document.createElement('button');b.innerHTML=s[0]+'<small>'+s[1].split(' · ')[1]+'</small>';b.onclick=()=>selStrata(i);stBtns.appendChild(b)});selStrata(1);
const bpmBands=[
['Lento','<90 bpm · 333 faixas',82,'Respiro fundo: o som de rede, de fim de tarde sem pressa.',[
['“Mun Rá”','Sabotage, Instituto · 88 bpm · 12x','https://open.spotify.com/track/6DqvKqY9qJ8GTQ87Q6fpOZ','https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02832bcd179f478e29e21149c8'],
['“6 Minutos”','Otto e Ilhan Ersahin · 77 bpm · 11x','https://open.spotify.com/track/7HdukeWQLDCLWFHEOUYYR4','https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02068c6bfc789f3bdf210c786c']]],
['Caminhada','90–110 · 838 faixas',100,'O passo do dia a dia: onde mora a maior parte das minhas playlists.',[
['“Decolagem”','Dieguito Reis e convidados · 108 bpm · 15x','https://open.spotify.com/track/1rEBQsE7emJv5MINSUFKMU','https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e025142a27b0134cf383d87d4b9'],
['“Palco”','Gilberto Gil · 108 bpm · 13x','https://open.spotify.com/track/2wL88cvKXUOfHuYVd62hji','https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e0254ce64c143c750fb00478044']]],
['Trote','110–130 · 589 faixas',119,'Meu ritmo médio mora aqui: 119 bpm, caminhada rápida quase correndo.',[
['“Heroes”','David Bowie · 112 bpm · 15x','https://open.spotify.com/track/7Jh1bpe76CNTCgdgAdBw4Z','https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02204f41d52743c6a9efd62985'],
['“Todas As Ondas”','Cascadura · 110 bpm · 11x','https://open.spotify.com/track/6VlXoLLG4GPwDXn7uvknog','https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e024129a8d35df3d4f4d4d16d3f']]],
['Corrida','130+ · 828 faixas',152,'Adrenalina pura: um terço das faixas corre — o ouvido também treina.',[
['“The Last In Line”','Dio · 173 bpm · 13x','https://open.spotify.com/track/5fIZDuxfuM4tANRHZ8Btju','https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e0220656ec399a0b212afc31d30'],
['“O Telefone Tocou Novamente”','Los Sebosos Postizos · 152 bpm · 11x','https://open.spotify.com/track/4u77rxNx2y59B8vWyQuzPI','https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e0234405823b27144e3ecb2f0d7']]]];
const bpmBtns=document.getElementById('cb-bpmBtns'),bpmBox=document.getElementById('cb-bpmBox'),heart=root.querySelector('.heart');bpmBtns.innerHTML='';
function selBpm(i){bpmBtns.querySelectorAll('button').forEach((c,j)=>c.classList.toggle('sel',i===j));
const b=bpmBands[i];heart.style.animationDuration=(60/b[2])+'s';
bpmBox.innerHTML='<div class="fadein"><div class="m" style="color:var(--pink)">'+b[1]+'</div><p style="color:var(--mut);margin:5px 0 6px">'+b[3]+' Coração batendo a ≈'+b[2]+' bpm.</p>'+
b[4].map(a=>'<div class="trackrow"><img src="'+a[3]+'" alt="'+a[0]+'" loading="lazy"><div class="info"><b>'+a[0]+'</b><span>'+a[1]+'</span></div><a class="spotlink" href="'+a[2]+'"'+previewAttr(a[2])+'\" target="_blank" rel="noopener" aria-label="Ouvir '+a[0]+' no Spotify">'+PLAY_ICON+'<span>Ouvir</span></a></div>').join('')+'</div>'}
bpmBands.forEach((b,i)=>{const btn=document.createElement('button');btn.innerHTML=b[0]+'<small>'+b[1].split(' · ')[0]+'</small>';btn.onclick=()=>selBpm(i);bpmBtns.appendChild(btn)});selBpm(2);
trackObs(new IO((es,o)=>{if(es[0].isIntersecting){document.getElementById('cb-needle').style.left='47%';o.disconnect()}},{threshold:.4})).observe(document.getElementById('cb-needle'));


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
ctx.fillText('George',84,330);
ctx.fillStyle='#a79e91';ctx.font='650 34px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
ctx.fillText('@g3orge_barros',88,382);
ctx.fillStyle='#f5efe3';ctx.font='850 56px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
ctx.fillText('Meu ano soa em',86,486);
const tg=ctx.createLinearGradient(86,0,760,0);tg.addColorStop(0,'#e3a72f');tg.addColorStop(1,'#f2c14e');
ctx.fillStyle=tg;ctx.font='900 92px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
ctx.fillText('Sol maior.',84,580);
/* capas reais em círculos */
const faces=[COVERS.ozric,COVERS.gil,COVERS.creepin];
for(let i=0;i<faces.length;i++){const im=await loadImg(faces[i]);if(!im)continue;
const cx=790+i*0,cy=300+i*118,r=74-i*8;
ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();
const sc=Math.max((r*2)/im.width,(r*2)/im.height);
ctx.drawImage(im,cx-im.width*sc/2,cy-im.height*sc/2,im.width*sc,im.height*sc);ctx.restore();
ctx.strokeStyle='rgba(227,167,47,.65)';ctx.lineWidth=4;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.stroke()}
/* grade de assinatura */
const stats=[['119 bpm','o ritmo do meu ano'],['47%','underground'],['Inglaterra','onde meu ouvido mora'],['R$ 0,15','por hora de música']];
stats.forEach((st,i)=>{const x=86+(i%2)*462,y=650+Math.floor(i/2)*196,w=432,h=168;
ctx.fillStyle='rgba(14,12,19,.66)';rr(x,y,w,h,30);ctx.fill();
ctx.strokeStyle='rgba(255,255,255,.10)';ctx.lineWidth=2;rr(x,y,w,h,30);ctx.stroke();
ctx.fillStyle='#f5efe3';ctx.font='900 62px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
ctx.fillText(st[0],x+34,y+78);
ctx.fillStyle='#a79e91';ctx.font='600 29px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
ctx.fillText(st[1],x+34,y+126)});
ctx.fillStyle='#a79e91';ctx.font='600 28px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
ctx.fillText('feito sob encomenda · @g3orge_barros',86,1268);
}
drawCard();
function cardBlob(){return new Promise(res=>card.toBlob(res,'image/png'))}
function saveCard(blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);
a.download='caixa-preta-sonora-george.png';root.appendChild(a);a.click();a.remove();
setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
const shareStatus=document.getElementById('cb-shareStatus');
document.getElementById('cb-downloadCard').onclick=async()=>{const b=await cardBlob();if(b){saveCard(b);shareStatus.textContent='Imagem baixada. Pronta pra postar.'}};
document.getElementById('cb-shareCard').onclick=async()=>{
const blob=await cardBlob();if(!blob)return;
const file=new File([blob],'caixa-preta-sonora-george.png',{type:'image/png'});
const data={files:[file],title:'Caixa Preta Sonora',text:'Minha assinatura sonora de 2026: Sol maior, 119 bpm, 47% underground. E a sua?'};
if(navigator.canShare&&navigator.canShare(data)){
try{await navigator.share(data);shareStatus.textContent='Compartilhado.'}
catch(e){if(e&&e.name!=='AbortError'){saveCard(blob);shareStatus.textContent='Compartilhar não rolou aqui — baixei a imagem pra você.'}}
}else{saveCard(blob);shareStatus.textContent='Neste aparelho, baixei a imagem pra você compartilhar.'}};

/* ===== acabamento: capas, Ouvir com capa, selecionado, âncora certa ===== */
LINK_COVERS={};
keys.forEach(k=>LINK_COVERS[k.url]=k.cover);
rateio.forEach(r=>{if(r[6])LINK_COVERS[r[6]]=COVERS[r[3]]});
geo.forEach(g=>g.artistas.forEach(a=>LINK_COVERS[a[4]]=COVERS[a[3]]));
Object.assign(LINK_COVERS,{
'https://open.spotify.com/track/1ZSqvbKgFTls2KENmAye3N':COVERS.keepit,
'https://open.spotify.com/track/2wL88cvKXUOfHuYVd62hji':COVERS.gil,
'https://open.spotify.com/track/1wiGzDppeSfxx40XWXUyZw':COVERS.ozric,
'https://open.spotify.com/track/7HdukeWQLDCLWFHEOUYYR4':keys[5].cover,
'https://open.spotify.com/track/6LD3no7MTmPoyFoBh4UNDX':keys[4].cover,
'https://instagram.com/g3orge_barros':(document.getElementById('cb-logo')||{}).src||''});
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
