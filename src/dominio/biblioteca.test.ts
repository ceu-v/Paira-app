import { expect, test } from 'vitest'
import { criarMovimento, lerBiblioteca } from './biblioteca'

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
