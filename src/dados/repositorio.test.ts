import 'fake-indexeddb/auto'
import { describe, expect, test } from 'vitest'
import { criarMovimento, criarSequencia } from '../dominio/biblioteca'
import { RepositorioIndexedDB } from './indexeddb'
import { RepositorioMemoria } from './memoria'
import { excluirMovimento } from './operacoes'
import type { Repositorio } from './repositorio'

let contador = 0
const implementacoes: [string, () => Repositorio][] = [
  ['memória', () => new RepositorioMemoria()],
  ['IndexedDB', () => new RepositorioIndexedDB(`teste-${contador++}`)],
]

const exemplo = () =>
  criarMovimento({ titulo: 'Subida em S', plataforma: 'youtube', url: 'https://youtu.be/x', hashtags: ['#Subida'] })

describe.each(implementacoes)('repositório (%s)', (_nome, criar) => {
  test('salva, obtém e lista', async () => {
    const r = criar()
    const m = exemplo()
    await r.salvar(m)
    expect(await r.obter(m.id)).toEqual(m)
    expect(await r.listar()).toEqual([m])
  })

  test('salvar de novo atualiza em vez de duplicar', async () => {
    const r = criar()
    const m = exemplo()
    await r.salvar(m)
    await r.salvar({ ...m, titulo: 'Outro' })
    const todos = await r.listar()
    expect(todos).toHaveLength(1)
    expect(todos[0].titulo).toBe('Outro')
  })

  test('remove', async () => {
    const r = criar()
    const m = exemplo()
    await r.salvar(m)
    await r.remover(m.id)
    expect(await r.obter(m.id)).toBeUndefined()
  })

  test('exporta e importa mantendo os ids, sem duplicar', async () => {
    const a = criar()
    const m = exemplo()
    await a.salvar(m)
    const arquivo = await a.exportar()
    const b = criar()
    expect(await b.importar(arquivo)).toEqual({ adicionados: 1, atualizados: 0 })
    expect(await b.importar(arquivo)).toEqual({ adicionados: 0, atualizados: 1 })
    expect((await b.listar()).map((x) => x.id)).toEqual([m.id])
  })
})

describe.each(implementacoes)('sequências e músicas (%s)', (_nome, criar) => {
  const sequencia = () => ({ ...criarSequencia('Treino'), itens: ['a', 'b'], musica: { nome: 'faixa.mp3' } })

  test('salva, lista, atualiza e remove sequências', async () => {
    const r = criar()
    const s = sequencia()
    await r.salvarSequencia(s)
    await r.salvarSequencia({ ...s, nome: 'Treino B' })
    expect(await r.listarSequencias()).toHaveLength(1)
    expect((await r.obterSequencia(s.id))?.nome).toBe('Treino B')
    await r.removerSequencia(s.id)
    expect(await r.obterSequencia(s.id)).toBeUndefined()
  })

  test('guarda a música e a apaga junto com a sequência', async () => {
    const r = criar()
    const s = sequencia()
    await r.salvarSequencia(s)
    await r.salvarMusica(s.id, new Blob(['som']))
    // O jsdom não clona Blob como um navegador; o conteúdo é conferido no navegador de verdade.
    expect(await r.obterMusica(s.id)).toBeDefined()
    await r.removerSequencia(s.id)
    expect(await r.obterMusica(s.id)).toBeUndefined()
  })

  test('exporta e importa sequências sem duplicar', async () => {
    const a = criar()
    const s = sequencia()
    await a.salvarSequencia(s)
    const arquivo = await a.exportar()
    const b = criar()
    expect(await b.importar(arquivo)).toEqual({ adicionados: 1, atualizados: 0 })
    expect(await b.importar(arquivo)).toEqual({ adicionados: 0, atualizados: 1 })
    expect(await b.listarSequencias()).toEqual([s])
  })

  test('excluir um movimento o tira das sequências', async () => {
    const r = criar()
    const m = exemplo()
    await r.salvar(m)
    await r.salvarSequencia({ ...criarSequencia('S'), itens: [m.id, 'outro', m.id] })
    await excluirMovimento(r, m.id)
    expect((await r.listarSequencias())[0].itens).toEqual(['outro'])
    expect(await r.listar()).toHaveLength(0)
  })
})
