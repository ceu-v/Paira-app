import type { Biblioteca, Movimento } from '../dominio/tipos'

export interface ResultadoImportacao {
  adicionados: number
  atualizados: number
}

/** Único ponto de acesso aos dados. Telas e componentes dependem só disto. */
export interface Repositorio {
  listar(): Promise<Movimento[]>
  obter(id: string): Promise<Movimento | undefined>
  salvar(movimento: Movimento): Promise<void>
  remover(id: string): Promise<void>
  exportar(): Promise<Biblioteca>
  /** Mantém os ids: o que já existe é atualizado, o resto é adicionado. */
  importar(biblioteca: Biblioteca): Promise<ResultadoImportacao>
}
