import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { RepositorioMemoria } from '../dados/memoria'
import { criarMovimento } from '../dominio/biblioteca'
import { Ajustes } from './Ajustes'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const exemplo = () =>
  criarMovimento({ titulo: 'Subida', plataforma: 'youtube', url: 'https://youtu.be/dQw4w9WgXcQ', hashtags: ['subida'] })

function escolher(conteudo: string) {
  const entrada = document.querySelector('input[type=file]') as HTMLInputElement
  const arquivo = new File([conteudo], 'paira.json', { type: 'application/json' })
  fireEvent.change(entrada, { target: { files: [arquivo] } })
}

test('exporta a biblioteca como arquivo JSON', async () => {
  const repo = new RepositorioMemoria()
  await repo.salvar(exemplo())
  let blob: Blob | undefined
  URL.createObjectURL = vi.fn((b: Blob) => ((blob = b), 'blob:x'))
  URL.revokeObjectURL = vi.fn()
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})

  render(<Ajustes repositorio={repo} aoImportar={() => {}} />)
  fireEvent.click(screen.getByRole('button', { name: 'Exportar biblioteca' }))

  expect((await screen.findByRole('status')).textContent).toBe('Exportei 1 movimento.')
  const dados = JSON.parse(await blob!.text())
  expect(dados.versao).toBe(2)
  expect(dados.sequencias).toEqual([])
  expect(dados.movimentos).toHaveLength(1)
})

test('importa um arquivo e avisa a tela', async () => {
  const origem = new RepositorioMemoria()
  await origem.salvar(exemplo())
  const arquivo = JSON.stringify(await origem.exportar())

  const destino = new RepositorioMemoria()
  const aoImportar = vi.fn()
  render(<Ajustes repositorio={destino} aoImportar={aoImportar} />)
  escolher(arquivo)

  await waitFor(() => expect(aoImportar).toHaveBeenCalled())
  expect(screen.getByRole('status').textContent).toBe('Importei: 1 novo e 0 atualizados.')
  expect(await destino.listar()).toHaveLength(1)
})

test.each([
  ['texto qualquer', 'não é json', /JSON válido/],
  ['arquivo de versão futura', '{"versao":99,"movimentos":[]}', /versão mais nova/],
])('recusa %s sem mexer na biblioteca', async (_n, conteudo, mensagem) => {
  const repo = new RepositorioMemoria()
  const aoImportar = vi.fn()
  render(<Ajustes repositorio={repo} aoImportar={aoImportar} />)
  escolher(conteudo)

  expect((await screen.findByRole('status')).textContent).toMatch(mensagem)
  expect(aoImportar).not.toHaveBeenCalled()
  expect(await repo.listar()).toHaveLength(0)
})
