import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { RepositorioMemoria } from '../dados/memoria'
import { NovoMovimento } from './NovoMovimento'

afterEach(cleanup)

function preencher(rotulo: string, valor: string) {
  fireEvent.change(screen.getByLabelText(rotulo), { target: { value: valor } })
}

test('salva um movimento do YouTube com hashtags e início', async () => {
  const repo = new RepositorioMemoria()
  const aoSalvar = vi.fn()
  render(<NovoMovimento repositorio={repo} aoSalvar={aoSalvar} aoCancelar={() => {}} />)

  preencher('Link do vídeo', 'https://youtu.be/dQw4w9WgXcQ')
  expect(screen.getByText('Plataforma: YouTube')).toBeTruthy()
  preencher('Nome', 'Gancho de pé')
  preencher('Hashtags (separe por espaço)', '#Iniciante #queda')
  preencher('Início do trecho (segundos)', '12')
  fireEvent.click(screen.getByRole('button', { name: 'Salvar' }))

  await waitFor(() => expect(aoSalvar).toHaveBeenCalled())
  const [m] = await repo.listar()
  expect(m).toMatchObject({ titulo: 'Gancho de pé', plataforma: 'youtube', hashtags: ['iniciante', 'queda'], inicio: 12, duracao: 6 })
})

test('não salva sem nome nem link válido', async () => {
  const repo = new RepositorioMemoria()
  render(<NovoMovimento repositorio={repo} aoSalvar={() => {}} aoCancelar={() => {}} />)
  fireEvent.click(screen.getByRole('button', { name: 'Salvar' }))
  expect((await screen.findByRole('alert')).textContent).toMatch(/link/)
  expect(await repo.listar()).toHaveLength(0)
})

test('avisa quando o link curto do TikTok não tem o vídeo', () => {
  render(<NovoMovimento repositorio={new RepositorioMemoria()} aoSalvar={() => {}} aoCancelar={() => {}} />)
  preencher('Link do vídeo', 'https://vm.tiktok.com/ZMabc123/')
  expect(screen.getByText(/link completo/)).toBeTruthy()
})
