import { act, renderHook } from '@testing-library/react'
import { StrictMode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useDuracao } from '@/cards/useDuracao'

let escondida = false
const passar = (ms) => act(() => vi.advanceTimersByTime(ms))
const mudarAba = (valor) =>
  act(() => {
    escondida = valor
    document.dispatchEvent(new Event('visibilitychange'))
  })

beforeEach(() => {
  escondida = false
  vi.useFakeTimers()
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => escondida)
})
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('useDuracao', () => {
  it('diz há quanto tempo o cartão está na tela', () => {
    const { result } = renderHook(() => useDuracao(), { wrapper: StrictMode })
    passar(5000)
    expect(result.current()).toBe(5000)
    passar(1500)
    expect(result.current()).toBe(6500)
  })

  it('pausa com o app fora da tela e continua de onde parou', () => {
    const { result } = renderHook(() => useDuracao())
    passar(5000)
    mudarAba(true)
    passar(60_000)
    expect(result.current()).toBe(5000)
    mudarAba(false)
    passar(2000)
    expect(result.current()).toBe(7000)
  })

  it('aberto em segundo plano, só começa quando aparece', () => {
    escondida = true
    const { result } = renderHook(() => useDuracao())
    passar(3000)
    expect(result.current()).toBe(0)
    mudarAba(false)
    passar(1000)
    expect(result.current()).toBe(1000)
  })
})
