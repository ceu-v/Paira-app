import type { Plataforma } from '../dominio/tipos'

export interface Trecho {
  /** Início, em segundos. */
  inicio?: number
  /** Duração, em segundos. */
  duracao?: number
  /** Começa a tocar sozinho (depois de um toque da pessoa). */
  autoplay?: boolean
  /** Começa sem som (para a música da sequência ficar por cima). */
  mudo?: boolean
  /** Endereço do app; liga a API do YouTube para saber quando o vídeo termina. */
  origem?: string
}

/** Resultado de reconhecer um link. `idVideo` só falta em links curtos que não dá para resolver. */
export interface LinkReconhecido {
  plataforma: Plataforma
  idVideo?: string
}

export interface ModuloPlataforma {
  plataforma: Plataforma
  /** Devolve null se o link não é desta plataforma. */
  reconhecer(url: URL): LinkReconhecido | null
  /** Endereço do embed oficial. Null se não houver id. */
  embed(idVideo: string, trecho: Trecho): string
  /** Se o app consegue tocar só o trecho e avançar sozinho. */
  controlaTrecho: boolean
}
