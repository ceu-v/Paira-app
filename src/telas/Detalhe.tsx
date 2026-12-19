import { useState } from 'react'
import { LinkOriginal, Player } from '../componentes/Player'
import type { Movimento } from '../dominio/tipos'
import { NOME_DA_PLATAFORMA } from '../plataformas/nomes'

interface Props {
  movimento: Movimento
  aoFechar: () => void
  aoEditar: () => void
  aoExcluir: () => void
}

export function Detalhe({ movimento, aoFechar, aoEditar, aoExcluir }: Props) {
  const [confirmando, setConfirmando] = useState(false)

  return (
    <section className="detalhe" aria-label={movimento.titulo}>
      <Player movimento={movimento} autoplay />
      <LinkOriginal movimento={movimento} />
      <h2>{movimento.titulo}</h2>
      <p className="dica">
        {NOME_DA_PLATAFORMA[movimento.plataforma]}
        {movimento.hashtags.length > 0 && ` · ${movimento.hashtags.map((t) => `#${t}`).join(' ')}`}
      </p>
      {movimento.notas && <p>{movimento.notas}</p>}
      <div className="acoes">
        {confirmando ? (
          <>
            <button className="botao alt" onClick={() => setConfirmando(false)}>Manter</button>
            <button className="botao perigo" onClick={aoExcluir}>Excluir mesmo</button>
          </>
        ) : (
          <>
            <button className="botao alt" onClick={() => setConfirmando(true)}>Excluir</button>
            <button className="botao alt" onClick={aoEditar}>Editar</button>
            <button className="botao" onClick={aoFechar}>Fechar</button>
          </>
        )}
      </div>
    </section>
  )
}
