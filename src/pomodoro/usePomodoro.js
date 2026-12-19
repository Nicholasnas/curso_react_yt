import { useCallback, useEffect, useRef, useState } from 'react'
import {
  avancar,
  estadoInicial,
  iniciar as iniciarPeriodo,
  pausar as pausarPeriodo,
  reiniciar as reiniciarPeriodo,
  restante,
} from './pomodoro'

const TICK_MS = 250

export function usePomodoro({ onFocoConcluido }) {
  const [estado, setEstado] = useState(estadoInicial)
  const [agora, setAgora] = useState(() => Date.now())
  const estadoRef = useRef(estado)
  const callbackRef = useRef(onFocoConcluido)

  useEffect(() => {
    callbackRef.current = onFocoConcluido
  }, [onFocoConcluido])

  const definir = useCallback((novo) => {
    estadoRef.current = novo
    setEstado(novo)
  }, [])

  useEffect(() => {
    if (!estado.rodando) return undefined
    const id = setInterval(() => {
      const instante = Date.now()
      const { estado: novo, focoConcluido } = avancar(estadoRef.current, instante)
      setAgora(instante)
      if (novo !== estadoRef.current) definir(novo)
      if (focoConcluido) callbackRef.current()
    }, TICK_MS)
    return () => clearInterval(id)
  }, [estado.rodando, definir])

  const iniciar = useCallback(() => {
    const instante = Date.now()
    setAgora(instante)
    definir(iniciarPeriodo(estadoRef.current, instante))
  }, [definir])

  const pausar = useCallback(() => {
    const instante = Date.now()
    setAgora(instante)
    definir(pausarPeriodo(estadoRef.current, instante))
  }, [definir])

  const reiniciar = useCallback(() => {
    definir(reiniciarPeriodo(estadoRef.current))
  }, [definir])

  return { estado, restanteMs: restante(estado, agora), iniciar, pausar, reiniciar }
}
