import { act, fireEvent, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '../../helpers/renderApp'

const MIN = 60_000
const painel = () => screen.queryByRole('complementary', { name: 'Em andamento' })
const noPainel = () => within(painel())
const botao = (name) => screen.getByRole('button', { name })
const alertas = { prepararNoGesto: vi.fn(), avisar: vi.fn() }

async function iniciarEVoltar() {
  const app = renderApp('/task/a', { alertas })
  fireEvent.click(botao('Iniciar'))
  await act(() => app.router.navigate('/'))
  return app
}

describe('painel Em andamento', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 23, 9, 0))
    localStorage.clear()
    localStorage.setItem(
      'tasks',
      JSON.stringify([
        { id: 'a', title: 'Tarefa A', subtasks: [{ id: '1', title: 'Rascunho', done: true }, { id: '2', title: 'Revisão' }] },
        { id: 'b', title: 'Tarefa B' },
      ]),
    )
  })

  afterEach(() => vi.useRealTimers())

  it('não aparece sem tarefa em andamento', () => {
    renderApp('/', { alertas })
    expect(painel()).toBeNull()
  })

  it('a etapa atual é o destaque, com a tarefa, a posição e o tempo como apoio', async () => {
    await iniciarEVoltar()
    act(() => vi.advanceTimersByTime(MIN))
    expect(noPainel().getByText('Tarefa A')).toBeInTheDocument()
    expect(noPainel().getByText('Foque agora')).toBeInTheDocument()
    expect(noPainel().getByRole('heading', { name: 'Revisão' })).toBeInTheDocument()
    expect(noPainel().getByText('Etapa 2 de 2')).toBeInTheDocument()
    expect(noPainel().getByRole('timer')).toHaveTextContent('24:00')
  })

  it('Pausar congela o tempo e Continuar retoma', async () => {
    await iniciarEVoltar()
    act(() => vi.advanceTimersByTime(MIN))
    fireEvent.click(botao('Pausar'))
    act(() => vi.advanceTimersByTime(5 * MIN))
    expect(noPainel().getByRole('timer')).toHaveTextContent('24:00')
    expect(noPainel().getByText('Foco pausado')).toBeInTheDocument()
    fireEvent.click(botao('Continuar'))
    act(() => vi.advanceTimersByTime(MIN))
    expect(noPainel().getByRole('timer')).toHaveTextContent('23:00')
  })

  it('clicar no título abre os detalhes da tarefa', async () => {
    const { router } = await iniciarEVoltar()
    await act(async () => fireEvent.click(noPainel().getByRole('link', { name: 'Tarefa A' })))
    expect(router.state.location.pathname).toBe('/task/a')
  })

  it('sem etapas, o destaque é o título da tarefa, uma vez só', async () => {
    const app = renderApp('/task/b', { alertas })
    fireEvent.click(botao('Iniciar'))
    await act(() => app.router.navigate('/'))
    expect(noPainel().getByRole('heading', { name: 'Tarefa B' })).toBeInTheDocument()
    expect(noPainel().getAllByText('Tarefa B')).toHaveLength(1)
    expect(noPainel().queryByText(/^Etapa/)).toBeNull()
  })

  it('só o card da tarefa em andamento é destacado', async () => {
    await iniciarEVoltar()
    const [a, b] = screen.getAllByRole('listitem')
    expect(within(a).getByText('Em andamento')).toBeInTheDocument()
    expect(within(b).queryByText('Em andamento')).toBeNull()
    fireEvent.click(botao('Pausar'))
    expect(within(a).getByText('Pausada')).toBeInTheDocument()
  })

  it('no fim do foco o painel mostra a pausa esperando o Iniciar', async () => {
    await iniciarEVoltar()
    act(() => vi.advanceTimersByTime(25 * MIN + 1_000))
    expect(noPainel().getByText('Pausa curta')).toBeInTheDocument()
    expect(noPainel().getByRole('button', { name: 'Iniciar' })).toBeInTheDocument()
  })

  it('Concluir etapa marca a etapa atual e mantém o timer; na última, oferece Concluir tarefa', async () => {
    localStorage.setItem(
      'tasks',
      JSON.stringify([{ id: 'a', title: 'Tarefa A', subtasks: [{ id: '1', title: 'Rascunho' }, { id: '2', title: 'Revisão' }] }]),
    )
    await iniciarEVoltar()
    act(() => vi.advanceTimersByTime(MIN))
    fireEvent.click(botao('Concluir etapa'))
    expect(noPainel().getByRole('heading', { name: 'Revisão' })).toBeInTheDocument()
    expect(noPainel().getByRole('timer')).toHaveTextContent('24:00')
    expect(botao('Pausar')).toBeInTheDocument()

    fireEvent.click(botao('Concluir etapa'))
    expect(noPainel().getByText('Etapas concluídas')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('tasks'))[0]).toMatchObject({ iscompleted: false })
    fireEvent.click(botao('Concluir tarefa'))
    expect(painel()).toBeNull()
    expect(JSON.parse(localStorage.getItem('tasks'))[0]).toMatchObject({ iscompleted: true, subtasks: [{ done: true }, { done: true }] })
  })

  it('tarefa sem etapas oferece direto Concluir tarefa', async () => {
    const app = renderApp('/task/b', { alertas })
    fireEvent.click(botao('Iniciar'))
    await act(() => app.router.navigate('/'))
    expect(botao('Concluir tarefa')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Concluir etapa' })).toBeNull()
  })
})
