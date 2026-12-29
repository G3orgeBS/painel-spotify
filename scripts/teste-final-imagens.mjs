import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const URL=pathToFileURL(process.env.HOME+'/workspace/spotify-painel/cloudflare/index.html').href;
const PORT=9374, CHROME=process.env.HOME+'/.cache/puppeteer/chrome/linux-160.0.8195.19/chrome-linux64/chrome';
const chrome=spawn(CHROME,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage',`--remote-debugging-port=${PORT}`,'--window-size=1440,900','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let wsUrl; for(let i=0;i<50&&!wsUrl;i++){try{const j=await(await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();wsUrl=j.find(t=>t.type==='page')?.webSocketDebuggerUrl}catch{} if(!wsUrl)await sleep(200)}
const ws=new WebSocket(wsUrl); await new Promise(r=>ws.addEventListener('open',r,{once:true}));
let id=0;const pend=new Map();const erros=[];
ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&pend.has(m.id)){pend.get(m.id)(m);pend.delete(m.id)}if(m.method==='Runtime.exceptionThrown')erros.push(m.params.exceptionDetails?.exception?.description||'ex');if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')erros.push(m.params.args.map(a=>a.value||a.description).join(' '))});
const send=(method,params={})=>new Promise(r=>{const i=++id;pend.set(i,r);ws.send(JSON.stringify({id:i,method,params}))});
const ev=async expr=>{const m=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});if(m.result?.exceptionDetails)throw new Error(JSON.stringify(m.result.exceptionDetails));return m.result?.result?.value};
const shot=async nome=>{const m=await send('Page.captureScreenshot',{format:'png'});writeFileSync(process.env.HOME+'/workspace/spotify-painel/cloudflare/'+nome,Buffer.from(m.result.data,'base64'));console.log('shot',nome)};
await send('Page.enable');await send('Runtime.enable');
const audit=`(()=>{const ini=[...document.querySelectorAll('.ini')].filter(e=>e.offsetParent!==null);
 const imgs=[...document.images].filter(i=>i.offsetParent!==null);
 return{iniVisiveis:ini.length,iniTexto:ini.map(e=>e.textContent.trim()).filter(Boolean),
 imgsVisiveis:imgs.length,imgsCarregadas:imgs.filter(i=>i.complete&&i.naturalWidth>0).length,
 coverLoad:document.querySelectorAll('img.cover-load').length,
 coverResolvidas:[...document.querySelectorAll('img[data-cover-id]')].filter(i=>i.src&&i.complete&&i.naturalWidth>0).length,
 overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth}})()`;
async function cenario(w,h,claro,label){
 await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<600});
 await send('Page.navigate',{url:URL});await sleep(2200);
 const isClaro=await ev(`document.body.classList.contains('claro')`);
 if(claro!==!!isClaro){await ev(`document.getElementById('btnTema')?.click()`);await sleep(500)}
 const res={};
 res.inicio=await ev(audit);
 // Sons + piano Sol maior (lista com capas exatas)
 await ev(`(()=>{const b=[...document.querySelectorAll('button,a')].find(x=>x.textContent.trim()==='Sons');if(b)b.click()})()`);await sleep(1500);
 res.sons=await ev(audit);
 await ev(`(()=>{const k=[...document.querySelectorAll('#piano9 > *')].find(x=>/Sol/.test(x.textContent)&&/233/.test(x.textContent));if(k)k.dispatchEvent(new MouseEvent('click',{bubbles:true}))})()`);
 await sleep(3500);
 res.piano=await ev(audit);
 res.pianoLista=await ev(`(()=>{const l=document.getElementById('g9list');const rows=[...l.querySelectorAll('.g9row')];return{rows:rows.length,comImg:rows.filter(r=>r.querySelector('img')&&r.querySelector('img').naturalWidth>0).length,ini:rows.filter(r=>r.querySelector('.ini')).length,primeiras:rows.slice(0,3).map(r=>r.innerText.replace(/\\n/g,' | '))}})()`);
 await ev(`document.getElementById('g9list').scrollIntoView({block:'start'});window.scrollBy(0,-80)`);await sleep(600);
 await shot(`final-imagens-${label}-piano.png`);
 // Artistas: busca ARK e Pitty
 await ev(`(()=>{const b=[...document.querySelectorAll('button,a')].find(x=>x.textContent.trim()==='Artistas');if(b)b.click()})()`);await sleep(1500);
 res.artistas=await ev(audit);
 await ev(`(()=>{const i=document.getElementById('buscaVisual');if(i){i.value='ARK';i.dispatchEvent(new Event('input',{bubbles:true}))}})()`);await sleep(800);
 res.buscaArk=await ev(`(()=>{const b=document.getElementById('buscaResultados');return b?{texto:b.innerText.slice(0,200),imgs:[...b.querySelectorAll('img')].filter(x=>x.naturalWidth>0).length,ini:b.querySelectorAll('.ini').length}:null})()`);
 // Álbuns
 await ev(`(()=>{const b=[...document.querySelectorAll('button,a')].find(x=>x.textContent.trim()==='Álbuns');if(b)b.click()})()`);await sleep(2500);
 res.albuns=await ev(audit);
 await shot(`final-imagens-${label}-albuns.png`);
 console.log(label,JSON.stringify(res));
}
await cenario(1440,900,false,'desktop-escuro');
await cenario(1440,900,true,'desktop-claro');
await cenario(390,844,false,'mobile-escuro');
await cenario(390,844,true,'mobile-claro');
console.log('ERROS JS:',JSON.stringify(erros));
chrome.kill();process.exit(0);
