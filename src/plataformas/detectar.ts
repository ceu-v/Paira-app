import type { Plataforma } from '../dominio/tipos'
import { drive } from './drive'
import { instagram } from './instagram'
import { tiktok } from './tiktok'
import type { LinkReconhecido, ModuloPlataforma, Trecho } from './tipos'
import { vimeo } from './vimeo'
import { youtube } from './youtube'

const modulos: ModuloPlataforma[] = [youtube, tiktok, instagram, vimeo, drive]

function lerUrl(texto: string): URL | null {
  const limpo = texto.trim()
  if (!limpo) return null
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(limpo) ? limpo : `https://${limpo}`)
    return url.protocol === 'http:' || url.protocol === 'https:' ? url : null
  } catch {
    return null
  }
}

/** Reconhece a plataforma do link. Null se o texto não é um link web. */
export function detectarLink(texto: string): LinkReconhecido | null {
  const url = lerUrl(texto)
  if (!url) return null
  for (const m of modulos) {
    const r = m.reconhecer(url)
    if (r) return r
  }
  return { plataforma: 'outra' }
}

export function modulo(plataforma: Plataforma): ModuloPlataforma | undefined {
  return modulos.find((m) => m.plataforma === plataforma)
}

/** Endereço do embed oficial, ou null se não dá para embutir este link. */
export function enderecoDoEmbed(texto: string, trecho: Trecho = {}): string | null {
  const link = detectarLink(texto)
  if (!link?.idVideo) return null
  return modulo(link.plataforma)?.embed(link.idVideo, trecho) ?? null
}

export type Formato = 'vertical' | 'horizontal'

/** Proporção esperada do vídeo, para o player não ficar com faixas pretas. */
export function formatoDoVideo(texto: string): Formato {
  const url = lerUrl(texto)
  const plataforma = detectarLink(texto)?.plataforma
  if (plataforma === 'tiktok' || plataforma === 'instagram') return 'vertical'
  if (plataforma === 'youtube' && url?.pathname.startsWith('/shorts/')) return 'vertical'
  return 'horizontal'
}
