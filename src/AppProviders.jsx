import AvisoNaoSalvo from './components/AvisoNaoSalvo'
import AvisoNovaVersao from './components/AvisoNovaVersao'
import { PomodoroProvider } from './pomodoro/PomodoroProvider'
import { DesfazerProvider } from './tasks/DesfazerProvider'
import { TasksProvider } from './tasks/TasksContext'

export function AppProviders({ storage, alertas, children }) {
  return (
    <TasksProvider storage={storage}>
      <PomodoroProvider storage={storage} alertas={alertas}>
        <AvisoNaoSalvo />
        <AvisoNovaVersao />
        <DesfazerProvider>{children}</DesfazerProvider>
      </PomodoroProvider>
    </TasksProvider>
  )
}
