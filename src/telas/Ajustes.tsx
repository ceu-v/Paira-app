import { useState } from 'react'
import { baixarArquivo } from '../componentes/arquivos'
import type { Repositorio } from '../dados/repositorio'
import { lerBiblioteca } from '../dominio/biblioteca'

interface Props {
  repositorio: Repositorio
  aoImportar: () => void
}

function plural(n: number, um: string, varios: string) {
  return `${n} ${n === 1 ? um : varios}`
}

export function Ajustes({ repositorio, aoImportar }: Props) {
  const [mensagem, setMensagem] = useState<{ texto: string; erro: boolean } | null>(null)

  async function exportar() {
    const biblioteca = await repositorio.exportar()
    const dia = new Date().toISOString().slice(0, 10)
    baixarArquivo(`paira-${dia}.json`, JSON.stringify(biblioteca, null, 2))
    setMensagem({ texto: `Exportei ${plural(biblioteca.movimentos.length, 'movimento', 'movimentos')}.`, erro: false })
  }

  async function importar(arquivo: File | undefined) {
    if (!arquivo) return
    try {
      const biblioteca = lerBiblioteca(JSON.parse(await arquivo.text()))
      const r = await repositorio.importar(biblioteca)
      setMensagem({
        texto: `Importei: ${plural(r.adicionados, 'novo', 'novos')} e ${plural(r.atualizados, 'atualizado', 'atualizados')}.`,
        erro: false,
      })
      aoImportar()
    } catch (e) {
      const motivo = e instanceof SyntaxError ? 'O arquivo não é um JSON válido.' : (e as Error).message
      setMensagem({ texto: `Não consegui importar. ${motivo}`, erro: true })
    }
  }

  return (
    <main className="pagina com-topo-simples">
      <h2>Backup da biblioteca</h2>
      <p className="dica">
        Seus movimentos ficam só neste aparelho, e o navegador pode apagá-los. Exporte de vez em quando
        e guarde o arquivo.
      </p>
      <div className="acoes">
        <button className="botao" onClick={() => void exportar()}>Exportar biblioteca</button>
        <label className="botao alt arquivo">
          Importar biblioteca
          <input
            type="file"
            accept="application/json,.json"
            onChange={(e) => {
              void importar(e.target.files?.[0])
              e.target.value = ''
            }}
          />
        </label>
      </div>
      {mensagem && (
        <p role="status" className={mensagem.erro ? 'dica atencao' : 'dica'}>{mensagem.texto}</p>
      )}
      <p className="dica">Ao importar, o que já existe é atualizado e o resto é adicionado. Nada é apagado.</p>
    </main>
  )
}
