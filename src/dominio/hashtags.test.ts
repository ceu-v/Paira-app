import { expect, test } from 'vitest'
import { contarHashtags, extrairHashtags, normalizarHashtag } from './hashtags'

test('normaliza acento, caixa e #', () => {
  expect(normalizarHashtag('#Içada')).toBe('icada')
  expect(normalizarHashtag('##Queda-Dupla')).toBe('quedadupla')
})

test('extrai hashtags sem repetir e ignora vazias', () => {
  expect(extrairHashtags('#queda #Queda, giro; # ')).toEqual(['queda', 'giro'])
})

test('conta hashtags da mais usada para a menos', () => {
  const r = contarHashtags([{ hashtags: ['a', 'b'] }, { hashtags: ['b'] }])
  expect(r).toEqual([
    { tag: 'b', total: 2 },
    { tag: 'a', total: 1 },
  ])
})
