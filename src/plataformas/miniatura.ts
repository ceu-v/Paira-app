import type { Movimento } from '../dominio/tipos'
import { detectarLink } from './detectar'

/** Miniatura que dá para montar só com o link (YouTube e Google Drive). */
export function miniaturaDireta(url: string): string | null {
  const link = detectarLink(url)
  if (!link?.idVideo) return null
  if (link.plataforma === 'youtube') return `https://i.ytimg.com/vi/${link.idVideo}/mqdefault.jpg`
  if (link.plataforma === 'drive') return `https://drive.google.com/thumbnail?id=${link.idVideo}&sz=w480`
  return null
}

/** Miniatura a usar na tela: a guardada no movimento ou a montada pelo link. */
export function miniaturaDoMovimento(m: Pick<Movimento, 'url' | 'miniatura'>): string | null {
  return m.miniatura ?? miniaturaDireta(m.url)
}

/**
 * Busca, no oEmbed oficial, a miniatura das plataformas que não têm endereço direto.
 * Hoje só o Vimeo devolve uma. Falhas e demora não impedem salvar: devolve undefined.
 * TikTok e Instagram não oferecem miniatura sem chave de desenvolvedor.
 */
export async function buscarMiniatura(
  url: string,
  buscar: typeof fetch = fetch,
  limiteMs = 3000,
): Promise<string | undefined> {
  const link = detectarLink(url)
  if (link?.plataforma !== 'vimeo' || !link.idVideo) return undefined
  try {
    const resposta = await buscar(
      `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(`https://vimeo.com/${link.idVideo}`)}`,
      { signal: AbortSignal.timeout(limiteMs) },
    )
    if (!resposta.ok) return undefined
    const { thumbnail_url } = (await resposta.json()) as { thumbnail_url?: unknown }
    return typeof thumbnail_url === 'string' && thumbnail_url.startsWith('https://') ? thumbnail_url : undefined
  } catch {
    return undefined
  }
}
