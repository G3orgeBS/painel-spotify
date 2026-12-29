#!/usr/bin/env python3
"""Auditoria/correção de imagens 28/12/2026.
- Embute imagens validadas de imagens-faltantes/proveniencia.json em IMG2/IMGSRC.
- Adiciona carregador exato por ID Spotify (oEmbed, thumbnail oficial) para a cauda
  longa de faixas/álbuns/artistas sem imagem embutida: nunca iniciais.
"""
import base64, json, os, re, shutil, sys

BASE = os.path.expanduser('~/workspace/spotify-painel/cloudflare')
SRC = os.path.join(BASE, 'index.html')
BACKUP = os.path.join(BASE, 'index-anterior-2026-12-28-v6.html')
FALT = os.path.join(BASE, 'imagens-faltantes')

html = open(SRC, encoding='utf-8').read()
if 'cover-load' in html:
    print('já aplicado; abortando'); sys.exit(1)
shutil.copyfile(SRC, BACKUP)

# --- 1. embutir imagens validadas ---
scripts = re.findall(r'(<script[^>]*>)(.*?)(</script>)', html, re.S)
data_js = scripts[0][1]
assert data_js.startswith('var P=')
P = json.loads(data_js[6:].rstrip().rstrip(';'))
prov_path = os.path.join(FALT, 'proveniencia.json')
prov = json.load(open(prov_path, encoding='utf-8')) if os.path.exists(prov_path) else {}
entries = prov.get('imagens', prov) if isinstance(prov, dict) else {}
added = []
for key, meta in entries.items():
    if key in P['IMG2']:
        continue
    fname = meta.get('arquivo') or meta.get('file')
    if not fname:
        continue
    fpath = os.path.join(FALT, fname)
    if not os.path.exists(fpath):
        print('FALTANDO arquivo', key, fname); continue
    raw = open(fpath, 'rb').read()
    try:
        from PIL import Image
        import io
        im = Image.open(io.BytesIO(raw)).convert('RGB')
        im.thumbnail((240, 240))
        buf = io.BytesIO(); im.save(buf, 'JPEG', quality=82, optimize=True)
        raw = buf.getvalue()
    except Exception as e:
        print('sem recompressão', key, e)
    mime = 'image/jpeg'
    uri = 'data:%s;base64,%s' % (mime, base64.b64encode(raw).decode())
    fonte = meta.get('fonte') or meta.get('source') or 'imagem validada 28/12/2026'
    P['IMGSRC'].append(uri)
    P['IMG2'][key] = [len(P['IMGSRC']) - 1, fonte]
    added.append(key)
print('embutidas:', len(added), added)
# capas oficiais por ID (oEmbed pré-buscado): id -> host+hash
cache_path = os.path.join(BASE, 'capas-spotify-cache.json')
covers = {}
if os.path.exists(cache_path):
    for k, v in json.load(open(cache_path, encoding='utf-8')).items():
        if not v: continue
        host = 'f' if 'image-cdn-fa' in v else ('a' if 'image-cdn-ak' in v else 'i')
        covers[k.split(':',1)[1]] = host + v.rsplit('/',1)[1]
P['COVERS'] = covers
print('capas por ID:', len(covers))
new_data = 'var P=' + json.dumps(P, ensure_ascii=False, separators=(',', ':')) + ';'
html = html.replace(data_js, new_data, 1)

# --- 2. carregador exato + fim das iniciais ---
loader = r'''
/* --- imagens exatas por ID Spotify (oEmbed oficial), sem iniciais --- */
var coverCache={},coverQueue=[],coverActive=0;
try{coverCache=JSON.parse(localStorage.getItem("painel-cover-cache")||"{}")}catch(e){}
function coverSave(){try{localStorage.setItem("painel-cover-cache",JSON.stringify(coverCache))}catch(e){}}
function coverFetch(kind,id,cb){
 var key=kind+":"+id;
 if(coverCache[key]){cb(coverCache[key]);return}
 coverQueue.push([kind,id,cb]);coverPump();
}
function coverPump(){
 while(coverActive<6&&coverQueue.length){
  var job=coverQueue.shift(),kind=job[0],id=job[1],cb=job[2],key=kind+":"+id;
  if(coverCache[key]){cb(coverCache[key]);continue}
  coverActive++;
  fetch("https://open.spotify.com/oembed?url="+encodeURIComponent("https://open.spotify.com/"+kind+"/"+id))
   .then(function(r){return r.json()})
   .then(function(j){if(j&&j.thumbnail_url){coverCache[key]=j.thumbnail_url;coverSave();cb(j.thumbnail_url)}else cb(null)})
   .catch(function(){cb(null)})
   .then(function(){coverActive--;coverPump()});
 }
}
var coverObs=("IntersectionObserver" in window)?new IntersectionObserver(function(es){
 es.forEach(function(en){if(en.isIntersecting){coverObs.unobserve(en.target);hydrateCover(en.target)}})
},{rootMargin:"300px"}):null;
function hydrateCover(el){
 if(el.dataset.coverDone)return;el.dataset.coverDone="1";
 coverFetch(el.dataset.coverKind,el.dataset.coverId,function(url){
  if(url){el.src=url;el.classList.remove("cover-load")}
  else{el.classList.add("cover-note");el.removeAttribute("src")}
 });
}
function hydrateCovers(root){
 (root||document).querySelectorAll("img[data-cover-id]:not([data-cover-done])").forEach(function(el){
  if(coverObs)coverObs.observe(el);else hydrateCover(el);
 });
}
var coverMo=new MutationObserver(function(){hydrateCovers(document)});
coverMo.observe(document.documentElement,{childList:true,subtree:true});
function coverTag(kind,id,cls){
 var c=(P.COVERS||{})[id];
 if(c){var host=c[0]==="f"?"https://image-cdn-fa.spotifycdn.com/image/":c[0]==="a"?"https://image-cdn-ak.spotifycdn.com/image/":"https://i.scdn.co/image/";
  return '<img class="'+cls+'" src="'+host+c.slice(1)+'" alt="" loading="lazy">'}
 return '<img class="'+cls+' cover-load" data-cover-kind="'+kind+'" data-cover-id="'+esc(id)+'" alt="" loading="lazy">';
}
function artistTrackId(name){
 var t=null;DATA.tracks.forEach(function(x){if(x[1]===name&&!t)t=x});
 return t?t[5]:null;
}
'''

old_ini = """function ini(name,sq){var p=String(name).trim().split(/\\s+/);var s=(p[0][0]||"?")+((p[1]||"")[0]||"");return '<div class="ini'+(sq?" sq":"")+'" aria-hidden="true">'+esc(s.toUpperCase())+"</div>"}"""
new_ini = """function ini(name,sq){return '<div class="ini'+(sq?" sq":"")+' cover-note" aria-hidden="true"></div>'}""" + loader
assert old_ini in html, 'ini não encontrado'
html = html.replace(old_ini, new_ini, 1)

# coverImg/albumCoverImg/ava com ID exato
old_cover = """function coverImg(faixa,artista,sq){var e=trackEntry(faixa,artista);var s=e?e.src:artistImg(artista);
 return s?'<img class="ava'+(sq?" sq":"")+'" src="'+s+'" alt="" loading="lazy">':ini(faixa,sq)}"""
new_cover = """function coverImg(faixa,artista,sq,id){var e=trackEntry(faixa,artista);var s=e?e.src:null;
 if(s)return '<img class="ava'+(sq?" sq":"")+'" src="'+s+'" alt="" loading="lazy">';
 if(id)return coverTag("track",id,"ava"+(sq?" sq":""));
 var t=null;DATA.tracks.forEach(function(x){if(x[0]===faixa&&x[1]===artista&&!t)t=x});
 if(t)return coverTag("track",t[5],"ava"+(sq?" sq":""));
 var a=artistImg(artista);return a?'<img class="ava'+(sq?" sq":"")+'" src="'+a+'" alt="" loading="lazy">':ini(faixa,sq)}"""
assert old_cover in html, 'coverImg não encontrado'
html = html.replace(old_cover, new_cover, 1)

old_alb = """function albumCoverImg(album,artista,sq){var e=albumEntry(album,artista);var s=e?e.src:artistImg(artista);
 return s?'<img class="ava'+(sq?" sq":"")+'" src="'+s+'" alt="" loading="lazy">':ini(album,sq)}"""
new_alb = """function albumCoverImg(album,artista,sq,id){var e=albumEntry(album,artista);var s=e?e.src:null;
 if(s)return '<img class="ava'+(sq?" sq":"")+'" src="'+s+'" alt="" loading="lazy">';
 if(id)return coverTag("album",id,"ava"+(sq?" sq":""));
 var al=null;EX.albuns.forEach(function(x){if(x.album===album&&x.artista===artista)al=x});
 if(al&&al.spotify_uri)return coverTag("album",al.spotify_uri.split(":").pop(),"ava"+(sq?" sq":""));
 var sv=DATA.albums.filter(function(x){return x[1]===album&&x[2]===artista})[0];
 if(sv)return coverTag("album",sv[0],"ava"+(sq?" sq":""));
 var a=artistImg(artista);return a?'<img class="ava'+(sq?" sq":"")+'" src="'+a+'" alt="" loading="lazy">':ini(album,sq)}"""
assert old_alb in html, 'albumCoverImg não encontrado'
html = html.replace(old_alb, new_alb, 1)

old_ava = """function ava(name,sq){var s=artistImg(name);return s?'<img class="ava'+(sq?" sq":"")+'" src="'+s+'" alt="">':ini(name,sq)}"""
new_ava = """function ava(name,sq){var s=artistImg(name);if(s)return '<img class="ava'+(sq?" sq":"")+'" src="'+s+'" alt="">';
 var lib=artistByName[name];if(lib&&lib[6])return coverTag("artist",lib[6],"ava"+(sq?" sq":""));
 var tid=artistTrackId(name);if(tid)return coverTag("track",tid,"ava"+(sq?" sq":""));
 return ini(name,sq)}"""
assert old_ava in html, 'ava não encontrado'
html = html.replace(old_ava, new_ava, 1)

# passar IDs nas listas de faixas (Sons, onda, piano, radar) e exRowTrack
repls = [
 ("coverImg(t[0],t[1],true)", "coverImg(t[0],t[1],true,t[5])"),
 ("coverImg(t.faixa,t.artista,true)",
  "coverImg(t.faixa,t.artista,true,t.uri?t.uri.split(':').pop():null)"),
 ("albumCoverImg(al.album,al.artista,true)",
  "albumCoverImg(al.album,al.artista,true,al.spotify_uri?al.spotify_uri.split(':').pop():null)"),
]
for a, b in repls:
    n = html.count(a); html = html.replace(a, b); print('repl', a, n)

# Sons/onda: fallback de iniciais vira capa exata por ID
old_fb = """(s?'<img class="ava sq" src="'+s+'" alt="" loading="lazy">':ini(t[0],true))"""
n = html.count(old_fb)
html = html.replace(old_fb, """(s?'<img class="ava sq" src="'+s+'" alt="" loading="lazy">':coverTag("track",t[5],"ava sq"))""")
print('fallback faixas substituidos:', n)

# fichas: hero com capa exata quando não há embutida
html = html.replace(
 "var head=(s?'<img class=\"heroimg\" src=\"'+s+'\" alt=\"\">':ini(name,true).replace('class=\"ini sq\"','class=\"ini heroimg\"'))+",
 "var head=(s?'<img class=\"heroimg\" src=\"'+s+'\" alt=\"\">':(lib&&lib[6]?coverTag(\"artist\",lib[6],\"heroimg\"):(artistTrackId(name)?coverTag(\"track\",artistTrackId(name),\"heroimg\"):ini(name,true).replace('class=\"ini sq\"','class=\"ini heroimg\"'))))+", 1)
# fichaFaixa hero
old_ff = """openSheet((s?'<img class="heroimg" src="'+s+'" alt="">':ini(faixa,true).replace('class="ini sq"','class="ini heroimg"'))+"""
if old_ff in html:
    html = html.replace(old_ff,
        """openSheet((s?'<img class="heroimg" src="'+s+'" alt="">':(uri?coverTag("track",uri.split(":").pop(),"heroimg"):ini(faixa,true).replace('class="ini sq"','class="ini heroimg"')))+""", 1)
    print('fichaFaixa ok')
# fichaAlbum hero
old_fa = """openSheet((s?'<img class="heroimg" src="'+s+'" alt="">':ini(album,true).replace('class="ini sq"','class="ini heroimg"'))+"""
if old_fa in html:
    html = html.replace(old_fa,
        """openSheet((s?'<img class="heroimg" src="'+s+'" alt="">':(salvo?coverTag("album",salvo[0],"heroimg"):(al&&al.spotify_uri?coverTag("album",al.spotify_uri.split(":").pop(),"heroimg"):ini(album,true).replace('class="ini sq"','class="ini heroimg"'))))+""", 1)
    print('fichaAlbum ok')

# CSS do placeholder (nota musical, sem letras) + shimmer
css = """
.cover-load{background:linear-gradient(110deg,var(--card2,#1c1c1c) 40%,var(--card,#262626) 50%,var(--card2,#1c1c1c) 60%);background-size:200% 100%;animation:coverShine 1.2s linear infinite;min-height:44px}
@keyframes coverShine{to{background-position:-200% 0}}
.cover-note{background:var(--card2,#1c1c1c) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%231ed760' stroke-width='2'%3E%3Cpath d='M9 18V5l12-2v13'/%3E%3Ccircle cx='6' cy='18' r='3'/%3E%3Ccircle cx='18' cy='16' r='3'/%3E%3C/svg%3E") center/55% no-repeat}
@media (prefers-reduced-motion:reduce){.cover-load{animation:none}}
"""
assert '</style>' in html
html = html.replace('</style>', css + '</style>', 1)

# textos honestos atualizados
html = html.replace(
 'Fotos e capas são imagens reais validadas por correspondência exata (123/124 no universo principal); homônimo ou dúvida fica com iniciais — nunca foto errada (ARK segue sem imagem validada).',
 'Fotos e capas são imagens reais validadas por correspondência exata; fora do universo principal, a capa oficial é buscada pelo ID exato da faixa/álbum no Spotify (oEmbed) — nunca foto errada, sem iniciais.')
html = html.replace('sem imagem validada — iniciais, nunca foto errada',
                    'capa oficial do Spotify pelo ID exato da faixa/álbum')
html = html.replace('sem imagem validada — iniciais', 'imagem oficial pelo ID exato no Spotify')
html = html.replace('foto do artista (capa sem imagem validada)', 'capa oficial do Spotify pelo ID exato')

open(SRC, 'w', encoding='utf-8').write(html)
print('bytes', len(html.encode()))
print('iniciais restantes no texto:', html.count('iniciais'))
