import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTasks } from '../tasks/TasksContext'
import { criarAlertas } from './alertas'
import { mensagemDoAviso, tituloDaAba } from './avisos'
import { RelogioContext, TimersContext } from './contextos'
import { pausar, restante, voltarAoFoco } from './pomodoro'
import { carregarTimers, salvarTimers } from './storage'
import {
  alterarTimer,
  avancarTimers,
  iniciarTimer,
  manterApenas,
  pularTimer,
  reiniciarTimer,
  timerDe,
} from './timers'

const TICK_MS = 250

let alertasDoNavegador = null
const alertasPadrao = () => (alertasDoNavegador ??= criarAlertas(window))

export function PomodoroProvider({ storage = window.localStorage, alertas, children }) {
  const avisos = alertas ?? alertasPadrao()
  const { tasks, incrementPomodoro } = useTasks()
  const [timers, setTimers] = useState(() => carregarTimers(storage, Date.now()))
  const [agora, setAgora] = useState(() => Date.now())
  const timersRef = useRef(timers)
  const tituloOriginal = useRef(null)

  const definir = useCallback((novo) => {
    timersRef.current = novo
    setTimers(novo)
  }, [])

  const conferir = useCallback(
    ({ avisar }) => {
      const instante = Date.now()
      setAgora(instante)
      const { timers: novo, evento } = avancarTimers(timersRef.current, instante)
      if (evento === null) return
      definir(novo)
      if (evento.focoConcluido) incrementPomodoro(evento.id)
      if (avisar) avisos.avisar(mensagemDoAviso(evento.terminado, evento.proximo))
    },
    [avisos, definir, incrementPomodoro],
  )

  const conferirRef = useRef(conferir)
  useEffect(() => {
    conferirRef.current = conferir
  }, [conferir])

  useEffect(() => {
    const abertas = tasks.filter((task) => !task.iscompleted).map((task) => task.id)
    const novo = manterApenas(timersRef.current, abertas)
    if (novo !== timersRef.current) definir(novo)
  }, [tasks, definir])

  useEffect(() => {
    conferirRef.current({ avisar: false })
  }, [])

  const estadoAtivo = timers.ativa === null ? null : timerDe(timers, timers.ativa)
  const rodando = estadoAtivo?.rodando ?? false

  useEffect(() => {
    if (!rodando) return undefined
    const id = setInterval(() => conferirRef.current({ avisar: true }), TICK_MS)
    return () => clearInterval(id)
  }, [rodando])

  useEffect(() => {
    salvarTimers(storage, timers)
  }, [storage, timers])

  const titulo = rodando ? tituloDaAba(restante(estadoAtivo, agora), estadoAtivo.periodo) : null

  useEffect(() => {
    if (titulo !== null) {
      tituloOriginal.current ??= document.title
      document.title = titulo
    } else if (tituloOriginal.current !== null) {
      document.title = tituloOriginal.current
      tituloOriginal.current = null
    }
  }, [titulo])

  useEffect(
    () => () => {
      if (tituloOriginal.current !== null) document.title = tituloOriginal.current
    },
    [],
  )

  const value = useMemo(() => {
    const noInstante = (mudar) => {
      const instante = Date.now()
      setAgora(instante)
      definir(mudar(timersRef.current, instante))
    }
    return {
      timers,
      iniciar: (id) => {
        avisos.prepararNoGesto()
        noInstante((atual, instante) => iniciarTimer(atual, id, instante))
      },
      pausar: (id) =>
        noInstante((atual, instante) => alterarTimer(atual, id, (estado) => pausar(estado, instante))),
      reiniciar: (id) => definir(reiniciarTimer(timersRef.current, id)),
      pular: (id) => {
        const { timers: novo, focoConcluido } = pularTimer(timersRef.current, id)
        definir(novo)
        if (focoConcluido) incrementPomodoro(id)
      },
      voltarAoFoco: (id) => definir(alterarTimer(timersRef.current, id, voltarAoFoco)),
    }
  }, [timers, avisos, definir, incrementPomodoro])

  return (
    <TimersContext.Provider value={value}>
      <RelogioContext.Provider value={agora}>{children}</RelogioContext.Provider>
    </TimersContext.Provider>
  )
}
