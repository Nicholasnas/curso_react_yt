import { useEffect, useState } from 'react'
import { useTimers } from '../pomodoro/usePomodoro'
import { DesfazerContext } from './desfazerContexto'
import { useTasks } from './TasksContext'

const TEMPO_PARA_DESFAZER_MS = 8_000

export function DesfazerProvider({ children }) {
  const { tasks, removeTask, restoreTask } = useTasks()
  const { guardar, devolver } = useTimers()
  const [excluida, setExcluida] = useState(null)

  useEffect(() => {
    if (excluida === null) return undefined
    const id = setTimeout(() => setExcluida(null), TEMPO_PARA_DESFAZER_MS)
    return () => clearTimeout(id)
  }, [excluida])

  function excluir(id) {
    const index = tasks.findIndex((task) => task.id === id)
    if (index === -1) return
    setExcluida({ task: tasks[index], index, timer: guardar(id) })
    removeTask(id)
  }

  function desfazer() {
    restoreTask(excluida.task, excluida.index)
    devolver(excluida.task.id, excluida.timer)
    setExcluida(null)
  }

  return (
    <DesfazerContext.Provider value={excluir}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-3 top-3 z-30 flex justify-center">
        {excluida && (
          <div className="pointer-events-auto flex items-center gap-4 rounded-lg bg-slate-900 py-2 pl-4 pr-2 text-sm text-white shadow-xl ring-1 ring-white/20">
            <span>Tarefa excluída</span>
            <button
              type="button"
              onClick={desfazer}
              className="rounded-md bg-white px-3 py-1.5 font-semibold text-slate-900 transition-colors hover:bg-slate-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Desfazer
            </button>
          </div>
        )}
      </div>
    </DesfazerContext.Provider>
  )
}
