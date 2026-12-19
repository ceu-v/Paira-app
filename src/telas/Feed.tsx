import { useEffect, useRef, useState } from 'react'
import { corDoMovimento } from '../componentes/cor'
import { LinkOriginal, Player } from '../componentes/Player'
import { filtrarMovimentos, type Filtro } from '../dominio/filtro'
import type { Movimento } from '../dominio/tipos'
import { NOME_DA_PLATAFORMA } from '../plataformas/nomes'

interface Props {
  movimentos: Movimento[]
  filtro: Filtro
}

/** Rolagem vertical, um movimento por tela. Só um player carregado por vez. */
export function Feed({ movimentos, filtro }: Props) {
  const visiveis = filtrarMovimentos(movimentos, filtro)
  const raiz = useRef<HTMLDivElement>(null)
  const [tocando, setTocando] = useState<string | null>(null)

  // Ao rolar para outro movimento, o player do anterior é descarregado.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || !raiz.current) return
    const observador = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (!e.isIntersecting) continue
          const id = (e.target as HTMLElement).dataset.id ?? null
          setTocando((atual) => (atual === id ? atual : null))
        }
      },
      { root: raiz.current, threshold: 0.6 },
    )
    raiz.current.querySelectorAll('[data-id]').forEach((el) => observador.observe(el))
    return () => observador.disconnect()
  }, [visiveis.length])

  if (movimentos.length === 0) return <p className="vazio vazio-feed">Nenhum movimento ainda. Toque em + para colar o primeiro link!</p>
  if (visiveis.length === 0) return <p className="vazio vazio-feed">Nada encontrado com esses filtros.</p>

  return (
    <div className="feed" ref={raiz}>
      {visiveis.map((m) => (
        <article key={m.id} className="slide" data-id={m.id} style={{ background: corDoMovimento(m.id) }}>
          <div className="palco">
            {tocando === m.id ? (
              <Player movimento={m} autoplay />
            ) : (
              <button className="capa" onClick={() => setTocando(m.id)} aria-label={`Tocar ${m.titulo}`}>
                <span className="play">▶</span>
              </button>
            )}
          </div>
          <div className="legenda">
            <span className="selo">{NOME_DA_PLATAFORMA[m.plataforma]}</span>
            <h2>{m.titulo}</h2>
            {m.hashtags.length > 0 && <p>{m.hashtags.map((t) => `#${t}`).join(' ')}</p>}
            {tocando === m.id && <LinkOriginal movimento={m} />}
          </div>
        </article>
      ))}
    </div>
  )
}
