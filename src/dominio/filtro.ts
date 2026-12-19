import { normalizarHashtag } from './hashtags'
import type { Movimento } from './tipos'

export interface Filtro {
  texto: string
  /** Movimento precisa ter todas estas hashtags. */
  hashtags: string[]
}

export const FILTRO_VAZIO: Filtro = { texto: '', hashtags: [] }

function simplificar(texto: string): string {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

export function filtrarMovimentos(movimentos: Movimento[], filtro: Filtro): Movimento[] {
  const busca = simplificar(filtro.texto.trim())
  const tags = filtro.hashtags.map(normalizarHashtag)
  return movimentos.filter((m) => {
    if (!tags.every((t) => m.hashtags.includes(t))) return false
    if (!busca) return true
    const alvo = simplificar(`${m.titulo} ${m.hashtags.join(' ')} ${m.notas ?? ''}`)
    return alvo.includes(busca)
  })
}
