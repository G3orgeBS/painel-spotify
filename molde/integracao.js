/* Integração Caixa Preta Sonora — molde v1.1.
   Roda depois dos scripts do oficial: troca a abertura do Início pelo
   extrato, injeta a Caixa Preta em Meu 2026, turbina o piano de Sons
   com o vinil da campeã e põe play de prévia nas listas de faixas. */
(function () {
  "use strict";
  var VERSION = "__MOLDE_VERSION__";
  window.MOLDE_VERSION = VERSION;

  var CAMPEAS = [
    { nome: "Sol maior", curto: "Sol", minor: false, track: "“Heroes”", artist: "David Bowie", plays: 15, id: "7Jh1bpe76CNTCgdgAdBw4Z", cover: "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02204f41d52743c6a9efd62985" },
    { nome: "Ré maior", curto: "Ré", minor: false, track: "“É D’Oxum”", artist: "Geronimo Santana", plays: 13, id: "3ccyAYIzRKl75vpXzhYTlJ", cover: "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02ddd4453fd00465a97030dc29" },
    { nome: "Dó maior", curto: "Dó", minor: false, track: "“One Day”", artist: "Björk", plays: 11, id: "1k9y7iGRJvg5Kdvd94SGTi", cover: "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e020e4537529239acaa1ef86cae" },
    { nome: "Lá maior", curto: "Lá", minor: false, track: "“Tom Sawyer”", artist: "Rush", plays: 12, id: "3QZ7uX97s82HFYSmQUAN1D", cover: "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e0272833c1ae3343cbfb4617073" },
    { nome: "Fá maior", curto: "Fá", minor: false, track: "“Um Sonho”", artist: "Nação Zumbi", plays: 15, id: "6LD3no7MTmPoyFoBh4UNDX", cover: "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e0217f98ef78d0b5c159ad785e8" },
    { nome: "Si menor", curto: "Si", minor: true, track: "“6 Minutos”", artist: "Otto e Ilhan Ersahin", plays: 11, id: "7HdukeWQLDCLWFHEOUYYR4", cover: "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02068c6bfc789f3bdf210c786c" },
    { nome: "Mi menor", curto: "Mi", minor: true, track: "“I’m Broke”", artist: "Black Joe Lewis & The Honeybears", plays: 11, id: "0SQs0HOHIQpnYzqCN1PSrU", cover: "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02dcb94702f79418db987c615b" },
    { nome: "Lá menor", curto: "Lá", minor: true, track: "“The Last In Line”", artist: "Dio", plays: 13, id: "5fIZDuxfuM4tANRHZ8Btju", cover: "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e0220656ec399a0b212afc31d30" }
  ];
  function campeas() {
    var ext = window.CB_PLAY;
    if (Array.isArray(ext) && ext.length) {
      return ext.map(function (k) {
        return {
          nome: k.nome, curto: (k.curto || "").replace(/\s*m$/, ""), minor: !!k.minor,
          track: k.track, artist: k.artist, plays: k.plays,
          id: k.id || ((k.url || "").split("/track/")[1] || "").split("?")[0],
          cover: k.cover
        };
      });
    }
    return CAMPEAS;
  }

  /* ícones próprios dos atalhos (SVG traço fino, sem emoji) */
  var ICO = {
    extrato: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5h12V21l-2-1.4L14 21l-2-1.4L10 21l-2-1.4L6 21z"/><path d="M9 8h6M9 11.5h6"/><path d="M9 15.2c.8-.7 1.7-.7 2.5 0s1.7.7 2.5 0"/></svg>',
    signos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.2"/><ellipse cx="12" cy="12" rx="8.2" ry="3.1" transform="rotate(-24 12 12)"/><path d="M12 7.2l1.1 2.7 2.7 1.1-2.7 1.1L12 14.8l-1.1-2.7-2.7-1.1 2.7-1.1z" fill="currentColor" stroke="none"/><circle cx="18.6" cy="5.2" r=".9" fill="currentColor" stroke="none"/></svg>',
    mapa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.6"/><path d="M3.4 12h17.2M12 3.4c2.5 2.4 3.8 5.3 3.8 8.6s-1.3 6.2-3.8 8.6c-2.5-2.4-3.8-5.3-3.8-8.6S9.5 5.8 12 3.4z"/><circle cx="15.8" cy="8.4" r="1.15" fill="currentColor" stroke="none"/></svg>',
    seta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>'
  };
  function atalho(goto, classe, icone, titulo, sub) {
    return '<button class="cb-atalho ' + classe + '" data-cb-goto="' + goto + '">' +
      '<span class="cb-atalho-ico">' + icone + '</span>' +
      '<span class="cb-atalho-txt"><b>' + titulo + '</b><small>' + sub + '</small></span>' +
      '<span class="cb-atalho-seta">' + ICO.seta + '</span></button>';
  }
  function heroExtrato() {
    return '<div class="cb-hero">' +
      '<div class="cb-lab">Caixa Preta Sonora</div>' +
      '<div class="cb-big">Meu ano custou <b>15 centavos por hora</b></div>' +
      '<p class="cb-sub">Paguei R$ 286,80 de Premium e ouvi 1.883,2 horas: <b>R$ 0,15 por hora</b>, R$ 1,01 por dia ouvido. E os artistas receberam mais do que eu paguei — saldo positivo pra música.</p>' +
      '<div class="cb-atalhos">' +
      atalho("cb-extrato", "cb-a-extrato", ICO.extrato, "Extrato completo", "a conta do ano") +
      atalho("cb-horoscopo", "cb-a-signos", ICO.signos, "Horóscopo dos signos", "12 signos, meu som") +
      atalho("cb-geografia", "cb-a-mapa", ICO.mapa, "Mapa do meu ouvido", "de onde veio") +
      '</div>' +
      '<p class="cb-conta">Conta aberta: Premium a R$ 23,90/mês por 12 meses; royalties estimados, conta no extrato.</p>' +
      '</div>';
  }

  function caixaHTML() {
    var tpl = document.getElementById("cbTemplate");
    if (!tpl) return "";
    var wrap = document.createElement("div");
    wrap.appendChild(tpl.content.cloneNode(true));
    var root = wrap.querySelector("#caixaPreta");
    return root ? root.outerHTML : wrap.innerHTML;
  }

  var origInicio = RENDER.inicio, origAno = RENDER.ano, origInit = initCharts;
  RENDER.inicio = function () { return heroExtrato() + origInicio(); };
  RENDER.ano = function () {
    var html = origAno(), caixa = caixaHTML();
    var anchor = '<div class="card"><h2>Faixas mais repetidas</h2>';
    var i = html.indexOf(anchor);
    return i >= 0 ? html.slice(0, i) + caixa + html.slice(i) : html + caixa;
  };
  initCharts = function () {
    origInit();
    if (document.getElementById("caixaPreta") && typeof initCaixaPreta === "function") {
      try { initCaixaPreta(); } catch (e) { /* caixa não derruba o painel */ }
    }
    enhancePiano();
    enhanceTrackRows(document);
    bindAtalhos();
  };

  function bindAtalhos() {
    document.querySelectorAll("[data-cb-goto]").forEach(function (b) {
      b.onclick = function () {
        state.tab = "ano"; render();
        var el = document.getElementById(b.dataset.cbGoto);
        if (el) setTimeout(function () { el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 60);
      };
    });
  }

  /* --- piano único turbinado: vinil da campeã da tonalidade --- */
  function enhancePiano() {
    var det = document.getElementById("g9det"), piano = document.getElementById("piano9");
    if (!det || !piano || document.getElementById("cbVinyl")) return;
    var box = document.createElement("div");
    box.className = "cb-vinyl"; box.id = "cbVinyl"; box.setAttribute("aria-live", "polite");
    det.parentNode.insertBefore(box, det.nextSibling);
    piano.addEventListener("click", function (e) {
      var btn = e.target.closest("button"); if (!btn) return;
      var label = (btn.textContent || "").replace(/[0-9]/g, "").trim();
      var minor = typeof GX !== "undefined" && GX.pianoMode === 0;
      var k = campeas().filter(function (c) { return c.curto === label && c.minor === minor; })[0];
      if (!k) { box.classList.remove("on"); box.innerHTML = ""; return; }
      box.innerHTML =
        '<div class="cb-disc"><img src="' + k.cover + '" alt=""></div>' +
        '<div><div class="cb-vlab">Campeã em ' + k.nome + '</div>' +
        '<div class="cb-vtitle">' + k.track + '</div>' +
        '<div class="cb-vsub">' + k.artist + ' · ' + k.plays + ' plays em 2026</div>' +
        '<div class="cb-vactions">' +
        '<button class="cb-vplay" data-preview-id="' + k.id + '" data-preview-title="' + k.track.replace(/"/g, "&quot;") + '" data-preview-artist="' + k.artist.replace(/"/g, "&quot;") + '" data-preview-cover="' + k.cover + '">Ouvir prévia</button>' +
        '<a class="cb-vlink" href="https://open.spotify.com/track/' + k.id + '" target="_blank" rel="noopener">Ouvir no Spotify</a>' +
        '</div></div>';
      box.classList.add("on");
    });
  }

  /* --- play de prévia nas listas de faixas do oficial --- */
  var PLAY_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';
  function trackIdByName(name, artist) {
    try {
      var t = DATA.tracks.filter(function (x) { return x[0] === name && x[1] === artist; })[0];
      if (t) return t[5];
      var ex = EX.faixas.filter(function (x) { return x.faixa === name && x.artista === artist; })[0];
      if (ex && ex.uri) return ex.uri.split(":").pop();
    } catch (e) {}
    return null;
  }
  function addChip(row, id, title, artist) {
    if (!id || row.querySelector(".cb-play-chip")) return;
    var chip = document.createElement("span");
    chip.className = "cb-play-chip"; chip.setAttribute("role", "button"); chip.tabIndex = 0;
    chip.setAttribute("aria-label", "Ouvir prévia de " + title);
    chip.dataset.previewId = id; chip.dataset.previewTitle = title; chip.dataset.previewArtist = artist || "";
    var img = row.querySelector("img"); if (img && img.src) chip.dataset.previewCover = img.src;
    chip.innerHTML = PLAY_SVG;
    row.appendChild(chip);
  }
  function enhanceTrackRows(root) {
    root.querySelectorAll("button.row[data-track]").forEach(function (row) {
      var t = row.querySelector(".t"), s = row.querySelector(".s");
      addChip(row, row.dataset.track, t ? t.textContent : "", s ? s.textContent.split(" · ")[0] : "");
    });
    root.querySelectorAll("button.row[data-trackname]").forEach(function (row) {
      addChip(row, trackIdByName(row.dataset.trackname, row.dataset.trackartist),
        row.dataset.trackname, row.dataset.trackartist);
    });
    root.querySelectorAll("a.g9row").forEach(function (row) {
      var m = (row.getAttribute("href") || "").match(/\/track\/([A-Za-z0-9]+)/);
      if (!m) return;
      row.dataset.previewId = m[1];
      var t = row.querySelector(".g9t"), s = row.querySelector(".g9s");
      row.dataset.previewTitle = t ? t.textContent : "";
      row.dataset.previewArtist = s ? s.textContent : "";
      var img = row.querySelector("img"); if (img && img.src) row.dataset.previewCover = img.src;
      var play = row.querySelector(".g9play"); if (play) play.textContent = "▶ Prévia";
    });
  }
  /* chip dentro de botão-linha: não abrir a ficha ao tocar no play */
  document.addEventListener("click", function (e) {
    var chip = e.target.closest && e.target.closest(".cb-play-chip");
    if (!chip) return;
    e.preventDefault(); e.stopPropagation();
    if (window.PreviewPlayer) PreviewPlayer.play({
      id: chip.dataset.previewId, title: chip.dataset.previewTitle,
      artist: chip.dataset.previewArtist, cover: chip.dataset.previewCover
    });
  }, true);
  document.addEventListener("keydown", function (e) {
    var chip = e.target.closest && e.target.closest(".cb-play-chip");
    if (chip && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); chip.click(); }
  });
  /* listas geradas depois (piano, busca, gênero) ganham play também */
  var mo = new MutationObserver(function (muts) {
    muts.forEach(function (m) {
      m.addedNodes.forEach(function (n) {
        if (n.nodeType === 1) enhanceTrackRows(n.parentNode || document);
      });
    });
  });
  mo.observe(document.getElementById("main"), { childList: true, subtree: true });

  /* --- "Ouvir no Spotify" abre o APP; web só sem o app instalado ---
     No celular (Android/iOS): tenta spotify:<tipo>:<id>; se a página não
     sair de cena em ~1,2s (app ausente), cai na web. Desktop: web direto.
     Botões de prévia [data-preview-id] não são interceptados: a prévia
     continua tocando dentro do painel. */
  function parseSpotifyUrl(url) {
    var m = String(url || "").match(/open\.spotify\.com\/(?:intl-[a-z]{2}\/(?:[a-z]{2}\/)?)?(track|artist|album|playlist|episode|show)\/([A-Za-z0-9]+)/);
    if (m) return { tipo: m[1], id: m[2], app: "spotify:" + m[1] + ":" + m[2] };
    var q = String(url || "").match(/open\.spotify\.com\/(?:intl-[a-z]{2}\/(?:[a-z]{2}\/)?)?search\/(.+?)(?:[?#]|$)/);
    if (q) return { tipo: "search", id: q[1], app: "spotify:search:" + q[1] };
    return null;
  }
  function ehCelular() {
    var ua = navigator.userAgent || "";
    return /Android|iPhone|iPad|iPod/i.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }
  function abrirSpotify(webUrl) {
    var alvo = parseSpotifyUrl(webUrl);
    if (!alvo || !ehCelular()) { window.open(webUrl, "_blank", "noopener"); return; }
    var saiu = false, t0 = Date.now();
    function marcarSaida() { saiu = true; }
    function aoEsconder() { if (document.hidden) saiu = true; }
    document.addEventListener("visibilitychange", aoEsconder);
    window.addEventListener("pagehide", marcarSaida);
    window.addEventListener("blur", marcarSaida);
    setTimeout(function () {
      document.removeEventListener("visibilitychange", aoEsconder);
      window.removeEventListener("pagehide", marcarSaida);
      window.removeEventListener("blur", marcarSaida);
      /* app abriu (página escondeu/perdeu foco) ou o relógio pulou = voltou
         do app: não abre a web por cima. */
      if (saiu || document.hidden || Date.now() - t0 > 2600) return;
      var aba = window.open(webUrl, "_blank", "noopener");
      if (!aba) window.location.assign(webUrl); /* popup barrado: web na mesma aba */
    }, 1200);
    window.location.href = alvo.app;
  }
  window.SpotifyAppLink = { open: abrirSpotify, parse: parseSpotifyUrl };
  document.addEventListener("click", function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1) return;
    var a = e.target.closest && e.target.closest('a[href*="open.spotify.com/"]');
    if (!a || a.hasAttribute("data-preview-id")) return; /* prévia fica no painel */
    if (!parseSpotifyUrl(a.href)) return; /* embed/oembed e afins: intactos */
    e.preventDefault(); e.stopPropagation();
    abrirSpotify(a.href);
  }, true);

  /* --- botão flutuante "Faça o seu!" + folha de como funciona (v1.3.0) ---
     Clique abre folha elegante com o resumo; "Chamar no direct" copia a
     mensagem pronta e abre o direct (ig.me abre o app do Instagram se
     instalado, senão a web). Pré-preencher texto no direct não é suportado
     de forma confiável pela plataforma — por isso copiar + colar. */
  var IG_HANDLE = "__INSTAGRAM_HANDLE__";
  var GUIA_URL = "__GUIA_URL__";
  var MSG_DIRECT = "Quero fazer o meu painel! Como funciona?";
  var ICO_CHAT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.6A8.5 8.5 0 1 1 21 11.5z"/><path d="M12 8v6M9 11h6"/></svg>';
  function copiarTexto(txt) {
    function legado() {
      try {
        var ta = document.createElement("textarea");
        ta.value = txt; ta.setAttribute("readonly", "");
        ta.style.position = "fixed"; ta.style.opacity = "0";
        ta.style.top = "0"; ta.style.left = "0";
        document.body.appendChild(ta);
        ta.focus({ preventScroll: true }); ta.select();
        ta.setSelectionRange(0, txt.length);
        var ok = document.execCommand("copy");
        ta.remove(); return ok;
      } catch (e) { return false; }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(txt).then(function () { return true; }, legado);
    }
    return Promise.resolve(legado());
  }
  function initFacaOSeu() {
    if (!IG_HANDLE || document.getElementById("cbFab")) return;
    var fab = document.createElement("button");
    fab.type = "button"; fab.id = "cbFab"; fab.className = "cb-fab";
    fab.setAttribute("aria-haspopup", "dialog");
    fab.setAttribute("aria-label", "Faça o seu! Ver como funciona");
    fab.innerHTML = '<span class="cb-fab-ico">' + ICO_CHAT + '</span>' +
      '<span class="cb-fab-txt">Faça o seu!</span>';
    document.body.appendChild(fab);

    var folha = document.createElement("div");
    folha.className = "cb-faca"; folha.id = "cbFaca";
    folha.innerHTML =
      '<div class="cb-faca-card" role="dialog" aria-modal="true" aria-labelledby="cbFacaTitulo">' +
      '<button type="button" class="cb-faca-x" data-cb-faca-fechar aria-label="Fechar">✕</button>' +
      '<div class="cb-faca-lab">Caixa Preta Sonora · sob encomenda</div>' +
      '<h2 id="cbFacaTitulo">O Spotify te conta no fim. <b>Eu te mostro durante</b> e com mais detalhes.</h2>' +
      '<p class="cb-faca-sub">Um painel com os seus dados de verdade — extrato, signos, mapa do ouvido e o resto que você viu aqui. Como funciona:</p>' +
      '<ol class="cb-faca-passos">' +
      '<li><span class="cb-faca-num">1</span><div><b>Você pede o seu histórico</b>' +
      '<span>Histórico ampliado do Spotify, pelo guia passo a passo. É grátis e não compromete você com nada.</span></div></li>' +
      '<li><span class="cb-faca-num">2</span><div><b>Você me manda o arquivo</b>' +
      '<span>Eu monto o seu painel sob encomenda, com as suas músicas, artistas e horas reais.</span></div></li>' +
      '<li><span class="cb-faca-num">3</span><div><b>Acompanha mês a mês</b>' +
      '<span>Mandou histórico novo, o painel se atualiza. Seu ano em música durante o ano — não só na retrospectiva.</span></div></li>' +
      '</ol>' +
      '<div class="cb-faca-msg"><p>“' + MSG_DIRECT + '”</p>' +
      '<button type="button" class="cb-faca-copy" id="cbFacaCopy">Copiar</button></div>' +
      '<button type="button" class="cb-faca-btn" id="cbFacaDirect">' + ICO_CHAT +
      '<span>Chamar no direct</span></button>' +
      '<p class="cb-faca-nota">Ao chamar, a mensagem acima já vai copiada — é só colar no direct de @' + IG_HANDLE + '.</p>' +
      (GUIA_URL ? '<a class="cb-faca-guia" href="' + GUIA_URL + '" target="_blank" rel="noopener">Ver o guia do histórico</a>' : '') +
      '</div>';
    document.body.appendChild(folha);

    var ultimoFoco = null, overflowAntes = "";
    function abrir() {
      ultimoFoco = document.activeElement;
      overflowAntes = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      folha.classList.add("on");
      var alvo = folha.querySelector("#cbFacaDirect");
      if (alvo) setTimeout(function () { alvo.focus(); }, 60);
    }
    function fechar() {
      folha.classList.remove("on");
      document.body.style.overflow = overflowAntes;
      if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
    }
    fab.addEventListener("click", abrir);
    folha.addEventListener("click", function (e) {
      if (e.target === folha || e.target.closest("[data-cb-faca-fechar]")) fechar();
    });
    document.addEventListener("keydown", function (e) {
      if (!folha.classList.contains("on")) return;
      if (e.key === "Escape") { fechar(); return; }
      if (e.key !== "Tab") return;
      var focaveis = folha.querySelectorAll("button, a[href]");
      if (!focaveis.length) return;
      var primeiro = focaveis[0], ultimo = focaveis[focaveis.length - 1];
      if (e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
      else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
    });

    var btnCopy = folha.querySelector("#cbFacaCopy");
    btnCopy.addEventListener("click", function () {
      copiarTexto(MSG_DIRECT).then(function (ok) {
        btnCopy.textContent = ok ? "Copiada!" : "Copie na mão";
        setTimeout(function () { btnCopy.textContent = "Copiar"; }, 2200);
      });
    });

    var btnDirect = folha.querySelector("#cbFacaDirect");
    btnDirect.addEventListener("click", function () {
      if (btnDirect.disabled) return;
      btnDirect.disabled = true;
      var rotulo = btnDirect.querySelector("span");
      copiarTexto(MSG_DIRECT).then(function (ok) {
        rotulo.textContent = ok ? "Mensagem copiada — abrindo o direct…" : "Abrindo o direct…";
        setTimeout(function () {
          var url = "https://ig.me/m/" + IG_HANDLE;
          if (ehCelular()) window.location.assign(url); /* app se instalado, senão web */
          else window.open(url, "_blank", "noopener");
          btnDirect.disabled = false;
          rotulo.textContent = "Chamar no direct";
        }, 500);
      });
    });

    /* encolhe ao rolar para baixo; expande ao voltar, parar ou chegar ao topo */
    var yAntes = window.scrollY || 0, timer = null;
    window.addEventListener("scroll", function () {
      var y = window.scrollY || 0;
      if (y > 260 && y > yAntes + 6) fab.classList.add("compact");
      else if (y < yAntes - 6 || y <= 260) fab.classList.remove("compact");
      yAntes = y;
      clearTimeout(timer);
      timer = setTimeout(function () { fab.classList.remove("compact"); }, 1100);
    }, { passive: true });
  }
  initFacaOSeu();

  render();
})();
