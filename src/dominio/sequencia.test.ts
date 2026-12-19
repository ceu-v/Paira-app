import { expect, test } from 'vitest'
import { duracaoDosTrechos, moverItem, removerItem, semMovimento } from './sequencia'
import { criarSequencia } from './biblioteca'

test('move itens para cima e para baixo, respeitando os limites', () => {
  expect(moverItem(['a', 'b', 'c'], 1, -1)).toEqual(['b', 'a', 'c'])
  expect(moverItem(['a', 'b', 'c'], 1, 1)).toEqual(['a', 'c', 'b'])
  expect(moverItem(['a', 'b'], 0, -1)).toEqual(['a', 'b'])
  expect(moverItem(['a', 'b'], 1, 1)).toEqual(['a', 'b'])
})

test('remove só o item da posição, mesmo se o movimento se repete', () => {
  expect(removerItem(['a', 'b', 'a'], 0)).toEqual(['b', 'a'])
})

test('tirar um movimento remove todas as aparições', () => {
  const s = { ...criarSequencia('S'), itens: ['a', 'b', 'a'] }
  expect(semMovimento(s, 'a').itens).toEqual(['b'])
})

test('soma só as durações conhecidas', () => {
  const duracoes: Record<string, number | undefined> = { a: 6, b: undefined, c: 10 }
  expect(duracaoDosTrechos(['a', 'b', 'c', 'a'], (id) => duracoes[id])).toEqual({ segundos: 22, semDuracao: 1 })
})
