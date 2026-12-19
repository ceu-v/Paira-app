import { useState } from 'react'
import type { Movimento } from '../dominio/tipos'

interface Props {
  movimento: Movimento
  aoEditar: () => void
  aoExcluir: () => void
}

/** Três pontinhos com as ações de um movimento. Excluir pede confirmação. */
export function MenuMovimento({ movimento, aoEditar, aoExcluir }: Props) {
  const [aberto, setAberto] = useState(false)
  const [confirmando, setConfirmando] = useState(false)

  function fechar() {
    setAberto(false)
    setConfirmando(false)
  }

  return (
    <div className="menu-mov">
      <button
        type="button"
        className="pontos"
        aria-label={`Opções de ${movimento.titulo}`}
        aria-expanded={aberto}
        onClick={() => (aberto ? fechar() : setAberto(true))}
      >
        ⋮
      </button>
      {aberto && (
        <div className="menu-lista" role="menu">
          {confirmando ? (
            <>
              <p>Excluir este movimento?</p>
              <button type="button" role="menuitem" onClick={fechar}>Manter</button>
              <button type="button" role="menuitem" className="perigo" onClick={() => { fechar(); aoExcluir() }}>
                Excluir mesmo
              </button>
            </>
          ) : (
            <>
              <button type="button" role="menuitem" onClick={() => { fechar(); aoEditar() }}>Editar</button>
              <button type="button" role="menuitem" className="perigo" onClick={() => setConfirmando(true)}>Excluir</button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
