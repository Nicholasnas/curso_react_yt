import { act, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '../../helpers/renderApp'

const MIN = 60_000
const clicar = (name) => fireEvent.click(screen.getByRole('button', { name }))
const passar = (ms) => act(() => vi.advanceTimersByTime(ms))
const tempo = () => screen.getByRole('timer').textContent
const tarefas = () => JSON.parse(localStorage.getItem('tasks'))
const irPara = (router, caminho) => act(() => router.navigate(caminho))

describe('timer persistente', () => {
  let alertas

  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 23, 9, 0))
    localStorage.clear()
    localStorage.setItem('tasks', JSON.stringify([{ id: 'a', title: 'Tarefa A' }, { id: 'b', title: 'Tarefa B' }]))
    alertas = { prepararNoGesto: vi.fn(), avisar: vi.fn() }
  })

  afterEach(() => vi.useRealTimers())

  it('sair para a lista e voltar mantém o timer rodando e desconta o tempo fora', async () => {
    const { router } = renderApp('/task/a', { alertas })
    clicar('Iniciar')
    passar(MIN)
    await irPara(router, '/')
    passar(2 * MIN)
    await irPara(router, '/task/a')
    expect(tempo()).toBe('22:00')
    expect(screen.getByRole('button', { name: 'Pausar' })).toBeInTheDocument()
  })

  it('recarregar com o timer rodando continua pelo relógio', () => {
    const { unmount } = renderApp('/task/a', { alertas })
    clicar('Iniciar')
    passar(MIN)
    unmount()
    vi.setSystemTime(Date.now() + 4 * MIN)
    renderApp('/task/a', { alertas })
    expect(tempo()).toBe('20:00')
    passar(MIN)
    expect(tempo()).toBe('19:00')
  })

  it('recarregar com o timer pausado mostra o mesmo tempo', () => {
    const { unmount } = renderApp('/task/a', { alertas })
    clicar('Iniciar')
    passar(3 * MIN)
    clicar('Pausar')
    unmount()
    vi.setSystemTime(Date.now() + 60 * MIN)
    renderApp('/task/a', { alertas })
    expect(tempo()).toBe('22:00')
    expect(screen.getByRole('button', { name: 'Continuar' })).toBeInTheDocument()
  })

  it('o foco que termina com a lista aberta conta 1 pomodoro e avisa uma vez', async () => {
    const { router } = renderApp('/task/a', { alertas })
    clicar('Iniciar')
    await irPara(router, '/')
    passar(25 * MIN + 1_000)
    expect(tarefas().map((t) => t.pomodorosDone)).toEqual([1, 0])
    expect(alertas.avisar).toHaveBeenCalledTimes(1)
  })

  it('reabrir horas depois do fim do foco conta 1 pomodoro só, sem aviso, e a pausa espera', () => {
    const { unmount } = renderApp('/task/a', { alertas })
    clicar('Iniciar')
    unmount()
    vi.setSystemTime(Date.now() + 8 * 60 * MIN)
    renderApp('/task/a', { alertas })
    expect(tarefas()[0].pomodorosDone).toBe(1)
    expect(screen.getByText('Pausa curta')).toBeInTheDocument()
    expect(tempo()).toBe('05:00')
    expect(alertas.avisar).not.toHaveBeenCalled()
  })

  it('iniciar B pausa A onde ela estava', async () => {
    const { router } = renderApp('/task/a', { alertas })
    clicar('Iniciar')
    passar(10 * MIN)
    await irPara(router, '/task/b')
    expect(tempo()).toBe('25:00')
    clicar('Iniciar')
    passar(5 * MIN)
    expect(tempo()).toBe('20:00')
    await irPara(router, '/task/a')
    expect(tempo()).toBe('15:00')
    expect(screen.getByRole('button', { name: 'Continuar' })).toBeInTheDocument()
  })

  it.each([
    ['concluir', () => fireEvent.click(screen.getByRole('button', { name: /^Tarefa A/ }))],
    ['excluir', () => fireEvent.click(screen.getAllByRole('button', { name: 'Excluir tarefa' })[0])],
  ])('%s a tarefa encerra o timer dela', async (_, acao) => {
    const { router } = renderApp('/task/a', { alertas })
    clicar('Iniciar')
    await irPara(router, '/')
    acao()
    passar(26 * MIN)
    expect(JSON.parse(localStorage.getItem('pomodoro'))).toEqual({ ativa: null, porTarefa: {} })
    expect(tarefas().every((t) => t.pomodorosDone === 0)).toBe(true)
    expect(alertas.avisar).not.toHaveBeenCalled()
  })

  it('timer salvo corrompido é ignorado e as tarefas ficam intactas', () => {
    localStorage.setItem('pomodoro', '{"ativa":"a","porTarefa":{"a":5}}')
    renderApp('/task/a', { alertas })
    expect(tempo()).toBe('25:00')
    expect(tarefas()).toHaveLength(2)
  })
})
