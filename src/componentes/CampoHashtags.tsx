import { useRef } from 'react'
import { extrairHashtags } from '../dominio/hashtags'

interface Props {
  id: string
  tags: string[]
  rascunho: string
  aoMudarTags: (tags: string[]) => void
  aoMudarRascunho: (texto: string) => void
}

/** Junta as hashtags já prontas com o que ainda está sendo digitado. */
export function juntarHashtags(tags: string[], rascunho: string): string[] {
  return [...new Set([...tags, ...extrairHashtags(rascunho)])]
}

export function CampoHashtags({ id, tags, rascunho, aoMudarTags, aoMudarRascunho }: Props) {
  const campo = useRef<HTMLInputElement>(null)

  function confirmar(texto = rascunho) {
    const novas = juntarHashtags(tags, texto)
    if (novas.length !== tags.length) aoMudarTags(novas)
    aoMudarRascunho('')
  }

  function editar(tag: string) {
    aoMudarTags(tags.filter((t) => t !== tag))
    aoMudarRascunho(tag)
    campo.current?.focus()
  }

  return (
    <div className="campo-tags" onClick={() => campo.current?.focus()}>
      {tags.map((tag) => (
        <span key={tag} className="etiqueta">
          <button type="button" aria-label={`Editar #${tag}`} onClick={(e) => { e.stopPropagation(); editar(tag) }}>
            #{tag}
          </button>
          <button
            type="button"
            className="remover"
            aria-label={`Remover #${tag}`}
            onClick={(e) => { e.stopPropagation(); aoMudarTags(tags.filter((t) => t !== tag)) }}
          >
            ×
          </button>
        </span>
      ))}
      <input
        id={id}
        ref={campo}
        value={rascunho}
        placeholder={tags.length === 0 ? '#iniciante #queda' : ''}
        autoCapitalize="none"
        onChange={(e) => {
          const v = e.target.value
          if (/[\s,;]$/.test(v)) confirmar(v)
          else aoMudarRascunho(v)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && rascunho.trim()) {
            e.preventDefault()
            confirmar()
          } else if (e.key === 'Backspace' && !rascunho && tags.length > 0) {
            aoMudarTags(tags.slice(0, -1))
          }
        }}
        onBlur={() => rascunho.trim() && confirmar()}
      />
    </div>
  )
}
