export const VERSAO_DO_FORMATO = 1

export type Plataforma = 'youtube' | 'tiktok' | 'instagram' | 'vimeo' | 'drive' | 'outra'

export interface Movimento {
  id: string
  titulo: string
  plataforma: Plataforma
  url: string
  /** Duração do trecho, em segundos. */
  duracao?: number
  /** Início do trecho, em segundos (YouTube). */
  inicio?: number
  /** Hashtags normalizadas, sem "#". */
  hashtags: string[]
  notas?: string
  /** Endereço de uma imagem de capa, quando a plataforma oferece (ex.: Vimeo). */
  miniatura?: string
  /** Data ISO 8601. */
  criadoEm: string
}

export interface Biblioteca {
  versao: number
  movimentos: Movimento[]
}
