import { useCallback, useEffect, useRef } from 'react'

// Diz há quantos milissegundos o cartão está à vista. Com o app fora da tela, a conta pausa
export function useDuracao() {
  const medida = useRef({ total: 0, desde: null })

  const ler = useCallback(() => {
    const { total, desde } = medida.current
    return desde === null ? total : total + performance.now() - desde
  }, [])

  useEffect(() => {
    const aoMudar = () => {
      medida.current = { total: ler(), desde: document.hidden ? null : performance.now() }
    }
    medida.current = { total: 0, desde: document.hidden ? null : performance.now() }
    document.addEventListener('visibilitychange', aoMudar)
    return () => document.removeEventListener('visibilitychange', aoMudar)
  }, [ler])

  return ler
}
