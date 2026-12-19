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
