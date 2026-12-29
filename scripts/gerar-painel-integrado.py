#!/usr/bin/env python3
"""Integra exemplos 1-8 aprovados (imagens/relevância/bolhas/detalhes/cartão/
maré/busca/Wrapped) ao Painel Spotify, a partir do backup v2.
Saída: cloudflare/index.html (arquivo único). Não faz deploy."""
import json, os, re, io, base64, hashlib, unicodedata, collections
from PIL import Image

BASE = os.path.expanduser('~/workspace/spotify-painel')
CF = os.path.join(BASE, 'cloudflare')
SRC = os.path.join(CF, 'index-anterior-2026-12-23-v2.html')
OUT = os.path.join(CF, 'index.html')
EXDIR = os.path.join(BASE, 'exemplo-imagens-relevancia')

def norm(s):
    s = unicodedata.normalize('NFKD', str(s or '')).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', ' ', s).strip()

def opt_uri(raw, size, q):
    im = Image.open(io.BytesIO(raw)).convert('RGB')
    im.thumbnail((size, size))
    buf = io.BytesIO()
    im.save(buf, 'JPEG', quality=q, optimize=True, progressive=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode()

html = open(SRC, encoding='utf-8').read()
m = re.search(r'<script>var P=(\{.*\});?\s*</script>', html, re.S)
assert m, 'payload P não encontrado'
P = json.loads(m.group(1))
head_css_body = html[:m.start()]
code = html[m.end():]  # <script>...app...</script></body></html>

# ---------- gêneros unificados 92/92 ----------
uni = json.load(open(os.path.join(BASE, 'artistas-generos-unificado-2026.json')))
assert len(uni['artistas']) == 92
genre_by_name = {a['artista']: a for a in uni['artistas']}
P['INFO'] = uni['artistas']

# ---------- dados do exemplo com gêneros completos ----------
dados = json.load(open(os.path.join(EXDIR, 'dados-exemplo.json')))
for a in dados['artistas']:
    g = genre_by_name[a['artista']]
    a['genero'] = g['genero_macro']
    a['subgeneros'] = g['subgeneros']
for t in dados['faixas']:
    g = genre_by_name.get(t['artista'])
    t['genero_artista'] = g['genero_macro'] if g else None
for al in dados['albuns']:
    g = genre_by_name.get(al['artista'])
    al['genero_artista'] = g['genero_macro'] if g else None
ROT = {'rock':'Rock','jazz':'Jazz','mpb':'MPB','metal':'Metal','funk/soul':'Funk/soul',
       'reggae/dub':'Reggae/dub','eletrônico':'Eletrônico','hip-hop/rap':'Hip-hop/rap',
       'samba/pagode':'Samba/pagode','outro':'Outro'}
generos = []
for gname in ROT:
    arts = [a for a in dados['artistas'] if a['genero'] == gname]
    if not arts:
        continue
    subs = collections.Counter(s for a in arts for s in (a['subgeneros'] or []))
    generos.append({
        'genero': gname, 'rotulo': ROT[gname], 'n_artistas': len(arts),
        'minutos_2026': round(sum(a['minutos_2026'] for a in arts), 1),
        'plays_2026': sum(a['plays_2026'] for a in arts),
        'faixas_nas_playlists': sum(a['faixas_nas_playlists'] or 0 for a in arts),
        'subgeneros_frequentes': [s for s, _ in subs.most_common(8)],
    })
generos.sort(key=lambda g: -g['minutos_2026'])
P['EX'] = {
    'meta': {'periodo_2026': dados['meta']['periodo_2026'],
             'plays_2026_total': dados['meta']['plays_2026_total'],
             'horas_2026_total': dados['meta']['horas_2026_total'],
             'meses': dados['meta']['meses'],
             'cobertura': {'artistas': 92, 'com_genero': 92, 'com_bio': 20,
                           'com_ouvintes': sum(1 for a in dados['artistas'] if a['ouvintes_mensais']),
                           'faixas': len(dados['faixas']), 'albuns': len(dados['albuns'])}},
    'artistas': dados['artistas'], 'faixas': dados['faixas'],
    'albuns': dados['albuns'], 'generos': generos,
}
print('gêneros:', [(g['genero'], g['n_artistas'], g['minutos_2026']) for g in generos])

# ---------- imagens validadas otimizadas (dedupe por conteúdo) ----------
prov = json.load(open(os.path.join(EXDIR, 'proveniencia-imagens.json')))
imgsrc, img2, seen = [], {}, {}
for it in prov['itens']:
    if it.get('status') != 'ok' or not it.get('arquivo_local'):
        continue
    raw = open(os.path.join(EXDIR, it['arquivo_local']), 'rb').read()
    h = hashlib.md5(raw).hexdigest()
    if h not in seen:
        seen[h] = len(imgsrc)
        imgsrc.append(opt_uri(raw, 256, 72))
    if it['tipo'] == 'artista':
        key = 'a|' + norm(it['nome'])
    elif it['tipo'] == 'faixa':
        key = 't|' + norm(it['nome']) + '|' + norm(it['artista'])
    else:
        key = 'al|' + norm(it['nome']) + '|' + norm(it['artista'])
    img2[key] = [seen[h], it.get('fonte') or 'imagem validada']
P['IMGSRC'] = imgsrc
P['IMG2'] = img2
print('imagens validadas:', len(img2), 'arquivos únicos embutidos:', len(imgsrc))

# imagens antigas: manter capas de faixa da biblioteca (160px) e só o que
# não estiver coberto pelas validadas (artista/álbum por nome)
artist_name_by_id = {a[6]: a[0] for a in P['DATA']['artists'] if a[6]}
album_name_by_id = {a[0]: (a[1], a[2]) for a in P['DATA']['albums']}
kept = {}
for k, v in P['DATA']['images'].items():
    kind, _, ident = k.partition(':')
    if kind == 'artist' and ('a|' + norm(artist_name_by_id.get(ident, ''))) in img2:
        continue
    if kind == 'album':
        nm = album_name_by_id.get(ident, ('', ''))
        if ('al|' + norm(nm[0]) + '|' + norm(nm[1])) in img2:
            continue
    raw = base64.b64decode(v.split(',', 1)[1])
    kept[k] = opt_uri(raw, 160 if kind == 'track' else 192, 70)
P['DATA']['images'] = kept
print('imagens antigas mantidas otimizadas:', len(kept),
      collections.Counter(k.split(':')[0] for k in kept))

payload = '<script>var P=' + json.dumps(P, ensure_ascii=False, separators=(',', ':')) + ';</script>'

# ---------- CSS novo ----------
CSS_NOVO = r'''
/* ===== integração exemplos 1–8 (23/12/2026) ===== */
.heroimg{width:100%;aspect-ratio:1.35;object-fit:cover;border-radius:20px;background:#1e1e1e;display:block}
.ini.heroimg{display:flex;align-items:center;justify-content:center;font-size:64px}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:14px 0}
.stats div{background:var(--card2);border-radius:14px;padding:11px;min-width:0}
.stats b{display:block;font-size:16.5px;overflow-wrap:anywhere}
.stats span{color:var(--mut);font-size:11.5px;line-height:1.3;display:block}
.formula{background:#0d2415;border:1px solid #1d5c34;border-radius:14px;padding:12px 13px;font-size:13px;line-height:1.55;margin-top:12px}
.orbit{position:relative;height:430px;background:radial-gradient(circle at 50% 48%,#14301d 0,#0d120e 38%,#0a0a0a 74%);border:1px solid var(--line);border-radius:20px;overflow:hidden}
.orbit:before,.orbit:after{content:"";position:absolute;border:1px solid #ffffff14;border-radius:50%;left:50%;top:50%;transform:translate(-50%,-50%)}
.orbit:before{width:270px;height:270px}.orbit:after{width:150px;height:150px}
.orb{position:absolute;transform:translate(-50%,-50%);border:2px solid #1db95499;border-radius:50%;padding:0;background:#111;overflow:hidden;cursor:pointer;transition:left .9s cubic-bezier(.22,1,.36,1),top .9s cubic-bezier(.22,1,.36,1),width .9s,height .9s}
.orb img{width:100%;height:100%;object-fit:cover;display:block}
.orb .ini{width:100%;height:100%;font-size:15px}
.orb span.lab{position:absolute;left:50%;bottom:3px;transform:translateX(-50%);font-size:9.5px;font-weight:800;white-space:nowrap;background:#000b;color:#fff;padding:2px 6px;border-radius:99px;max-width:96%;overflow:hidden;text-overflow:ellipsis}
.orb.top{border-color:#f5c518;box-shadow:0 0 30px #f5c51855;z-index:5}
.clearbtn{width:100%;border:1px solid #2c5c3a;background:#10251a;color:#b9f5ca;border-radius:14px;padding:12px;font:inherit;font-weight:750;cursor:pointer;min-height:48px;margin-top:10px}
.chiprow{display:flex;gap:7px;overflow-x:auto;padding:2px 0 10px;scrollbar-width:none}
.chiprow button{white-space:nowrap;border:1px solid var(--line);background:var(--card2);color:var(--txt);border-radius:99px;padding:9px 13px;font:inherit;font-weight:650;cursor:pointer;min-height:44px}
.chiprow button.on{background:var(--grn);color:#04150a;border-color:var(--grn)}
.months{display:flex;align-items:flex-end;gap:4px;height:118px;margin-top:8px}
.months div{flex:1;display:flex;flex-direction:column;align-items:center;gap:5px;height:100%;justify-content:flex-end;min-width:0}
.months i{width:100%;min-height:3px;background:linear-gradient(180deg,#d8f34e,var(--grn));border-radius:6px 6px 2px 2px;transition:height .8s}
.months span{font-size:10px;color:var(--mut)}
.poster{position:relative;border-radius:22px;overflow:hidden;min-height:440px;background:#0d2415}
.poster img.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.75;animation:posterzoom 9s ease-in-out infinite alternate}
@keyframes posterzoom{from{transform:scale(1)}to{transform:scale(1.1)}}
.poster .shade{position:absolute;inset:0;background:linear-gradient(180deg,transparent 22%,#000e 80%)}
.poster .txt{position:absolute;left:18px;right:18px;bottom:18px}
.poster .lab{color:var(--grn2);font-weight:800;letter-spacing:.07em;font-size:12px;text-transform:uppercase}
.poster .big{font-size:40px;font-weight:900;line-height:1.02;margin:4px 0;overflow-wrap:anywhere}
.poster .huge{font-size:52px;color:var(--grn2);font-weight:900;line-height:1.05}
.wrapped{background:linear-gradient(145deg,#12351f,#07130b 55%,#2b2100);border:1px solid #1d5c34;border-radius:22px;padding:20px;position:relative;overflow:hidden;margin-bottom:14px}
.wrapped:after{content:"";position:absolute;width:230px;height:230px;border:32px solid #1ed76022;border-radius:50%;right:-90px;top:-90px;animation:wpulse 3s ease-in-out infinite;pointer-events:none}
@keyframes wpulse{50%{transform:scale(1.08)}}
.wrapped .lab{color:var(--grn2);font-weight:800;letter-spacing:.07em;font-size:12px}
.wrapped .huge{font-size:56px;font-weight:900;color:var(--grn2);line-height:1.05}
.wrapped p{line-height:1.6;margin:10px 0}
.comp{margin:10px 0}.comp .cl{display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px;gap:8px}
.comp .bar{height:8px;margin-top:0}
.gx-bub.on{outline:3px solid #fff;z-index:3}
.seg.four button{font-size:12.5px;padding:11px 2px}
@media (prefers-reduced-motion:reduce){.poster img.bg,.wrapped:after{animation:none!important}.orb,.months i{transition:none!important}}
'''
assert '</style>' in head_css_body
head_css_body = head_css_body.replace('</style>', CSS_NOVO + '</style>', 1)
head_css_body = head_css_body.replace('por gênero, temas, influência e sentimento',
                                      'por gênero, temas, relevância e sentimento')
# corpo: textos sobre dados/fontes atualizados
head_css_body = head_css_body.replace(
    'Os gráficos de 2026 usam o histórico oficial; os de gênero, sentimento, tonalidade e temas usam a biblioteca/playlists e o ReccoBeats — a fonte está rotulada em cada cartão.',
    'Os gráficos de 2026 usam o histórico oficial; os de gênero, sentimento, tonalidade e temas usam a biblioteca/playlists e o ReccoBeats — a fonte está rotulada em cada cartão. Gênero pesquisado para os 92 artistas do recorte (92/92, com fontes); relevância é score relativo ao recorte (40% minutos + 25% plays + 20% presença nas playlists + 15% ouvintes mensais, escala logarítmica; sem ouvintes, o peso é redistribuído e marcado “parcial”). Fotos e capas são imagens reais validadas por correspondência exata (123/124 no universo principal); homônimo ou dúvida fica com iniciais — nunca foto errada (ARK segue sem imagem validada).')
head_css_body = head_css_body.replace(
    'Fontes: histórico ampliado do Spotify (conta da Pessoa Exemplo), biblioteca/playlists de 15/12/2026 e ReccoBeats.',
    'Fontes: histórico ampliado do Spotify (conta da Pessoa Exemplo), biblioteca/playlists de 15/12/2026, ReccoBeats, gênero/bio pesquisados com fontes e imagens validadas (Spotify/Deezer/Wikipedia por correspondência exata).')

# ---------- patches no JS ----------
def rep(old, new, n=1):
    global code
    assert old in code, 'trecho não encontrado: ' + old[:90]
    code = code.replace(old, new, n)

def replace_func(name, newtext):
    global code
    start = code.index('\nfunction ' + name + '(') + 1
    m2 = re.search(r'\n(function |var [A-Z_]+=)', code[start + 10:])
    assert m2, name
    nxt = start + 10 + m2.start()
    code = code[:start] + newtext.rstrip() + '\n' + code[nxt + 1:]

rep('var DATA=P.DATA,INFO=P.INFO,TEMAS=P.TEMAS,CRED=P.CRED,H=P.HIST,IMG=DATA.images;',
    'var DATA=P.DATA,INFO=P.INFO,TEMAS=P.TEMAS,CRED=P.CRED,H=P.HIST,IMG=DATA.images,EX=P.EX,IMG2=P.IMG2,IMGSRC=P.IMGSRC;')
rep('eletronico:"Eletrônico"', '"eletrônico":"Eletrônico"')
rep('var state={tab:"inicio",capas:"todos",genre:"todos",q:""};',
    'var state={tab:"inicio",capas:"todos",genre:"todos",q:"",crit:"score",cardCrit:"minutos",gbolha:null,tide:null};')

# helpers de imagem/dados do recorte (substituem artistImg simples)
rep('''function artistImg(name){var a=artistByName[name];return a?img("artist",a[6]):null}''',
    r'''function norm(s){return String(s||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim()}
function imgEntry(key){var e=IMG2[key];return e?{src:IMGSRC[e[0]],fonte:e[1]}:null}
function artistEntry(name){return imgEntry("a|"+norm(name))}
function trackEntry(faixa,artista){return imgEntry("t|"+norm(faixa)+"|"+norm(artista))}
function albumEntry(album,artista){return imgEntry("al|"+norm(album)+"|"+norm(artista))}
function artistImg(name){var e=artistEntry(name);if(e)return e.src;var a=artistByName[name];return a?img("artist",a[6]):null}
var exByName={},exTrackByUri={};
EX.artistas.forEach(function(a){exByName[a.artista]=a});
EX.faixas.forEach(function(t){if(t.uri)exTrackByUri[t.uri]=t});
function coverImg(faixa,artista,sq){var e=trackEntry(faixa,artista);var s=e?e.src:artistImg(artista);
 return s?'<img class="ava'+(sq?" sq":"")+'" src="'+s+'" alt="" loading="lazy">':ini(faixa,sq)}
function albumCoverImg(album,artista,sq){var e=albumEntry(album,artista);var s=e?e.src:artistImg(artista);
 return s?'<img class="ava'+(sq?" sq":"")+'" src="'+s+'" alt="" loading="lazy">':ini(album,sq)}
function rankImg(x,kind){if(kind==="track")return coverImg(x.faixa,x.artista,true);
 if(kind==="album2026")return albumCoverImg(x.album,x.artista,true);return ava(x.artista,true)}''')
rep("ava(x.artista,true)+", "rankImg(x,clickFn)+")
rep("var name=x.artista||x.faixa||x.album;",
    'var name=clickFn==="track"?x.faixa:clickFn==="album2026"?x.album:x.artista;')

# capas em destaque: texto com cobertura nova
code = code.replace('Rock e jazz da sua biblioteca. Toque para abrir a ficha do artista.',
                    'Rock, metal e jazz do recorte de 92 artistas, com foto real validada. Toque para abrir a ficha do artista.')
code = code.replace('Fonte: biblioteca/playlists de 15/12/2026; gênero predominante pesquisado.',
                    'Fonte: gênero predominante pesquisado dos 92 artistas do recorte (92/92, com fontes); imagens validadas por correspondência exata.')
# lista de faixas da biblioteca: capa exata ou foto do artista
code = code.replace(
    """tracks.map(function(t){var s=img("track",t[5]);
   return '<button class="row" data-track="'+esc(t[5])+'">'+(s?'<img class="ava sq" src="'+s+'" alt="">':ini(t[0],true))+""",
    """tracks.map(function(t){var s=img("track",t[5])||(trackEntry(t[0],t[1])||{}).src||artistImg(t[1]);
   return '<button class="row" data-track="'+esc(t[5])+'">'+(s?'<img class="ava sq" src="'+s+'" alt="" loading="lazy">':ini(t[0],true))+""")

JS_NOVO = r'''
/* ===== integração exemplos 1–8: cartão, constelação, bolhas-filtro,
   maré, busca visual e fichas ricas (23/12/2026) ===== */
function critVal(a,crit){return crit==="score"?a.relevancia.score:(a[crit]||0)}
function exRowArtist(a,metric,unit,sub,max){
 return '<button class="row" data-artist="'+esc(a.artista)+'">'+ava(a.artista)+
 '<span class="mid"><span class="t">'+esc(a.artista)+'</span><span class="s">'+esc(sub)+'</span>'+
 '<span class="bar"><i style="width:'+Math.max(3,metric/(max||1)*100)+'%"></i></span></span>'+
 '<span class="num"><b>'+fmt1(metric)+'</b><span>'+unit+'</span></span></button>'}
function exRowTrack(t){
 return '<button class="row" data-trackname="'+esc(t.faixa)+'" data-trackartist="'+esc(t.artista)+'">'+
 coverImg(t.faixa,t.artista,true)+
 '<span class="mid"><span class="t">'+esc(t.faixa)+'</span><span class="s">'+esc(t.artista)+(t.album?" · "+esc(t.album):"")+'</span></span>'+
 '<span class="num"><b>'+fmt(t.plays_2026)+'</b><span>plays · '+fmt1(t.minutos_2026)+' min</span></span></button>'}
function exRowAlbum(al){
 return '<button class="row" data-albumname="'+esc(al.album)+'" data-albumartist="'+esc(al.artista)+'">'+
 albumCoverImg(al.album,al.artista,true)+
 '<span class="mid"><span class="t">'+esc(al.album)+'</span><span class="s">'+esc(al.artista)+(al.salvo?" · álbum salvo":"")+'</span></span>'+
 '<span class="num"><b>'+fmt1(al.minutos_2026)+'</b><span>min · '+fmt(al.plays_2026)+' plays</span></span></button>'}
function bindClicks(root){
 root=root||document;
 root.querySelectorAll("[data-artist]").forEach(function(b){b.onclick=function(){fichaArtista(b.dataset.artist)}});
 root.querySelectorAll("[data-album]").forEach(function(b){b.onclick=function(){fichaAlbum(b.dataset.album)}});
 root.querySelectorAll("[data-track]").forEach(function(b){b.onclick=function(){fichaFaixa(b.dataset.track)}});
 root.querySelectorAll("[data-trackname]").forEach(function(b){b.onclick=function(){fichaFaixaNome(b.dataset.trackname,b.dataset.trackartist)}});
 root.querySelectorAll("[data-albumname]").forEach(function(b){b.onclick=function(){fichaAlbumNome(b.dataset.albumname,b.dataset.albumartist)}});
 root.querySelectorAll("[data-goto]").forEach(function(b){b.onclick=function(){state.tab=b.dataset.goto;closeSheet();render();window.scrollTo(0,0)}});
}
/* --- cartão do artista do ano (exemplo 5) --- */
function cardWinner(){
 var k=state.cardCrit;
 var a=EX.artistas.slice().sort(function(x,y){
  return (k==="relevancia"?y.relevancia.score:y[k+"_2026"])-(k==="relevancia"?x.relevancia.score:x[k+"_2026"])} )[0];
 return a}
function renderCard(){
 var box=document.getElementById("artistCard");if(!box)return;
 var a=cardWinner(),k=state.cardCrit;
 var lab=k==="minutos"?"Artista do ano · mais minutos":k==="plays"?"Artista do ano · mais plays":"Artista do ano · maior relevância";
 var val=k==="minutos"?fmt1(a.minutos_2026)+" min":k==="plays"?fmt(a.plays_2026)+" plays":fmt1(a.relevancia.score)+" / 100";
 var s=artistImg(a.artista);
 box.innerHTML='<div class="poster">'+(s?'<img class="bg" src="'+s+'" alt="">':"")+'<div class="shade"></div><div class="txt">'+
  '<div class="lab">'+lab+'</div><div class="big">'+esc(a.artista)+'</div><div class="huge">'+val+'</div>'+
  '<p>'+fmt(a.plays_2026)+' plays · '+fmt1(a.minutos_2026)+' minutos em 2026'+(a.genero?" · "+esc(GENRE[a.genero]||a.genero):"")+'</p>'+
  '<button class="clearbtn" data-artist="'+esc(a.artista)+'">Ver ficha completa</button></div></div>';
 document.querySelectorAll("[data-cardcrit]").forEach(function(b){
  b.classList.toggle("on",b.dataset.cardcrit===k);
  b.onclick=function(){state.cardCrit=b.dataset.cardcrit;renderCard()}});
 bindClicks(box);
}
/* --- constelação de relevância (exemplo 2) --- */
function renderOrbit(){
 var box=document.getElementById("orbit");if(!box)return;
 var crit=state.crit;
 var list=EX.artistas.filter(function(a){return critVal(a,crit)>0})
  .sort(function(x,y){return critVal(y,crit)-critVal(x,crit)}).slice(0,18);
 var max=critVal(list[0],crit);
 box.innerHTML=list.map(function(a,i){
  var ang=i*2.39996,rad=i===0?0:52+Math.sqrt(i)*30;
  var x=Math.min(88,Math.max(12,50+Math.cos(ang)*rad/3.4));
  var y=Math.min(90,Math.max(10,50+Math.sin(ang)*rad/4.3));
  var size=Math.round(40+50*Math.sqrt(critVal(a,crit)/max));
  var s=artistImg(a.artista);
  var v=crit==="score"?fmt1(a.relevancia.score):crit==="ouvintes_mensais"?fmt(a.ouvintes_mensais):fmt1(critVal(a,crit));
  return '<button class="orb'+(i===0?" top":"")+'" data-artist="'+esc(a.artista)+'" title="'+esc(a.artista)+": "+v+
   '" aria-label="'+esc(a.artista)+", "+v+'" style="left:'+x+'%;top:'+y+'%;width:'+size+'px;height:'+size+'px;z-index:'+(20-i)+'">'+
   (s?'<img src="'+s+'" alt="">':ini(a.artista))+'<span class="lab">'+esc(a.artista.split(" ")[0])+'</span></button>'}).join("");
 document.querySelectorAll("[data-crit]").forEach(function(b){
  b.classList.toggle("on",b.dataset.crit===crit);
  b.onclick=function(){state.crit=b.dataset.crit;renderOrbit()}});
 var det=document.getElementById("orbitDet");
 if(det){var t=list[0];
  det.innerHTML="<span><b>"+esc(t.artista)+"</b> lidera em "+(crit==="score"?"relevância ("+fmt1(t.relevancia.score)+"/100)":crit==="minutos_2026"?"minutos ("+fmt1(t.minutos_2026)+" min)":crit==="plays_2026"?"plays ("+fmt(t.plays_2026)+")":"audiência ("+fmt(t.ouvintes_mensais)+" ouvintes/mês)")+". Toque numa foto para a ficha.</span>"}
 bindClicks(box);
}
/* --- bolhas de gêneros filtrando de verdade (exemplo 3, gráfico 8) --- */
function renderGenreResults(){
 var box=document.getElementById("genreResults");if(!box)return;
 var g=state.gbolha;
 if(!g){
  var top=EX.artistas.slice().sort(function(x,y){return y.minutos_2026-x.minutos_2026}).slice(0,5);
  box.innerHTML='<h3 style="margin-top:14px">Destaques sem filtro</h3>'+
   top.map(function(a){return exRowArtist(a,a.minutos_2026,"min em 2026",fmt(a.plays_2026)+" plays · "+(GENRE[a.genero]||a.genero),top[0].minutos_2026)}).join("");
 }else{
  var ga=EX.artistas.filter(function(a){return a.genero===g}).sort(function(x,y){return y.minutos_2026-x.minutos_2026});
  var gt=EX.faixas.filter(function(t){return t.genero_artista===g}).sort(function(x,y){return y.plays_2026-x.plays_2026});
  var gal=EX.albuns.filter(function(al){return al.genero_artista===g}).sort(function(x,y){return y.minutos_2026-x.minutos_2026});
  var info=EX.generos.filter(function(x){return x.genero===g})[0]||{};
  box.innerHTML='<h3 style="margin-top:14px">'+esc(GENRE[g]||g)+' · '+ga.length+' artistas · '+fmt1(info.minutos_2026||0)+' min em 2026</h3>'+
   (info.subgeneros_frequentes&&info.subgeneros_frequentes.length?'<p class="hint">Subgêneros frequentes: '+esc(info.subgeneros_frequentes.join(", "))+'</p>':"")+
   ga.slice(0,8).map(function(a){return exRowArtist(a,a.minutos_2026,"min em 2026",fmt(a.plays_2026)+" plays"+(a.subgeneros&&a.subgeneros.length?" · "+a.subgeneros.slice(0,2).join(", "):""),ga[0]?ga[0].minutos_2026:1)}).join("")+
   '<h3 style="margin-top:14px">Faixas de '+esc(GENRE[g]||g)+'</h3>'+
   (gt.length?gt.slice(0,5).map(exRowTrack).join(""):'<p class="hint">Sem faixa deste gênero no recorte principal (48 faixas).</p>')+
   '<h3 style="margin-top:14px">Álbuns de '+esc(GENRE[g]||g)+'</h3>'+
   (gal.length?gal.slice(0,5).map(exRowAlbum).join(""):'<p class="hint">Sem álbum deste gênero no recorte principal (39 álbuns).</p>');
 }
 bindClicks(box);
}
function initG8(){
 var el=document.getElementById("bubbles");if(!el)return;
 var det=document.getElementById("g8det");
 var colors={rock:"#1ed760",mpb:"#f5c518","funk/soul":"#4a9eff",jazz:"#b388ff","reggae/dub":"#2dd4bf",metal:"#ff6b6b","hip-hop/rap":"#e879f9","eletrônico":"#ff9f43","samba/pagode":"#a3e635",outro:"#9e9e9e"};
 var pos=[[20,4],[58,0],[84,16],[34,30],[70,40],[12,52],[46,58],[82,62],[26,78],[62,82]];
 var maxMin=Math.max.apply(null,EX.generos.map(function(g){return g.minutos_2026}));
 EX.generos.forEach(function(g,i){
  var size=Math.round(58+74*Math.sqrt((g.minutos_2026||0)/maxMin));
  size=Math.max(58,Math.min(132,size));
  var b=gxEl("button","gx-bub"+(state.gbolha===g.genero?" on":state.gbolha?" dim":""),
   esc(g.rotulo)+"<small>"+g.n_artistas+" artista"+(g.n_artistas>1?"s":"")+"</small>");
  b.dataset.genre=g.genero;
  b.style.cssText="left:"+pos[i][0]+"%;top:"+pos[i][1]+"%;width:"+size+"px;height:"+size+"px;background:"+colors[g.genero]+
   ";font-size:"+(size>110?15:size>85?13:g.rotulo.length>10?9:10.5)+"px;padding:4px;animation-delay:"+(i*.35)+"s;transform:translate(-50%,0) scale(0)";
  b.onclick=function(){
   state.gbolha=(state.gbolha===g.genero?null:g.genero);
   el.querySelectorAll(".gx-bub").forEach(function(x){
    x.classList.toggle("on",x.dataset.genre===state.gbolha);
    x.classList.toggle("dim",!!state.gbolha&&x.dataset.genre!==state.gbolha)});
   det.innerHTML=state.gbolha?"<span>Filtrando <b>"+esc(g.rotulo)+"</b>: "+g.n_artistas+" artistas, "+fmt1(g.minutos_2026)+" minutos e "+fmt(g.plays_2026)+" plays em 2026. Toque de novo ou limpe o filtro.</span>"
    :"<span>Sem filtro. Toque numa bolha para filtrar artistas, faixas e álbuns.</span>";
   renderGenreResults();
  };
  b._i=i;el.appendChild(b);
 });
 gxAnimate("g8",el,function(p,first){
  if(p>0&&p<1)return;
  el.querySelectorAll(".gx-bub").forEach(function(b){
   var show=function(){b.style.transform="translate(-50%,0) scale(1)"};
   if(first&&!REDUCED)setTimeout(show,b._i*110);else show()});
 });
 var limpar=document.getElementById("limparGenero");
 if(limpar)limpar.onclick=function(){
  state.gbolha=null;
  el.querySelectorAll(".gx-bub").forEach(function(x){x.classList.remove("on","dim")});
  det.innerHTML="<span>Sem filtro. Toque numa bolha para filtrar artistas, faixas e álbuns.</span>";
  renderGenreResults()};
 det.innerHTML=state.gbolha?"<span>Filtrando <b>"+esc(GENRE[state.gbolha]||state.gbolha)+"</b>.</span>"
  :"<span><b>Rock</b> lidera em minutos, mas os 92 artistas se espalham por 10 gêneros. Toque numa bolha: o filtro é de verdade.</span>";
 renderGenreResults();
}
/* --- maré mensal do artista (exemplo 6) --- */
function tideHtml(a){
 var max=Math.max.apply(null,a.minutos_por_mes_2026.concat([1]));
 var pico=a.minutos_por_mes_2026.indexOf(Math.max.apply(null,a.minutos_por_mes_2026));
 return '<div class="months">'+a.minutos_por_mes_2026.map(function(v,i){
  return '<div title="'+MESES[i]+": "+fmt1(v)+' min"><i style="height:'+Math.max(3,v/max*92)+'%"></i><span>'+MESES[i]+"</span></div>"}).join("")+"</div>"+
 '<p class="hint" style="margin-top:8px">Pico em <b>'+MESN[pico].toLowerCase()+"</b>: "+fmt1(a.minutos_por_mes_2026[pico])+" minutos.</p>"}
function renderTide(){
 var box=document.getElementById("tide");if(!box)return;
 var top=EX.artistas.slice().sort(function(x,y){return y.minutos_2026-x.minutos_2026}).slice(0,8);
 if(!state.tide||!exByName[state.tide])state.tide=top[0].artista;
 var a=exByName[state.tide];
 document.querySelectorAll("[data-tide]").forEach(function(b){
  b.classList.toggle("on",b.dataset.tide===state.tide);
  b.onclick=function(){state.tide=b.dataset.tide;renderTide()}});
 box.innerHTML='<button class="row" data-artist="'+esc(a.artista)+'">'+ava(a.artista)+
  '<span class="mid"><span class="t">'+esc(a.artista)+'</span><span class="s">toque para a ficha completa</span></span>'+
  '<span class="num"><b>'+fmt1(a.minutos_2026)+'</b><span>min no ano</span></span></button>'+tideHtml(a);
 bindClicks(box);
}
/* --- busca visual instantânea (exemplo 7) --- */
function renderSearch(q){
 var box=document.getElementById("buscaResultados");if(!box)return;
 q=norm(q||"");
 if(q.length<2){box.innerHTML='<p class="hint">Digite pelo menos 2 letras. Experimente “Artista Exemplo A”, “Faixa Exemplo Um” ou “Faixa Exemplo Dois”.</p>';return}
 var ra=EX.artistas.filter(function(a){return norm(a.artista).indexOf(q)>=0}).slice(0,5);
 var rt=EX.faixas.filter(function(t){return norm(t.faixa+" "+t.artista).indexOf(q)>=0}).slice(0,5);
 var ral=EX.albuns.filter(function(al){return norm(al.album+" "+al.artista).indexOf(q)>=0}).slice(0,5);
 if(!ra.length&&!rt.length&&!ral.length){
  box.innerHTML='<p class="hint">Nada encontrado neste recorte (92 artistas, 48 faixas, 39 álbuns).</p>';return}
 box.innerHTML=(ra.length?'<h3 style="margin-top:10px">Artistas</h3>'+ra.map(function(a){
   return exRowArtist(a,a.minutos_2026,"min em 2026",fmt(a.plays_2026)+" plays · "+(GENRE[a.genero]||a.genero),
    Math.max.apply(null,ra.map(function(x){return x.minutos_2026}).concat([1])))}).join(""):"")+
  (rt.length?'<h3 style="margin-top:14px">Faixas</h3>'+rt.map(exRowTrack).join(""):"")+
  (ral.length?'<h3 style="margin-top:14px">Álbuns</h3>'+ral.map(exRowAlbum).join(""):"");
 bindClicks(box);
}
function initNew(){
 renderCard();renderOrbit();renderTide();
 var busca=document.getElementById("buscaVisual");
 if(busca){renderSearch(busca.value);busca.oninput=function(){renderSearch(busca.value)}}
}
'''

# ---------- fichas ricas (exemplo 4) ----------
FICHAS_JS = r'''
function fonteLinks(urls){
 if(!urls||!urls.length)return "";
 return '<p class="hint" style="margin-top:12px">Fontes: '+urls.slice(0,4).map(function(u){
  var d=u;try{d=new URL(u).hostname}catch(e){}
  return '<a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(d)+"</a>"}).join(" · ")+"</p>"}
function compBars(a){
 var c=a.relevancia.componentes;
 var labels={minutos_2026:"Minutos 2026 (40%)",plays_2026:"Plays 2026 (25%)",
  presenca_playlists:"Presença nas playlists (20%)",ouvintes_mensais:"Ouvintes mensais (15%)"};
 return Object.keys(labels).map(function(k){
  var v=c[k];
  return '<div class="comp"><div class="cl"><span>'+labels[k]+'</span><b>'+(v==null?"sem dado":fmt1(v)+" / 100")+'</b></div>'+
   '<div class="bar"><i style="width:'+(v||0)+'%"></i></div></div>'}).join("")}
function fichaArtista(name){
 var a=exByName[name],i=infoByName[name],lib=artistByName[name];
 var e=artistEntry(name),s=artistImg(name);
 var head=(s?'<img class="heroimg" src="'+s+'" alt="">':ini(name,true).replace('class="ini sq"','class="ini heroimg"'))+
  '<div style="margin:12px 0 4px"><div class="sub" style="color:var(--grn2);font-weight:800;letter-spacing:.06em">ARTISTA</div>'+
  '<h2 style="margin:2px 0;font-size:26px">'+esc(name)+'</h2><div class="sub">'+
  esc(i?(GENRE[i.genero_macro]||i.genero_macro):"gênero sem dado")+
  (i&&i.subgeneros&&i.subgeneros.length?" · "+esc(i.subgeneros.join(", ")):"")+'<br>'+
  esc(i&&i.origem&&i.origem!=="sem dado"?i.origem:"origem sem dado")+" · "+
  esc(i&&i.anos_atividade&&i.anos_atividade!=="sem dado"?i.anos_atividade:"anos de atividade sem dado")+"</div></div>";
 var stats="";
 if(a){
  stats='<div class="stats">'+
   '<div><b>'+fmt1(a.minutos_2026)+'</b><span>minutos em 2026</span></div>'+
   '<div><b>'+fmt(a.plays_2026)+'</b><span>plays em 2026</span></div>'+
   '<div><b>'+fmt1(a.relevancia.score)+'</b><span>relevância / 100'+(a.relevancia.parcial?" · parcial":"")+'</span></div>'+
   '<div><b>'+fmt(a.faixas_nas_playlists)+'</b><span>faixas nas playlists</span></div>'+
   '<div><b>'+fmt(a.playlists)+'</b><span>playlists</span></div>'+
   '<div><b>'+(a.ouvintes_mensais?fmt(a.ouvintes_mensais):"sem dado")+'</b><span>ouvintes mensais</span></div></div>';
  if(a.maior_play_min&&a.maior_play_min>60)
   stats+='<p class="hint">Maratona registrada: maior play único de '+fmt1(a.maior_play_min)+' minutos (minutos brutos, sem teto).</p>';
 }else if(lib){
  stats='<div class="stats"><div><b>'+lib[1]+'</b><span>faixas nas playlists</span></div>'+
   '<div><b>'+lib[2]+'</b><span>playlists</span></div>'+
   '<div><b>'+(lib[4]?fmt(lib[4]):"sem dado")+'</b><span>ouvintes mensais</span></div></div>'+
   '<p class="hint">Fora do recorte de 92 artistas: sem minutos/plays/relevância calculados — sem dado, nada inventado.</p>';
 }else{
  stats='<p class="hint">Sem dado no recorte de 92 artistas nem na biblioteca de 15/12/2026.</p>';
 }
 var extra="";
 if(a)extra+='<div class="card"><h3>Componentes da relevância</h3>'+compBars(a)+
  '<div class="formula">40% minutos + 25% plays + 20% presença nas playlists + 15% ouvintes mensais, escala logarítmica relativa ao recorte de 92.'+
  (a.relevancia.parcial?' Sem ouvintes mensais na fonte: peso redistribuído entre os demais — score <b>parcial</b>.':"")+"</div></div>"+
  '<div class="card"><h3>Maré mensal de 2026</h3>'+tideHtml(a)+
  '<p class="fonte">Fonte: histórico oficial de 2026 (minutos brutos, sem teto).</p></div>';
 if(i&&i.historia_resumo&&i.historia_resumo!=="sem dado")
  extra+='<div class="card"><h3>História</h3><p class="body">'+esc(i.historia_resumo)+"</p>"+fonteLinks(i.fontes)+"</div>";
 else
  extra+='<div class="card"><h3>História</h3><p class="body">sem dado pesquisado'+
   (i&&i.fontes&&i.fontes.length?" (gênero com fonte abaixo)":"")+".</p>"+(i?fonteLinks(i.fontes):"")+"</div>";
 if(i&&(i.formacao_membros||[]).length)
  extra+='<div class="card"><h3>Formação</h3><div class="chips">'+i.formacao_membros.map(function(x){return "<span>"+esc(x)+"</span>"}).join("")+"</div></div>";
 if(i&&(i.bandas_projetos_relacionados||[]).length)
  extra+='<div class="card"><h3>Bandas e projetos</h3><div class="chips">'+i.bandas_projetos_relacionados.map(function(x){return "<span>"+esc(x)+"</span>"}).join("")+"</div></div>";
 if(i&&(i.colaboracoes_com_quem_tocou||[]).length)
  extra+='<div class="card"><h3>Com quem tocou</h3><div class="chips">'+i.colaboracoes_com_quem_tocou.map(function(x){return "<span>"+esc(x)+"</span>"}).join("")+"</div></div>";
 if(i&&(i.albuns_marco||[]).length)
  extra+='<div class="card"><h3>Álbuns marco</h3><p class="body">'+i.albuns_marco.map(esc).join("<br>")+"</p></div>";
 if(a&&a.albuns_salvos&&a.albuns_salvos.length)
  extra+='<div class="card"><h3>Álbuns salvos na biblioteca</h3><p class="body">'+a.albuns_salvos.map(esc).join("<br>")+"</p></div>";
 if(a)
  extra+='<div class="card"><h3>Top faixas em 2026</h3>'+
   (a.top5_faixas_2026.length?a.top5_faixas_2026.map(function(t){
     return exRowTrack({faixa:t.faixa,artista:name,album:t.album,plays_2026:t.plays,minutos_2026:t.minutos})}).join("")
    :'<p class="hint">sem dado — não tocou em 2026 no histórico até 21/12.</p>')+"</div>";
 extra+='<p class="fonte">Imagem: '+esc(e?e.fonte:(s?"biblioteca/playlists de 15/12/2026":"sem imagem validada — iniciais, nunca foto errada"))+"</p>";
 openSheet(head+stats+extra);
 bindClicks(document.getElementById("sheetBody"));
}
function fichaFaixaNome(faixa,artista){
 var t=null;
 EX.faixas.forEach(function(x){if(x.faixa===faixa&&x.artista===artista)t=x});
 var top5=null,a=exByName[artista];
 if(a)a.top5_faixas_2026.forEach(function(x){if(x.faixa===faixa)top5=x});
 var lib=null;
 DATA.tracks.forEach(function(x){if(x[0]===faixa&&x[1]===artista&&!lib)lib=x});
 var plays=t?t.plays_2026:(top5?top5.plays:null);
 var minutos=t?t.minutos_2026:(top5?top5.minutos:null);
 var album=t?t.album:(top5?top5.album:null);
 var uri=t?t.uri:(top5?top5.uri:(lib?"spotify:track:"+lib[5]:null));
 var e=trackEntry(faixa,artista);
 var s=e?e.src:(lib?img("track",lib[5]):null)||artistImg(artista);
 var f=t?t.features:null;
 if(!f&&lib&&lib[6]){var lf=lib[6];
  f={tonalidade:NOTES[lf[0]]+" "+(lf[1]?"maior":"menor"),bpm:lf[2],sentimento_valence:lf[3],
     energia:lf[4],dancabilidade:lf[5],acustico:lf[6],instrumental:lf[7],ao_vivo:lf[9],loudness_db:lf[10]/10}}
 var rows='<dt>Artista</dt><dd>'+esc(artista)+'</dd>'+
  '<dt>Álbum</dt><dd>'+esc(album||"sem dado")+'</dd>'+
  '<dt>Gênero do artista</dt><dd>'+esc(a?(GENRE[a.genero]||a.genero):"sem dado")+'</dd>'+
  '<dt>Plays em 2026</dt><dd>'+(plays==null?"sem dado":fmt(plays))+'</dd>'+
  '<dt>Minutos em 2026</dt><dd>'+(minutos==null?"sem dado":fmt1(minutos))+'</dd>'+
  (t&&t.maior_play_min?'<dt>Maior play</dt><dd>'+fmt1(t.maior_play_min)+' min</dd>':"")+
  '<dt>Nas playlists</dt><dd>'+(t?(t.ocorrencias_playlists==null?"sem dado":fmt(t.ocorrencias_playlists)):(lib?lib[2]:"sem dado"))+'</dd>'+
  (lib?'<dt>Duração</dt><dd>'+Math.floor(lib[3]/60)+":"+String(lib[3]%60).padStart(2,"0")+"</dd>":"");
 var feat=f?'<dl class="kv"><dt>Tonalidade</dt><dd>'+esc(f.tonalidade||"sem dado")+'</dd>'+
  '<dt>BPM</dt><dd>'+(f.bpm==null?"sem dado":fmt(f.bpm))+'</dd>'+
  '<dt>Sentimento</dt><dd>'+(f.sentimento_valence==null?"sem dado":fmt(f.sentimento_valence)+"/100")+'</dd>'+
  '<dt>Energia</dt><dd>'+(f.energia==null?"sem dado":fmt(f.energia)+"/100")+'</dd>'+
  '<dt>Dançabilidade</dt><dd>'+(f.dancabilidade==null?"sem dado":fmt(f.dancabilidade)+"/100")+'</dd>'+
  '<dt>Acústico</dt><dd>'+(f.acustico==null?"sem dado":fmt(f.acustico)+"/100")+'</dd>'+
  '<dt>Instrumental</dt><dd>'+(f.instrumental==null?"sem dado":fmt(f.instrumental)+"/100")+'</dd>'+
  '<dt>Ao vivo</dt><dd>'+(f.ao_vivo==null?"sem dado":fmt(f.ao_vivo)+"/100")+'</dd>'+
  '<dt>Loudness</dt><dd>'+(f.loudness_db==null?"sem dado":fmt1(f.loudness_db)+" dB")+'</dd></dl>'+
  '<p class="fonte">Fonte: ReccoBeats (faixas das playlists/biblioteca de 15/12/2026 com dado).</p>'
  :'<p class="body">sem dado — esta faixa não tinha características sonoras do ReccoBeats no recorte.</p>';
 openSheet((s?'<img class="heroimg" src="'+s+'" alt="">':ini(faixa,true).replace('class="ini sq"','class="ini heroimg"'))+
  '<div style="margin:12px 0 4px"><div class="sub" style="color:var(--grn2);font-weight:800;letter-spacing:.06em">FAIXA</div>'+
  '<h2 style="margin:2px 0;font-size:26px">“'+esc(faixa)+'”</h2><div class="sub">'+esc(artista)+"</div></div>"+
  '<div class="card"><dl class="kv">'+rows+"</dl>"+
  (uri?'<p class="hint" style="margin-top:12px"><a href="https://open.spotify.com/track/'+esc(uri.split(":").pop())+'" target="_blank" rel="noopener">Abrir no Spotify</a></p>':"")+"</div>"+
  '<div class="card"><h3>Características sonoras</h3>'+feat+"</div>"+
  '<button class="row" data-artist="'+esc(artista)+'">'+ava(artista)+
  '<span class="mid"><span class="t">'+esc(artista)+'</span><span class="s">abrir ficha do artista</span></span></button>'+
  '<p class="fonte">Imagem: '+esc(e?e.fonte:(s?"foto do artista (capa sem imagem validada)":"sem imagem validada — iniciais"))+"</p>");
 bindClicks(document.getElementById("sheetBody"));
}
function fichaFaixa(id){
 var t=DATA.tracks.filter(function(x){return x[5]===id})[0];
 if(t){fichaFaixaNome(t[0],t[1]);return}
 var uri="spotify:track:"+id,ex=exTrackByUri[uri];
 if(ex)fichaFaixaNome(ex.faixa,ex.artista);
}
function fichaAlbumNome(album,artista){
 var al=null;
 EX.albuns.forEach(function(x){if(x.album===album&&x.artista===artista)al=x});
 var salvo=DATA.albums.filter(function(x){return x[1]===album&&x[2]===artista})[0];
 var cred=salvo?(CRED[salvo[0]]||{}):{};
 var ficha=al?al.ficha_tecnica:null;
 var e=albumEntry(album,artista);
 var s=e?e.src:(salvo?albumImg(salvo[0]):null)||artistImg(artista);
 var lanc=(ficha&&ficha.lancamento)||cred.lancamento||(al?al.lancamento:null)||(salvo?salvo[3]:null);
 function campo(k){var v=ficha?ficha[k]:cred[k];return v}
 var musicos=campo("musicos");
 if(musicos&&musicos.length&&typeof musicos[0]==="object")
  musicos=musicos.map(function(m){return m.nome+(m.funcao?" ("+m.funcao+")":"")});
 var fields=[["Lançamento",lanc],["Gravadora",campo("gravadora")],["Gênero",campo("genero")||(al&&al.genero_artista?(GENRE[al.genero_artista]||al.genero_artista):null)],
  ["Compositores",listOr(campo("compositores"))],["Músicos",listOr(musicos)],
  ["Convidados",listOr(campo("convidados"))],["Produtores",listOr(campo("produtores"))],
  ["Gravação",campo("gravacao")],["Estúdio",campo("estudio")],["Mixagem",campo("mixagem")],
  ["Masterização",campo("masterizacao")],["Arte da capa",campo("arte_capa")],["Observações",campo("observacoes")]];
 var stats='<div class="stats">'+
  '<div><b>'+(al?fmt1(al.minutos_2026):"sem dado")+'</b><span>minutos em 2026</span></div>'+
  '<div><b>'+(al?fmt(al.plays_2026):"sem dado")+'</b><span>plays em 2026</span></div>'+
  '<div><b>'+(al?fmt(al.faixas_ouvidas_2026):"sem dado")+'</b><span>faixas ouvidas em 2026</span></div>'+
  '<div><b>'+(salvo?"sim":al&&al.salvo?"sim":"não")+'</b><span>álbum salvo</span></div>'+
  '<div><b>'+(al&&al.faixas_catalogo?fmt(al.faixas_catalogo):salvo?salvo[4]:"sem dado")+'</b><span>faixas no catálogo</span></div>'+
  '<div><b>'+(al&&al.duracao_min_catalogo?fmt1(al.duracao_min_catalogo)+" min":salvo?fmt1(salvo[5])+" min":"sem dado")+'</b><span>duração do catálogo</span></div></div>';
 openSheet((s?'<img class="heroimg" src="'+s+'" alt="">':ini(album,true).replace('class="ini sq"','class="ini heroimg"'))+
  '<div style="margin:12px 0 4px"><div class="sub" style="color:var(--grn2);font-weight:800;letter-spacing:.06em">ÁLBUM</div>'+
  '<h2 style="margin:2px 0;font-size:26px">'+esc(album)+'</h2><div class="sub">'+esc(artista)+
  (lanc?" · "+esc(String(lanc).slice(0,4)):"")+"</div></div>"+stats+
  '<div class="card"><h3>Ficha técnica</h3><dl class="kv">'+
  fields.map(function(f){return "<dt>"+f[0]+"</dt><dd>"+esc(f[1]||"sem dado")+"</dd>"}).join("")+"</dl>"+
  ((ficha||cred.fontes)?fonteLinks((ficha&&ficha.fontes)||cred.fontes):
   '<p class="hint" style="margin-top:12px">Ficha técnica pesquisada só para os 13 álbuns salvos; o resto é “sem dado”.</p>')+"</div>"+
  '<button class="row" data-artist="'+esc(artista)+'">'+ava(artista)+
  '<span class="mid"><span class="t">'+esc(artista)+'</span><span class="s">abrir ficha do artista</span></span></button>'+
  '<p class="fonte">Imagem: '+esc(e?e.fonte:(s?"foto do artista (capa sem imagem validada)":"sem imagem validada — iniciais"))+"</p>");
 bindClicks(document.getElementById("sheetBody"));
}
function fichaAlbum(id){
 var a=DATA.albums.filter(function(x){return x[0]===id})[0];
 if(a)fichaAlbumNome(a[1],a[2]);
}
'''
# remove as fichas antigas de álbum/faixa antes de inserir as novas
for old in ('fichaAlbum', 'fichaFaixa'):
    start = code.index('\nfunction ' + old + '(') + 1
    nxt = code.find('\nfunction ', start + 10)
    code = code[:start] + code[nxt + 1:]
replace_func('fichaArtista', FICHAS_JS)

# ---------- seções das abas ----------
SEC_INICIO = r'''
function secInicio(){
 var top=H.top_artistas_minutos[0],faixa=H.top_faixas_plays[0];
 return '<div class="hero"><div class="lab">Meu 2026 de verdade</div><div class="big">'+fmt1(H.horas_brutas)+'<small> h ouvidas</small></div>'+
 '<div class="sub">'+fmt(H.plays)+" reproduções · "+fmt(H.faixas_unicas)+" faixas · "+fmt(H.artistas_unicos)+" artistas · 100% no Brasil</div></div>"+
 '<div class="duo">'+
 '<button class="spot" data-artist="'+esc(top.artista)+'">'+ava(top.artista)+'<span><span class="lab">Artista do ano</span><div class="name">'+esc(top.artista)+'</div><div class="det">'+fmt1(top.minutos)+" minutos · "+fmt(top.plays)+" plays</div></span></button>"+
 '<button class="spot" data-trackname="'+esc(faixa.faixa)+'" data-trackartist="'+esc(faixa.artista)+'">'+coverImg(faixa.faixa,faixa.artista,true)+'<span><span class="lab">Faixa mais repetida</span><div class="name">“'+esc(faixa.faixa)+'”</div><div class="det">'+esc(faixa.artista)+" · "+fmt(faixa.plays)+" plays</div></span></button></div>"+
 '<div class="card" style="margin-top:14px"><h2>Cartão do artista do ano</h2><p class="hint">Um pôster que muda conforme o critério — sem esconder qual critério venceu. Toque para a ficha completa.</p>'+
 '<div class="seg"><button data-cardcrit="minutos">Minutos</button><button data-cardcrit="plays">Plays</button><button data-cardcrit="relevancia">Relevância</button></div>'+
 '<div id="artistCard"></div>'+
 '<p class="fonte">Fonte: histórico oficial de 2026 e relevância do recorte de 92 artistas (fórmula na aba Artistas).</p></div>'+
 card("O ano em barras vivas","As barras sobem quando entram na tela e o contador gira até o total. Toque num mês pra ver o detalhe. Março, seu pico, vem em amarelo.",
  '<div class="gx-bigcount"><span id="g1count">0</span><small> horas ouvidas em 2026</small></div><div class="gx-bars" id="g1bars"></div><div class="detail gx-detail" id="g1det">Toque num mês 👆</div>',FONTE_HIST)+
 card("Anel do ano","Quanto de 2026 foi música.",
  '<div class="gx-ringwrap"><svg class="gx-ring" width="118" height="118" viewBox="0 0 118 118" role="img" aria-label="21,5% do ano ouvindo música"><circle class="gx-bgc" cx="59" cy="59" r="50"/><circle class="gx-fgc" id="ringfg" cx="59" cy="59" r="50" stroke-dasharray="314" stroke-dashoffset="314"/></svg>'+
  '<div class="gx-ringtxt"><b>21,5% do ano</b><span>'+fmt1(H.horas_brutas)+" horas de música = 78,5 dias inteiros ouvindo, sem parar.</span></div></div>",FONTE_HIST)+
 '<div class="kpis"><div class="kpi"><b>'+fmt(H.streams_30s)+'</b><span>streams de 30s ou mais</span></div>'+
 '<div class="kpi"><b>12h</b><span>horário de pico do play</span></div>'+
 '<div class="kpi"><b>'+fmt(H.shuffle)+'</b><span>plays no aleatório</span></div>'+
 '<div class="kpi"><b>'+fmt(H.skipped)+'</b><span>faixas puladas</span></div></div>';
}
'''
replace_func('secInicio', SEC_INICIO)

SEC_ANO = r'''
function secAno(){
 var plat=Object.keys(H.plataformas).map(function(k){return[k,H.plataformas[k]]}).sort(function(a,b){return b[1]-a[1]});
 var maxP=plat[0][1];
 var topArt=H.top_artistas_minutos[0],topFaixa=H.top_faixas_plays[0];
 var pico=H.meses.reduce(function(a,b){return b.horas>a.horas?b:a});
 var picoMes=MESN[H.meses.indexOf(pico)].toLowerCase();
 var genDom=EX.generos[0];
 return '<div class="hero"><div class="lab">Meu 2026 de verdade</div><div class="big">'+fmt1(H.horas_brutas)+'<small> h</small></div>'+
 '<div class="sub">2 de janeiro a 21 de dezembro · minutos brutos, sem teto</div></div>'+
 '<div class="wrapped"><div class="lab">SEU 2026 EM MÚSICA · WRAPPED</div><div class="huge">'+fmt1(H.horas_brutas)+'h</div>'+
 '<p><b>'+fmt(H.plays)+' reproduções</b> · '+fmt(H.faixas_unicas)+' faixas · '+fmt(H.artistas_unicos)+' artistas</p>'+
 '<p>Artista em minutos: <b>'+esc(topArt.artista)+'</b> ('+fmt1(topArt.minutos)+' min)<br>'+
 'Faixa mais repetida: <b>“'+esc(topFaixa.faixa)+'”</b>, '+fmt(topFaixa.plays)+' plays<br>'+
 'Mês mais intenso: <b>'+picoMes+'</b>, '+fmt1(pico.horas)+'h<br>'+
 'Gênero dominante em minutos: <b>'+esc(genDom.rotulo)+'</b> ('+fmt1(genDom.minutos_2026)+' min nos '+genDom.n_artistas+' artistas do recorte)</p>'+
 '<button class="clearbtn" data-artist="'+esc(topArt.artista)+'">Abrir ficha de '+esc(topArt.artista)+'</button>'+
 '<button class="clearbtn" data-trackname="'+esc(topFaixa.faixa)+'" data-trackartist="'+esc(topFaixa.artista)+'">Abrir ficha de “'+esc(topFaixa.faixa)+'”</button>'+
 '<p class="fonte">Fonte: histórico oficial de 2026 (só música, minutos brutos sem teto); gênero dos 92 artistas do recorte.</p></div>'+
 card("Corrida dos artistas","O ranking se reorganiza animado quando você alterna o critério. Em minutos manda o Artista Exemplo A; em plays, a Artista Exemplo C passa na frente. Toque num artista para abrir a ficha.",
  '<div class="seg" id="tg3"><button data-k="minutos">Minutos</button><button data-k="plays">Plays</button></div><div class="gx-race" id="race"></div>',FONTE_HIST)+
 card("A maré do ano","Curva suave das horas por mês. Arraste o dedo sobre ela: o ponto acompanha e mostra o valor, igual gráfico de bolsa.",
  '<svg class="gx-scrub" id="g6area" viewBox="0 0 360 200" role="img" aria-label="Horas ouvidas por mês em 2026"></svg><div class="detail gx-detail" id="g6det">Arraste o dedo na curva 👆</div>',FONTE_HIST)+
 card("Mapa de calor do ano","Cada quadradinho é um dia de 2026. Quanto mais verde, mais horas de música. Toque num dia pra ver o detalhe.",
  '<div class="gx-months"><span>jan</span><span>mar</span><span>mai</span><span>jul</span><span>set</span><span>nov</span></div><div class="gx-heat" id="heat"></div>'+
  '<div class="gx-heatleg">menos <i style="background:#1d2b1f"></i><i style="background:#14532d"></i><i style="background:#1db954"></i><i style="background:#7dffb0"></i> mais</div><div class="detail gx-detail" id="g7det"></div>',
  "Fonte: histórico oficial de 2026 (2/jan–21/dez, horário de São Paulo).")+
 card("Relógio do seu dia","Suas 24 horas em círculo: quanto mais longa a fatia, mais você ouviu naquele horário. O pico é ao meio-dia. Toque numa fatia.",
  '<div class="gx-clockwrap"><svg id="clock" width="300" height="300" viewBox="0 0 300 300" role="img" aria-label="Plays por hora do dia"></svg></div><div class="detail gx-detail" id="g2det">Toque numa hora do relógio 👆</div>',FONTE_HIST_HORA)+
 card("Equalizador do dia","Suas 24 horas como equalizador vivo, pulsando. Toque numa barra.",
  '<div class="gx-eq" id="eq12"></div><div class="detail gx-detail" id="g12det"></div>',FONTE_HIST_HORA)+
 card("Seus hábitos de escuta","Como você ouviu em 2026: aleatório ou na ordem, pulando ou até o fim, em qual aparelho. Toque nos trechos.",
  '<div id="habits"></div><div class="detail gx-detail" id="g11det"></div>',
  "Fonte: histórico oficial de 2026, "+fmt(H.plays)+" reproduções.")+
 '<div class="card"><h2>Faixas mais repetidas</h2>'+rankRows(H.top_faixas_plays.slice(0,10),"plays",fmt,function(x){return x.artista+" · "+fmt1(x.minutos)+" min"},"track")+
 '<p class="fonte">'+FONTE_HIST+"</p></div>"+
 '<div class="card"><h2>Álbuns mais ouvidos</h2>'+rankRows(H.top_albuns_minutos.slice(0,10),"minutos",fmt1,function(x){return x.artista+" · "+fmt(x.plays)+" plays"},"album2026")+
 '<p class="fonte">'+FONTE_HIST+"</p></div>"+
 '<div class="card"><h2>Onde e como ouviu</h2>'+plat.map(function(p){
   return '<div class="row" style="cursor:default"><span class="mid"><span class="t">'+esc(p[0])+'</span><span class="bar"><i style="width:'+(p[1]/maxP*100)+'%"></i></span></span><span class="num"><b>'+fmt(p[1])+"</b><span>plays</span></span></div>"}).join("")+
 '<p class="hint" style="margin-top:12px">Offline em '+fmt(H.offline)+" plays.</p>"+
 '<p class="fonte">'+FONTE_HIST+"</p></div>"+
 '<div class="card"><h2>Curiosidades do ano</h2><p class="body">Duas maratonas: “Extra”, do Artista Exemplo B, tocou <b>639,5 minutos</b> numa tacada em 17/07; “Where You Been”, do Artista Exemplo D, <b>569,2 minutos</b> em 17/10. Entram integrais nos rankings — escutou, contou.</p></div>';
}
'''
replace_func('secAno', SEC_ANO)

SEC_ARTISTAS = r'''
function secArtistas(){
 var pres=DATA.artists.filter(function(a){return state.genre==="todos"||genreOf(a[0])===state.genre}).slice(0,15);
 var maxPres=pres.length?pres[0][1]:1;
 var groups={};INFO.forEach(function(a){(groups[a.genero_macro]=groups[a.genero_macro]||[]).push(a.artista)});
 var tideTop=EX.artistas.slice().sort(function(x,y){return y.minutos_2026-x.minutos_2026}).slice(0,8);
 return card("Busca visual","Busca instantânea em 92 artistas, 48 faixas e 39 álbuns do recorte, sempre com imagem real validada quando existe. Toque num resultado para a ficha rica.",
  '<input class="search" id="buscaVisual" type="search" placeholder="Buscar artista, faixa ou álbum…" aria-label="Buscar artista, faixa ou álbum"><div id="buscaResultados"></div>',
  "Fonte: recorte de 92 artistas / 48 faixas / 39 álbuns (histórico 2026 + playlists de 15/12/2026); imagens validadas por correspondência exata.")+
 card("Relevância em constelação","Tamanho e proximidade do centro mostram o critério escolhido. Toque numa foto para abrir a ficha completa.",
  '<div class="seg four"><button data-crit="score">Relevância</button><button data-crit="minutos_2026">Minutos</button><button data-crit="plays_2026">Plays</button><button data-crit="ouvintes_mensais">Audiência</button></div>'+
  '<div class="orbit" id="orbit"></div><div class="detail gx-detail" id="orbitDet"></div>'+
  '<div class="formula"><b>Como calculo:</b> 40% minutos de 2026 + 25% plays de 2026 + 20% presença nas suas playlists + 15% ouvintes mensais. Cada componente usa escala logarítmica relativa ao recorte de 92 artistas. Sem ouvintes na fonte, o peso é redistribuído e a ficha marca “parcial”. Nada é inventado.</div>',
  "Fonte: histórico oficial de 2026, playlists/biblioteca de 15/12/2026 e ouvintes mensais onde há dado (46/92).")+
 card("Bolhas de gêneros que filtram","Os 10 gêneros dos 92 artistas do recorte (92/92 com gênero pesquisado e fonte), em bolhas proporcionais aos minutos de 2026 que flutuam. Toque numa bolha: artistas, faixas e álbuns abaixo mudam na hora.",
  '<div class="gx-bubbles" id="bubbles"></div><div class="detail gx-detail" id="g8det"></div>'+
  '<button class="clearbtn" id="limparGenero">Limpar filtro · mostrar destaques</button><div id="genreResults"></div>',
  "Fonte: gênero predominante pesquisado com fontes (92/92); minutos/plays do histórico oficial de 2026; faixas/álbuns do recorte principal.")+
 card("A maré de cada artista","Toque num nome e veja em quais meses ele dominou sua escuta em 2026. A maré completa também está na ficha de cada artista.",
  '<div class="chiprow">'+tideTop.map(function(a){return '<button data-tide="'+esc(a.artista)+'">'+esc(a.artista)+"</button>"}).join("")+'</div><div id="tide"></div>',
  FONTE_HIST)+
 '<div class="card"><h2>Mais presentes nas playlists</h2><p class="hint">Biblioteca de 15/12/2026 — presença em playlist, não é play.'+(state.genre!=="todos"?" Filtro: "+esc(GENRE[state.genre]||state.genre)+".":"")+"</p>"+
 pres.map(function(a,i){return '<button class="row" data-artist="'+esc(a[0])+'"><span class="pos">'+(i+1)+"</span>"+ava(a[0])+'<span class="mid"><span class="t">'+esc(a[0])+'</span><span class="s">'+a[2]+' playlists · '+(a[4]?fmt(a[4])+" ouvintes/mês":"ouvintes sem dado")+'</span><span class="bar"><i style="width:'+(a[1]/maxPres*100)+'%"></i></span></span><span class="num"><b>'+a[1]+"</b><span>faixas</span></span></button>"}).join("")+"</div>"+
 '<div class="card"><h2>Todos os artistas por gênero</h2><p class="hint">Os 92 artistas do recorte, 92/92 com gênero pesquisado.</p>'+Object.keys(groups).sort(function(x,y){return groups[y].length-groups[x].length}).map(function(g){
   return '<details class="sobre"><summary>'+esc(GENRE[g]||g)+" ("+groups[g].length+")</summary><p>"+groups[g].map(esc).join(" · ")+"</p></details>"}).join("")+"</div>";
}
'''
replace_func('secArtistas', SEC_ARTISTAS)

SEC_ALBUNS = r'''
function secAlbuns(){
 return '<div class="card"><h2>Álbuns mais ouvidos em 2026</h2><p class="hint">Ranking do ano por minutos, com capa real validada. Toque para a ficha rica do álbum.</p>'+
 rankRows(H.top_albuns_minutos.slice(0,10),"minutos",fmt1,function(x){return x.artista+" · "+fmt(x.plays)+" plays"},"album2026")+
 '<p class="fonte">'+FONTE_HIST+"</p></div>"+
 '<div class="card"><h2>Prateleira de álbuns salvos</h2><p class="hint">13 álbuns salvos na biblioteca. Toque para a ficha técnica completa.</p><div class="grid" style="grid-template-columns:repeat(2,1fr)">'+
 DATA.albums.map(function(a){var s=albumImg(a[0])||(albumEntry(a[1],a[2])||{}).src||artistImg(a[2]);
   return '<button class="tile" data-album="'+esc(a[0])+'">'+(s?'<img src="'+s+'" alt="" loading="lazy">':ini(a[1],true))+'<div class="t">'+esc(a[1])+'</div><div class="s">'+esc(a[2])+" · "+String(a[3]||"").slice(0,4)+"</div></button>"}).join("")+"</div>"+
 '<p class="fonte">Fonte: biblioteca de 15/12/2026; fichas técnicas com créditos pesquisados.</p></div>';
}
'''
replace_func('secAlbuns', SEC_ALBUNS)

BIND_JS = r'''
function bind(){
 document.querySelectorAll("[data-tab]").forEach(function(b){b.onclick=function(){state.tab=b.dataset.tab;render();window.scrollTo(0,0)}});
 bindClicks(document);
 document.querySelectorAll("[data-capas]").forEach(function(b){b.onclick=function(){state.capas=b.dataset.capas;render()}});
 document.querySelectorAll("[data-click]").forEach(function(b){b.onclick=function(){
   var kind=b.dataset.click,i=+b.dataset.i;
   if(kind==="track"){var t=H.top_faixas_plays[i];fichaFaixaNome(t.faixa,t.artista)}
   else if(kind==="album2026"){var al=H.top_albuns_minutos[i];fichaAlbumNome(al.album,al.artista)}
 }});
 var busca=document.getElementById("buscaFaixa");
 if(busca)busca.oninput=function(){state.q=busca.value;var pos=busca.selectionStart;render();var n=document.getElementById("buscaFaixa");n.focus();n.setSelectionRange(pos,pos)};
}
'''
replace_func('bind', BIND_JS)

# remove initG8 antigo e insere o módulo novo antes de initCharts
start = code.index('\nfunction initG8(') + 1
m2 = re.search(r'\n(function |var [A-Z_]+=)', code[start + 10:])
nxt = start + 10 + m2.start()
code = code[:start] + code[nxt + 1:]
rep('function initCharts(){', JS_NOVO + '\nfunction initCharts(){')
rep(' initG4();initG5();initG9();initG10();',
    ' initG4();initG5();initG9();initG10();\n initNew();')
# fichaFiltro: texto atualizado
code = code.replace('Aplicam na aba Artistas (presença nas playlists) e na busca de faixas em Sons.',
                    'Aplicam na aba Artistas (presença nas playlists, 92 artistas com gênero) e na busca de faixas em Sons. As bolhas de gênero filtram artistas, faixas e álbuns direto na aba Artistas.')
# deep links de ficha
rep('if(hsh.indexOf("ficha-album=")===0)fichaAlbum(hsh.slice(12));',
    'if(hsh.indexOf("ficha-album=")===0)fichaAlbum(hsh.slice(12));\n'
    'if(hsh.indexOf("ficha-faixa=")===0){var fp=decodeURIComponent(hsh.slice(12)).split("|");fichaFaixaNome(fp[0],fp[1]||"")}')

for token in ('var RENDER=', 'var HEAT_DIAS=', 'function initG1', 'function initG12',
              'function renderOrbit', 'function fichaArtista', 'var SENT=', 'Nível de influência'):
    present = token in code
    print('check', token, present)
    assert present == (token != 'Nível de influência'), token
out_html = head_css_body + payload + code
open(OUT, 'w', encoding='utf-8').write(out_html)
print(OUT, os.path.getsize(OUT), 'bytes')
