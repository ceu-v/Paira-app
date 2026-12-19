import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { RepositorioMemoria } from '../dados/memoria'
import { criarMovimento } from '../dominio/biblioteca'
import { Inicio } from './Inicio'

afterEach(cleanup)

async function repoComDois() {
  const repo = new RepositorioMemoria()
  await repo.salvar(criarMovimento({ titulo: 'Subida em S', plataforma: 'youtube', url: 'https://youtu.be/dQw4w9WgXcQ', hashtags: ['subida'] }))
  await repo.salvar(criarMovimento({ titulo: 'Queda dupla', plataforma: 'tiktok', url: 'https://vm.tiktok.com/x/', hashtags: ['queda'] }))
  return repo
}

test('filtra por texto e por hashtag', async () => {
  render(<Inicio repositorio={await repoComDois()} />)
  expect(await screen.findByText('Subida em S')).toBeTruthy()
  expect(screen.getByText('Queda dupla')).toBeTruthy()

  fireEvent.change(screen.getByLabelText('Buscar'), { target: { value: 'queda' } })
  expect(screen.queryByText('Subida em S')).toBeNull()

  fireEvent.change(screen.getByLabelText('Buscar'), { target: { value: '' } })
  fireEvent.click(screen.getByRole('button', { name: /#subida/ }))
  expect(screen.queryByText('Queda dupla')).toBeNull()
  expect(screen.getByText('Subida em S')).toBeTruthy()
})

test('mensagem quando o filtro não acha nada', async () => {
  render(<Inicio repositorio={await repoComDois()} />)
  await screen.findByText('Subida em S')
  fireEvent.change(screen.getByLabelText('Buscar'), { target: { value: 'zzz' } })
  expect(screen.getByText(/Nada encontrado/)).toBeTruthy()
})

test('abre o detalhe com o player do YouTube', async () => {
  render(<Inicio repositorio={await repoComDois()} />)
  fireEvent.click(await screen.findByRole('button', { name: /Subida em S/ }))
  const quadro = screen.getByTitle('Subida em S') as HTMLIFrameElement
  expect(quadro.src).toContain('https://www.youtube.com/embed/dQw4w9WgXcQ')
})

test('detalhe sem embed oferece abrir no site', async () => {
  render(<Inicio repositorio={await repoComDois()} />)
  fireEvent.click(await screen.findByRole('button', { name: /Queda dupla/ }))
  expect(screen.getByText('Abrir no site')).toBeTruthy()
})

test('exclui só depois de confirmar', async () => {
  const repo = await repoComDois()
  render(<Inicio repositorio={repo} />)
  fireEvent.click(await screen.findByRole('button', { name: /Queda dupla/ }))
  fireEvent.click(screen.getByRole('button', { name: 'Excluir' }))
  expect(await repo.listar()).toHaveLength(2)
  fireEvent.click(screen.getByRole('button', { name: 'Excluir mesmo' }))
  await waitFor(async () => expect(await repo.listar()).toHaveLength(1))
  expect(await screen.findByText('Subida em S')).toBeTruthy()
})
