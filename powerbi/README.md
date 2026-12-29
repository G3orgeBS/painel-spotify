# Painel Spotify — pacote para Power BI

Snapshot de 15/12/2026. Somente música escutada como usuário; sem projetos musicais próprios, podcast ou audiobook. Nenhum e-mail ou dado pessoal neste pacote.

## Arquivos
- `musicas_powerbi.csv` — 3165 faixas; tonalidade (nota maior/menor), BPM, valence, sentimento (triste < 0,4; neutro 0,4–0,6; alegre > 0,6), energia e demais features em 2589 faixas (81.8%), coletadas via ReccoBeats e reaproveitadas do Painel Spotify; onde não há feature, `nota`/`sentimento` = “sem dado” e os campos numéricos ficam vazios. `capa_url` em 200 faixas em destaque (maior presença em playlists), imagem oficial do Spotify pelo ID exato.
- `artistas_powerbi.csv` — 2343 créditos de artista, ranking por presença em playlists (proxy, não é “mais escutadas”); `foto_url` em 35 dos principais artistas, somente com correspondência exata de ID/nome no Spotify.
- `albuns_powerbi.csv` — 13 álbuns salvos de outros artistas, com `capa_url` em 13.
- `playlists_powerbi.csv` — 49 playlists (nome de playlist pessoal anonimizado).
- `tema_painel_spotify.json` — tema preto sóbrio; importe em Exibir > Temas > Procurar temas.

## Como montar no Power BI Desktop (grátis, Windows)
1. Baixe o Power BI Desktop na Microsoft Store ou no Download Center da Microsoft.
2. Página Inicial > Obter dados > Texto/CSV e importe os 4 CSVs (codificação UTF-8).
3. Em Modelagem, crie os relacionamentos: `musicas_powerbi[artista]` → `artistas_powerbi[artista]` e `albuns_powerbi[artista]` → `artistas_powerbi[artista]` (muitos para um, filtro único). Atenção: créditos com vários artistas (ex.: “A, B”) não casam automaticamente com um único artista da tabela de artistas; para esses, o visual por artista usa o crédito completo.
4. Selecione as colunas `capa_url` e `foto_url` e defina Ferramentas de coluna > Categoria de dados = URL da imagem, para as imagens aparecerem em tabelas e matrizes. Faça o mesmo com `spotify_url` = URL da Web, se quiser links clicáveis.
5. Visuais sugeridos: cartões (total de faixas, playlists, artistas, álbuns); barras horizontais de artistas por `faixas_nas_playlists_proxy` com `foto_url` em tabela ao lado; colunas por `nota` (tonalidades); rosca por `sentimento`; dispersão energia × valence (uma bolha por faixa); histograma/colunas de BPM por faixa de andamento; tabela de álbuns com `capa_url`, ano e duração; tabela detalhada de faixas com capa e ficha técnica (nota, BPM, valence, energia, dançabilidade, acusticidade, loudness, ISRC). Use segmentações (slicers) de sentimento, nota e explícita para filtrar tudo junto.
6. Salve como `.pbix`. Para gerar um link no serviço Power BI (app.powerbi.com) é preciso conta de trabalho ou escola com licença do Power BI; o link público “Publish to web” ainda precisa estar liberado pelo administrador do tenant. Conta pessoal/Gmail não publica no serviço.

## Avisos de honestidade dos dados
- Presença em playlists (`ocorrencias_playlists_proxy`, `faixas_nas_playlists_proxy`) é proxy de repertório; não são plays nem streams pessoais.
- Streams globais de cada música/álbum e região do mundo onde tocou mais: sem dado nesta base — nenhum valor foi estimado.
- Histórico oficial de escuta de 2026 ainda estava em preparação no Spotify em 15/12/2026; quando chegar, plays/minutos reais, meses/horas e país de escuta entram numa nova versão do pacote.
- Features de áudio (tonalidade/BPM/valence etc.) vêm da ReccoBeats por Spotify track ID, com cobertura de 81.8% (2.589 de 3.165 faixas); o restante está marcado “sem dado”.

## Ficha técnica dos álbuns salvos
- `albuns_ficha_tecnica_powerbi.csv` — gravadora, produtores, compositores, músicos, convidados, gravação, mixagem, masterização, estúdio, arte/capa e gênero dos 13 álbuns salvos, pesquisados em 16/12/2026 (Discogs, Bandcamp, Wikipedia, Qobuz/Deezer e gravadoras). Campo sem fonte confiável fica como “sem dado”.
- `albuns_ficha_tecnica.json` — mesma ficha estruturada, com fontes por álbum.
- Relacione `albuns_ficha_tecnica_powerbi[album]` com `albuns_powerbi[album]`.
