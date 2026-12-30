import { useContext } from 'react'
import { RelogioContext, TimersContext } from './contextos'
import { restante } from './pomodoro'
import { timerDe } from './timers'

export function useTimers() {
  const contexto = useContext(TimersContext)
  if (contexto === null) {
    throw new Error('useTimers precisa estar dentro de <PomodoroProvider>')
  }
  return contexto
}

export function usePomodoro({ id, focusMinutes }) {
  const { timers, iniciar, pausar, reiniciar, pular, voltarAoFoco, encerrar } = useTimers()
  const agora = useContext(RelogioContext)
  const estado = timerDe(timers, id, focusMinutes)
  return {
    estado,
    restanteMs: restante(estado, agora),
    iniciar: () => iniciar(id),
    pausar: () => pausar(id),
    reiniciar: () => reiniciar(id),
    pular: () => pular(id),
    voltarAoFoco: () => voltarAoFoco(id),
    encerrar: () => encerrar(id),
  }
}
