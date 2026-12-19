import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { RepositorioMemoria } from '../dados/memoria'
import { NovoMovimento } from './NovoMovimento'

afterEach(cleanup)

function preencher(rotulo: string, valor: string) {
  fireEvent.change(screen.getByLabelText(rotulo), { target: { value: valor } })
}

test('salva um trecho do YouTube com hashtags', async () => {
  const repo = new RepositorioMemoria()
  const aoSalvar = vi.fn()
  render(<NovoMovimento repositorio={repo} aoSalvar={aoSalvar} aoCancelar={() => {}} />)

  preencher('Link do vídeo', 'https://youtu.be/dQw4w9WgXcQ')
  expect(screen.getByText('Plataforma: YouTube')).toBeTruthy()
  preencher('Nome', 'Gancho de pé')
  preencher('Hashtags (separe por espaço)', '#Iniciante #queda')
  fireEvent.click(screen.getByRole('switch', { name: 'Apresentar o vídeo completo' }))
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

test('por padrão toca o vídeo inteiro, sem campos de trecho', async () => {
  const repo = new RepositorioMemoria()
  const aoSalvar = vi.fn()
  render(<NovoMovimento repositorio={repo} aoSalvar={aoSalvar} aoCancelar={() => {}} />)
  preencher('Link do vídeo', 'https://youtu.be/dQw4w9WgXcQ')
  expect((screen.getByRole('switch') as HTMLInputElement).checked).toBe(true)
  expect(screen.queryByLabelText('Início do trecho (segundos)')).toBeNull()
  preencher('Nome', 'Inteiro')
  fireEvent.click(screen.getByRole('button', { name: 'Salvar' }))
  await waitFor(() => expect(aoSalvar).toHaveBeenCalled())
  const [m] = await repo.listar()
  expect(m.inicio).toBeUndefined()
  expect(m.duracao).toBeUndefined()
})

test('o toggle fica visível sempre, mas travado fora do YouTube', () => {
  render(<NovoMovimento repositorio={new RepositorioMemoria()} aoSalvar={() => {}} aoCancelar={() => {}} />)
  const toggle = screen.getByRole('switch') as HTMLInputElement
  expect(toggle.disabled).toBe(false)
  preencher('Link do vídeo', 'https://www.tiktok.com/@a/video/7234567890123456789')
  expect(toggle.disabled).toBe(true)
  expect(toggle.checked).toBe(true)
  expect(screen.getByText(/Só o YouTube permite/)).toBeTruthy()
})
