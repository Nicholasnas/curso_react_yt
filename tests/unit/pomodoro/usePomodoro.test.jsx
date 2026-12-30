import { StrictMode } from 'react'
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PomodoroProvider } from '@/pomodoro/PomodoroProvider'
import { usePomodoro, useTimers } from '@/pomodoro/usePomodoro'
import { TasksProvider } from '@/tasks/TasksContext'
import { alertasFalsos } from '../../helpers/alertas'

const MIN = 60_000

const feitos = () => JSON.parse(localStorage.getItem('tasks'))[0].pomodorosDone

function renderPomodoro() {
  localStorage.clear()
  localStorage.setItem('tasks', JSON.stringify([{ id: 'a', title: 'A' }]))
  const alertas = alertasFalsos()
  const wrapper = ({ children }) => (
    <StrictMode>
      <TasksProvider>
        <PomodoroProvider alertas={alertas}>{children}</PomodoroProvider>
      </TasksProvider>
    </StrictMode>
  )
  return { ...renderHook(() => usePomodoro({ id: 'a', focusMinutes: 25 }), { wrapper }), alertas }
}

describe('usePomodoro', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 18, 9, 0))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('começa pausado em foco com 25 minutos e sem timer ativo', () => {
    const { result } = renderPomodoro()
    expect(result.current.estado.periodo).toBe('foco')
    expect(result.current.estado.rodando).toBe(false)
    expect(result.current.restanteMs).toBe(25 * MIN)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('o tempo restante cai conforme o relógio avança', () => {
    const { result } = renderPomodoro()
    act(() => result.current.iniciar())
    act(() => vi.advanceTimersByTime(MIN))
    expect(result.current.restanteMs).toBe(24 * MIN)
  })

  it('25 minutos de foco contam exatamente um pomodoro, mesmo no StrictMode', () => {
    const { result } = renderPomodoro()
    act(() => result.current.iniciar())
    act(() => vi.advanceTimersByTime(25 * MIN + 5_000))
    expect(feitos()).toBe(1)
    expect(result.current.estado.periodo).toBe('pausaCurta')
    expect(result.current.estado.rodando).toBe(false)
    expect(result.current.restanteMs).toBe(5 * MIN)
  })

  it('o fim de uma pausa não conta pomodoro', () => {
    const { result } = renderPomodoro()
    act(() => result.current.iniciar())
    act(() => vi.advanceTimersByTime(25 * MIN + 1_000))
    act(() => result.current.iniciar())
    act(() => vi.advanceTimersByTime(5 * MIN + 1_000))
    expect(feitos()).toBe(1)
    expect(result.current.estado.periodo).toBe('foco')
  })

  it('pausar congela o tempo restante', () => {
    const { result } = renderPomodoro()
    act(() => result.current.iniciar())
    act(() => vi.advanceTimersByTime(2 * MIN))
    act(() => result.current.pausar())
    act(() => vi.advanceTimersByTime(10 * MIN))
    expect(result.current.restanteMs).toBe(23 * MIN)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('reiniciar volta para 25:00 pausado', () => {
    const { result } = renderPomodoro()
    act(() => result.current.iniciar())
    act(() => vi.advanceTimersByTime(3 * MIN))
    act(() => result.current.reiniciar())
    expect(result.current.restanteMs).toBe(25 * MIN)
    expect(result.current.estado.rodando).toBe(false)
  })

  it('ao desmontar com o timer rodando, nenhum timer fica pendente', () => {
    const { result, unmount } = renderPomodoro()
    act(() => result.current.iniciar())
    expect(vi.getTimerCount()).toBe(1)
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('avisa uma vez no fim de cada período e nunca antes', () => {
    const { result, alertas } = renderPomodoro()
    act(() => result.current.iniciar())
    act(() => vi.advanceTimersByTime(24 * MIN))
    expect(alertas.avisar).not.toHaveBeenCalled()
    act(() => vi.advanceTimersByTime(MIN + 1_000))
    expect(alertas.avisar).toHaveBeenCalledTimes(1)
    act(() => result.current.iniciar())
    act(() => vi.advanceTimersByTime(5 * MIN + 1_000))
    expect(alertas.avisar).toHaveBeenCalledTimes(2)
  })

  it('fora do provider explica o que falta', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => useTimers())).toThrow('useTimers precisa estar dentro de <PomodoroProvider>')
    vi.restoreAllMocks()
  })

  describe('pular e voltar ao foco', () => {
    it('pular o foco conta o pomodoro uma vez, mesmo no StrictMode, e não dispara o aviso', () => {
      const { result, alertas } = renderPomodoro()
      act(() => result.current.iniciar())
      act(() => vi.advanceTimersByTime(10 * MIN))
      act(() => result.current.pular())
      expect(feitos()).toBe(1)
      expect(alertas.avisar).not.toHaveBeenCalled()
      expect(result.current.estado.periodo).toBe('pausaCurta')
      expect(result.current.restanteMs).toBe(5 * MIN)
      expect(vi.getTimerCount()).toBe(0)
    })

    it('voltar ao foco durante a pausa recomeça 25 minutos sem contar pomodoro', () => {
      const { result } = renderPomodoro()
      act(() => result.current.pular())
      act(() => result.current.iniciar())
      act(() => vi.advanceTimersByTime(2 * MIN))
      act(() => result.current.voltarAoFoco())
      expect(feitos()).toBe(1)
      expect(result.current.estado.periodo).toBe('foco')
      expect(result.current.estado.rodando).toBe(false)
      expect(result.current.restanteMs).toBe(25 * MIN)
    })
  })
})
