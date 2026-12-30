import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { criarFoco } from '../focos/focos'
import { REVISAO } from '../focos/revisao'
import { limparFocosAntigos, registrarFoco } from '../focos/storage'
import { useOutraAba } from '../hooks/useOutraAba'
import { useTasks } from '../tasks/TasksContext'
import { criarAlertas } from './alertas'
import { mensagemDoAviso, tituloDaAba } from './avisos'
import { RelogioContext, TimersContext } from './contextos'
import { FOCO_PADRAO, estadoInicial, naRetaFinal, naoComecou, pausar, restante, voltarAoFoco } from './pomodoro'
import { carregarTimers, salvarTimers } from './storage'
import {
  alterarTimer,
  avancarTimers,
  devolverTimer,
  guardarTimer,
  iniciarTimer,
  manterApenas,
  normalizarTimers,
  pularTimer,
  reiniciarTimer,
  timerDe,
} from './timers'

const TICK_MS = 250

let alertasDoNavegador = null
const alertasPadrao = () => (alertasDoNavegador ??= criarAlertas(window))

function comTrava(tarefa) {
  if (navigator.locks === undefined) tarefa()
  else navigator.locks.request('pomodoro-focos', tarefa).catch(tarefa)
}

export function PomodoroProvider({ storage = window.localStorage, alertas, children }) {
  const avisos = alertas ?? alertasPadrao()
  const { tasks, getTask, incrementPomodoro } = useTasks()
  const [timers, setTimers] = useState(() => carregarTimers(storage, Date.now()))
  const [agora, setAgora] = useState(() => Date.now())
  const timersRef = useRef(timers)
  const tituloOriginal = useRef(null)
  const retaAvisada = useRef(null)
  const ouvintes = useRef(new Set())

  const definir = useCallback((novo) => {
    timersRef.current = novo
    setTimers(novo)
  }, [])

  const itemDe = useCallback((id) => (id === REVISAO.id ? REVISAO : getTask(id)), [getTask])
  const minutosDe = useCallback((id) => itemDe(id)?.focusMinutes ?? FOCO_PADRAO, [itemDe])

  const contarFoco = useCallback(
    (id, instante, minutos) => {
      const foco = criarFoco({ taskId: id, title: itemDe(id)?.title ?? '', instante, minutos })
      comTrava(() => {
        if (registrarFoco(storage, foco)) incrementPomodoro(id)
      })
    },
    [storage, itemDe, incrementPomodoro],
  )

  const ouvirAvisos = useCallback((ouvinte) => {
    ouvintes.current.add(ouvinte)
    return () => ouvintes.current.delete(ouvinte)
  }, [])

  // O som pode sair em outra aba. Por isso, todas as abas ficam sabendo, e a que tem ruído o abaixa
  const anunciar = useCallback(() => ouvintes.current.forEach((ouvinte) => ouvinte()), [])

  const conferirRetaFinal = useCallback(
    (instante, avisar) => {
      const { ativa } = timersRef.current
      if (ativa === null) return
      const estado = timerDe(timersRef.current, ativa)
      if (retaAvisada.current === estado.fimEm || !naRetaFinal(estado, instante)) return
      retaAvisada.current = estado.fimEm
      if (!avisar) return
      anunciar()
      avisos.tocar('reta', estado.fimEm)
    },
    [avisos, anunciar],
  )

  const conferir = useCallback(
    ({ avisar }) => {
      const instante = Date.now()
      setAgora(instante)
      conferirRetaFinal(instante, avisar)
      const { timers: novo, evento } = avancarTimers(timersRef.current, instante)
      if (evento === null) return
      definir(novo)
      if (evento.focoConcluido) contarFoco(evento.id, evento.fimEm, evento.minutos)
      if (!avisar) return
      anunciar()
      const { focosConcluidos } = timerDe(novo, evento.id)
      avisos.avisar(
        mensagemDoAviso(evento.terminado, evento.proximo, minutosDe(evento.id), focosConcluidos),
        evento.fimEm,
      )
    },
    [avisos, anunciar, conferirRetaFinal, definir, contarFoco, minutosDe],
  )

  const conferirRef = useRef(conferir)
  useEffect(() => {
    conferirRef.current = conferir
  }, [conferir])

  useEffect(() => {
    const abertas = tasks.filter((task) => !task.iscompleted).map((task) => task.id)
    const novo = manterApenas(timersRef.current, [...abertas, REVISAO.id])
    if (novo !== timersRef.current) definir(novo)
  }, [tasks, definir])

  useEffect(() => {
    conferirRef.current({ avisar: false })
  }, [])

  useEffect(() => {
    limparFocosAntigos(storage, Date.now())
  }, [storage])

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

  useOutraAba(storage, 'pomodoro', (valor) => {
    const instante = Date.now()
    setAgora(instante)
    definir(normalizarTimers(valor, instante))
  })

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
      ouvirAvisos,
      iniciar: (id) => {
        avisos.prepararNoGesto()
        const estado = timerDe(timersRef.current, id, minutosDe(id))
        if (naoComecou(estado)) {
          anunciar()
          avisos.tocar(estado.periodo === 'foco' ? 'foco' : 'descanso')
        }
        noInstante((atual, instante) => iniciarTimer(atual, id, instante, minutosDe(id)))
      },
      pausar: (id) =>
        noInstante((atual, instante) => alterarTimer(atual, id, (estado) => pausar(estado, instante))),
      reiniciar: (id) => definir(reiniciarTimer(timersRef.current, id)),
      pular: (id) => {
        const { timers: novo, focoConcluido, minutos } = pularTimer(timersRef.current, id, minutosDe(id))
        definir(novo)
        if (focoConcluido) contarFoco(id, Date.now(), minutos)
      },
      guardar: (id) => guardarTimer(timersRef.current, id, Date.now()),
      devolver: (id, guardado) => definir(devolverTimer(timersRef.current, id, guardado)),
      voltarAoFoco: (id) => definir(alterarTimer(timersRef.current, id, voltarAoFoco)),
      encerrar: (id) => definir(alterarTimer(reiniciarTimer(timersRef.current, id), id, () => estadoInicial())),
    }
  }, [timers, avisos, anunciar, ouvirAvisos, definir, contarFoco, minutosDe])

  return (
    <TimersContext.Provider value={value}>
      <RelogioContext.Provider value={agora}>{children}</RelogioContext.Provider>
    </TimersContext.Provider>
  )
}
