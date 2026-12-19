import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { App } from './App'

afterEach(cleanup)

test('mostra o nome e o subtítulo do app', () => {
  render(<App />)
  expect(screen.getByRole('heading', { name: 'Paira' })).toBeTruthy()
  expect(screen.getByText('dando passos fora do chão')).toBeTruthy()
})
