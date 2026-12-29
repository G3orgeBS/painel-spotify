/* Player de prévia de 30s — Spotify Embed (iFrame API oficial).
 *
 * Por que embed e não preview_url: a Web API descontinuou preview_url para
 * apps novos (retorna null) e o conector Spotify não expõe prévia. O caminho
 * oficial suportado é o Embed: prévia de 30s sem login; faixa inteira para
 * Premium logado naquele navegador. Nada aqui inventa preview_url.
 *
 * API global:
 *   PreviewPlayer.play({ id, title, artist, cover })
 *   PreviewPlayer.toggle()   // play/pause da faixa aberta
 *   PreviewPlayer.close()
 * E delegação global: clique em [data-preview-id] toca aqui, sem navegar.
 * Links sem data-preview-id ficam intactos.
 *
 * Sem autoplay ao carregar: a iFrame API só é buscada no primeiro toque.
 */
(function () {
  'use strict';
  if (window.PreviewPlayer) return; // idempotente se incluído 2x

  var API_SRC = 'https://open.spotify.com/embed/iframe-api/v1';
  var API_TIMEOUT_MS = 7000;
  var EMBED_HEIGHT = 80;

  var state = {
    open: false,
    id: null,          // faixa carregada/aberta
    title: '',
    artist: '',
    cover: '',
    isPlaying: false,  // último estado conhecido (evento ou otimista)
    mode: null,        // 'api' | 'fallback' | null
    controller: null,  // EmbedController da iFrame API
    controllerReady: false,
    api: null,         // objeto IFrameAPI quando pronto
    apiLoading: false,
    apiFailed: false,
    pendingPlay: false, // tocar assim que o controller ficar pronto
    fallbackLoadedId: null
  };

  var els = null; // DOM do player, criado sob demanda no 1º play

  /* ---------- utilidades ---------- */

  // Aceita ID puro, spotify:track:ID ou URL open.spotify.com/track/ID.
  function parseId(raw) {
    if (!raw) return null;
    var s = String(raw).trim();
    var m = s.match(/^[A-Za-z0-9]{22}$/) ||
            s.match(/^spotify:track:([A-Za-z0-9]{22})$/) ||
            s.match(/open\.spotify\.com\/(?:intl-[a-z]{2}\/)?(?:embed\/)?track\/([A-Za-z0-9]{22})/);
    return m ? (m[1] || m[0]) : null;
  }

  function trackUrl(id) {
    return 'https://open.spotify.com/track/' + id;
  }

  // Embed interno: a variante documentada é a escura (theme=0 / theme:'dark').
  // No claro (body.claro) omitimos o parâmetro e o Spotify usa o padrão dele;
  // quem acompanha o tema é o chrome do player, via variáveis do oficial.
  function embedUrl(id) {
    var url = 'https://open.spotify.com/embed/track/' + id + '?utm_source=generator';
    if (!document.body.classList.contains('claro')) url += '&theme=0';
    return url;
  }
  function entityUrl(id) { // p/ iFrame API: query é preservada no embed
    var url = trackUrl(id) + '?utm_source=generator';
    if (!document.body.classList.contains('claro')) url += '&theme=0';
    return url;
  }

  function searchUrl(title, artist) {
    var q = [title, artist].filter(Boolean).join(' ').trim();
    return q ? 'https://open.spotify.com/search/' + encodeURIComponent(q) : null;
  }

  /* ---------- DOM ---------- */

  function ensureDom() {
    if (els) return els;
    var root = document.createElement('section');
    root.className = 'preview-player';
    root.setAttribute('role', 'region');
    root.setAttribute('aria-label', 'Player de prévia');
    root.hidden = true;
    root.innerHTML =
      '<div class="preview-player__head">' +
        '<img class="preview-player__cover" alt="" hidden>' +
        '<span class="preview-player__cover preview-player__cover--empty" aria-hidden="true">\u266A</span>' +
        '<span class="preview-player__meta">' +
          '<span class="preview-player__title"></span>' +
          '<span class="preview-player__artist"></span>' +
        '</span>' +
        '<a class="preview-player__spotify" target="_blank" rel="noopener">Ouvir no Spotify</a>' +
        '<button type="button" class="preview-player__close" aria-label="Fechar player">\u00D7</button>' +
      '</div>' +
      '<div class="preview-player__embed"></div>' +
      '<p class="preview-player__status" aria-live="polite"></p>';
    document.body.appendChild(root);
    els = {
      root: root,
      cover: root.querySelector('img.preview-player__cover'),
      coverEmpty: root.querySelector('.preview-player__cover--empty'),
      title: root.querySelector('.preview-player__title'),
      artist: root.querySelector('.preview-player__artist'),
      spotify: root.querySelector('.preview-player__spotify'),
      closeBtn: root.querySelector('.preview-player__close'),
      embed: root.querySelector('.preview-player__embed'),
      status: root.querySelector('.preview-player__status')
    };
    els.closeBtn.addEventListener('click', function () { close(); });
    return els;
  }

  function setStatus(msg) {
    if (els) els.status.textContent = msg || '';
  }

  function syncHeight() {
    if (!els || !state.open) return;
    var h = els.root.offsetHeight;
    if (h > 0) {
      document.documentElement.style.setProperty('--preview-player-h', h + 'px');
    }
  }
  window.addEventListener('resize', syncHeight);

  function renderHead() {
    ensureDom();
    els.title.textContent = state.title || 'Prévia no Spotify';
    els.artist.textContent = state.artist || '';
    els.spotify.href = trackUrl(state.id);
    if (state.cover) {
      els.cover.src = state.cover;
      els.cover.hidden = false;
      els.coverEmpty.hidden = true;
      els.cover.onerror = function () {
        els.cover.hidden = true;
        els.coverEmpty.hidden = false;
      };
    } else {
      els.cover.removeAttribute('src');
      els.cover.hidden = true;
      els.coverEmpty.hidden = false;
    }
  }

  // Estado visual: .is-playing + aria-pressed só nos botões da faixa tocando.
  function syncButtons() {
    var nodes = document.querySelectorAll('[data-preview-id]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var mine = state.open && state.isPlaying &&
                 parseId(el.getAttribute('data-preview-id')) === state.id;
      el.classList.toggle('is-playing', !!mine);
      el.setAttribute('aria-pressed', mine ? 'true' : 'false');
    }
  }

  function setPlaying(playing) {
    state.isPlaying = !!playing;
    syncButtons();
  }

  function openBar() {
    ensureDom();
    state.open = true;
    els.root.hidden = false;
    document.body.classList.add('preview-open');
    renderHead();
    syncHeight();
    // offsetHeight pode mudar depois que o embed monta; remede no próximo frame.
    if (window.requestAnimationFrame) window.requestAnimationFrame(syncHeight);
  }

  /* ---------- iFrame API oficial ---------- */

  function loadApi(onReady, onFail) {
    if (state.api) { onReady(state.api); return; }
    if (state.apiFailed) { onFail(); return; }
    if (state.apiLoading) {
      // Já há uma carga em andamento: espera o desfecho dela.
      var wait = setInterval(function () {
        if (state.api) { clearInterval(wait); onReady(state.api); }
        else if (state.apiFailed) { clearInterval(wait); onFail(); }
      }, 150);
      return;
    }
    state.apiLoading = true;

    var settled = false;
    var timer = setTimeout(function () {
      if (settled) return;
      settled = true;
      state.apiLoading = false;
      state.apiFailed = true; // próximo play tenta o fallback direto
      onFail();
    }, API_TIMEOUT_MS);

    // Preserva um handler que a página já tenha definido.
    var previous = window.onSpotifyIframeApiReady;
    window.onSpotifyIframeApiReady = function (IFrameAPI) {
      if (typeof previous === 'function') {
        try { previous(IFrameAPI); } catch (e) { /* handler alheio não quebra o player */ }
      }
      state.api = IFrameAPI;
      state.apiLoading = false;
      state.apiFailed = false;
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        onReady(IFrameAPI);
      }
      // Se chegou depois do timeout, fica guardada: o próximo play (após
      // fechar o fallback atual) usa a API; não interrompe o que está tocando.
    };

    var script = document.createElement('script');
    script.src = API_SRC;
    script.async = true;
    script.onerror = function () {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      state.apiLoading = false;
      state.apiFailed = true;
      onFail();
    };
    document.head.appendChild(script);
  }

  function createController(IFrameAPI) {
    ensureDom();
    els.embed.innerHTML = '';
    var placeholder = document.createElement('div');
    els.embed.appendChild(placeholder);
    state.mode = 'api';
    state.controllerReady = false;
    IFrameAPI.createController(placeholder, {
      url: entityUrl(state.id),
      width: '100%',
      height: EMBED_HEIGHT
    }, function (controller) {
      state.controller = controller;
      controller.addListener('ready', function () {
        state.controllerReady = true;
        syncHeight();
        if (state.open && state.pendingPlay) {
          state.pendingPlay = false;
          tryPlay();
        }
      });
      controller.addListener('playback_started', function () {
        setStatus('');
        setPlaying(true);
      });
      controller.addListener('playback_update', function (e) {
        var d = (e && e.data) || {};
        if (typeof d.isPaused === 'boolean') {
          setPlaying(!d.isPaused);
          if (!d.isPaused) setStatus('');
        }
      });
    });
  }

  function tryPlay() {
    if (!state.controller) { state.pendingPlay = true; return; }
    try {
      state.controller.play();
      // Otimista: playback_update corrige se o navegador bloquear
      // (autoplay pode exigir toque dentro do próprio player).
      setPlaying(true);
      setStatus('Se não começar, toque no play do player acima.');
    } catch (e) {
      setStatus('Toque no play do player acima para ouvir a prévia.');
    }
  }

  function playViaApi() {
    loadApi(function (IFrameAPI) {
      if (!state.open) return; // fechou enquanto carregava
      if (!state.controller) {
        state.pendingPlay = true;
        createController(IFrameAPI);
        return;
      }
      // Troca de faixa na hora, sem recriar o iframe.
      if (typeof state.controller.loadEntity === 'function') {
        state.controller.loadEntity(entityUrl(state.id));
      } else if (typeof state.controller.loadUri === 'function') {
        state.controller.loadUri('spotify:track:' + state.id);
      }
      if (state.controllerReady) tryPlay();
      else state.pendingPlay = true;
    }, function () {
      if (!state.open) return;
      playViaFallback();
    });
  }

  /* ---------- fallback: iframe embed simples ---------- */

  function playViaFallback() {
    ensureDom();
    state.mode = 'fallback';
    state.controller = null;
    els.embed.innerHTML = '';
    var iframe = document.createElement('iframe');
    iframe.src = embedUrl(state.id);
    iframe.title = 'Prévia no Spotify' + (state.title ? ': ' + state.title : '');
    iframe.width = '100%';
    iframe.height = String(EMBED_HEIGHT);
    iframe.loading = 'lazy';
    iframe.setAttribute('allow',
      'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture');
    iframe.setAttribute('allowfullscreen', '');
    els.embed.appendChild(iframe);
    state.fallbackLoadedId = state.id;
    // Sem eventos do iframe simples: estado é presumido e o toque pode
    // precisar acontecer dentro do player (limitação honesta do embed).
    setPlaying(true);
    setStatus('Toque no play do player acima para ouvir a prévia de 30s.');
    syncHeight();
  }

  /* ---------- API pública ---------- */

  function play(track) {
    track = track || {};
    var id = parseId(track.id);
    if (!id) {
      // Nunca botão morto: sem ID, o play leva à busca no Spotify.
      var url = searchUrl(track.title, track.artist);
      if (url && window.SpotifyAppLink) window.SpotifyAppLink.open(url);
      else if (url) window.open(url, '_blank', 'noopener');
      return false;
    }

    // Mesmo botão/faixa já aberta = alterna play/pause.
    if (state.open && state.id === id) { toggle(); return true; }

    state.id = id;
    state.title = track.title || '';
    state.artist = track.artist || '';
    state.cover = track.cover || '';
    openBar();
    setStatus('Carregando prévia…');
    setPlaying(false);

    if (state.mode === 'fallback' && !state.api) {
      playViaFallback(); // troca o iframe pela faixa nova
    } else {
      playViaApi();
    }
    syncButtons();
    return true;
  }

  function toggle() {
    if (!state.open || !state.id) return false;
    if (state.mode === 'api' && state.controller) {
      if (typeof state.controller.togglePlay === 'function') {
        state.controller.togglePlay();
      } else if (state.isPlaying) {
        state.controller.pause();
      } else {
        state.controller.play();
      }
      setPlaying(!state.isPlaying); // playback_update confirma/corrige
      return true;
    }
    if (state.mode === 'fallback') {
      // Iframe simples não aceita comando externo: pausar = descarregar;
      // retomar = recarregar (a prévia recomeça). Limitação do fallback.
      if (state.isPlaying) {
        els.embed.innerHTML = '';
        state.fallbackLoadedId = null;
        setPlaying(false);
        setStatus('Pausado. Toque de novo para recarregar a prévia.');
      } else {
        playViaFallback();
      }
      return true;
    }
    // Ainda carregando a API: registra a intenção.
    state.pendingPlay = !state.pendingPlay;
    return true;
  }

  function close() {
    if (state.controller && typeof state.controller.pause === 'function') {
      try { state.controller.pause(); } catch (e) { /* já destruído */ }
    }
    if (state.mode === 'fallback' && els) {
      els.embed.innerHTML = ''; // parar o áudio do iframe simples
      state.fallbackLoadedId = null;
      state.mode = null; // próximo play tenta a API de novo, se ela chegou
    }
    state.open = false;
    state.pendingPlay = false;
    setPlaying(false);
    document.body.classList.remove('preview-open');
    if (els) els.root.hidden = true;
    syncButtons();
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && state.open) close();
  });

  /* ---------- delegação global ---------- */

  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest
      ? e.target.closest('[data-preview-id]')
      : null;
    if (!el) return; // links/botões sem data-preview-id: intactos

    // Link discreto aninhado (ex.: "Ouvir no Spotify" ao lado do play):
    // se o clique foi num <a> interno sem data-preview-id, ele navega.
    var innerLink = e.target.closest('a[href]');
    if (innerLink && innerLink !== el &&
        !innerLink.hasAttribute('data-preview-id')) return;

    // Ctrl/Cmd/Shift/clique do meio num link: respeita abrir em nova aba.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1) return;

    e.preventDefault(); // play principal toca aqui, não navega
    play({
      id: el.getAttribute('data-preview-id'),
      title: el.getAttribute('data-preview-title') || '',
      artist: el.getAttribute('data-preview-artist') || '',
      cover: el.getAttribute('data-preview-cover') || ''
    });
  });

  window.PreviewPlayer = { play: play, toggle: toggle, close: close };
})();
