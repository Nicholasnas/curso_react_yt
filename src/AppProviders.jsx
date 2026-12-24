import AvisoNaoSalvo from './components/AvisoNaoSalvo'
import AvisoNovaVersao from './components/AvisoNovaVersao'
import { PomodoroProvider } from './pomodoro/PomodoroProvider'
import { SomProvider } from './sons/SomProvider'
import { DesfazerProvider } from './tasks/DesfazerProvider'
import { TasksProvider } from './tasks/TasksContext'

export function AppProviders({ storage, alertas, tocador, children }) {
  return (
    <TasksProvider storage={storage}>
      <PomodoroProvider storage={storage} alertas={alertas}>
        <SomProvider storage={storage} tocador={tocador}>
          <AvisoNaoSalvo />
          <AvisoNovaVersao />
          <DesfazerProvider>{children}</DesfazerProvider>
        </SomProvider>
      </PomodoroProvider>
    </TasksProvider>
  )
}
