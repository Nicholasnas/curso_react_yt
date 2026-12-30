import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppProviders } from '@/AppProviders'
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
    expect(await screen.findByRole('radio', { name: 'Falhas entre serviços' })).toBeChecked()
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
      <AppProviders>
        <MemoryRouter initialEntries={[ENDERECO]}>
          <Routes>
            <Route path="/review/path/:trilhaId" element={<PathPage carregar={carregar} />} />
          </Routes>
        </MemoryRouter>
      </AppProviders>,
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

describe('seguir a trilha', () => {
  const ler = (chave) => JSON.parse(localStorage.getItem(chave))
  const botao = (name) => screen.getByRole('button', { name })
  const topico = (name) => screen.getByRole('checkbox', { name })
  const clicar = (name) => fireEvent.click(botao(name))

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 29, 9, 0))
  })
  afterEach(() => vi.useRealTimers())

  async function abrirFormulario() {
    const app = await abrir()
    clicar('Follow this path')
    return app
  }

  it('sugere o mês, uma etapa por dia útil e só o que ainda não está firme', async () => {
    acertar('Processos e threads', 'Transações')
    await abrirFormulario()
    for (const nome of ['Month', 'This month, until Dec 31', '1 step']) expect(screen.getByRole('radio', { name: nome })).toBeChecked()
    for (const dia of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']) expect(topico(dia)).toBeChecked()
    for (const dia of ['Sat', 'Sun']) expect(topico(dia)).not.toBeChecked()
    const topicos = within(screen.getByRole('group', { name: 'Topics' })).getAllByRole('checkbox')
    expect(topicos.map(({ checked }) => checked)).toEqual([false, true, true, true, false, true])
    expect(topicos[0].closest('label')).toHaveTextContent('Processos e threadsSolid')
    expect(screen.getByRole('form', { name: 'Follow this path' })).toHaveFocus()
  })

  it('salvar cria a meta só com os marcados, na ordem da trilha, e abre a meta', async () => {
    const { router } = await abrirFormulario()
    // Marcar de novo não pode levar o conceito para o fim
    for (const nome of ['Processos e threads', 'Memória', 'Transações', 'Memória']) fireEvent.click(topico(nome))
    fireEvent.click(screen.getByRole('radio', { name: 'Next month, until Jan 31, 2027' }))
    fireEvent.click(topico('Fri'))
    clicar('Save')
    const [meta, ...outras] = ler('metas')
    expect(outras).toEqual([])
    expect(meta).toMatchObject({
      nome: 'Concurrency in practice', trilhaId: 'concorrencia', periodo: 'mes', fimDoPeriodo: '2027-01-31',
      ritmo: { porDia: 1, dias: [1, 2, 3, 4] },
    })
    expect(meta.modulos.map(({ nome }) => nome)).toEqual([''])
    expect(meta.modulos[0].etapas.map(({ titulo, conceitoId }) => [titulo, conceitoId])).toEqual([
      ['Memória', 'so-memoria'], ['Concorrência', 'so-concorrencia'], ['Tarefas ao mesmo tempo', 'py-tarefas'], ['Falhas entre serviços', 'eng-falhas'],
    ])
    expect(router.state.location.pathname).toBe(`/goals/${meta.id}`)
    expect(ler('tasks').map(({ title }) => title)).toEqual(['Memória'])
  })

  it('sem nenhum conceito marcado, diz o motivo e não cria nada', async () => {
    acertar(...conceitos.map(({ tema }) => tema))
    await abrirFormulario()
    expect(screen.queryByRole('alert')).toBeNull()
    clicar('Save')
    expect(screen.getByRole('alert')).toHaveTextContent('Choose at least one topic.')
    expect(ler('metas') ?? []).toEqual([])
    fireEvent.click(topico(/^Memória/))
    expect(screen.queryByRole('alert')).toBeNull()
    clicar('Save')
    expect(ler('metas')[0].modulos[0].etapas).toHaveLength(1)
  })

  it('Cancel volta para a lista e não cria nada', async () => {
    await abrirFormulario()
    clicar('Cancel')
    expect(screen.getByRole('list', { name: 'Topics in this path' })).toBeInTheDocument()
    expect(botao('Follow this path')).toBeInTheDocument()
    expect(ler('metas') ?? []).toEqual([])
  })

  it('com a meta aberta, mostra "Open goal" e sugere a próxima etapa dela. Undo a devolve', async () => {
    acertar('Transações')
    const revisoes = localStorage.getItem('revisoes')
    const { router } = await abrirFormulario()
    clicar('Save')
    fireEvent.click(screen.getByRole('checkbox', { name: 'Step done: Processos e threads' }))
    await act(() => router.navigate(ENDERECO))
    const item = (await screen.findByText('Suggested next')).closest('li')
    expect(item).toHaveTextContent('Memória')
    expect(screen.queryByRole('button', { name: 'Follow this path' })).toBeNull()

    clicar('Open goal')
    expect(router.state.location.pathname).toBe(`/goals/${ler('metas')[0].id}`)
    clicar('Delete goal')
    await act(() => router.navigate(ENDERECO))
    expect(await screen.findByRole('button', { name: 'Follow this path' })).toBeInTheDocument()
    clicar('Undo')
    expect(botao('Open goal')).toBeInTheDocument()
    expect(localStorage.getItem('revisoes')).toBe(revisoes)
  })

  it('concluir a meta volta a oferecer a trilha', async () => {
    const { router } = await abrirFormulario()
    clicar('Save')
    for (const { tema } of conceitos) fireEvent.click(screen.getByRole('checkbox', { name: `Step done: ${tema}` }))
    clicar('Complete goal')
    await act(() => router.navigate(ENDERECO))
    expect(await screen.findByRole('button', { name: 'Follow this path' })).toBeInTheDocument()
  })
})
