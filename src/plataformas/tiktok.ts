import type { ModuloPlataforma } from './tipos'

export const tiktok: ModuloPlataforma = {
  plataforma: 'tiktok',
  controlaTrecho: false,
  reconhecer(url) {
    const host = url.hostname.replace(/^(www|m|vm|vt)\./, '')
    if (host !== 'tiktok.com') return null
    const id = url.pathname.match(/\/video\/(\d+)/)?.[1]
    // Links curtos (vm.tiktok.com/...) não trazem o id do vídeo.
    return { plataforma: 'tiktok', idVideo: id }
  },
  embed: (id, { autoplay }) => `https://www.tiktok.com/player/v1/${id}${autoplay ? '?autoplay=1' : ''}`,
}
