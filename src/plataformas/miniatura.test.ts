import { expect, test, vi } from 'vitest'
import { buscarMiniatura, miniaturaDireta, miniaturaDoMovimento } from './miniatura'

test('YouTube e Drive têm miniatura direta', () => {
  expect(miniaturaDireta('https://youtu.be/dQw4w9WgXcQ')).toBe('https://i.ytimg.com/vi/dQw4w9WgXcQ/mqdefault.jpg')
  expect(miniaturaDireta('https://drive.google.com/file/d/1AbC_dEf/view')).toContain('id=1AbC_dEf')
})

test('TikTok, Instagram e links sem vídeo não têm', () => {
  expect(miniaturaDireta('https://www.tiktok.com/@a/video/7234567890123456789')).toBeNull()
  expect(miniaturaDireta('https://www.instagram.com/reel/Cabc123/')).toBeNull()
  expect(miniaturaDireta('https://www.youtube.com/@canal')).toBeNull()
})

test('a miniatura guardada vale mais que a montada', () => {
  expect(miniaturaDoMovimento({ url: 'https://youtu.be/dQw4w9WgXcQ', miniatura: 'https://x/y.jpg' })).toBe('https://x/y.jpg')
})

test('busca a miniatura do Vimeo pelo oEmbed', async () => {
  const buscar = vi.fn(async () => new Response(JSON.stringify({ thumbnail_url: 'https://i.vimeocdn.com/a.jpg' })))
  expect(await buscarMiniatura('https://vimeo.com/76979871', buscar as unknown as typeof fetch)).toBe('https://i.vimeocdn.com/a.jpg')
})

test('falha de rede ou resposta estranha não quebra', async () => {
  const falha = vi.fn(async () => { throw new Error('sem rede') })
  expect(await buscarMiniatura('https://vimeo.com/76979871', falha as unknown as typeof fetch)).toBeUndefined()
  const estranha = vi.fn(async () => new Response(JSON.stringify({ thumbnail_url: 'javascript:x' })))
  expect(await buscarMiniatura('https://vimeo.com/76979871', estranha as unknown as typeof fetch)).toBeUndefined()
  expect(await buscarMiniatura('https://youtu.be/dQw4w9WgXcQ', falha as unknown as typeof fetch)).toBeUndefined()
})
