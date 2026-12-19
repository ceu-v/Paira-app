import type { Sequencia } from './tipos'

/** Troca o item de lugar com o vizinho (-1 sobe, +1 desce). Fora dos limites, não muda nada. */
export function moverItem(itens: string[], indice: number, passo: -1 | 1): string[] {
  const destino = indice + passo
  if (indice < 0 || indice >= itens.length || destino < 0 || destino >= itens.length) return itens
  const novo = [...itens]
  ;[novo[indice], novo[destino]] = [novo[destino], novo[indice]]
  return novo
}

export function removerItem(itens: string[], indice: number): string[] {
  return itens.filter((_, i) => i !== indice)
}

/** Tira um movimento de uma sequência (todas as vezes em que aparece). */
export function semMovimento(sequencia: Sequencia, idMovimento: string): Sequencia {
  return { ...sequencia, itens: sequencia.itens.filter((id) => id !== idMovimento) }
}

/** Duração somada dos trechos que têm duração conhecida, e quantos itens ficaram de fora. */
export function duracaoDosTrechos(
  itens: string[],
  duracaoDe: (id: string) => number | undefined,
): { segundos: number; semDuracao: number } {
  let segundos = 0
  let semDuracao = 0
  for (const id of itens) {
    const d = duracaoDe(id)
    if (d === undefined) semDuracao++
    else segundos += d
  }
  return { segundos, semDuracao }
}
