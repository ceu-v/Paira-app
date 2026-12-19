# Paira: dando passos fora do chão

App pessoal (PWA) para guardar movimentos de tecido acrobático por link de vídeo,
organizar com hashtags e, na fase 2, montar sequências com música.

- Escopo e fases: `docs/briefing.md`. Onde divergir, vale `docs/decisoes.md`.
- Referência visual e de comportamento: `docs/prototipo.html`.

## Comandos

- `npm run dev`: ambiente local
- `npm test`: testes
- `npm run build`: checagem de tipos e build

## Organização de `src/`

Crie cada pasta quando ela for necessária.

- `dominio/`: tipos e regras puras (hashtags, filtro). Não importa React nem navegador.
- `dados/`: interface do repositório e implementação em IndexedDB.
- `plataformas/`: um arquivo por plataforma e a detecção do link.
- `componentes/`: peças reutilizáveis.
- `telas/`: uma por tela do app.
- `estilos/`: CSS simples, com as cores em variáveis.

## Regras

- Telas e componentes só acessam dados pela interface de `dados/`, nunca pelo
  IndexedDB direto, para permitir a troca por Supabase.
- Todo movimento e toda sequência têm UUID. O formato dos dados tem versão.
- Só embeds oficiais. Nunca baixar nem extrair vídeos.
- Nada que gere cobrança e nenhuma chave ou segredo no código: o repositório é público.
- Interface em português do Brasil, pensada primeiro para celular (Android).
- No Feed, só um player carregado por vez.
- Poucas dependências: justifique cada nova em `docs/decisoes.md`.
- Testes para links, filtros e dados. Testes e build passam antes de cada commit.
- Commits pequenos, com mensagem em português.
- `base` em `vite.config.ts` precisa ser igual ao nome do repositório.
