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
  embed: (id, { autoplay }) => `https://player.vimeo.com/video/${id}${autoplay ? '?autoplay=1' : ''}`,
}
