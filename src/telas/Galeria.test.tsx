import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { RepositorioMemoria } from '../dados/memoria'
import { criarMovimento } from '../dominio/biblioteca'
import { Inicio } from './Inicio'

afterEach(cleanup)

async function abrirGaleria(repo: RepositorioMemoria) {
  render(<Inicio repositorio={repo} />)
  fireEvent.click(await screen.findByRole('button', { name: 'Galeria' }))
}

async function repoComDois() {
  const repo = new RepositorioMemoria()
  await repo.salvar(criarMovimento({ titulo: 'Subida em S', plataforma: 'youtube', url: 'https://youtu.be/dQw4w9WgXcQ', hashtags: ['subida'] }))
  await repo.salvar(criarMovimento({ titulo: 'Queda dupla', plataforma: 'tiktok', url: 'https://vm.tiktok.com/x/', hashtags: ['queda'] }))
  return repo
}

test('filtra por texto e por hashtag', async () => {
  await abrirGaleria(await repoComDois())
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
  await abrirGaleria(await repoComDois())
  await screen.findByText('Subida em S')
  fireEvent.change(screen.getByLabelText('Buscar'), { target: { value: 'zzz' } })
  expect(screen.getByText(/Nada encontrado/)).toBeTruthy()
})

test('abre o detalhe com o player do YouTube', async () => {
  await abrirGaleria(await repoComDois())
  fireEvent.click(await screen.findByRole('button', { name: /Subida em S/ }))
  const quadro = screen.getByTitle('Subida em S') as HTMLIFrameElement
  expect(quadro.src).toContain('https://www.youtube.com/embed/dQw4w9WgXcQ')
})

test('detalhe sem embed oferece abrir no site', async () => {
  await abrirGaleria(await repoComDois())
  fireEvent.click(await screen.findByRole('button', { name: /Queda dupla/ }))
  expect(screen.getByText('Abrir no site')).toBeTruthy()
})

test('exclui só depois de confirmar', async () => {
  const repo = await repoComDois()
  await abrirGaleria(repo)
  fireEvent.click(await screen.findByRole('button', { name: /Queda dupla/ }))
  fireEvent.click(screen.getByRole('button', { name: 'Excluir' }))
  expect(await repo.listar()).toHaveLength(2)
  fireEvent.click(screen.getByRole('button', { name: 'Excluir mesmo' }))
  await waitFor(async () => expect(await repo.listar()).toHaveLength(1))
  expect(await screen.findByText('Subida em S')).toBeTruthy()
})

test('o Feed começa sem player e carrega só um por vez', async () => {
  render(<Inicio repositorio={await repoComDois()} />)
  await screen.findByText('Subida em S')
  expect(document.querySelectorAll('iframe')).toHaveLength(0)

  fireEvent.click(screen.getByRole('button', { name: 'Tocar Subida em S' }))
  expect(document.querySelectorAll('iframe')).toHaveLength(1)
  expect((document.querySelector('iframe') as HTMLIFrameElement).src).toContain('autoplay=1')

  fireEvent.click(screen.getByRole('button', { name: 'Tocar Queda dupla' }))
  expect(document.querySelectorAll('iframe')).toHaveLength(0) // o TikTok curto não tem embed
  expect(within(document.body).getByText('Abrir no site')).toBeTruthy()
})

test('o filtro vale também no Feed', async () => {
  render(<Inicio repositorio={await repoComDois()} />)
  await screen.findByText('Subida em S')
  fireEvent.change(screen.getByLabelText('Buscar'), { target: { value: 'queda' } })
  expect(screen.queryByText('Subida em S')).toBeNull()
  expect(screen.getByText('Queda dupla')).toBeTruthy()
})

test('edita um movimento mantendo o id e a data', async () => {
  const repo = await repoComDois()
  const [antes] = (await repo.listar()).filter((m) => m.titulo === 'Subida em S')
  await abrirGaleria(repo)
  fireEvent.click(await screen.findByRole('button', { name: /Subida em S/ }))
  fireEvent.click(screen.getByRole('button', { name: 'Editar' }))

  expect(screen.getByRole('heading', { name: 'Editar movimento' })).toBeTruthy()
  expect((screen.getByLabelText('Nome') as HTMLInputElement).value).toBe('Subida em S')
  fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Subida em S com giro' } })
  fireEvent.change(screen.getByLabelText(/Hashtags/), { target: { value: 'giro ' } })
  fireEvent.click(screen.getByRole('button', { name: 'Salvar' }))

  await waitFor(async () => expect((await repo.obter(antes.id))?.titulo).toBe('Subida em S com giro'))
  const depois = await repo.obter(antes.id)
  expect(depois).toMatchObject({ id: antes.id, criadoEm: antes.criadoEm, hashtags: ['subida', 'giro'] })
  expect(await repo.listar()).toHaveLength(2)
  expect(await screen.findByRole('heading', { name: 'Subida em S com giro' })).toBeTruthy()
})

test('o menu de três pontinhos do Feed exclui só depois de confirmar', async () => {
  const repo = await repoComDois()
  render(<Inicio repositorio={repo} />)
  fireEvent.click(await screen.findByRole('button', { name: 'Opções de Queda dupla' }))
  fireEvent.click(screen.getByRole('menuitem', { name: 'Excluir' }))
  expect(await repo.listar()).toHaveLength(2)
  fireEvent.click(screen.getByRole('menuitem', { name: 'Excluir mesmo' }))
  await waitFor(async () => expect(await repo.listar()).toHaveLength(1))
  await waitFor(() => expect(screen.queryByText('Queda dupla')).toBeNull())
})

test('o menu do Feed abre a edição e volta para o Feed', async () => {
  render(<Inicio repositorio={await repoComDois()} />)
  fireEvent.click(await screen.findByRole('button', { name: 'Opções de Subida em S' }))
  fireEvent.click(screen.getByRole('menuitem', { name: 'Editar' }))
  expect(screen.getByRole('heading', { name: 'Editar movimento' })).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
  expect(await screen.findByRole('button', { name: 'Tocar Subida em S' })).toBeTruthy()
})

test('depois do primeiro toque, o movimento que chega à tela toca sozinho', async () => {
  const observadores: ((e: unknown[]) => void)[] = []
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(cb: (e: unknown[]) => void) {
        observadores.push(cb)
      }
      observe() {}
      disconnect() {}
    },
  )
  try {
    const repo = new RepositorioMemoria()
    await repo.salvar(criarMovimento({ titulo: 'A', plataforma: 'youtube', url: 'https://youtu.be/dQw4w9WgXcQ', hashtags: [] }))
    await new Promise((r) => setTimeout(r, 5))
    await repo.salvar(criarMovimento({ titulo: 'B', plataforma: 'youtube', url: 'https://youtu.be/jNQXAC9IVRw', hashtags: [] }))
    render(<Inicio repositorio={repo} />)

    fireEvent.click(await screen.findByRole('button', { name: 'Tocar B' }))
    expect(document.querySelectorAll('iframe')).toHaveLength(1)

    const slideA = document.querySelector('[data-id]:last-of-type') as HTMLElement
    observadores.at(-1)!([{ isIntersecting: true, target: slideA }])
    await waitFor(() => expect((document.querySelector('iframe') as HTMLIFrameElement)?.src).toContain('dQw4w9WgXcQ'))
    expect(document.querySelectorAll('iframe')).toHaveLength(1)
  } finally {
    vi.unstubAllGlobals()
  }
})
