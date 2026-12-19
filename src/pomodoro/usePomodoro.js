import { useCallback, useEffect, useRef, useState } from 'react'
import {
  avancar,
  estadoInicial,
  iniciar as iniciarPeriodo,
  pausar as pausarPeriodo,
  pular as pularPeriodo,
  reiniciar as reiniciarPeriodo,
  restante,
  voltarAoFoco as voltarAoFocoPeriodo,
} from './pomodoro'

const TICK_MS = 250

export function usePomodoro({ onFocoConcluido, onPeriodoConcluido }) {
  const [estado, setEstado] = useState(estadoInicial)
  const [agora, setAgora] = useState(() => Date.now())
  const estadoRef = useRef(estado)
  const callbackRef = useRef(onFocoConcluido)
  const periodoRef = useRef(onPeriodoConcluido)

  useEffect(() => {
    callbackRef.current = onFocoConcluido
    periodoRef.current = onPeriodoConcluido
  }, [onFocoConcluido, onPeriodoConcluido])

  const definir = useCallback((novo) => {
    estadoRef.current = novo
    setEstado(novo)
  }, [])

  useEffect(() => {
    if (!estado.rodando) return undefined
    const id = setInterval(() => {
      const instante = Date.now()
      const anterior = estadoRef.current
      const { estado: novo, focoConcluido } = avancar(anterior, instante)
      setAgora(instante)
      if (novo !== anterior) definir(novo)
      if (focoConcluido) callbackRef.current()
      if (novo.periodo !== anterior.periodo) periodoRef.current?.(anterior.periodo, novo.periodo)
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

  const pular = useCallback(() => {
    const { estado: novo, focoConcluido } = pularPeriodo(estadoRef.current)
    definir(novo)
    if (focoConcluido) callbackRef.current()
  }, [definir])

  const voltarAoFoco = useCallback(() => {
    definir(voltarAoFocoPeriodo(estadoRef.current))
  }, [definir])

  return { estado, restanteMs: restante(estado, agora), iniciar, pausar, reiniciar, pular, voltarAoFoco }
}
