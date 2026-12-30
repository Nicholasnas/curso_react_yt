import { useEffect, useEffectEvent, useState } from 'react'

const PASSO_MS = 200

export function useTempo({ ligado, segundos, aoAcabar }) {
  const [faltaMs, setFaltaMs] = useState(segundos * 1000)
  const acabar = useEffectEvent(aoAcabar)
  const quantoFalta = useEffectEvent(() => faltaMs)

  useEffect(() => {
    if (!ligado) return undefined
    let falta = quantoFalta()
    let ultimo = performance.now()
    let naTela = !document.hidden

    // Desconta só o tempo com o app na tela. Fora dela, o navegador atrasa o intervalo
    function contar() {
      const agora = performance.now()
      if (naTela) falta = Math.max(0, falta - (agora - ultimo))
      ultimo = agora
      naTela = !document.hidden
      setFaltaMs(falta)
      if (falta === 0) {
        parar()
        acabar()
      }
    }
    const id = setInterval(contar, PASSO_MS)
    document.addEventListener('visibilitychange', contar)
    function parar() {
      clearInterval(id)
      document.removeEventListener('visibilitychange', contar)
    }
    return parar
  }, [ligado])

  return Math.ceil(faltaMs / 1000)
}
