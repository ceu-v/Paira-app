import { useEffect, useRef, useState } from 'react'
import { Miniatura } from '../componentes/Miniatura'
import { MenuMovimento } from '../componentes/MenuMovimento'
import { LinkOriginal, Player } from '../componentes/Player'
import { filtrarMovimentos, type Filtro } from '../dominio/filtro'
import type { Movimento } from '../dominio/tipos'
import { NOME_DA_PLATAFORMA } from '../plataformas/nomes'

interface Props {
  movimentos: Movimento[]
  filtro: Filtro
  aoEditar: (id: string) => void
  aoExcluir: (id: string) => void
}

/** Espera a rolagem assentar antes de carregar o player, para não montar um por onde se passa. */
const ESPERA_MS = 450

/** Rolagem vertical, um movimento por tela. Só um player carregado por vez. */
export function Feed({ movimentos, filtro, aoEditar, aoExcluir }: Props) {
  const visiveis = filtrarMovimentos(movimentos, filtro)
  const raiz = useRef<HTMLDivElement>(null)
  const [tocando, setTocando] = useState<string | null>(null)
  const [ativo, setAtivo] = useState<string | null>(null)
  // Depois do primeiro toque, cada movimento que chega à tela já começa a tocar.
  const [automatico, setAutomatico] = useState(false)

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || !raiz.current) return
    const observador = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (!e.isIntersecting) continue
          const id = (e.target as HTMLElement).dataset.id ?? null
          setAtivo(id)
          setTocando((atual) => (atual === id ? atual : null))
        }
      },
      { root: raiz.current, threshold: 0.6 },
    )
    raiz.current.querySelectorAll('[data-id]').forEach((el) => observador.observe(el))
    return () => observador.disconnect()
  }, [visiveis.length])

  useEffect(() => {
    if (!automatico || !ativo || tocando === ativo) return
    const espera = setTimeout(() => setTocando(ativo), ESPERA_MS)
    return () => clearTimeout(espera)
  }, [automatico, ativo, tocando])

  function tocar(id: string) {
    setAtivo(id)
    setTocando(id)
    setAutomatico(true)
  }

  if (movimentos.length === 0) return <p className="vazio vazio-feed">Nenhum movimento ainda. Toque em + para colar o primeiro link!</p>
  if (visiveis.length === 0) return <p className="vazio vazio-feed">Nada encontrado com esses filtros.</p>

  return (
    <div className="feed" ref={raiz}>
      {visiveis.map((m) => (
        <article key={m.id} className="slide" data-id={m.id}>
          <Miniatura movimento={m} />
          <div className="palco">
            {tocando === m.id ? (
              <Player movimento={m} autoplay />
            ) : (
              <button className="capa" onClick={() => tocar(m.id)} aria-label={`Tocar ${m.titulo}`}>
                <Miniatura movimento={m} />
                <span className="play">▶</span>
              </button>
            )}
          </div>
          <div className="legenda">
            <div className="legenda-texto">
              <span className="selo">{NOME_DA_PLATAFORMA[m.plataforma]}</span>
              <h2>{m.titulo}</h2>
              {m.hashtags.length > 0 && <p>{m.hashtags.map((t) => `#${t}`).join(' ')}</p>}
              {tocando === m.id && <LinkOriginal movimento={m} />}
            </div>
            <MenuMovimento movimento={m} aoEditar={() => aoEditar(m.id)} aoExcluir={() => aoExcluir(m.id)} />
          </div>
        </article>
      ))}
    </div>
  )
}
