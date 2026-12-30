import { useEffect, useMemo, useReducer, useState } from 'react'
import { useAgora } from '../hooks/useAgora'
import { useOutraAba } from '../hooks/useOutraAba'
import { diaLocal } from '../lib/datas'
import { useTasks } from '../tasks/TasksContext'
import { acompanharTarefas, idDaTarefa } from './ligacao'
import { MetasContext } from './metasContexto'
import { metasReducer } from './metasReducer'
import { criarMeta, criarModulos, normalizarMetas } from './model'
import { esperaODia, etapasDoDia, proximaEtapa } from './ritmo'
import { carregarMetas, salvarMetas } from './storage'

const agoraIso = () => new Date().toISOString()
const diaDeHoje = () => diaLocal(Date.now())

export function MetasProvider({ storage = window.localStorage, children }) {
  const { tasks, getTask, toggleTask, placeSteps } = useTasks()
  const [inicial] = useState(() => carregarMetas(storage))
  const [metas, dispatch] = useReducer(metasReducer, inicial.metas)
  const [naoSalvo, setNaoSalvo] = useState(false)
  const hoje = diaLocal(useAgora())

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- o resultado só existe depois de gravar no navegador
    setNaoSalvo(!salvarMetas(storage, metas))
  }, [storage, metas])

  useOutraAba(storage, 'metas', (valor) => {
    if (Array.isArray(valor)) dispatch({ type: 'sync', metas: normalizarMetas(valor) })
  })

  useEffect(() => {
    if (acompanharTarefas(metas, tasks) !== metas) {
      dispatch({ type: 'acompanhar', tasks })
      return
    }
    const doDia = metas.filter((meta) => esperaODia(meta, hoje))
    if (doDia.length === 0) return
    placeSteps(doDia.flatMap((meta) => etapasDoDia(meta, tasks, hoje)))
    dispatch({ type: 'marcarDia', ids: doDia.map(({ id }) => id), hoje })
  }, [metas, tasks, hoje, placeSteps])

  const value = useMemo(
    () => ({
      metas,
      naoSalvo,
      corrompidas: inicial.corrompidas,
      criar(dados) {
        const meta = criarMeta({ ...dados, hoje: diaDeHoje(), agora: agoraIso() })
        dispatch({ type: 'criar', meta })
        return meta.id
      },
      editar(id, { nome, periodo, ritmo }) {
        dispatch({ type: 'renomear', id, nome })
        if (periodo !== undefined) dispatch({ type: 'trocarPeriodo', id, ...periodo, hoje: diaDeHoje() })
        if (ritmo !== undefined) dispatch({ type: 'trocarRitmo', id, ritmo })
      },
      pausar: (id, pausada) => dispatch({ type: 'pausar', id, pausada }),
      concluir: (id) => dispatch({ type: 'concluir', id, agora: agoraIso() }),
      reabrir: (id) => dispatch({ type: 'reabrir', id }),
      excluir: (id) => dispatch({ type: 'excluir', id }),
      devolver: (meta, index) => dispatch({ type: 'devolver', meta, index }),
      importar: (importadas, modo) => dispatch({ type: 'importar', metas: importadas, modo }),
      acrescentar: (id, modulos) => dispatch({ type: 'acrescentar', id, modulos: criarModulos(modulos) }),
      trocarModulos: (id, modulos) => dispatch({ type: 'trocarModulos', id, modulos }),
      renomearModulo: (id, moduloId, nome) => dispatch({ type: 'renomearModulo', id, moduloId, nome }),
      moverModulo: (id, from, to) => dispatch({ type: 'moverModulo', id, from, to }),
      removerModulo: (id, moduloId) => dispatch({ type: 'removerModulo', id, moduloId }),
      renomearEtapa: (id, etapaId, titulo) => dispatch({ type: 'renomearEtapa', id, etapaId, titulo }),
      moverEtapa: (id, moduloId, from, to) => dispatch({ type: 'moverEtapa', id, moduloId, from, to }),
      removerEtapa: (id, etapaId) => dispatch({ type: 'removerEtapa', id, etapaId }),
      marcarEtapa(id, etapaId, feita) {
        // As duas mudam juntas. Esperar a tarefa chegar à meta faria a caixa piscar
        const task = getTask(idDaTarefa(etapaId))
        dispatch({ type: 'marcarEtapa', id, etapaId, dia: feita ? diaDeHoje() : null })
        if (task !== undefined && task.iscompleted !== feita) toggleTask(task.id)
      },
      trazerMaisUma(meta) {
        const etapa = proximaEtapa(meta, tasks, diaDeHoje())
        if (etapa !== undefined) placeSteps([etapa])
      },
    }),
    [metas, naoSalvo, inicial, tasks, getTask, toggleTask, placeSteps],
  )

  return <MetasContext.Provider value={value}>{children}</MetasContext.Provider>
}
