import { StrictMode } from 'react'
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { usePomodoro } from '@/pomodoro/usePomodoro'

const MIN = 60_000

function renderPomodoro(onFocoConcluido = vi.fn()) {
  const resultado = renderHook(() => usePomodoro({ onFocoConcluido }), { wrapper: StrictMode })
  return { ...resultado, onFocoConcluido }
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

  it('25 minutos de foco chamam onFocoConcluido exatamente uma vez, mesmo no StrictMode', () => {
    const { result, onFocoConcluido } = renderPomodoro()
    act(() => result.current.iniciar())
    act(() => vi.advanceTimersByTime(25 * MIN + 5_000))
    expect(onFocoConcluido).toHaveBeenCalledTimes(1)
    expect(result.current.estado.periodo).toBe('pausaCurta')
    expect(result.current.estado.rodando).toBe(false)
    expect(result.current.restanteMs).toBe(5 * MIN)
  })

  it('o fim de uma pausa não chama onFocoConcluido', () => {
    const { result, onFocoConcluido } = renderPomodoro()
    act(() => result.current.iniciar())
    act(() => vi.advanceTimersByTime(25 * MIN + 1_000))
    act(() => result.current.iniciar())
    act(() => vi.advanceTimersByTime(5 * MIN + 1_000))
    expect(onFocoConcluido).toHaveBeenCalledTimes(1)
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

  describe('onPeriodoConcluido', () => {
    function renderComPeriodo() {
      const onPeriodoConcluido = vi.fn()
      const r = renderHook(() => usePomodoro({ onFocoConcluido: vi.fn(), onPeriodoConcluido }), { wrapper: StrictMode })
      return { ...r, onPeriodoConcluido }
    }

    it('no fim do foco é chamado uma vez, com o período terminado e o próximo', () => {
      const { result, onPeriodoConcluido } = renderComPeriodo()
      act(() => result.current.iniciar())
      act(() => vi.advanceTimersByTime(25 * MIN + 1_000))
      expect(onPeriodoConcluido).toHaveBeenCalledTimes(1)
      expect(onPeriodoConcluido).toHaveBeenCalledWith('foco', 'pausaCurta')
    })

    it('no fim da pausa é chamado de novo, agora voltando para o foco', () => {
      const { result, onPeriodoConcluido } = renderComPeriodo()
      act(() => result.current.iniciar())
      act(() => vi.advanceTimersByTime(25 * MIN + 1_000))
      act(() => result.current.iniciar())
      act(() => vi.advanceTimersByTime(5 * MIN + 1_000))
      expect(onPeriodoConcluido).toHaveBeenCalledTimes(2)
      expect(onPeriodoConcluido).toHaveBeenLastCalledWith('pausaCurta', 'foco')
    })

    it('não é chamado enquanto o período não acaba', () => {
      const { result, onPeriodoConcluido } = renderComPeriodo()
      act(() => result.current.iniciar())
      act(() => vi.advanceTimersByTime(24 * MIN))
      expect(onPeriodoConcluido).not.toHaveBeenCalled()
    })
  })

  describe('pular e voltar ao foco', () => {
    function montar() {
      const onFocoConcluido = vi.fn()
      const onPeriodoConcluido = vi.fn()
      const r = renderHook(() => usePomodoro({ onFocoConcluido, onPeriodoConcluido }), { wrapper: StrictMode })
      return { ...r, onFocoConcluido, onPeriodoConcluido }
    }

    it('pular o foco conta o pomodoro uma vez, mesmo no StrictMode, e não dispara o aviso', () => {
      const { result, onFocoConcluido, onPeriodoConcluido } = montar()
      act(() => result.current.iniciar())
      act(() => vi.advanceTimersByTime(10 * MIN))
      act(() => result.current.pular())
      expect(onFocoConcluido).toHaveBeenCalledTimes(1)
      expect(onPeriodoConcluido).not.toHaveBeenCalled()
      expect(result.current.estado.periodo).toBe('pausaCurta')
      expect(result.current.restanteMs).toBe(5 * MIN)
      expect(vi.getTimerCount()).toBe(0)
    })

    it('voltar ao foco durante a pausa recomeça 25 minutos sem contar pomodoro', () => {
      const { result, onFocoConcluido } = montar()
      act(() => result.current.pular())
      act(() => result.current.iniciar())
      act(() => vi.advanceTimersByTime(2 * MIN))
      act(() => result.current.voltarAoFoco())
      expect(onFocoConcluido).toHaveBeenCalledTimes(1)
      expect(result.current.estado.periodo).toBe('foco')
      expect(result.current.estado.rodando).toBe(false)
      expect(result.current.restanteMs).toBe(25 * MIN)
    })
  })
})
