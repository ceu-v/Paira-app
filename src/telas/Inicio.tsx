import { useCallback, useEffect, useState } from 'react'
import type { Repositorio } from '../dados/repositorio'
import type { Movimento } from '../dominio/tipos'
import { NOME_DA_PLATAFORMA } from '../plataformas/nomes'
import { NovoMovimento } from './NovoMovimento'

/** Tela provisória: lista simples, até o Feed e a Galeria existirem. */
export function Inicio({ repositorio }: { repositorio: Repositorio }) {
  const [movimentos, setMovimentos] = useState<Movimento[] | null>(null)
  const [novo, setNovo] = useState(false)

  const carregar = useCallback(async () => setMovimentos(await repositorio.listar()), [repositorio])
  useEffect(() => {
    void carregar()
  }, [carregar])

  if (novo) {
    return (
      <main className="pagina">
        <NovoMovimento
          repositorio={repositorio}
          aoCancelar={() => setNovo(false)}
          aoSalvar={() => {
            setNovo(false)
            void carregar()
          }}
        />
      </main>
    )
  }

  return (
    <main className="pagina">
      <header className="topo">
        <div>
          <h1>Paira</h1>
          <p>dando passos fora do chão</p>
        </div>
        <button className="botao" onClick={() => setNovo(true)}>Novo movimento</button>
      </header>
      {movimentos?.length === 0 && <p className="vazio">Nenhum movimento ainda. Cole o primeiro link!</p>}
      <ul className="lista">
        {movimentos?.map((m) => (
          <li key={m.id} className="item">
            <strong>{m.titulo}</strong>
            <small>
              {NOME_DA_PLATAFORMA[m.plataforma]}
              {m.hashtags.length > 0 && ` · ${m.hashtags.map((t) => `#${t}`).join(' ')}`}
            </small>
          </li>
        ))}
      </ul>
    </main>
  )
}
