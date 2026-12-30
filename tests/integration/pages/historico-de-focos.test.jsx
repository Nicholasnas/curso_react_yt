import { act, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '../../helpers/renderApp'
import { alertasFalsos } from '../../helpers/alertas'

const MIN = 60_000
const INICIO = new Date(2026, 11, 23, 9, 0).getTime()
const clicar = (name) => fireEvent.click(screen.getByRole('button', { name }))
const passar = (ms) => act(() => vi.advanceTimersByTime(ms))
const ler = (chave) => JSON.parse(localStorage.getItem(chave))
const alertas = alertasFalsos()

describe('histórico de focos', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(INICIO)
    localStorage.clear()
    localStorage.setItem('tasks', JSON.stringify([{ id: 'a', title: 'Tarefa A' }]))
  })

  afterEach(() => {
    delete navigator.locks
    vi.useRealTimers()
  })

  it('o foco que termina gera um registro com o horário do fim, e a pausa não gera', () => {
    renderApp('/task/a', { alertas })
    clicar('Start')
    passar(25 * MIN + 1_000)
    clicar('Start')
    passar(5 * MIN + 1_000)
    expect(ler('focos')).toEqual([
      { id: `a:${INICIO + 25 * MIN}`, taskId: 'a', title: 'Tarefa A', em: new Date(INICIO + 25 * MIN).toISOString(), minutos: 25 },
    ])
  })

  it('o foco pulado também gera registro', () => {
    renderApp('/task/a', { alertas })
    clicar('Start')
    passar(10 * MIN)
    clicar('Skip to break')
    expect(ler('focos')).toHaveLength(1)
    expect(ler('tasks')[0].pomodorosDone).toBe(1)
  })

  it('se outra aba já registrou o mesmo foco, o pomodoro não é somado de novo', () => {
    renderApp('/task/a', { alertas })
    clicar('Start')
    localStorage.setItem(
      'focos',
      JSON.stringify([{ id: `a:${INICIO + 25 * MIN}`, taskId: 'a', title: 'Tarefa A', em: '2026-12-23T12:25:00.000Z' }]),
    )
    passar(25 * MIN + 1_000)
    expect(ler('focos')).toHaveLength(1)
    expect(ler('tasks')[0].pomodorosDone).toBe(0)
  })

  it('com navigator.locks, a contagem acontece dentro da trava', async () => {
    const request = vi.fn(async (_, tarefa) => tarefa())
    Object.defineProperty(navigator, 'locks', { value: { request }, configurable: true })
    renderApp('/task/a', { alertas })
    await act(async () => clicar('Skip to break'))
    expect(request).toHaveBeenCalledExactlyOnceWith('pomodoro-focos', expect.any(Function))
    expect(ler('tasks')[0].pomodorosDone).toBe(1)
  })

  it('excluir a tarefa mantém os focos registrados', async () => {
    renderApp('/task/a', { alertas })
    clicar('Skip to break')
    await act(async () => clicar('Delete task'))
    expect(ler('tasks')).toEqual([])
    expect(ler('focos')).toHaveLength(1)
  })
})
