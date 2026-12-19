import { useState } from 'react'
import { Miniatura } from '../componentes/Miniatura'
import type { Repositorio } from '../dados/repositorio'
import { criarSequencia } from '../dominio/biblioteca'
import { moverItem, removerItem } from '../dominio/sequencia'
import type { Movimento, Sequencia } from '../dominio/tipos'

interface Props {
  repositorio: Repositorio
  /** Sequência a editar; sem ela, o montador cria uma nova. */
  sequencia?: Sequencia
  movimentos: Movimento[]
  aoSair: () => void
}

export function Montador({ repositorio, sequencia, movimentos, aoSair }: Props) {
  const [base] = useState(() => sequencia ?? criarSequencia(''))
  const [nome, setNome] = useState(base.nome)
  const [notas, setNotas] = useState(base.notas ?? '')
  const [itens, setItens] = useState(base.itens)
  const [nomeMusica, setNomeMusica] = useState(base.musica?.nome)
  const [arquivoNovo, setArquivoNovo] = useState<File | null>(null)
  const [confirmando, setConfirmando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const porId = new Map(movimentos.map((m) => [m.id, m]))

  async function salvar() {
    if (!nome.trim()) return setErro('Dê um nome à sequência.')
    try {
      await repositorio.salvarSequencia({
        ...base,
        nome: nome.trim(),
        itens: itens.filter((id) => porId.has(id)),
        musica: nomeMusica ? { nome: nomeMusica } : undefined,
        notas: notas.trim() || undefined,
      })
      if (arquivoNovo) await repositorio.salvarMusica(base.id, arquivoNovo)
      else if (!nomeMusica) await repositorio.removerMusica(base.id)
      aoSair()
    } catch {
      setErro('Não consegui salvar. Tente de novo.')
    }
  }

  async function excluir() {
    await repositorio.removerSequencia(base.id)
    aoSair()
  }

  return (
    <main className="pagina formulario montador">
      <h2>{sequencia ? 'Editar sequência' : 'Nova sequência'}</h2>

      <label htmlFor="nome-seq">Nome</label>
      <input id="nome-seq" placeholder="Ex.: Aquecimento" value={nome} onChange={(e) => setNome(e.target.value)} />

      <h3>Linha do tempo</h3>
      {itens.length === 0 && <p className="dica">Adicione movimentos da biblioteca abaixo.</p>}
      <ol className="linha-do-tempo">
        {itens.map((id, i) => {
          const m = porId.get(id)
          if (!m) return null
          return (
            <li key={`${id}-${i}`} className="bloco">
              <div className="bloco-capa">
                <Miniatura movimento={m} />
                <span className="ordem">{i + 1}</span>
              </div>
              <strong>{m.titulo}</strong>
              <div className="bloco-acoes">
                <button type="button" aria-label={`Mover ${m.titulo} para antes`} disabled={i === 0} onClick={() => setItens(moverItem(itens, i, -1))}>◀</button>
                <button type="button" aria-label={`Mover ${m.titulo} para depois`} disabled={i === itens.length - 1} onClick={() => setItens(moverItem(itens, i, 1))}>▶</button>
                <button type="button" aria-label={`Remover ${m.titulo} da sequência`} onClick={() => setItens(removerItem(itens, i))}>✕</button>
              </div>
            </li>
          )
        })}
      </ol>

      <h3>Adicionar da biblioteca</h3>
      {movimentos.length === 0 && <p className="dica">Sua biblioteca está vazia. Cadastre movimentos primeiro.</p>}
      <ul className="biblioteca-lista">
        {movimentos.map((m) => (
          <li key={m.id}>
            <span>{m.titulo}</span>
            <button type="button" className="botao alt" aria-label={`Adicionar ${m.titulo}`} onClick={() => setItens([...itens, m.id])}>
              + Adicionar
            </button>
          </li>
        ))}
      </ul>

      <h3>Música</h3>
      {nomeMusica ? (
        <p className="musica-atual">
          ♪ {nomeMusica}
          <button type="button" className="botao alt" onClick={() => { setNomeMusica(undefined); setArquivoNovo(null) }}>
            Remover
          </button>
        </p>
      ) : (
        <p className="dica">Sem música. Escolha um arquivo de áudio do seu aparelho.</p>
      )}
      <label className="botao alt arquivo">
        {nomeMusica ? 'Trocar música' : 'Escolher música'}
        <input
          type="file"
          accept="audio/*"
          onChange={(e) => {
            const arquivo = e.target.files?.[0]
            if (arquivo) {
              setArquivoNovo(arquivo)
              setNomeMusica(arquivo.name)
            }
            e.target.value = ''
          }}
        />
      </label>
      <p className="dica">A música fica só neste aparelho e não vai no backup. Com música, os vídeos tocam sem som.</p>

      <label htmlFor="notas-seq">Anotações (opcional)</label>
      <textarea
        id="notas-seq"
        rows={4}
        placeholder="Ex.: respirar antes da queda, trocar de perna na segunda vez"
        value={notas}
        onChange={(e) => setNotas(e.target.value)}
      />

      {erro && <p className="dica atencao" role="alert">{erro}</p>}

      <div className="acoes">
        <button type="button" className="botao alt" onClick={aoSair}>Cancelar</button>
        <button type="button" className="botao" onClick={() => void salvar()}>Salvar</button>
      </div>

      {sequencia && (
        <div className="acoes">
          {confirmando ? (
            <>
              <button type="button" className="botao alt" onClick={() => setConfirmando(false)}>Manter</button>
              <button type="button" className="botao perigo" onClick={() => void excluir()}>Excluir mesmo</button>
            </>
          ) : (
            <button type="button" className="botao alt" onClick={() => setConfirmando(true)}>Excluir sequência</button>
          )}
        </div>
      )}
    </main>
  )
}
