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

- **Editar movimento:** hoje só dá para excluir e cadastrar de novo. Entra na fase 1, depois do
  Feed. Reaproveita o formulário de Novo movimento.
- **Exportar e importar JSON:** a camada de dados já está pronta; falta a interface.
- **PWA e deploy:** manifest, service worker e publicação no GitHub Pages.
- **Trecho nas outras plataformas:** só o YouTube corta trecho. Nas demais o vídeo toca inteiro.
