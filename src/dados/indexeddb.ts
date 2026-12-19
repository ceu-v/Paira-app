import { VERSAO_DO_FORMATO, type Biblioteca, type Movimento } from '../dominio/tipos'
import type { Repositorio, ResultadoImportacao } from './repositorio'

const LOJA = 'movimentos'

function pedido<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((ok, erro) => {
    req.onsuccess = () => ok(req.result)
    req.onerror = () => erro(req.error)
  })
}

function transacao(tx: IDBTransaction): Promise<void> {
  return new Promise((ok, erro) => {
    tx.oncomplete = () => ok()
    tx.onerror = () => erro(tx.error)
    tx.onabort = () => erro(tx.error)
  })
}

export class RepositorioIndexedDB implements Repositorio {
  private banco?: Promise<IDBDatabase>

  constructor(private nome = 'paira') {}

  private abrir(): Promise<IDBDatabase> {
    this.banco ??= new Promise((ok, erro) => {
      const req = indexedDB.open(this.nome, 1)
      req.onupgradeneeded = () => req.result.createObjectStore(LOJA, { keyPath: 'id' })
      req.onsuccess = () => ok(req.result)
      req.onerror = () => erro(req.error)
    })
    return this.banco
  }

  private async loja(modo: IDBTransactionMode) {
    const tx = (await this.abrir()).transaction(LOJA, modo)
    return { tx, loja: tx.objectStore(LOJA) }
  }

  async listar() {
    const { loja } = await this.loja('readonly')
    const todos = await pedido<Movimento[]>(loja.getAll())
    return todos.sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))
  }
  async obter(id: string) {
    const { loja } = await this.loja('readonly')
    return pedido<Movimento | undefined>(loja.get(id))
  }
  async salvar(m: Movimento) {
    const { tx, loja } = await this.loja('readwrite')
    loja.put(m)
    await transacao(tx)
  }
  async remover(id: string) {
    const { tx, loja } = await this.loja('readwrite')
    loja.delete(id)
    await transacao(tx)
  }
  async exportar(): Promise<Biblioteca> {
    return { versao: VERSAO_DO_FORMATO, movimentos: await this.listar() }
  }
  async importar(b: Biblioteca): Promise<ResultadoImportacao> {
    const { tx, loja } = await this.loja('readwrite')
    let adicionados = 0
    let atualizados = 0
    for (const m of b.movimentos) {
      const existe = (await pedido(loja.count(m.id))) > 0
      if (existe) atualizados++
      else adicionados++
      loja.put(m)
    }
    await transacao(tx)
    return { adicionados, atualizados }
  }
}
