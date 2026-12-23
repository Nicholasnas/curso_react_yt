import { StrictMode } from 'react'
import { render } from '@testing-library/react'
import { PomodoroProvider } from '@/pomodoro/PomodoroProvider'
import { TasksProvider, useTasks } from '@/tasks/TasksContext'

export function renderComTimer(Componente, tarefa, alertas) {
  localStorage.clear()
  localStorage.setItem('tasks', JSON.stringify([tarefa]))
  const ComTarefa = () => <Componente task={useTasks().getTask(tarefa.id)} />
  return render(
    <StrictMode>
      <TasksProvider>
        <PomodoroProvider alertas={alertas}>
          <ComTarefa />
        </PomodoroProvider>
      </TasksProvider>
    </StrictMode>,
  )
}
