import type { ModuloPlataforma } from './tipos'

export const vimeo: ModuloPlataforma = {
  plataforma: 'vimeo',
  controlaTrecho: false,
  reconhecer(url) {
    const host = url.hostname.replace(/^www\./, '')
    if (host !== 'vimeo.com' && host !== 'player.vimeo.com') return null
    const id = url.pathname.match(/(?:^|\/)(\d{5,})(?:\/|$)/)?.[1]
    return { plataforma: 'vimeo', idVideo: id }
  },
  embed(id, { autoplay, mudo }) {
    const p = new URLSearchParams()
    if (autoplay) p.set('autoplay', '1')
    if (mudo) p.set('muted', '1')
    const consulta = p.size ? `?${p}` : ''
    return `https://player.vimeo.com/video/${id}${consulta}`
  },
}
