import { duracaoDosTrechos } from '../dominio/sequencia'
import type { Movimento, Sequencia } from '../dominio/tipos'

interface Props {
  sequencias: Sequencia[]
  movimentos: Movimento[]
  aoCriar: () => void
  aoEditar: (id: string) => void
  aoTocar: (id: string) => void
}

function formatarSegundos(total: number) {
  const m = Math.floor(total / 60)
  const s = Math.round(total % 60)
  return m > 0 ? `${m}min ${s}s` : `${s}s`
}

export function Sequencias({ sequencias, movimentos, aoCriar, aoEditar, aoTocar }: Props) {
  const duracoes = new Map(movimentos.map((m) => [m.id, m.duracao]))
  const existentes = new Set(movimentos.map((m) => m.id))

  return (
    <main className="pagina com-topo-simples">
      <h2>Sequências</h2>
      <button className="botao largo" onClick={aoCriar}>Nova sequência</button>
      {sequencias.length === 0 && (
        <p className="vazio">Nenhuma sequência ainda. Junte movimentos da biblioteca e escolha uma música.</p>
      )}
      <ul className="sequencias">
        {sequencias.map((s) => {
          const itens = s.itens.filter((id) => existentes.has(id))
          const { segundos, semDuracao } = duracaoDosTrechos(itens, (id) => duracoes.get(id))
          return (
            <li key={s.id} className="cartao">
              <button className="cartao-texto" onClick={() => aoEditar(s.id)}>
                <strong>{s.nome || 'Sem nome'}</strong>
                <small>
                  {itens.length} {itens.length === 1 ? 'movimento' : 'movimentos'}
                  {segundos > 0 && ` · ${formatarSegundos(segundos)}${semDuracao > 0 ? '+' : ''}`}
                  {s.musica && ` · ♪ ${s.musica.nome}`}
                </small>
              </button>
              <button
                className="botao"
                disabled={itens.length === 0}
                aria-label={`Tocar ${s.nome || 'sequência'}`}
                onClick={() => aoTocar(s.id)}
              >
                ▶
              </button>
            </li>
          )
        })}
      </ul>
    </main>
  )
}
