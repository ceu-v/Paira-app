import type { ModuloPlataforma } from './tipos'

const ID = /^[\w-]{11}$/

export const youtube: ModuloPlataforma = {
  plataforma: 'youtube',
  controlaTrecho: true,
  reconhecer(url) {
    const host = url.hostname.replace(/^(www|m|music)\./, '')
    let id: string | null = null
    if (host === 'youtu.be') id = url.pathname.split('/')[1] ?? null
    else if (host === 'youtube.com') {
      const [, tipo, resto] = url.pathname.split('/')
      if (tipo === 'watch') id = url.searchParams.get('v')
      else if (['shorts', 'embed', 'live', 'v'].includes(tipo)) id = resto ?? null
    } else return null
    return { plataforma: 'youtube', idVideo: id && ID.test(id) ? id : undefined }
  },
  embed(id, { inicio, duracao, autoplay, mudo, origem }) {
    const p = new URLSearchParams({ playsinline: '1', rel: '0' })
    if (autoplay) p.set('autoplay', '1')
    if (mudo) p.set('mute', '1')
    if (origem) {
      p.set('enablejsapi', '1')
      p.set('origin', origem)
    }
    if (inicio !== undefined) p.set('start', String(Math.floor(inicio)))
    if (inicio !== undefined && duracao !== undefined) p.set('end', String(Math.ceil(inicio + duracao)))
    return `https://www.youtube.com/embed/${id}?${p}`
  },
}
