#!/usr/bin/env node
/* Screenshots + checagens do EXEMPLO modo claro via CDP. */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const URL = pathToFileURL(process.env.HOME + '/workspace/spotify-painel/cloudflare/index.html').href;
const PORT = 9347;
const CHROME = process.env.HOME +
  '/.cache/puppeteer/chrome/linux-160.0.8195.19/chrome-linux64/chrome';
const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
  `--remote-debugging-port=${PORT}`, '--window-size=1440,900',
  'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));

let wsUrl;
for (let i = 0; i < 50 && !wsUrl; i++) {
  try {
    const j = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
    wsUrl = j.find(t => t.type === 'page')?.webSocketDebuggerUrl;
  } catch {}
  if (!wsUrl) await sleep(200);
}
const ws = new WebSocket(wsUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let id = 0; const pend = new Map(); const erros = [];
ws.addEventListener('message', e => {
  const m = JSON.parse(e.data);
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown')
    erros.push(m.params.exceptionDetails?.exception?.description || 'exception');
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error')
    erros.push(m.params.args.map(a => a.value || a.description).join(' '));
});
const send = (method, params = {}) => new Promise(r => {
  const i = ++id; pend.set(i, r);
  ws.send(JSON.stringify({ id: i, method, params }));
});
const ev = async expr => {
  const m = await send('Runtime.evaluate',
    { expression: expr, returnByValue: true, awaitPromise: true });
  if (m.result?.exceptionDetails) throw new Error(JSON.stringify(m.result.exceptionDetails));
  return m.result?.result?.value;
};
const shot = async nome => {
  const m = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(process.env.HOME + '/workspace/spotify-painel/cloudflare/' + nome, Buffer.from(m.result.data, 'base64'));
  console.log('screenshot:', nome);
};
const estado = () => ev(`(() => ({
  claro: document.body.classList.contains('claro'),
  bg: getComputedStyle(document.body).backgroundColor,
  overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  chave: document.getElementById('btnTema')?.innerHTML.slice(0,40),
  aria: document.getElementById('btnTema')?.getAttribute('aria-label'),
  salvo: localStorage.getItem('painel-spotify-tema'),
  positividade: document.body.innerText.includes('Positividade'),
  valenceVisivel: document.body.innerText.includes('Valence'),
  horas: document.body.innerText.includes('1.883,2'),
  aba: document.querySelector('nav.tabs button.on')?.textContent.trim()
}))()`);
const aba = nome => ev(`[...document.querySelectorAll('nav.tabs button')]
  .find(b => b.textContent.includes('${nome}')).click()`);
const aquece = async () => {  // dispara animações de entrada
  await ev('window.scrollTo(0, 1400)'); await sleep(1400);
  await ev('window.scrollTo(0, 0)'); await sleep(900);
};

await send('Page.enable'); await send('Runtime.enable');

/* --- desktop: escuro (padrão) -> claro --- */
await send('Emulation.setDeviceMetricsOverride',
  { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: URL });
await sleep(1500);
await ev(`localStorage.removeItem('painel-spotify-tema');localStorage.removeItem('painel-spotify-sidebar')`);
await send('Page.navigate', { url: URL });
await sleep(2200);
console.log('desktop padrao:', JSON.stringify(await estado()));
await aquece();
await shot('final-quadros-escuro-desktop.png');
await ev(`document.getElementById('btnTema').click()`);
await sleep(900);
console.log('desktop claro:', JSON.stringify(await estado()));
await shot('final-quadros-desktop-inicio.png');
await aba('Sons'); await sleep(1800); await aquece();
console.log('desktop sons claro:', JSON.stringify(await estado()));
await shot('final-quadros-desktop-sons.png');
/* volta ao escuro e confere restauração */
await ev(`document.getElementById('btnTema').click()`);
await sleep(700);
console.log('desktop volta escuro:', JSON.stringify(await estado()));
/* claro de novo + reload = preferência lembrada */
await ev(`document.getElementById('btnTema').click()`);
await sleep(500);
await send('Page.navigate', { url: URL });
await sleep(2200);
console.log('desktop apos reload (lembrado):', JSON.stringify(await estado()));

/* --- mobile claro (preferência já salva) --- */
await send('Emulation.setDeviceMetricsOverride',
  { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send('Page.navigate', { url: URL });
await sleep(2200); await aquece();
console.log('mobile inicio claro:', JSON.stringify(await estado()));
await shot('final-mobile-escuro-inicio.png');
await ev(`document.getElementById('btnTema').click()`); await sleep(800);
console.log('mobile inicio claro2:', JSON.stringify(await estado()));
await shot('final-mobile-claro-inicio.png');
await aba('Artistas'); await sleep(1800); await aquece();
console.log('mobile artistas claro:', JSON.stringify(await estado()));
await shot('final-quadros-mobile-artistas.png');

console.log('filtro:', JSON.stringify(await ev(`(()=>{document.getElementById('btnFiltro')?.click(); return {clicado:!!document.getElementById('btnFiltro'), sheet:document.body.innerText.includes('Filtros')}})()`)));
console.log('erros JS:', erros.length ? erros : 'nenhum');
ws.close(); chrome.kill();
