# Paira

*dando passos fora do chão*

App para guardar movimentos de tecido acrobático a partir de links de vídeo e
organizá-los com hashtags. Pensado para celular, gratuito e sem conta: os dados ficam
no próprio aparelho.

Em construção (fase 1: biblioteca de movimentos).

## Rodar

Precisa do Node 24.

```sh
npm install
npm run dev
```

`npm test` roda os testes e `npm run build` gera a versão de produção.

## Publicar

Cada push na `main` testa e publica no GitHub Pages. Em Settings → Pages, a origem
precisa estar como **GitHub Actions**.

## Documentação

- [Briefing](docs/briefing.md)
- [Decisões](docs/decisoes.md)
- [Protótipo](docs/prototipo.html)
