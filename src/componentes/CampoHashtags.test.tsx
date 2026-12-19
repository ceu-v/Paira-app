import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, expect, test } from 'vitest'
import { CampoHashtags } from './CampoHashtags'

afterEach(cleanup)

function Teste() {
  const [tags, setTags] = useState<string[]>([])
  const [rascunho, setRascunho] = useState('')
  return (
    <>
      <label htmlFor="t">Tags</label>
      <CampoHashtags id="t" tags={tags} rascunho={rascunho} aoMudarTags={setTags} aoMudarRascunho={setRascunho} />
      <output>{tags.join(',')}</output>
    </>
  )
}

const digitar = (v: string) => fireEvent.change(screen.getByLabelText('Tags'), { target: { value: v } })

test('espaço transforma o texto em etiqueta', () => {
  render(<Teste />)
  digitar('#Queda ')
  expect(screen.getByRole('button', { name: 'Editar #queda' })).toBeTruthy()
  expect((screen.getByLabelText('Tags') as HTMLInputElement).value).toBe('')
})

test('o x remove a etiqueta', () => {
  render(<Teste />)
  digitar('queda ')
  digitar('giro ')
  fireEvent.click(screen.getByRole('button', { name: 'Remover #queda' }))
  expect(screen.getByRole('status').textContent).toBe('giro')
})

test('clicar na etiqueta volta o texto para edição', () => {
  render(<Teste />)
  digitar('queda ')
  fireEvent.click(screen.getByRole('button', { name: 'Editar #queda' }))
  expect(screen.queryByRole('button', { name: 'Editar #queda' })).toBeNull()
  expect((screen.getByLabelText('Tags') as HTMLInputElement).value).toBe('queda')
  digitar('quedas ')
  expect(screen.getByRole('button', { name: 'Editar #quedas' })).toBeTruthy()
})

test('Enter e sair do campo também confirmam; repetidas não duplicam', () => {
  render(<Teste />)
  digitar('a')
  fireEvent.keyDown(screen.getByLabelText('Tags'), { key: 'Enter' })
  digitar('a b')
  fireEvent.blur(screen.getByLabelText('Tags'))
  expect(screen.getByRole('status').textContent).toBe('a,b')
})

test('Backspace com o campo vazio remove a última', () => {
  render(<Teste />)
  digitar('a b ')
  fireEvent.keyDown(screen.getByLabelText('Tags'), { key: 'Backspace' })
  expect(screen.getByRole('status').textContent).toBe('a')
})
