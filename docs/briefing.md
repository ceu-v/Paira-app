# Briefing: app de biblioteca de movimentos de tecido

Cole este texto no Claude Code, na pasta do repositório, junto com o arquivo `prototipo-tecido.html`, que serve de referência visual e de comportamento.

## Objetivo

Criar um app para salvar movimentos e exercícios de tecido acrobático, organizá-los com hashtags e montar sequências com música. Começa como uso pessoal, mas deve ser construído de forma que possa ser compartilhado depois.

## Decisões já tomadas

- Os vídeos entram como **links** (YouTube, TikTok, Instagram), não como arquivos. Upload de vídeo próprio fica para uma fase futura.
- O vídeo deve **rodar dentro do app**, usando o embed oficial de cada plataforma, sem levar a pessoa para fora.
- Interface pensada primeiro para **celular**, instalável como PWA.
- Textos da interface em português do Brasil.
- Fase 1 sem login e sem servidor: os dados ficam no navegador (IndexedDB ou localStorage).
- O projeto deve ser **100% gratuito**. Nada de hospedar vídeo e nada que gere cobrança.
- Cada pessoa terá a própria biblioteca. O compartilhamento começa sem servidor, por link ou arquivo (veja a seção Compartilhamento).

## Telas

1. **Feed:** rolagem vertical com um movimento por tela, estilo TikTok. Toque para tocar o vídeo.
2. **Galeria:** grade de três colunas, estilo perfil do TikTok. Toque abre o detalhe com o player.
3. **Filtros e busca:** por hashtag e por texto, compartilhados entre Feed e Galeria.
4. **Novo movimento:** link, nome, hashtags, duração do trecho. Detecta a plataforma pelo link.
5. **Sequências:** lista de sequências e tela de montagem.
6. **Montador de sequência:** linha do tempo horizontal com blocos que podem ser reordenados (setas e, depois, arrastar), adicionar da biblioteca e remover. Escolha de música (arquivo de áudio do próprio aparelho).
7. **Player de sequência:** toca os movimentos em ordem, com progresso e indicação do próximo, e a música ao fundo.

## Modelo de dados

- **Movimento:** id, título, plataforma, url, duração do trecho em segundos, início do trecho (para YouTube), hashtags, notas, data de criação.
- **Sequência:** id, nome, lista ordenada de ids de movimentos, música (nome e arquivo), notas.
- **Hashtag:** derivada dos movimentos, sem tabela própria na fase 1.

Todo movimento e toda sequência recebem um **id único (UUID)** desde o início, para que possam ser importados na biblioteca de outra pessoa e migrar para a nuvem sem conflito.

Manter o modelo simples e isolado em uma camada de dados, para trocar o armazenamento local por um banco na nuvem (Supabase) sem mexer nas telas.

## Pontos técnicos sobre os embeds

- **YouTube:** usar o player embutido com parâmetros de início e fim. É o caso que permite tocar só o trecho do movimento e encadear vários em sequência.
- **TikTok:** usar o embed oficial. Miniatura e título vêm do endpoint oEmbed. Não há controle de trecho nem de autoplay.
- **Instagram:** usar o embed oficial. É mais lento e pode pedir login. A miniatura automática exige um app de desenvolvedor da Meta, então começar sem miniatura e com a cor de fallback.
- **Vimeo e Google Drive** (arquivo compartilhado por link): suportar se der pouco trabalho.
- Não extrair nem baixar vídeos das plataformas. Usar só os embeds oficiais.
- No player de sequência, avisar de forma clara quando um item não permite avanço automático (TikTok e Instagram) e deixar a pessoa avançar manualmente.
- Se um vídeo for removido ou ficar privado, mostrar um aviso no card em vez de quebrar a tela.

## Stack sugerida

React com Vite e TypeScript, PWA (manifest e service worker), CSS simples. Publicação no GitHub Pages por GitHub Actions. Sem backend na fase 1.

## Fases

1. **Biblioteca:** cadastro de movimentos, hashtags, Feed e Galeria com embeds reais, dados locais.
2. **Sequências:** montador, player e música.
3. **Publicação:** PWA instalável e deploy no GitHub Pages. Testar no celular com vídeos reais.
4. **Compartilhamento sem servidor:** exportar e importar a biblioteca em arquivo, e compartilhar uma sequência por link ou arquivo.
5. **Contas na nuvem (só se for preciso):** login e biblioteca sincronizada no Supabase, plano gratuito. Upload de vídeo fica fora do escopo gratuito.

## Compartilhamento

- **Exportar e importar:** botão para baixar toda a biblioteca em um arquivo JSON e importar em outro aparelho, como backup.
- **Compartilhar sequência:** botão que gera um link (ou arquivo) contendo a sequência e os movimentos dela, com os links de vídeo. Quem abre o link vê uma prévia e escolhe "Importar para minha biblioteca". Ao importar, os ids são mantidos para evitar duplicatas.
- Nada disso precisa de servidor, conta ou custo.
- Se um dia houver contas na nuvem, o Supabase gratuito serve para texto e links. Atenção: projetos gratuitos pausam após 1 semana sem uso, e a solução é uma rotina semanal que acessa o projeto.

## Critérios de pronto da fase 1

- Consigo colar um link de YouTube, TikTok ou Instagram e ver o vídeo tocando dentro do app.
- Consigo filtrar por hashtag e buscar por nome.
- Os dados continuam salvos depois de fechar e abrir o app.
- Funciona bem em tela de celular e instala na tela inicial.

## Como começar

Peça ao Claude Code para:

1. Ler este briefing e o protótipo.
2. Propor a estrutura de pastas e o plano da fase 1 antes de escrever código.
3. Só então criar o projeto, em passos pequenos, rodando e testando a cada etapa.
