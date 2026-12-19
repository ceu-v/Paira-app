import { RepositorioIndexedDB } from './indexeddb'
import type { Repositorio } from './repositorio'

/** Repositório usado pelo app. Para trocar o armazenamento, mude só esta linha. */
export const repositorio: Repositorio = new RepositorioIndexedDB()
