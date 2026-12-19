import { semMovimento } from '../dominio/sequencia'
import type { Repositorio } from './repositorio'

/** Exclui o movimento e o tira das sequências que o usavam. */
export async function excluirMovimento(repositorio: Repositorio, id: string): Promise<void> {
  await repositorio.remover(id)
  for (const sequencia of await repositorio.listarSequencias()) {
    if (sequencia.itens.includes(id)) await repositorio.salvarSequencia(semMovimento(sequencia, id))
  }
}
