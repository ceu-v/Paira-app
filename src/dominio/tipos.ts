/** 1: só movimentos. 2: acrescenta sequências. Arquivos da versão 1 continuam sendo lidos. */
export const VERSAO_DO_FORMATO = 2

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

export interface Sequencia {
  id: string
  nome: string
  /** Ids dos movimentos, na ordem em que tocam. O mesmo movimento pode aparecer mais de uma vez. */
  itens: string[]
  /** O arquivo de áudio fica só neste aparelho (não vai no JSON); aqui só o nome. */
  musica?: { nome: string }
  notas?: string
  criadoEm: string
}

export interface Biblioteca {
  versao: number
  movimentos: Movimento[]
  sequencias: Sequencia[]
}
