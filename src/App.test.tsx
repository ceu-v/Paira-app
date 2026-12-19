import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { RepositorioMemoria } from './dados/memoria'
import { Inicio } from './telas/Inicio'

afterEach(cleanup)

test('mostra o nome e o subtítulo do app', async () => {
  render(<Inicio repositorio={new RepositorioMemoria()} />)
  expect(screen.getByRole('heading', { name: 'Paira' })).toBeTruthy()
  expect(screen.getByText('dando passos fora do chão')).toBeTruthy()
  expect(await screen.findByText(/Nenhum movimento ainda/)).toBeTruthy()
})
