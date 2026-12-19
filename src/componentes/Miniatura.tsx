import { useState } from 'react'
import type { Movimento } from '../dominio/tipos'
import { miniaturaDoMovimento } from '../plataformas/miniatura'
import { corDoMovimento } from './cor'

/** Capa do movimento: imagem quando existe; senão, só a cor (a imagem some se falhar ao carregar). */
export function Miniatura({ movimento }: { movimento: Movimento }) {
  const endereco = miniaturaDoMovimento(movimento)
  const [falhou, setFalhou] = useState(false)
  return (
    <span className="miniatura" style={{ background: corDoMovimento(movimento.id) }} aria-hidden="true">
      {endereco && !falhou && (
        <img src={endereco} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFalhou(true)} />
      )}
    </span>
  )
}
