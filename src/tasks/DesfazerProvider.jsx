import { useEffect, useState } from 'react'
import PerguntaDeRevisao from '../components/PerguntaDeRevisao'
import { anoSeDiferente, diaLocal, mesEDia, somarDias } from '../lib/datas'
import { useTimers } from '../pomodoro/usePomodoro'
import { DesfazerContext } from './desfazerContexto'
import { naSecao } from './planejar'
import { opcoesDeRevisao } from './revisao'
import { useTasks } from './TasksContext'

const TEMPO_PARA_DESFAZER_MS = 8_000

function quandoSera(dias) {
  if (dias === 1) return 'tomorrow'
  const hoje = diaLocal(Date.now())
  const dia = somarDias(hoje, dias)
  return `${mesEDia(dia)}${anoSeDiferente(dia, hoje)}`
}

export function DesfazerProvider({ children }) {
  const {
    tasks,
    getTask,
    removeTask,
    restoreTask,
    planTask,
    unplanTask,
    addReview,
    estudoConcluido,
    fecharEstudoConcluido,
  } = useTasks()
  const { guardar, devolver } = useTimers()
  const [aviso, setAviso] = useState(null)

  useEffect(() => {
    if (aviso === null) return undefined
    const id = setTimeout(() => setAviso(null), TEMPO_PARA_DESFAZER_MS)
    return () => clearTimeout(id)
  }, [aviso])

  const oferecerDesfazer = (texto, desfazer) => setAviso({ texto, desfazer })

  function excluir(id) {
    const index = tasks.findIndex((task) => task.id === id)
    if (index === -1) return
    const task = tasks[index]
    const timer = guardar(id)
    oferecerDesfazer('Task deleted', () => {
      restoreTask(task, index)
      devolver(id, timer)
    })
    removeTask(id)
  }

  function planejar(id, secao, vizinhos) {
    const index = tasks.findIndex((task) => task.id === id)
    if (index === -1) return
    const task = tasks[index]
    const adiada = naSecao(task, secao, diaLocal(Date.now())).dueDate !== task.dueDate
    if (adiada) oferecerDesfazer('Moved to tomorrow', () => unplanTask(task, index))
    planTask(id, secao, vizinhos)
  }

  const estudada = estudoConcluido === null ? undefined : getTask(estudoConcluido)
  const revisoes = estudada?.iscompleted ? opcoesDeRevisao(estudada) : []

  function revisar(dias) {
    const id = addReview(estudada.id, dias)
    fecharEstudoConcluido()
    oferecerDesfazer(`Review set for ${quandoSera(dias)}`, () => removeTask(id))
  }

  function desfazer() {
    aviso.desfazer()
    setAviso(null)
  }

  return (
    <DesfazerContext.Provider value={{ excluir, planejar, oferecerDesfazer }}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-3 top-3 z-30 flex flex-col items-center gap-2">
        {aviso && (
          <div className="pointer-events-auto flex items-center gap-4 rounded-2xl bg-painel py-2 pl-4 pr-2 text-sm text-painel-texto shadow-xl">
            <span>{aviso.texto}</span>
            <button
              type="button"
              onClick={desfazer}
              className="min-h-10 rounded-xl bg-painel-texto px-4 font-semibold text-painel transition-colors hover:bg-painel-fraco focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-painel-texto"
            >
              Undo
            </button>
          </div>
        )}
        {revisoes.length > 0 && (
          <PerguntaDeRevisao
            key={estudada.id}
            opcoes={revisoes}
            onEscolher={revisar}
            onFechar={fecharEstudoConcluido}
          />
        )}
      </div>
    </DesfazerContext.Provider>
  )
}
