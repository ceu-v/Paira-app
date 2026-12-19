import { VERSAO_DO_FORMATO, type Biblioteca, type Movimento, type Sequencia } from '../dominio/tipos'
import type { Repositorio, ResultadoImportacao } from './repositorio'

const MOVIMENTOS = 'movimentos'
const SEQUENCIAS = 'sequencias'
const MUSICAS = 'musicas'
/** Versão do banco: 1 só tinha movimentos; 2 acrescenta sequências e músicas. */
const VERSAO_DO_BANCO = 2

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

const maisRecentesPrimeiro = <T extends { criadoEm: string }>(a: T, b: T) => b.criadoEm.localeCompare(a.criadoEm)

export class RepositorioIndexedDB implements Repositorio {
  private banco?: Promise<IDBDatabase>

  constructor(private nome = 'paira') {}

  private abrir(): Promise<IDBDatabase> {
    this.banco ??= new Promise((ok, erro) => {
      const req = indexedDB.open(this.nome, VERSAO_DO_BANCO)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains(MOVIMENTOS)) db.createObjectStore(MOVIMENTOS, { keyPath: 'id' })
        if (!db.objectStoreNames.contains(SEQUENCIAS)) db.createObjectStore(SEQUENCIAS, { keyPath: 'id' })
        // Chave de fora: é o id da sequência dona da música.
        if (!db.objectStoreNames.contains(MUSICAS)) db.createObjectStore(MUSICAS)
      }
      req.onsuccess = () => ok(req.result)
      req.onerror = () => erro(req.error)
    })
    return this.banco
  }

  private async loja(nome: string, modo: IDBTransactionMode) {
    const tx = (await this.abrir()).transaction(nome, modo)
    return { tx, loja: tx.objectStore(nome) }
  }

  private async todos<T extends { criadoEm: string }>(nome: string) {
    const { loja } = await this.loja(nome, 'readonly')
    return (await pedido<T[]>(loja.getAll())).sort(maisRecentesPrimeiro)
  }
  private async um<T>(nome: string, id: string) {
    const { loja } = await this.loja(nome, 'readonly')
    return pedido<T | undefined>(loja.get(id))
  }
  private async gravar(nome: string, valor: unknown, chave?: string) {
    const { tx, loja } = await this.loja(nome, 'readwrite')
    loja.put(valor, chave)
    await transacao(tx)
  }
  private async apagar(nomes: string[], id: string) {
    const tx = (await this.abrir()).transaction(nomes, 'readwrite')
    for (const n of nomes) tx.objectStore(n).delete(id)
    await transacao(tx)
  }

  listar() {
    return this.todos<Movimento>(MOVIMENTOS)
  }
  obter(id: string) {
    return this.um<Movimento>(MOVIMENTOS, id)
  }
  salvar(m: Movimento) {
    return this.gravar(MOVIMENTOS, m)
  }
  remover(id: string) {
    return this.apagar([MOVIMENTOS], id)
  }

  listarSequencias() {
    return this.todos<Sequencia>(SEQUENCIAS)
  }
  obterSequencia(id: string) {
    return this.um<Sequencia>(SEQUENCIAS, id)
  }
  salvarSequencia(s: Sequencia) {
    return this.gravar(SEQUENCIAS, s)
  }
  removerSequencia(id: string) {
    return this.apagar([SEQUENCIAS, MUSICAS], id)
  }

  salvarMusica(idSequencia: string, arquivo: Blob) {
    return this.gravar(MUSICAS, arquivo, idSequencia)
  }
  obterMusica(idSequencia: string) {
    return this.um<Blob>(MUSICAS, idSequencia)
  }
  removerMusica(idSequencia: string) {
    return this.apagar([MUSICAS], idSequencia)
  }

  async exportar(): Promise<Biblioteca> {
    return { versao: VERSAO_DO_FORMATO, movimentos: await this.listar(), sequencias: await this.listarSequencias() }
  }

  async importar(b: Biblioteca): Promise<ResultadoImportacao> {
    const tx = (await this.abrir()).transaction([MOVIMENTOS, SEQUENCIAS], 'readwrite')
    let adicionados = 0
    let atualizados = 0
    for (const [nome, itens] of [[MOVIMENTOS, b.movimentos], [SEQUENCIAS, b.sequencias]] as const) {
      const loja = tx.objectStore(nome)
      for (const item of itens) {
        if ((await pedido(loja.count(item.id))) > 0) atualizados++
        else adicionados++
        loja.put(item)
      }
    }
    await transacao(tx)
    return { adicionados, atualizados }
  }
}
