import { describe, expect, test } from 'vitest'
import { detectarLink, enderecoDoEmbed } from './detectar'

describe('YouTube', () => {
  test.each([
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10',
    'https://youtu.be/dQw4w9WgXcQ?si=abc',
    'https://m.youtube.com/shorts/dQw4w9WgXcQ',
    'youtube.com/embed/dQw4w9WgXcQ',
  ])('reconhece %s', (url) => {
    expect(detectarLink(url)).toEqual({ plataforma: 'youtube', idVideo: 'dQw4w9WgXcQ' })
  })

  test('embed com trecho', () => {
    expect(enderecoDoEmbed('https://youtu.be/dQw4w9WgXcQ', { inicio: 5.4, duracao: 10 })).toBe(
      'https://www.youtube.com/embed/dQw4w9WgXcQ?playsinline=1&rel=0&start=5&end=16',
    )
  })

  test('canal sem vídeo não tem id', () => {
    expect(detectarLink('https://www.youtube.com/@canal')).toEqual({ plataforma: 'youtube', idVideo: undefined })
    expect(enderecoDoEmbed('https://www.youtube.com/@canal')).toBeNull()
  })
})

describe('TikTok', () => {
  test('link completo', () => {
    const url = 'https://www.tiktok.com/@paira/video/7234567890123456789'
    expect(detectarLink(url)).toEqual({ plataforma: 'tiktok', idVideo: '7234567890123456789' })
    expect(enderecoDoEmbed(url)).toBe('https://www.tiktok.com/player/v1/7234567890123456789')
  })
  test('link curto é reconhecido, mas sem embed', () => {
    expect(detectarLink('https://vm.tiktok.com/ZMabc123/')).toEqual({ plataforma: 'tiktok', idVideo: undefined })
    expect(enderecoDoEmbed('https://vm.tiktok.com/ZMabc123/')).toBeNull()
  })
})

describe('Instagram', () => {
  test('reel e post', () => {
    expect(enderecoDoEmbed('https://www.instagram.com/reel/Cabc_123/?igsh=x')).toBe(
      'https://www.instagram.com/reel/Cabc_123/embed',
    )
    expect(detectarLink('https://instagram.com/p/Cabc123/')).toEqual({ plataforma: 'instagram', idVideo: 'p/Cabc123' })
  })
})

describe('Vimeo e Drive', () => {
  test('vimeo', () => {
    expect(enderecoDoEmbed('https://vimeo.com/123456789')).toBe('https://player.vimeo.com/video/123456789')
  })
  test('drive', () => {
    expect(enderecoDoEmbed('https://drive.google.com/file/d/1AbC_dEf/view?usp=sharing')).toBe(
      'https://drive.google.com/file/d/1AbC_dEf/preview',
    )
  })
})

describe('entradas inválidas', () => {
  test.each(['', '   ', 'não é link', 'javascript:alert(1)', 'ftp://x.com/a'])('rejeita "%s"', (t) => {
    expect(detectarLink(t)).toBeNull()
  })
  test('site desconhecido vira "outra"', () => {
    expect(detectarLink('https://exemplo.com/video')).toEqual({ plataforma: 'outra' })
    expect(enderecoDoEmbed('https://exemplo.com/video')).toBeNull()
  })
  test('aceita link sem https', () => {
    expect(detectarLink('youtu.be/dQw4w9WgXcQ')?.plataforma).toBe('youtube')
  })
})
