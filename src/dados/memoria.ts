import { VERSAO_DO_FORMATO, type Biblioteca, type Movimento, type Sequencia } from '../dominio/tipos'
import type { Repositorio, ResultadoImportacao } from './repositorio'

const maisRecentesPrimeiro = <T extends { criadoEm: string }>(a: T, b: T) => b.criadoEm.localeCompare(a.criadoEm)

/** Implementação em memória, para testes. */
export class RepositorioMemoria implements Repositorio {
  private movimentos = new Map<string, Movimento>()
  private sequencias = new Map<string, Sequencia>()
  private musicas = new Map<string, Blob>()

  async listar() {
    return [...this.movimentos.values()].sort(maisRecentesPrimeiro)
  }
  async obter(id: string) {
    return this.movimentos.get(id)
  }
  async salvar(m: Movimento) {
    this.movimentos.set(m.id, structuredClone(m))
  }
  async remover(id: string) {
    this.movimentos.delete(id)
  }

  async listarSequencias() {
    return [...this.sequencias.values()].sort(maisRecentesPrimeiro)
  }
  async obterSequencia(id: string) {
    return this.sequencias.get(id)
  }
  async salvarSequencia(s: Sequencia) {
    this.sequencias.set(s.id, structuredClone(s))
  }
  async removerSequencia(id: string) {
    this.sequencias.delete(id)
    this.musicas.delete(id)
  }

  async salvarMusica(idSequencia: string, arquivo: Blob) {
    this.musicas.set(idSequencia, arquivo)
  }
  async obterMusica(idSequencia: string) {
    return this.musicas.get(idSequencia)
  }
  async removerMusica(idSequencia: string) {
    this.musicas.delete(idSequencia)
  }

  async exportar(): Promise<Biblioteca> {
    return { versao: VERSAO_DO_FORMATO, movimentos: await this.listar(), sequencias: await this.listarSequencias() }
  }
  async importar(b: Biblioteca): Promise<ResultadoImportacao> {
    let adicionados = 0
    let atualizados = 0
    for (const m of b.movimentos) {
      if (this.movimentos.has(m.id)) atualizados++
      else adicionados++
      await this.salvar(m)
    }
    for (const s of b.sequencias) {
      if (this.sequencias.has(s.id)) atualizados++
      else adicionados++
      await this.salvarSequencia(s)
    }
    return { adicionados, atualizados }
  }
}
