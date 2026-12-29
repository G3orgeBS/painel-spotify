# Molde único — Painel Spotify / Caixa Preta Sonora

Versão atual do molde: ver `VERSION` (embutida no HTML gerado como
`window.MOLDE_VERSION` e comentário `<!-- molde vX · cliente slug -->`).

## Estrutura

```
molde/
  VERSION                  versão do molde
  build.py                 monta um painel (molde + dados) e o zip
  base/template.html       oficial sem os dados: desenho, abas
                           (Início/Meu 2026/Artistas/Sons/Álbuns), desktop,
                           modo claro, filtro, gráficos — com placeholders
                           __PAYLOAD__, __MOLDE_CSS__, __MOLDE_BODY__
  caixa/                   Caixa Preta Sonora escopada em #caixaPreta
    caixa.html/.css/.js    extrato, horóscopo 12 signos, mapa, semana,
                           pulos, underground, BPM, cartão de perfil
  player/                  player de prévia (Spotify Embed oficial)
    player.css/.js         player fixo + delegação [data-preview-id]
    cobertura.py/.json     cobertura de IDs de faixa p/ prévia
  integracao.css/.js       abertura do Início = extrato, Caixa Preta dentro
                           de Meu 2026, vinil da campeã no piano de Sons,
                           play nas listas de faixas do oficial
  clientes/<slug>/
    config.json            nome, projeto Cloudflare, URL, liga/desliga
    dados.json             payload P do cliente (histórico, biblioteca,
                           capas embutidas) — dado separado do desenho
  saida/<slug>/
    index.html             painel gerado (arquivo único)
    painel-spotify-<slug>.zip   zip pronto p/ publicar (só index.html)
```

## Regenerar um painel

```bash
cd ~/workspace/spotify-painel/molde
python3 build.py exemplo
```

Gera `saida/george/index.html` e `saida/george/painel-spotify-george.zip`.
Publicar = subir esse zip no projeto Cloudflare do cliente
(`config.json: projeto_cloudflare`), mesmo link de sempre. O build
**não publica nada**.

## Atualizar todos depois de uma melhoria

1. Mude o molde (`base/`, `caixa/`, `player/`, `integracao.*`) — uma vez só.
2. Suba a versão em `VERSION`.
3. `python3 build.py --todos`
4. Republique o zip de cada cliente no projeto dele (mesmo link; o cliente
   só vê que melhorou). Experimental fica só na Pessoa Exemplo até aprovar: monte
   só o dele (`build.py exemplo`) e não rode `--todos`.

## Cliente novo

1. Gere o payload P dele (histórico ampliado + biblioteca, mesmo formato do
   Pessoa Exemplo) e salve em `clientes/<slug>/dados.json`.
2. Crie `clientes/<slug>/config.json` (slug, nome, projeto, URL).
3. Regenere os números da Caixa Preta para os dados dele (extrato, signos,
   mapa, semana, pulos, underground, BPM, cartão) — hoje `caixa/` carrega os
   textos/números da Pessoa Exemplo; é a camada de dados da caixa, a regenerar por
   cliente antes de ligar `caixa_preta: true` para outra pessoa.
4. `python3 build.py <slug>` e publique o zip no projeto dele.

## Reextrair a base do oficial

Se o oficial (`cloudflare/index.html`) mudar fora do molde:

```bash
python3 build.py --extrair-base
```

Regenera `base/template.html` e `clientes/exemplo/dados.json` a partir dele.
Depois confira o build da Pessoa Exemplo antes de qualquer publicação.

## Player de prévia — limite honesto

`preview_url` da Web API do Spotify foi descontinuado para apps novos
(retorna `null`); não há MP3 de prévia oficial para embutir. O player usa o
**Spotify Embed oficial** (iFrame API): prévia de 30s sem login, faixa
inteira para Premium logado, sempre dentro do link. Cobertura = faixas com
ID Spotify (ver `player/cobertura.json`). Faixa sem ID não ganha botão
morto: mantém o caminho para o Spotify. Sem autoplay — som só ao tocar.

## "Ouvir no Spotify" abre o app (v1.1.0)

Links `open.spotify.com/<tipo>/<id>` (track/artist/album/playlist/episode/
show/search) sem `data-preview-id` são interceptados em `integracao.js`
(`window.SpotifyAppLink`): no celular tentam `spotify:<tipo>:<id>` e só caem
na web se a página não sair de cena em ~1,2s (app não instalado); no desktop
abrem a web direto. Botões de prévia (`data-preview-id`) não são tocados —
a prévia continua dentro do painel. Limites honestos: o navegador não confirma
se o app abriu (inferimos por visibility/blur), alguns navegadores embutidos
(Instagram etc.) podem barrar o esquema `spotify:`, e sem app o fallback pode
abrir na mesma aba se o popup for barrado.

## Paleta enxuta (v1.2.0, aprovada pelo autor em 29/12/2026)

Preto Caixa `#0B0A10` + Marfim `#F5EFE3` em ~90% da tela; Dourado Âmbar
`#E3A72F` só em número-herói, seleção e CTA; violeta não aparece como cor
(só temperatura do fundo); Verde Spotify `#1DB954` só no botão
"Ouvir no Spotify" (`.spotlink`, `.cb-vlink`, `.preview-player__spotify`,
`.g9play`). Gráficos em marfim/taupe, pico/líder/fim de semana em dourado.
Modo claro: marfim `#F7F1E3`, tinta `#1B1620`, dourado escuro `#B97E16`.
Logo recolorido sem redesenhar (barras douradas, sulcos marfim, vinil preto)
em `../logo/painel-spotify-logo-dourado-{1024,512,192,180,64,32}.png` +
`favicon-dourado.ico`; o build embute o 192 e o template traz
favicon/ícone/apple/og dourados. Bandeiras do mapa e capas reais não são
recoloridas. Transformação auditável em `aplicar-paleta-enxuta.py`;
backup pré-paleta em `../backup-pre-paleta-1.1.0/`.

## Botão flutuante "Faça o seu!" (v1.3.0, pedido de Pessoa Exemplo em 29/12/2026)

Botão dourado flutuante no canto inferior direito (acima da tabbar mobile;
sobe para cima do player de prévia quando ele abre; encolhe ao rolar para
baixo e expande ao parar/voltar; desktop e modo claro coerentes). Clique
abre folha elegante com o resumo de como funciona (pede histórico pelo
guia → manda o arquivo → painel sob encomenda → acompanha mês a mês),
sem preço e sem revelar IA. "Chamar no direct" copia a mensagem pronta
("Quero fazer o meu painel! Como funciona?") e abre
`https://ig.me/m/<instagram>` (app do Instagram se instalado, senão web;
celular navega na mesma aba, desktop abre aba nova). Pré-preencher texto
no direct não é suportado de forma confiável pela plataforma — o caminho
honesto é copiar e a pessoa colar. Handle e guia vêm do `config.json` do
cliente (`instagram`, `guia_url`); sem `instagram`, o botão não aparece.

## Coração vermelho (v1.3.1, pedido de Pessoa Exemplo em 29/12/2026)

O coração pulsante da seção "BPM do ano" (`#caixaPreta .heart`, em
`caixa/caixa.html` + `caixa/caixa.css`, com override em `integracao.css`)
é vermelho de verdade — exceção pontual à paleta enxuta, como o verde do
Spotify. Escuro: gradiente radial `#FF5964` → `#C1121F`, sombra
`rgba(193,18,31,.40)`, glifo marfim `#FFF5F0`. Claro (`body.claro`):
`#E5383B` → `#A4161A`, sombra `rgba(164,22,26,.32)`.
