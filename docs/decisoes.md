# Decisões

Complementa o [briefing](briefing.md). Onde houver diferença, vale o que está aqui.

## 2026-12-18

- **Nome:** Paira, com o subtítulo "dando passos fora do chão". Repositório: `Paira-app`.
- **Repositório público e GitHub Pages:** o plano gratuito do Pages exige repositório
  público. A biblioteca de cada pessoa fica no aparelho, não no GitHub.
- **Deploy e PWA básico na fase 1:** instalar na tela inicial é critério da fase 1 e
  precisa de HTTPS.
- **Exportar e importar JSON na fase 1:** o navegador pode apagar dados locais.
- **Android primeiro:** é o aparelho usado nos testes.
- **TikTok:** o player oficial (`tiktok.com/player/v1/{id}`) documenta autoplay,
  play/pause, `seekTo` e tempo atual, ao contrário do que diz o briefing. Falta testar
  no celular. O oEmbed veio sem título nem miniatura no vídeo testado, então esses
  campos são opcionais.
- **Sequências:** a aba só aparece na fase 2.

## Dependências

- **fake-indexeddb (só desenvolvimento):** o jsdom não tem IndexedDB. Ela permite testar a
  implementação real de `dados/` com os mesmos testes da versão em memória. Não entra no
  app publicado.

## Planejado

- **Trecho nas outras plataformas:** só o YouTube corta trecho. Nas demais o vídeo toca inteiro.

## PWA

- **Service worker próprio, sem biblioteca:** `public/sw.js` usa rede primeiro e, sem internet,
  o que foi guardado. Só guarda arquivos do próprio app; embeds e vídeos nunca passam por ele.
  Só é registrado no app publicado (`import.meta.env.PROD`). Para forçar a atualização dos
  arquivos guardados, mude `CACHE` em `sw.js`.
- **Ícones:** `icone-192.png` e `icone-512.png` foram gerados a partir de `icone.svg`, que já
  respeita a área segura do ícone adaptável do Android.
- **Instagram:** o embed oficial costuma abrir o app ou o site ao tocar, principalmente no
  celular. Não há como evitar; o detalhe e o Feed têm o link "Abrir no site original".

## Miniaturas e autoplay

- **Miniaturas:** YouTube e Google Drive usam o endereço de imagem pelo id do vídeo. Vimeo usa
  o oEmbed oficial na hora de salvar e guarda o endereço no campo opcional `miniatura`
  (o formato continua na versão 1). **TikTok e Instagram não têm miniatura** sem chave de
  desenvolvedor: o oEmbed do TikTok não devolve imagem. Ficam com a cor de fallback.
- **Autoplay no Feed:** o primeiro toque na capa toca o vídeo. Depois disso, cada movimento que
  chega à tela (após 450 ms parado) carrega e toca sozinho, sempre com um player só.
  Instagram não aceita autoplay no embed.

## Fase 2: sequências

- **Formato versão 2:** a biblioteca passa a ter `sequencias`. Arquivos da versão 1 continuam
  sendo lidos (sem sequências). Cada sequência tem UUID, nome, lista ordenada de ids de movimentos
  (o mesmo pode repetir) e o nome da música.
- **Música fica só no aparelho:** o arquivo de áudio é guardado como Blob no IndexedDB (banco
  versão 2, loja `musicas`) e **não entra no JSON de backup**, que ficaria enorme. Ao importar em
  outro aparelho, a sequência vem sem o áudio e o app avisa.
- **Avanço automático:** só o YouTube. O app usa a API oficial do player (`enablejsapi`, eventos
  por `postMessage`, sem biblioteca) para saber quando o vídeo ou o trecho termina. TikTok,
  Instagram, Vimeo e Drive não avisam o fim: a tela avisa e a pessoa toca em Próximo.
- **Vídeos mudos com música:** quando a sequência tem música, os vídeos começam sem som
  (`mute`/`muted`), para a música ficar por cima.
- **Anotações da sequência:** texto livre e opcional, no campo `notas` que o formato já previa
  (continua na versão 2 e entra no backup). Aparecem antes de tocar e, durante, num bloco que abre ao toque.
- **Excluir movimento** também o tira das sequências que o usavam.
- **Arrastar para reordenar** fica para depois; por enquanto, setas (◀ ▶).
