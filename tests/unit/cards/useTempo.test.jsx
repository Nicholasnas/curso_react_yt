import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useTempo } from '@/cards/useTempo'

let escondida = false
const passar = (ms) => act(() => vi.advanceTimersByTime(ms))
const mudarAba = (valor) =>
  act(() => {
    escondida = valor
    document.dispatchEvent(new Event('visibilitychange'))
  })
const usar = (extra) => {
  const aoAcabar = vi.fn()
  const hook = renderHook((props) => useTempo({ ligado: true, segundos: 15, aoAcabar, ...props }), { initialProps: extra })
  return { ...hook, aoAcabar }
}

beforeEach(() => {
  escondida = false
  vi.useFakeTimers()
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => escondida)
})
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('useTempo', () => {
  it('conta os segundos que faltam e avisa uma vez só no fim', () => {
    const { result, aoAcabar } = usar()
    expect(result.current).toBe(15)
    passar(5000)
    expect(result.current).toBe(10)
    passar(9900)
    expect(aoAcabar).not.toHaveBeenCalled()
    passar(60_000)
    expect(result.current).toBe(0)
    expect(aoAcabar).toHaveBeenCalledTimes(1)
  })

  it('desligado, não conta', () => {
    const { result, aoAcabar } = usar({ ligado: false })
    passar(60_000)
    expect(result.current).toBe(15)
    expect(aoAcabar).not.toHaveBeenCalled()
  })

  it('para onde está quando a pessoa responde', () => {
    const { result, rerender, aoAcabar } = usar()
    passar(5000)
    rerender({ ligado: false })
    passar(60_000)
    expect(result.current).toBe(10)
    expect(aoAcabar).not.toHaveBeenCalled()
  })

  it('pausa com o app fora da tela e continua de onde parou', () => {
    const { result, aoAcabar } = usar()
    passar(5000)
    mudarAba(true)
    passar(60_000)
    expect(aoAcabar).not.toHaveBeenCalled()
    mudarAba(false)
    expect(result.current).toBe(10)
    passar(4000)
    expect(result.current).toBe(6)
  })
})
