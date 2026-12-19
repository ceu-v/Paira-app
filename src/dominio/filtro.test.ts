import { expect, test } from 'vitest'
import { FILTRO_VAZIO, filtrarMovimentos } from './filtro'
import type { Movimento } from './tipos'

function mov(id: string, titulo: string, hashtags: string[]): Movimento {
  return { id, titulo, plataforma: 'youtube', url: 'x', hashtags, criadoEm: '2026-01-01' }
}
const lista = [mov('1', 'Subida em S', ['subida']), mov('2', 'Queda dupla', ['queda', 'duplo'])]

test('filtro vazio devolve tudo', () => {
  expect(filtrarMovimentos(lista, FILTRO_VAZIO)).toHaveLength(2)
})

test('busca por texto ignora acento e caixa', () => {
  expect(filtrarMovimentos(lista, { texto: 'SUBIDA', hashtags: [] }).map((m) => m.id)).toEqual(['1'])
})

test('hashtags exigem todas', () => {
  expect(filtrarMovimentos(lista, { texto: '', hashtags: ['queda', 'duplo'] })).toHaveLength(1)
  expect(filtrarMovimentos(lista, { texto: '', hashtags: ['queda', 'subida'] })).toHaveLength(0)
})
