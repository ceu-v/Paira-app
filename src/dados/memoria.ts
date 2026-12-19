import { VERSAO_DO_FORMATO, type Biblioteca, type Movimento } from '../dominio/tipos'
import type { Repositorio, ResultadoImportacao } from './repositorio'

/** Implementação em memória, para testes. */
export class RepositorioMemoria implements Repositorio {
  private itens = new Map<string, Movimento>()

  async listar() {
    return [...this.itens.values()].sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))
  }
  async obter(id: string) {
    return this.itens.get(id)
  }
  async salvar(m: Movimento) {
    this.itens.set(m.id, structuredClone(m))
  }
  async remover(id: string) {
    this.itens.delete(id)
  }
  async exportar(): Promise<Biblioteca> {
    return { versao: VERSAO_DO_FORMATO, movimentos: await this.listar() }
  }
  async importar(b: Biblioteca): Promise<ResultadoImportacao> {
    let adicionados = 0
    let atualizados = 0
    for (const m of b.movimentos) {
      if (this.itens.has(m.id)) atualizados++
      else adicionados++
      await this.salvar(m)
    }
    return { adicionados, atualizados }
  }
}
