import { useCallback, useEffect, useState } from 'react'
import { Filtros } from '../componentes/Filtros'
import type { Repositorio } from '../dados/repositorio'
import { FILTRO_VAZIO } from '../dominio/filtro'
import { excluirMovimento } from '../dados/operacoes'
import type { Movimento, Sequencia } from '../dominio/tipos'
import { Ajustes } from './Ajustes'
import { Detalhe } from './Detalhe'
import { Feed } from './Feed'
import { Galeria } from './Galeria'
import { Montador } from './Montador'
import { Sequencias } from './Sequencias'
import { TocarSequencia } from './TocarSequencia'
import { NovoMovimento } from './NovoMovimento'

type Aba = 'feed' | 'galeria' | 'sequencias' | 'ajustes'
type Tela = { nome: 'abas' } | { nome: 'montador'; id?: string } | { nome: 'tocar'; id: string } | { nome: 'novo' } | { nome: 'detalhe'; id: string } | { nome: 'editar'; id: string; voltarPara: 'abas' | 'detalhe' }

function voltar(id: string, para: 'abas' | 'detalhe'): Tela {
  return para === 'detalhe' ? { nome: 'detalhe', id } : { nome: 'abas' }
}

/** Guarda os dados e o filtro (compartilhado entre Feed e Galeria) e decide qual tela mostrar. */
export function Inicio({ repositorio }: { repositorio: Repositorio }) {
  const [movimentos, setMovimentos] = useState<Movimento[]>([])
  const [sequencias, setSequencias] = useState<Sequencia[]>([])
  const [filtro, setFiltro] = useState(FILTRO_VAZIO)
  const [aba, setAba] = useState<Aba>('feed')
  const [tela, setTela] = useState<Tela>({ nome: 'abas' })

  const carregar = useCallback(async () => {
    setMovimentos(await repositorio.listar())
    setSequencias(await repositorio.listarSequencias())
  }, [repositorio])
  useEffect(() => {
    void carregar()
  }, [carregar])

  async function excluir(id: string) {
    await excluirMovimento(repositorio, id)
    await carregar()
  }

  if (tela.nome === 'montador') {
    const sequencia = sequencias.find((s) => s.id === tela.id)
    return (
      <Montador
        key={tela.id ?? 'nova'}
        repositorio={repositorio}
        sequencia={sequencia}
        movimentos={movimentos}
        aoSair={() => {
          setTela({ nome: 'abas' })
          void carregar()
        }}
      />
    )
  }

  if (tela.nome === 'tocar') {
    const sequencia = sequencias.find((s) => s.id === tela.id)
    if (sequencia) {
      return (
        <TocarSequencia
          repositorio={repositorio}
          sequencia={sequencia}
          movimentos={movimentos}
          aoSair={() => setTela({ nome: 'abas' })}
        />
      )
    }
  }

  if (tela.nome === 'novo') {
    return (
      <main className="pagina">
        <NovoMovimento
          repositorio={repositorio}
          aoCancelar={() => setTela({ nome: 'abas' })}
          aoSalvar={() => {
            setTela({ nome: 'abas' })
            void carregar()
          }}
        />
      </main>
    )
  }

  if (tela.nome === 'editar') {
    const movimento = movimentos.find((m) => m.id === tela.id)
    if (movimento) {
      return (
        <main className="pagina">
          <NovoMovimento
            repositorio={repositorio}
            movimento={movimento}
            aoCancelar={() => setTela(voltar(movimento.id, tela.voltarPara))}
            aoSalvar={() => {
              setTela(voltar(movimento.id, tela.voltarPara))
              void carregar()
            }}
          />
        </main>
      )
    }
  }

  if (tela.nome === 'detalhe') {
    const movimento = movimentos.find((m) => m.id === tela.id)
    if (movimento) {
      return (
        <main className="pagina">
          <Detalhe
            movimento={movimento}
            aoFechar={() => setTela({ nome: 'abas' })}
            aoEditar={() => setTela({ nome: 'editar', id: movimento.id, voltarPara: 'detalhe' })}
            aoExcluir={async () => {
              setTela({ nome: 'abas' })
              await excluir(movimento.id)
            }}
          />
        </main>
      )
    }
  }

  return (
    <div className={`app aba-${aba}`}>
      <header className="topo-app">
        <div className="linha">
          <div>
            <h1>Paira</h1>
            <p>dando passos fora do chão</p>
          </div>
          <button className="mais" aria-label="Novo movimento" onClick={() => setTela({ nome: 'novo' })}>+</button>
        </div>
        {(aba === 'feed' || aba === 'galeria') && <Filtros movimentos={movimentos} filtro={filtro} aoMudar={setFiltro} />}
      </header>

      {aba === 'feed' && <Feed
          movimentos={movimentos}
          filtro={filtro}
          aoEditar={(id) => setTela({ nome: 'editar', id, voltarPara: 'abas' })}
          aoExcluir={(id) => void excluir(id)}
        />}
      {aba === 'sequencias' && (
        <Sequencias
          sequencias={sequencias}
          movimentos={movimentos}
          aoCriar={() => setTela({ nome: 'montador' })}
          aoEditar={(id) => setTela({ nome: 'montador', id })}
          aoTocar={(id) => setTela({ nome: 'tocar', id })}
        />
      )}
      {aba === 'ajustes' && <Ajustes repositorio={repositorio} aoImportar={() => void carregar()} />}
      {aba === 'galeria' && (
        <main className="pagina com-topo">
          <Galeria
            movimentos={movimentos}
            filtro={filtro}
            aoAbrir={(id) => setTela({ nome: 'detalhe', id })}
          />
        </main>
      )}

      <nav className="nav" aria-label="Navegação">
        <button className={aba === 'feed' ? 'on' : ''} aria-current={aba === 'feed'} onClick={() => setAba('feed')}>Feed</button>
        <button className={aba === 'galeria' ? 'on' : ''} aria-current={aba === 'galeria'} onClick={() => setAba('galeria')}>Galeria</button>
        <button className={aba === 'sequencias' ? 'on' : ''} aria-current={aba === 'sequencias'} onClick={() => setAba('sequencias')}>Sequências</button>
        <button className={aba === 'ajustes' ? 'on' : ''} aria-current={aba === 'ajustes'} onClick={() => setAba('ajustes')}>Backup</button>
      </nav>
    </div>
  )
}
