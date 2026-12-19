import { contarHashtags } from '../dominio/hashtags'
import type { Filtro } from '../dominio/filtro'
import type { Movimento } from '../dominio/tipos'

interface Props {
  movimentos: Movimento[]
  filtro: Filtro
  aoMudar: (filtro: Filtro) => void
}

export function Filtros({ movimentos, filtro, aoMudar }: Props) {
  const tags = contarHashtags(movimentos)

  function alternar(tag: string) {
    const hashtags = filtro.hashtags.includes(tag)
      ? filtro.hashtags.filter((t) => t !== tag)
      : [...filtro.hashtags, tag]
    aoMudar({ ...filtro, hashtags })
  }

  return (
    <section className="filtros" aria-label="Filtros">
      <input
        type="search"
        aria-label="Buscar"
        placeholder="Buscar por nome ou hashtag"
        value={filtro.texto}
        onChange={(e) => aoMudar({ ...filtro, texto: e.target.value })}
      />
      {tags.length > 0 && (
        <div className="chips">
          {tags.map(({ tag, total }) => (
            <button
              key={tag}
              type="button"
              className={filtro.hashtags.includes(tag) ? 'chip on' : 'chip'}
              aria-pressed={filtro.hashtags.includes(tag)}
              onClick={() => alternar(tag)}
            >
              #{tag} <small>{total}</small>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
