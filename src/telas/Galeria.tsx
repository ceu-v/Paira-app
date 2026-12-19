import { corDoMovimento } from '../componentes/cor'
import { Filtros } from '../componentes/Filtros'
import { filtrarMovimentos, type Filtro } from '../dominio/filtro'
import type { Movimento } from '../dominio/tipos'
import { NOME_DA_PLATAFORMA } from '../plataformas/nomes'

interface Props {
  movimentos: Movimento[]
  filtro: Filtro
  aoMudarFiltro: (filtro: Filtro) => void
  aoAbrir: (id: string) => void
}

export function Galeria({ movimentos, filtro, aoMudarFiltro, aoAbrir }: Props) {
  const visiveis = filtrarMovimentos(movimentos, filtro)

  return (
    <>
      <Filtros movimentos={movimentos} filtro={filtro} aoMudar={aoMudarFiltro} />
      {movimentos.length === 0 && <p className="vazio">Nenhum movimento ainda. Cole o primeiro link!</p>}
      {movimentos.length > 0 && visiveis.length === 0 && (
        <p className="vazio">Nada encontrado com esses filtros.</p>
      )}
      <ul className="grade">
        {visiveis.map((m) => (
          <li key={m.id}>
            <button className="celula" style={{ background: corDoMovimento(m.id) }} onClick={() => aoAbrir(m.id)}>
              <span className="selo">{NOME_DA_PLATAFORMA[m.plataforma]}</span>
              <span className="nome">{m.titulo}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
