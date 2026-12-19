import { useCallback, useEffect, useState } from 'react'
import type { Repositorio } from '../dados/repositorio'
import { FILTRO_VAZIO } from '../dominio/filtro'
import type { Movimento } from '../dominio/tipos'
import { Detalhe } from './Detalhe'
import { Galeria } from './Galeria'
import { NovoMovimento } from './NovoMovimento'

type Tela = { nome: 'galeria' } | { nome: 'novo' } | { nome: 'detalhe'; id: string }

/** Guarda os dados e o filtro, e decide qual tela mostrar. */
export function Inicio({ repositorio }: { repositorio: Repositorio }) {
  const [movimentos, setMovimentos] = useState<Movimento[]>([])
  const [filtro, setFiltro] = useState(FILTRO_VAZIO)
  const [tela, setTela] = useState<Tela>({ nome: 'galeria' })

  const carregar = useCallback(async () => setMovimentos(await repositorio.listar()), [repositorio])
  useEffect(() => {
    void carregar()
  }, [carregar])

  if (tela.nome === 'novo') {
    return (
      <main className="pagina">
        <NovoMovimento
          repositorio={repositorio}
          aoCancelar={() => setTela({ nome: 'galeria' })}
          aoSalvar={() => {
            setTela({ nome: 'galeria' })
            void carregar()
          }}
        />
      </main>
    )
  }

  if (tela.nome === 'detalhe') {
    const movimento = movimentos.find((m) => m.id === tela.id)
    if (movimento) {
      return (
        <main className="pagina">
          <Detalhe
            movimento={movimento}
            aoFechar={() => setTela({ nome: 'galeria' })}
            aoExcluir={async () => {
              await repositorio.remover(movimento.id)
              setTela({ nome: 'galeria' })
              await carregar()
            }}
          />
        </main>
      )
    }
  }

  return (
    <main className="pagina">
      <header className="topo">
        <div>
          <h1>Paira</h1>
          <p>dando passos fora do chão</p>
        </div>
        <button className="botao" onClick={() => setTela({ nome: 'novo' })}>Novo movimento</button>
      </header>
      <Galeria
        movimentos={movimentos}
        filtro={filtro}
        aoMudarFiltro={setFiltro}
        aoAbrir={(id) => setTela({ nome: 'detalhe', id })}
      />
    </main>
  )
}
