import type { ModuloPlataforma } from './tipos'

export const instagram: ModuloPlataforma = {
  plataforma: 'instagram',
  controlaTrecho: false,
  reconhecer(url) {
    if (url.hostname.replace(/^www\./, '') !== 'instagram.com') return null
    const m = url.pathname.match(/\/(p|reel|reels|tv)\/([\w-]+)/)
    // O embed de reel também usa o caminho /reel/. Guardamos tipo e código juntos.
    return { plataforma: 'instagram', idVideo: m ? `${m[1] === 'reels' ? 'reel' : m[1]}/${m[2]}` : undefined }
  },
  embed: (id) => `https://www.instagram.com/${id}/embed`,
}
