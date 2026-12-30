import { useCallback, useEffect, useMemo, useState } from 'react'
import { useOutraAba } from '../hooks/useOutraAba'
import { timerDe } from '../pomodoro/timers'
import { useTimers } from '../pomodoro/usePomodoro'
import { carregarSom, normalizarSom, salvarSom, temSom } from './preferencia'
import { SomContext } from './somContexto'
import { criarTocador } from './tocador'

const GESTOS = ['pointerup', 'keydown']

let tocadorDoNavegador = null
const tocadorPadrao = () => (tocadorDoNavegador ??= criarTocador(window))

export function SomProvider({ storage = window.localStorage, tocador = tocadorPadrao(), children }) {
  const { timers, ouvirAvisos } = useTimers()
  const [som, setSom] = useState(() => carregarSom(storage))
  const estado = timers.ativa === null ? null : timerDe(timers, timers.ativa)
  const emFoco = estado !== null && estado.rodando && estado.periodo === 'foco'
  const tocando = emFoco && temSom(som)

  const mudarSom = useCallback(
    (parte) => {
      const novo = normalizarSom({ ...som, ...parte })
      setSom(novo)
      salvarSom(storage, novo)
    },
    [som, storage],
  )

  useOutraAba(storage, 'som', (valor) => setSom(normalizarSom(valor)))

  useEffect(() => tocador.mudarVolume(som.volume), [tocador, som.volume])

  useEffect(() => ouvirAvisos(() => tocador.abaixar()), [tocador, ouvirAvisos])

  useEffect(() => {
    if (tocando) tocador.tocar(som.tipo)
    else tocador.parar()
  }, [tocador, tocando, som.tipo])

  useEffect(() => () => tocador.parar(), [tocador])

  // O navegador bloqueia som antes do primeiro toque, e o celular pode interrompê-lo
  useEffect(() => {
    if (!tocando) return undefined
    const acordar = () => tocador.acordar()
    const aoVoltar = () => document.visibilityState === 'visible' && tocador.acordar()
    GESTOS.forEach((gesto) => window.addEventListener(gesto, acordar))
    document.addEventListener('visibilitychange', aoVoltar)
    return () => {
      GESTOS.forEach((gesto) => window.removeEventListener(gesto, acordar))
      document.removeEventListener('visibilitychange', aoVoltar)
    }
  }, [tocador, tocando])

  const value = useMemo(() => ({ som, mudarSom }), [som, mudarSom])

  return <SomContext.Provider value={value}>{children}</SomContext.Provider>
}
