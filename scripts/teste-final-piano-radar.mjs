import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const URL=pathToFileURL(process.env.HOME+'/workspace/spotify-painel/cloudflare/index.html').href;
const PORT=9373, CHROME=process.env.HOME+'/.cache/puppeteer/chrome/linux-160.0.8195.19/chrome-linux64/chrome';
const chrome=spawn(CHROME,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required',`--remote-debugging-port=${PORT}`,'--window-size=1440,900','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let wsUrl; for(let i=0;i<50&&!wsUrl;i++){try{const j=await(await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();wsUrl=j.find(t=>t.type==='page')?.webSocketDebuggerUrl}catch{} if(!wsUrl)await sleep(200)}
const ws=new WebSocket(wsUrl); await new Promise(r=>ws.addEventListener('open',r,{once:true}));
let id=0;const pend=new Map();const erros=[];
ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&pend.has(m.id)){pend.get(m.id)(m);pend.delete(m.id)}if(m.method==='Runtime.exceptionThrown')erros.push(m.params.exceptionDetails?.exception?.description||'ex');if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')erros.push(m.params.args.map(a=>a.value||a.description).join(' '))});
const send=(method,params={})=>new Promise(r=>{const i=++id;pend.set(i,r);ws.send(JSON.stringify({id:i,method,params}))});
const ev=async expr=>{const m=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});if(m.result?.exceptionDetails)throw new Error(JSON.stringify(m.result.exceptionDetails));return m.result?.result?.value};
const shot=async nome=>{const m=await send('Page.captureScreenshot',{format:'png'});writeFileSync(process.env.HOME+'/workspace/spotify-painel/cloudflare/'+nome,Buffer.from(m.result.data,'base64'));console.log('shot',nome)};
await send('Page.enable');await send('Runtime.enable');
// instrumenta osciladores antes de qualquer clique
const instr=`(()=>{window.__osc=0;const AC=window.AudioContext;if(AC&&!AC.prototype.__patched){const orig=AC.prototype.createOscillator;AC.prototype.createOscillator=function(){window.__osc++;return orig.call(this)};AC.prototype.__patched=true}return 'ok'})()`;
async function cenario(w,h,claro,label){
 await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<600});
 await send('Page.navigate',{url:URL});await sleep(1800);await ev(instr);
 const isClaro=await ev(`document.body.classList.contains('claro')`);
 if(claro!==!!isClaro){await ev(`document.getElementById('btnTema')?.click()`);await sleep(500)}
 const base=await ev(`(()=>({claro:document.body.classList.contains('claro'),overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,positividade:document.body.innerText.includes('Positividade'),valence:/Valence/.test(document.body.innerText),horas:document.body.innerText.includes('1.883,2'),exemplo:document.body.innerText.includes('EXEMPLO'),tema:(()=>{const b=document.getElementById('btnTema');if(!b)return null;const r=b.getBoundingClientRect();return[w=>w,r.width,r.height,Math.round(r.top)]})()}))()`);
 // ícones topo + menu inferior
 const icones=await ev(`(()=>{const info=el=>{if(!el)return null;const r=el.getBoundingClientRect();const svg=el.querySelector('svg');const sr=svg?svg.getBoundingClientRect():null;return{w:Math.round(r.width),h:Math.round(r.height),top:Math.round(r.top),svg:svg?[Math.round(sr.width),Math.round(sr.height),Math.round(sr.left-r.left),Math.round(sr.top-r.top)]:null}};const nav=[...document.querySelectorAll('nav button, .tabbar button, [class*=tab] button')].filter(b=>b.offsetParent!==null).slice(0,6).map(b=>({t:b.textContent.trim().slice(0,12),...info(b)}));return{tema:info(document.getElementById('btnTema')),filtro:info(document.getElementById('btnFiltro')||document.querySelector('[aria-label*=Filtro],[aria-label*=filtro]')),nav}})()`);
 await ev(`(()=>{const b=[...document.querySelectorAll('button,a')].find(x=>x.textContent.trim()==='Sons');if(b)b.click()})()`);await sleep(1100);
 // RADAR Energia (sem som)
 const oscAntes=await ev(`window.__osc`);
 const radar=await ev(`(()=>{const t=[...document.querySelectorAll('#radar .gx-axislab')].find(x=>x.textContent==='Energia');if(!t)return{erro:'sem eixo'};t.dispatchEvent(new MouseEvent('click',{bubbles:true}));const l=document.getElementById('g5list');const rows=[...l.querySelectorAll('.g9row')];return{hidden:l.hidden,rows:rows.length,head:l.querySelector('.g9head')?.innerText?.replace(/\\n/g,' | '),first:rows[0]?.innerText?.replace(/\\n/g,' | '),href:rows[0]?.href}})()`);
 await sleep(400); const oscRadar=await ev(`window.__osc`);
 await ev(`document.getElementById('radar').scrollIntoView({block:'start'});window.scrollBy(0,-90)`);await sleep(400);
 await shot(`final-piano-radar-${label}-radar.png`);
 // PIANO Sol maior (com som)
 const piano=await ev(`(()=>{const keys=[...document.querySelectorAll('#piano9 > *')];const k=keys.find(x=>/Sol/.test(x.textContent)&&/233/.test(x.textContent))||keys.find(x=>x.textContent.trim().startsWith('Sol'));if(!k)return{erro:'sem tecla Sol',keys:keys.map(x=>x.textContent.trim()).slice(0,14)};k.dispatchEvent(new MouseEvent('click',{bubbles:true}));return{tecla:k.textContent.trim()}})()`);
 await sleep(600);
 const lista=await ev(`(()=>{const l=document.querySelector('#piano9')?.parentElement?.querySelector('.g9list')||[...document.querySelectorAll('.g9list')].find(x=>!x.hidden&&x.id!=='g5list');if(!l)return{erro:'sem lista piano'};const rows=[...l.querySelectorAll('.g9row')];return{id:l.id,hidden:l.hidden,rows:rows.length,head:l.querySelector('.g9head')?.innerText?.replace(/\\n/g,' | '),first:rows[0]?.innerText?.replace(/\\n/g,' | '),href:rows[0]?.href}})()`);
 const oscPiano=await ev(`window.__osc`);
 const overflow=await ev(`document.documentElement.scrollWidth-document.documentElement.clientWidth`);
 await ev(`document.getElementById('piano9').scrollIntoView({block:'start'});window.scrollBy(0,-90)`);await sleep(400);
 await shot(`final-piano-radar-${label}-piano.png`);
 console.log(label,JSON.stringify({base,icones,radar,oscAntes,oscRadar,piano,lista,oscPiano,overflow}));
}
await cenario(1440,900,false,'desktop-escuro');
await cenario(1440,900,true,'desktop-claro');
await cenario(390,844,false,'mobile-escuro');
await cenario(390,844,true,'mobile-claro');
console.log('ERROS JS:',JSON.stringify(erros));
chrome.kill();process.exit(0);
