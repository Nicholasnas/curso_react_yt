import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { carregarProntos } from '@/cards/catalogo'
import { TRILHAS } from '@/cards/trilhas'
import PathPage from '@/pages/PathPage'
import { renderApp } from '../../helpers/renderApp'

const ENDERECO = '/review/path/concorrencia'
const { conceitos } = TRILHAS[0]
let cartoes
beforeAll(async () => {
  cartoes = await carregarProntos()
})
beforeEach(() => localStorage.clear())
afterEach(() => vi.restoreAllMocks())

const acertar = (...temas) => {
  const doTema = cartoes.filter(({ tema }) => temas.includes(tema))
  const registro = { passo: 1, proxima: '2099-01-01', ultima: '2026-12-30', vezes: 1, erros: 0 }
  localStorage.setItem('revisoes', JSON.stringify(Object.fromEntries(doTema.map(({ id }) => [id, registro]))))
}

async function abrir() {
  const app = renderApp(ENDERECO)
  const itens = within(await screen.findByRole('list', { name: 'Topics in this path' })).getAllByRole('listitem')
  return { ...app, itens }
}

describe('trilha', () => {
  it('Review mostra a trilha em um bloco, que a abre', async () => {
    const { router } = renderApp('/review')
    const bloco = await screen.findByRole('link', { name: /^Concurrency in practice/ })
    expect(bloco).toHaveTextContent('Concurrency in practiceA path with 6 topics')
    await userEvent.click(bloco)
    expect(router.state.location.pathname).toBe(ENDERECO)
    expect(screen.getByRole('heading', { level: 1, name: 'Concurrency in practice' })).toBeInTheDocument()
  })

  it('lista os conceitos na ordem, com o assunto, e sugere o primeiro', async () => {
    const { itens } = await abrir()
    expect(itens.map((item) => item.textContent)).toEqual([
      '1Processos e threadsOperating systemsSuggested next',
      '2MemóriaOperating systems',
      '3ConcorrênciaOperating systems',
      '4Tarefas ao mesmo tempoPython',
      '5TransaçõesDatabases',
      '6Falhas entre serviçosSoftware engineering',
    ])
    expect(screen.getByText('Memória')).toHaveAttribute('lang', 'pt-BR')
  })

  it('sem nenhuma resposta, o último conceito abre com o tema marcado, e Back volta para a trilha', async () => {
    const { router } = await abrir()
    await userEvent.click(screen.getByRole('link', { name: /Falhas entre serviços/ }))
    expect(screen.getByRole('radio', { name: 'Falhas entre serviços' })).toBeChecked()
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.getByRole('button', { name: 'Start' })).toBeEnabled()
    await userEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect(router.state.location.pathname).toBe(ENDERECO)
    await userEvent.click(await screen.findByRole('button', { name: 'Back' }))
    expect(router.state.location.pathname).toBe('/review')
  })

  it('diz a situação com palavras, e a sugestão pula o que está firme', async () => {
    acertar('Processos e threads', 'Transações')
    const revisoes = JSON.parse(localStorage.getItem('revisoes'))
    const umDeMemoria = cartoes.find(({ tema }) => tema === 'Memória').id
    localStorage.setItem('revisoes', JSON.stringify({ ...revisoes, [umDeMemoria]: { ...Object.values(revisoes)[0], passo: 0, erros: 1 } }))
    const { itens } = await abrir()
    expect(itens.map((item) => item.textContent.match(/Solid|Learning/)?.[0])).toEqual(['Solid', 'Learning', undefined, undefined, 'Solid', undefined])
    expect(itens.filter((item) => item.textContent.includes('Suggested next'))).toEqual([itens[1]])
  })

  it('com tudo firme, não sugere nem comemora', async () => {
    acertar(...conceitos.map(({ tema }) => tema))
    const { itens } = await abrir()
    expect(itens.every((item) => item.textContent.includes('Solid'))).toBe(true)
    expect(screen.queryByText('Suggested next')).toBeNull()
  })

  it('uma trilha que não existe volta para Review', async () => {
    const { router } = renderApp('/review/path/outra')
    await screen.findByRole('link', { name: /^All topics/ })
    expect(router.state.location.pathname).toBe('/review')
  })

  it('se os cartões não carregam, avisa e permite tentar de novo', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const carregar = vi.fn().mockRejectedValueOnce(new Error('sem rede')).mockResolvedValue(cartoes)
    render(
      <MemoryRouter initialEntries={[ENDERECO]}>
        <Routes>
          <Route path="/review/path/:trilhaId" element={<PathPage carregar={carregar} />} />
        </Routes>
      </MemoryRouter>,
    )
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load the cards.')
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('list', { name: 'Topics in this path' })).toBeInTheDocument()
  })

  it('abrir a trilha não grava nada', async () => {
    await abrir()
    expect(localStorage.getItem('revisoes')).toBeNull()
    expect(JSON.parse(localStorage.getItem('metas')) ?? []).toEqual([])
  })
})
