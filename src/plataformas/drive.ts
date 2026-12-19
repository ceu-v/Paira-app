import type { ModuloPlataforma } from './tipos'

export const drive: ModuloPlataforma = {
  plataforma: 'drive',
  controlaTrecho: false,
  reconhecer(url) {
    if (url.hostname !== 'drive.google.com') return null
    const id = url.pathname.match(/\/file\/d\/([\w-]+)/)?.[1] ?? url.searchParams.get('id') ?? undefined
    return { plataforma: 'drive', idVideo: id }
  },
  embed: (id) => `https://drive.google.com/file/d/${id}/preview`,
}
