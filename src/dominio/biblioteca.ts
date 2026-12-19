import { normalizarHashtag } from './hashtags'
import { VERSAO_DO_FORMATO, type Biblioteca, type Movimento, type Plataforma } from './tipos'

const PLATAFORMAS: Plataforma[] = ['youtube', 'tiktok', 'instagram', 'vimeo', 'drive', 'outra']

export function novoId(): string {
  return crypto.randomUUID()
}

type DadosNovoMovimento = Omit<Movimento, 'id' | 'criadoEm'>

export function criarMovimento(dados: DadosNovoMovimento): Movimento {
  return {
    ...dados,
    hashtags: [...new Set(dados.hashtags.map(normalizarHashtag).filter(Boolean))],
    id: novoId(),
    criadoEm: new Date().toISOString(),
  }
}

function numeroOpcional(v: unknown, campo: string): number | undefined {
  if (v === undefined) return undefined
  if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) throw new Error(`Campo inválido: ${campo}`)
  return v
}

function lerMovimento(bruto: unknown): Movimento {
  if (typeof bruto !== 'object' || bruto === null) throw new Error('Movimento inválido')
  const m = bruto as Record<string, unknown>
  if (typeof m.id !== 'string' || !m.id) throw new Error('Movimento sem id')
  if (typeof m.titulo !== 'string') throw new Error('Movimento sem título')
  if (typeof m.url !== 'string') throw new Error('Movimento sem link')
  if (typeof m.criadoEm !== 'string') throw new Error('Movimento sem data')
  if (!PLATAFORMAS.includes(m.plataforma as Plataforma)) throw new Error('Plataforma inválida')
  if (!Array.isArray(m.hashtags) || m.hashtags.some((t) => typeof t !== 'string'))
    throw new Error('Hashtags inválidas')
  if (m.notas !== undefined && typeof m.notas !== 'string') throw new Error('Notas inválidas')
  return {
    id: m.id,
    titulo: m.titulo,
    plataforma: m.plataforma as Plataforma,
    url: m.url,
    duracao: numeroOpcional(m.duracao, 'duracao'),
    inicio: numeroOpcional(m.inicio, 'inicio'),
    hashtags: m.hashtags as string[],
    notas: m.notas,
    miniatura: typeof m.miniatura === 'string' && m.miniatura.startsWith('https://') ? m.miniatura : undefined,
    criadoEm: m.criadoEm,
  }
}

/** Valida o conteúdo de um arquivo de biblioteca. Lança Error com mensagem em português. */
export function lerBiblioteca(bruto: unknown): Biblioteca {
  if (typeof bruto !== 'object' || bruto === null) throw new Error('Arquivo inválido')
  const b = bruto as Record<string, unknown>
  if (typeof b.versao !== 'number') throw new Error('Arquivo sem versão')
  if (b.versao > VERSAO_DO_FORMATO) throw new Error('Arquivo de uma versão mais nova do app')
  if (!Array.isArray(b.movimentos)) throw new Error('Arquivo sem movimentos')
  return { versao: VERSAO_DO_FORMATO, movimentos: b.movimentos.map(lerMovimento) }
}
