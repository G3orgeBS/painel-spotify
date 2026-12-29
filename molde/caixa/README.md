# Caixa Preta Sonora — módulo reutilizável

Extraído de `teste-extrato/template-v3.html` (página de teste) para encaixar na aba
**Meu 2026** do painel. **Não publicado**; oficial/privado não foram tocados.
Dados e textos aprovados mantidos exatamente (extrato R$ 0,15/hora, 12 signos, mapa com
bandeiras grandes + nome do país, semana, pulos, underground, BPM, cartão compartilhável).
Fora do módulo: piano/`toca`, CTA final, header e nav da página de teste.

## Arquivos

- `caixa.html` — `<div id="caixaPreta">` com nav interna de âncoras + 8 seções.
- `caixa.css` — tudo escopado sob `#caixaPreta` (variáveis no próprio `#caixaPreta`,
  nada global vaza; keyframes renomeados `cb-beat`/`cb-fadein`).
- `caixa.js` — IIFE; expõe `window.initCaixaPreta` e `window.CB_PLAY`.

## IDs

Âncoras: `cb-extrato`, `cb-horoscopo`, `cb-geografia`, `cb-semana`, `cb-pulos`,
`cb-underground`, `cb-bpm`, `cb-cartao` (nav: `cb-topNav`).
Internos, todos prefixados `cb-`: `cb-convBtns`, `cb-convBox`, `cb-monthRange`,
`cb-monthCostBox`, `cb-rateio`, `cb-signSelect`, `cb-signRail`, `cb-signDots`, `cb-signBox`,
`cb-worldMap`, `cb-mapInner`, `cb-ocean`, `cb-geoPins`, `cb-mapReset`, `cb-geoLegend`,
`cb-geoBox`, `cb-split`, `cb-splitImgUtil`, `cb-splitImgFds`, `cb-splitRange`, `cb-duelBox`,
`cb-weekBars`, `cb-dayBox`, `cb-skipList`, `cb-shuffleToggle`, `cb-shuffleFill`,
`cb-shuffleTxt`, `cb-needle`, `cb-strataBtns`, `cb-strataBox`, `cb-bpmBtns`, `cb-bpmBox`,
`cb-profileCard`, `cb-shareCard`, `cb-downloadCard`, `cb-shareStatus`, `cb-logo`.

## Como usar (build + init)

1. Build substitui os placeholders, como no `gerar-v3.py`:
   - `__COVERS__` em `caixa.js` → objeto chave→dataURI das capas (mesmas 43 chaves do
     `gerar-v3.py`: ozric, gil, bcc, purple, joanne, mmw, sabbath, siena, matthew, crowes,
     whipping, creepin, extra, keepit, vintage, maiden, ark, mirrors, amorica, electric,
     rush, temperance, stones, gary, criolo, brant, bruce, jack, luiz, greta, pantera,
     dream, froid, aerosmith, newselph, cordel, seujorge, dimelo, baiana, goodbye, magic,
     bach, maglore).
   - `__LOGO__` em `caixa.html` → base64 do logo (sem prefixo), no `<img id="cb-logo" hidden>`
     dentro da seção do cartão (era o header da página de teste; o canvas do cartão lê daí).
2. Inserir `caixa.html` na aba, incluir `caixa.css` e `caixa.js` uma vez.
3. Chamar **`initCaixaPreta()` após cada render da aba Meu 2026**. É idempotente:
   mesmo DOM (marcado `data-cb-ready`) não duplica listeners nem conteúdo; DOM novo
   (re-render) desconecta os observers do render anterior e remonta tudo.
   Se `#caixaPreta` não existir, não faz nada.

## Dependências e comportamento

- Sem dependência de biblioteca. Usa `IntersectionObserver`/`MutationObserver`
  (com fallback simples se ausentes), canvas 1080×1350 (cartão, compartilhar/baixar via
  Web Share quando houver) e `fetch` ao oEmbed do Spotify
  (`open.spotify.com/oembed`) para completar capas das faixas dos signos sem capa embutida
  (`fillSignCovers`, com cache por render; falha é silenciosa e mantém o fallback).
- `LINK_COVERS` (interno): mapa href→capa montado de `CB_PLAY`, rateio e geografia +
  extras, para o botão Ouvir ganhar miniatura quando não há capa ao lado (`enhance`).
- **`window.CB_PLAY`** = campeã por tonalidade para o piano de Sons (8 itens):
  `{nome, curto, root, minor, n, track, artist, plays, cover, url, id}`
  (`id` = track id extraído da `url`; o resto é o dado original da página de teste).
- Todo link/botão **Ouvir de faixa** leva `data-preview-id="<spotify track id>"`
  (extraído do href, href exato mantido). Links de artista não levam o atributo.
- Modo claro: o oficial marca com **`body.claro`** (verificado em
  `cloudflare/index.html`); os overrides estão sob `body.claro #caixaPreta`.
  Mapa, duelo dividido e canvas do cartão seguem escuros de propósito no claro
  (destaque, como wrapped/poster do oficial).

## Ressalvas

- Nav interna é `position:sticky; top:10px` e as seções têm `scroll-margin-top:96px`
  (valores da página de teste) — conferir/ajustar sob o header + abas do oficial ao integrar.
- Chip selecionado do conversor herdou da página de teste o fundo translúcido com texto
  escuro (contraste baixo no escuro); mantido por fidelidade ao aprovado — corrigir é
  decisão de design, não da extração. No claro ele já vai verde sólido com texto branco.
- Âncora `#cb-*` na URL rola para a seção só na primeira vez por carregamento.
