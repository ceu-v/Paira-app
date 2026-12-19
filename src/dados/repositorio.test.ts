import 'fake-indexeddb/auto'
import { describe, expect, test } from 'vitest'
import { criarMovimento } from '../dominio/biblioteca'
import { RepositorioIndexedDB } from './indexeddb'
import { RepositorioMemoria } from './memoria'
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
