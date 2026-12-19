import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { RepositorioMemoria } from '../dados/memoria'
import { criarMovimento, criarSequencia } from '../dominio/biblioteca'
import { Inicio } from './Inicio'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

async function biblioteca() {
  const repo = new RepositorioMemoria()
  const ids: Record<string, string> = {}
  for (const [titulo, url, plataforma] of [
    ['Subida', 'https://youtu.be/dQw4w9WgXcQ', 'youtube'],
    ['Queda', 'https://youtu.be/jNQXAC9IVRw', 'youtube'],
    ['Giro', 'https://www.tiktok.com/@a/video/7234567890123456789', 'tiktok'],
  ] as const) {
    const m = criarMovimento({ titulo, plataforma, url, hashtags: [] })
    ids[titulo] = m.id
    await repo.salvar(m)
    await new Promise((r) => setTimeout(r, 3))
  }
  return { repo, ids }
}

async function abrirSequencias(repo: RepositorioMemoria) {
  render(<Inicio repositorio={repo} />)
  fireEvent.click(await screen.findByRole('button', { name: 'Sequências' }))
}

beforeEach(() => {
  // O jsdom não toca áudio de verdade.
  vi.stubGlobal(
    'Audio',
    class {
      loop = false
      play = vi.fn(async () => {})
      pause = vi.fn()
    },
  )
  URL.createObjectURL = vi.fn(() => 'blob:x')
  URL.revokeObjectURL = vi.fn()
})

test('monta uma sequência: adiciona, reordena, remove e salva', async () => {
  const { repo, ids } = await biblioteca()
  await abrirSequencias(repo)
  expect(screen.getByText(/Nenhuma sequência ainda/)).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: 'Nova sequência' }))
  fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Aquecimento' } })
  for (const t of ['Subida', 'Queda', 'Giro']) fireEvent.click(screen.getByRole('button', { name: `Adicionar ${t}` }))
  fireEvent.click(screen.getByRole('button', { name: 'Mover Giro para antes' }))
  fireEvent.click(screen.getByRole('button', { name: 'Remover Subida da sequência' }))
  fireEvent.click(screen.getByRole('button', { name: 'Salvar' }))

  await waitFor(async () => expect(await repo.listarSequencias()).toHaveLength(1))
  const [s] = await repo.listarSequencias()
  expect(s).toMatchObject({ nome: 'Aquecimento', itens: [ids.Giro, ids.Queda] })
  expect(await screen.findByText('Aquecimento')).toBeTruthy()
})

test('guarda as anotações, mostra ao tocar e permite editar e apagar', async () => {
  const { repo, ids } = await biblioteca()
  await abrirSequencias(repo)
  fireEvent.click(screen.getByRole('button', { name: 'Nova sequência' }))
  fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Treino' } })
  fireEvent.change(screen.getByLabelText(/Anotações/), { target: { value: ' respirar\nantes da queda ' } })
  fireEvent.click(screen.getByRole('button', { name: 'Adicionar Subida' }))
  fireEvent.click(screen.getByRole('button', { name: 'Salvar' }))

  fireEvent.click(await screen.findByRole('button', { name: 'Tocar Treino' }))
  expect(screen.getByText(/respirar/).textContent).toBe('respirar\nantes da queda')
  fireEvent.click(screen.getByRole('button', { name: 'Tocar sequência' }))
  expect(screen.getByText('Anotações')).toBeTruthy()
  expect(screen.getByText(/respirar/)).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Parar' }))

  fireEvent.click(await screen.findByText('Treino'))
  const campo = screen.getByLabelText(/Anotações/) as HTMLTextAreaElement
  expect(campo.value).toBe('respirar\nantes da queda')
  fireEvent.change(campo, { target: { value: '  ' } })
  fireEvent.click(screen.getByRole('button', { name: 'Salvar' }))
  await waitFor(async () => expect((await repo.listarSequencias())[0].notas).toBeUndefined())
  expect((await repo.listarSequencias())[0].itens).toEqual([ids.Subida])
})

test('não salva sequência sem nome', async () => {
  const { repo } = await biblioteca()
  await abrirSequencias(repo)
  fireEvent.click(screen.getByRole('button', { name: 'Nova sequência' }))
  fireEvent.click(screen.getByRole('button', { name: 'Salvar' }))
  expect((await screen.findByRole('alert')).textContent).toMatch(/nome/)
  expect(await repo.listarSequencias()).toHaveLength(0)
})

test('guarda a música escolhida e a remove ao tirar', async () => {
  const { repo } = await biblioteca()
  await abrirSequencias(repo)
  fireEvent.click(screen.getByRole('button', { name: 'Nova sequência' }))
  fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Com música' } })
  const entrada = document.querySelector('input[type=file]') as HTMLInputElement
  fireEvent.change(entrada, { target: { files: [new File(['som'], 'faixa.mp3', { type: 'audio/mpeg' })] } })
  expect(screen.getByText(/faixa\.mp3/)).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Salvar' }))

  await waitFor(async () => expect(await repo.listarSequencias()).toHaveLength(1))
  const [s] = await repo.listarSequencias()
  expect(s.musica).toEqual({ nome: 'faixa.mp3' })
  expect(await repo.obterMusica(s.id)).toBeDefined()
})

test('toca em ordem, avisa do TikTok e avança quando o YouTube termina', async () => {
  const { repo, ids } = await biblioteca()
  const s = { ...criarSequencia('Treino'), itens: [ids.Subida, ids.Queda, ids.Giro], musica: { nome: 'faixa.mp3' } }
  await repo.salvarSequencia(s)
  await repo.salvarMusica(s.id, new Blob(['som']))
  await abrirSequencias(repo)

  fireEvent.click(await screen.findByRole('button', { name: 'Tocar Treino' }))
  expect(screen.getByText(/1 movimento não avança sozinho/)).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Tocar sequência' }))

  const quadro = () => document.querySelector('iframe') as HTMLIFrameElement
  expect(screen.getByText('Movimento 1 de 3')).toBeTruthy()
  expect(screen.getAllByRole('button', { name: /Subida|Queda|Giro/ })).toHaveLength(3)
  expect(screen.getByText('Próximo: Queda')).toBeTruthy()
  // Com música, o vídeo toca sem som; a API do YouTube fica ligada para detectar o fim.
  expect(quadro().src).toContain('mute=1')
  expect(quadro().src).toContain('enablejsapi=1')

  act(() => {
    window.dispatchEvent(
      new MessageEvent('message', {
        data: JSON.stringify({ event: 'onStateChange', info: 0 }),
        source: quadro().contentWindow,
      }),
    )
  })
  expect(await screen.findByText('Movimento 2 de 3')).toBeTruthy()
  expect(quadro().src).toContain('jNQXAC9IVRw')

  fireEvent.click(screen.getByRole('button', { name: 'Próximo' }))
  expect(screen.getByText('Movimento 3 de 3')).toBeTruthy()
  expect(screen.getByText(/TikTok não avança sozinho/)).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Concluir' }))
  expect(screen.getByRole('heading', { name: 'Sequência concluída' })).toBeTruthy()
})

test('mensagens de outras janelas não avançam a sequência', async () => {
  const { repo, ids } = await biblioteca()
  await repo.salvarSequencia({ ...criarSequencia('T'), itens: [ids.Subida, ids.Queda] })
  await abrirSequencias(repo)
  fireEvent.click(await screen.findByRole('button', { name: 'Tocar T' }))
  fireEvent.click(screen.getByRole('button', { name: 'Tocar sequência' }))
  act(() => {
    window.dispatchEvent(new MessageEvent('message', { data: JSON.stringify({ event: 'onStateChange', info: 0 }), source: window }))
  })
  expect(screen.getByText('Movimento 1 de 2')).toBeTruthy()
})

test('excluir um movimento o tira da sequência', async () => {
  const { repo, ids } = await biblioteca()
  await repo.salvarSequencia({ ...criarSequencia('T'), itens: [ids.Subida, ids.Queda] })
  render(<Inicio repositorio={repo} />)
  fireEvent.click(await screen.findByRole('button', { name: 'Opções de Subida' }))
  fireEvent.click(screen.getByRole('menuitem', { name: 'Excluir' }))
  fireEvent.click(screen.getByRole('menuitem', { name: 'Excluir mesmo' }))
  await waitFor(async () => expect((await repo.listarSequencias())[0].itens).toEqual([ids.Queda]))
})
