import { useEffect, useMemo, useRef, useState } from 'react'
import { LinkOriginal, Player } from '../componentes/Player'
import type { Repositorio } from '../dados/repositorio'
import type { Movimento, Sequencia } from '../dominio/tipos'
import { modulo } from '../plataformas/detectar'
import { NOME_DA_PLATAFORMA } from '../plataformas/nomes'

interface Props {
  repositorio: Repositorio
  sequencia: Sequencia
  movimentos: Movimento[]
  aoSair: () => void
}

/** Só o YouTube avisa quando o vídeo termina; nos outros, a pessoa avança no botão. */
const avancaSozinho = (m: Movimento) => m.plataforma === 'youtube'

export function TocarSequencia({ repositorio, sequencia, movimentos, aoSair }: Props) {
  const fila = useMemo(() => {
    const porId = new Map(movimentos.map((m) => [m.id, m]))
    return sequencia.itens.flatMap((id) => porId.get(id) ?? [])
  }, [sequencia, movimentos])

  const [indice, setIndice] = useState(0)
  const [terminou, setTerminou] = useState(false)
  const [iniciada, setIniciada] = useState(false)
  const [musica, setMusica] = useState<Blob | undefined>()
  const audio = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    let vivo = true
    void repositorio.obterMusica(sequencia.id).then((b) => vivo && setMusica(b))
    return () => {
      vivo = false
    }
  }, [repositorio, sequencia.id])

  // A música começa quando a pessoa toca em "Tocar" e para ao sair.
  useEffect(() => {
    if (!iniciada || !musica) return
    const url = URL.createObjectURL(musica)
    const el = new Audio(url)
    el.loop = true
    audio.current = el
    void el.play().catch(() => {})
    return () => {
      el.pause()
      URL.revokeObjectURL(url)
      audio.current = null
    }
  }, [iniciada, musica])

  const atual = fila[indice]
  const proximo = fila[indice + 1]
  const temMusica = Boolean(sequencia.musica)

  function avancar() {
    if (indice + 1 >= fila.length) {
      setTerminou(true)
      audio.current?.pause()
    } else setIndice(indice + 1)
  }

  if (fila.length === 0) {
    return (
      <main className="pagina tocar">
        <p className="vazio">Esta sequência não tem movimentos.</p>
        <button className="botao largo" onClick={aoSair}>Voltar</button>
      </main>
    )
  }

  if (!iniciada) {
    const manuais = fila.filter((m) => !avancaSozinho(m))
    return (
      <main className="pagina tocar">
        <h2>{sequencia.nome}</h2>
        <p className="dica">
          {fila.length} {fila.length === 1 ? 'movimento' : 'movimentos'}
          {sequencia.musica && ` · ♪ ${sequencia.musica.nome}`}
        </p>
        {sequencia.notas && <p className="notas">{sequencia.notas}</p>}
        {temMusica && !musica && (
          <p className="dica atencao">A música desta sequência não está neste aparelho. Ela vai tocar sem música.</p>
        )}
        {manuais.length > 0 && (
          <p className="dica atencao">
            {manuais.length === 1 ? '1 movimento não avança' : `${manuais.length} movimentos não avançam`} sozinho
            (TikTok, Instagram e outros). Nesses, toque em Próximo quando o vídeo terminar.
          </p>
        )}
        <div className="acoes">
          <button className="botao alt" onClick={aoSair}>Voltar</button>
          <button className="botao" onClick={() => setIniciada(true)}>Tocar sequência</button>
        </div>
      </main>
    )
  }

  if (terminou) {
    return (
      <main className="pagina tocar">
        <h2>Sequência concluída</h2>
        <div className="acoes">
          <button className="botao alt" onClick={aoSair}>Sair</button>
          <button className="botao" onClick={() => { setIndice(0); setTerminou(false); void audio.current?.play() }}>
            Tocar de novo
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="pagina tocar">
      <p className="dica">Movimento {indice + 1} de {fila.length}</p>
      <div className="tocar-layout">
        <nav className="trilha" aria-label="Movimentos da sequência">
          <div
            role="progressbar"
            aria-label="Progresso da sequência"
            aria-valuemin={1}
            aria-valuemax={fila.length}
            aria-valuenow={indice + 1}
          >
            <ol>
              {fila.map((m, i) => (
                <li key={`${m.id}-${i}`} className={i < indice ? 'feito' : i === indice ? 'atual' : 'depois'}>
                  <button type="button" aria-current={i === indice ? 'step' : undefined} onClick={() => setIndice(i)}>
                    <span className="ponto" aria-hidden="true" />
                    <span className="nome-passo">{m.titulo}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <section className="tocar-principal">
          <Player
            key={`${indice}-${atual.id}`}
            movimento={atual}
            autoplay
            mudo={temMusica}
            aoTerminar={avancaSozinho(atual) ? avancar : undefined}
          />
          <h2>{atual.titulo}</h2>
          {!avancaSozinho(atual) && modulo(atual.plataforma) && (
            <p className="dica atencao">
              {NOME_DA_PLATAFORMA[atual.plataforma]} não avança sozinho. Toque em Próximo quando terminar.
            </p>
          )}
          <LinkOriginal movimento={atual} />
          <p className="dica proximo">{proximo ? `Próximo: ${proximo.titulo}` : 'Este é o último movimento.'}</p>
        </section>
      </div>

      {sequencia.notas && (
        <details className="anotacoes">
          <summary>Anotações</summary>
          <p className="notas">{sequencia.notas}</p>
        </details>
      )}

      <div className="acoes">
        <button className="botao alt" onClick={aoSair}>Parar</button>
        <button className="botao alt" disabled={indice === 0} onClick={() => setIndice(indice - 1)}>Anterior</button>
        <button className="botao" onClick={avancar}>{proximo ? 'Próximo' : 'Concluir'}</button>
      </div>
    </main>
  )
}
