import { useState, type FormEvent } from 'react'
import { criarMovimento } from '../dominio/biblioteca'
import type { Movimento } from '../dominio/tipos'
import { CampoHashtags, juntarHashtags } from '../componentes/CampoHashtags'
import type { Repositorio } from '../dados/repositorio'
import { detectarLink, modulo } from '../plataformas/detectar'
import { buscarMiniatura } from '../plataformas/miniatura'
import { NOME_DA_PLATAFORMA } from '../plataformas/nomes'

interface Props {
  repositorio: Repositorio
  /** Se vier, o formulário edita este movimento em vez de criar outro. */
  movimento?: Movimento
  aoSalvar: () => void
  aoCancelar: () => void
}

function aviso(link: ReturnType<typeof detectarLink>, texto: string): string | null {
  if (!texto.trim()) return null
  if (!link) return 'Isso não parece um link. Cole o endereço do vídeo.'
  if (link.plataforma === 'outra') return 'Site não reconhecido: o vídeo não vai tocar dentro do app.'
  if (!link.idVideo) return 'Não achei o vídeo neste link. Cole o link completo da publicação.'
  return null
}

export function NovoMovimento({ repositorio, movimento, aoSalvar, aoCancelar }: Props) {
  const [url, setUrl] = useState(movimento?.url ?? '')
  const [titulo, setTitulo] = useState(movimento?.titulo ?? '')
  const [tags, setTags] = useState<string[]>(movimento?.hashtags ?? [])
  const [rascunhoTags, setRascunhoTags] = useState('')
  const [inteiro, setInteiro] = useState(movimento ? movimento.inicio === undefined && movimento.duracao === undefined : true)
  const [duracao, setDuracao] = useState(String(movimento?.duracao ?? 6))
  const [inicio, setInicio] = useState(String(movimento?.inicio ?? 0))
  const [erro, setErro] = useState<string | null>(null)
  const [salvando, setSalvando] = useState(false)

  const link = detectarLink(url)
  const avisoLink = aviso(link, url)
  const controlaTrecho = link ? modulo(link.plataforma)?.controlaTrecho : false
  // Sem link ainda, o toggle fica livre; com link de outra plataforma, fica travado em "inteiro".
  const podeCortar = !link || Boolean(controlaTrecho)
  const cortar = Boolean(controlaTrecho) && !inteiro

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (!link) return setErro('Cole o link do vídeo.')
    if (!titulo.trim()) return setErro('Dê um nome ao movimento.')
    setErro(null)
    setSalvando(true)
    try {
      const mesmoLink = movimento !== undefined && movimento.url === url.trim()
      const miniatura = mesmoLink ? movimento.miniatura : await buscarMiniatura(url.trim())
      const novo = criarMovimento({
          titulo: titulo.trim(),
          plataforma: link.plataforma,
          url: url.trim(),
          duracao: cortar ? Math.max(1, Number(duracao) || 6) : undefined,
          inicio: cortar ? Math.max(0, Number(inicio) || 0) : undefined,
          hashtags: juntarHashtags(tags, rascunhoTags),
          miniatura,
      })
      await repositorio.salvar(
        movimento ? { ...novo, id: movimento.id, criadoEm: movimento.criadoEm, notas: movimento.notas } : novo,
      )
      aoSalvar()
    } catch {
      setErro('Não consegui salvar. Tente de novo.')
      setSalvando(false)
    }
  }

  return (
    <form className="formulario" onSubmit={enviar}>
      <h2>{movimento ? 'Editar movimento' : 'Novo movimento'}</h2>

      <label htmlFor="link">Link do vídeo</label>
      <input
        id="link"
        inputMode="url"
        placeholder="Cole o link do YouTube, TikTok ou Instagram"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
      />
      {link && !avisoLink && <p className="dica">Plataforma: {NOME_DA_PLATAFORMA[link.plataforma]}</p>}
      {avisoLink && <p className="dica atencao">{avisoLink}</p>}

      <label htmlFor="nome">Nome</label>
      <input id="nome" placeholder="Ex.: Gancho de pé" value={titulo} onChange={(e) => setTitulo(e.target.value)} />

      <label htmlFor="tags">Hashtags (separe por espaço)</label>
      <CampoHashtags
        id="tags"
        tags={tags}
        rascunho={rascunhoTags}
        aoMudarTags={setTags}
        aoMudarRascunho={setRascunhoTags}
      />

      <label className="alternar">
        <input
          type="checkbox"
          role="switch"
          checked={inteiro || !podeCortar}
          disabled={!podeCortar}
          onChange={(e) => setInteiro(e.target.checked)}
        />
        Apresentar o vídeo completo
      </label>
      <p className="dica">
        {!podeCortar
          ? 'Só o YouTube permite tocar um trecho. Neste link o vídeo é apresentado completo.'
          : inteiro
            ? 'O vídeo é apresentado do começo ao fim. Desative para escolher só um trecho (YouTube).'
            : 'Só o trecho escolhido toca, e o vídeo para sozinho ao fim dele.'}
      </p>

      {cortar && (
        <>
          <label htmlFor="inicio">Início do trecho (segundos)</label>
          <input
            id="inicio"
            type="number"
            min="0"
            aria-describedby="ajuda-inicio"
            value={inicio}
            onChange={(e) => setInicio(e.target.value)}
          />
          <p id="ajuda-inicio" className="dica">
            Em que segundo do vídeo o movimento começa. Use 0 se ele começa logo no início.
          </p>

          <label htmlFor="duracao">Duração do trecho (segundos)</label>
          <input
            id="duracao"
            type="number"
            min="1"
            max="120"
            aria-describedby="ajuda-duracao"
            value={duracao}
            onChange={(e) => setDuracao(e.target.value)}
          />
          <p id="ajuda-duracao" className="dica">Quanto tempo o movimento dura a partir do início.</p>
        </>
      )}

      {erro && <p className="dica atencao" role="alert">{erro}</p>}

      <div className="acoes">
        <button type="button" className="botao alt" onClick={aoCancelar}>Cancelar</button>
        <button type="submit" className="botao" disabled={salvando}>Salvar</button>
      </div>
    </form>
  )
}
