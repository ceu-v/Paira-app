import { expect, test } from 'vitest'
import { criarMovimento, criarSequencia, lerBiblioteca } from './biblioteca'

test('cria movimento com UUID, data e hashtags normalizadas', () => {
  const m = criarMovimento({ titulo: 'T', plataforma: 'tiktok', url: 'u', hashtags: ['#Queda', 'queda'] })
  expect(m.id).toMatch(/^[0-9a-f-]{36}$/)
  expect(m.hashtags).toEqual(['queda'])
  expect(Number.isNaN(Date.parse(m.criadoEm))).toBe(false)
})

test('lê uma biblioteca válida', () => {
  const m = criarMovimento({ titulo: 'T', plataforma: 'youtube', url: 'u', hashtags: [] })
  expect(lerBiblioteca(JSON.parse(JSON.stringify({ versao: 1, movimentos: [m] }))).movimentos).toHaveLength(1)
})

test.each([
  ['não objeto', 'x'],
  ['sem versão', { movimentos: [] }],
  ['versão futura', { versao: 99, movimentos: [] }],
  ['sem movimentos', { versao: 1 }],
  ['movimento sem id', { versao: 1, movimentos: [{ titulo: 'a' }] }],
])('rejeita arquivo inválido: %s', (_n, dado) => {
  expect(() => lerBiblioteca(dado)).toThrow()
})

test('lê arquivo da versão 1 (sem sequências) e da versão 2', () => {
  const antigo = lerBiblioteca({ versao: 1, movimentos: [] })
  expect(antigo.sequencias).toEqual([])
  expect(antigo.versao).toBe(2)

  const q = { ...criarSequencia('Treino'), itens: ['x', 'y'], musica: { nome: 'faixa.mp3' } }
  const lida = lerBiblioteca(JSON.parse(JSON.stringify({ versao: 2, movimentos: [], sequencias: [q] })))
  expect(lida.sequencias[0]).toMatchObject({ id: q.id, nome: 'Treino', itens: ['x', 'y'], musica: { nome: 'faixa.mp3' } })
})

test.each([
  ['sequências que não são lista', { versao: 2, movimentos: [], sequencias: 'x' }],
  ['sequência sem id', { versao: 2, movimentos: [], sequencias: [{ nome: 'a', itens: [], criadoEm: 'x' }] }],
  ['itens que não são texto', { versao: 2, movimentos: [], sequencias: [{ id: '1', nome: 'a', itens: [1], criadoEm: 'x' }] }],
])('rejeita %s', (_n, dado) => {
  expect(() => lerBiblioteca(dado)).toThrow()
})
