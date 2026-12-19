import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAgora } from '@/hooks/useAgora'

const INICIO = new Date(2026, 11, 18, 10, 0).getTime()

describe('useAgora', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(INICIO)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('devolve o horário atual', () => {
    const { result } = renderHook(() => useAgora())
    expect(result.current).toBe(INICIO)
  })

  it('não muda antes de 60 segundos', () => {
    const { result } = renderHook(() => useAgora())
    act(() => vi.advanceTimersByTime(59_000))
    expect(result.current).toBe(INICIO)
  })

  it('atualiza depois de 60 segundos', () => {
    const { result } = renderHook(() => useAgora())
    act(() => vi.advanceTimersByTime(60_000))
    expect(result.current).toBe(INICIO + 60_000)
  })

  it('cancela o intervalo ao desmontar, sem deixar timer pendente', () => {
    const { unmount } = renderHook(() => useAgora())
    expect(vi.getTimerCount()).toBe(1)
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
