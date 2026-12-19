/** Normaliza uma hashtag: minúscula, sem acento, sem "#" e sem espaços. */
export function normalizarHashtag(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/^#+/, '')
    .replace(/[^a-z0-9_]/g, '')
}

/** Extrai hashtags de um texto livre ("#queda #subida, giro"), sem repetir. */
export function extrairHashtags(texto: string): string[] {
  const partes = texto.split(/[\s,;]+/)
  const resultado: string[] = []
  for (const parte of partes) {
    const tag = normalizarHashtag(parte)
    if (tag && !resultado.includes(tag)) resultado.push(tag)
  }
  return resultado
}

/** Hashtags de todos os movimentos, com contagem, da mais usada para a menos. */
export function contarHashtags(
  movimentos: { hashtags: string[] }[],
): { tag: string; total: number }[] {
  const contagem = new Map<string, number>()
  for (const m of movimentos) {
    for (const tag of m.hashtags) contagem.set(tag, (contagem.get(tag) ?? 0) + 1)
  }
  return [...contagem]
    .map(([tag, total]) => ({ tag, total }))
    .sort((a, b) => b.total - a.total || a.tag.localeCompare(b.tag))
}
