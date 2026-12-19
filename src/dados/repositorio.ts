import type { Biblioteca, Movimento, Sequencia } from '../dominio/tipos'

export interface ResultadoImportacao {
  /** Movimentos e sequências que não existiam. */
  adicionados: number
  /** Movimentos e sequências que já existiam e foram atualizados. */
  atualizados: number
}

/** Único ponto de acesso aos dados. Telas e componentes dependem só disto. */
export interface Repositorio {
  listar(): Promise<Movimento[]>
  obter(id: string): Promise<Movimento | undefined>
  salvar(movimento: Movimento): Promise<void>
  remover(id: string): Promise<void>

  listarSequencias(): Promise<Sequencia[]>
  obterSequencia(id: string): Promise<Sequencia | undefined>
  salvarSequencia(sequencia: Sequencia): Promise<void>
  /** Remove também a música guardada dela. */
  removerSequencia(id: string): Promise<void>

  /** O áudio de cada sequência fica só neste aparelho. */
  salvarMusica(idSequencia: string, arquivo: Blob): Promise<void>
  obterMusica(idSequencia: string): Promise<Blob | undefined>
  removerMusica(idSequencia: string): Promise<void>

  exportar(): Promise<Biblioteca>
  /** Mantém os ids: o que já existe é atualizado, o resto é adicionado. */
  importar(biblioteca: Biblioteca): Promise<ResultadoImportacao>
}
