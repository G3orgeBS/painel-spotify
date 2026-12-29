# Painel Spotify — a caixa-preta dos seus ouvidos

Eu não fiz uma retrospectiva. Eu abri a caixa-preta do meu ouvido.

Este é o painel que construí para enxergar o que uma pessoa realmente escuta no
Spotify ao longo do ano — não o resumo que a plataforma entrega em
dezembro, mas o ano inteiro, mês a mês, com muito mais detalhe. O Spotify
te conta no fim. Eu te mostro durante, e com mais detalhes.

**Aviso:** este repositório público contém somente código e **dados fictícios de exemplo** (Pessoa Exemplo). Nenhum dado real de escuta, extrato, horóscopo ou playlist pessoal fica aqui.

## O que o painel mostra

- **Meu ano de verdade** — reproduções, horas ouvidas, faixas e artistas
  únicos, artista do ano e a faixa mais repetida, tudo a partir do
  histórico real de escuta.
- **Artistas** — ranking por minutos ouvidos, gêneros em bolhas que
  filtram de verdade, constelação de relevância e ficha detalhada de
  cada artista.
- **Álbuns** — os mais ouvidos, capas reais e ficha técnica dos álbuns
  salvos (selo, produção, músicos, estúdio), com "sem dado" onde a
  informação não é publicada — nada de número inventado.
- **Sons** — tonalidades e notas mais frequentes num piano interativo
  (tocar na tecla soa o acorde e abre as músicas daquela tonalidade),
  sentimento/positividade, BPM, impressão digital sonora em radar,
  galáxia de temas e onda de intensidade.
- **Caixa Preta Sonora** — o extrato do meu ano ("meu ano custou X por
  hora"), horóscopo cruzando o período de cada signo com a escuta real,
  mapa de países, semana útil × fim de semana, pulos de faixa e o
  underground do que eu escuto.
- **Player de prévia** — ouvir um trecho de qualquer faixa sem sair do
  painel, pelo embed oficial do Spotify.

Visual sóbrio em preto e marfim, com dourado só no número-herói e no
CTA. Funciona no celular (abas fixas embaixo) e no computador (sidebar
recolhível, quadros em grade, ficha em modal), com modo claro e escuro.

## Como funciona

1. **Importação** — peço ao Spotify o *histórico ampliado de streams*
   (arquivo que a própria plataforma entrega ao usuário) e filtro só
   música do ano: sem podcast, sem audiobook e sem os meus próprios
   projetos musicais. Sem teto por reprodução: eu escutei aquilo mesmo.
2. **Enriquecimento** — cruzo as faixas com dados de tonalidade, BPM e
   sentimento, gêneros pesquisados artista a artista e capas reais com
   correspondência exata (foto errada não entra). Onde não há dado, o
   painel mostra "sem dado" em vez de estimar.
3. **Molde único** — o desenho do painel vive num molde só (`molde/`) e
   os dados de cada pessoa ficam separados. Melhoria entra no molde uma
   vez e cada painel é regenerado e republicado no mesmo link.
4. **Publicação** — o resultado é um HTML único, sem dependência de
   servidor, publicado no Cloudflare Pages.

## Estrutura do repositório

```
molde/            molde único do painel (desenho separado dos dados)
  base/           template oficial com placeholders
  caixa/          Caixa Preta Sonora (extrato, horóscopo, mapa...)
  player/         player de prévia via embed oficial
  build.py        monta um painel (molde + dados) e gera o zip
scripts/          geradores e ajustes do painel (Python) e testes
guia/             página que explica como pedir o histórico ampliado
dados-exemplo/    bases de referência e amostra da estrutura dos dados
powerbi/          pacote de importação para Power BI Desktop
```

Os dados pessoais de escuta não ficam neste repositório: cada painel é
gerado localmente a partir do arquivo do próprio usuário.

## Como rodar localmente

Pré-requisito: Python 3.

```bash
cd molde
# coloque os dados em clientes/<slug>/dados.json e o config.json ao lado
python3 build.py <slug>
```

Isso gera `saida/<slug>/index.html` — é só abrir no navegador — e o zip
pronto para publicar. O build não publica nada sozinho.

## Tecnologias

- Python para importação, tratamento e geração
- HTML, CSS e JavaScript puros no painel (arquivo único, sem framework)
- Cloudflare Pages para publicação
- Power BI Desktop para a versão de análise em BI

## Autor

George Barros — economista e músico (G3orge Barros). Os dados exibidos neste repo são fictícios de exemplo.
