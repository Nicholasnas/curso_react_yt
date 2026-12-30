import AvisoNaoSalvo from './components/AvisoNaoSalvo'
import AvisoNovaVersao from './components/AvisoNovaVersao'
import { MetasProvider } from './metas/MetasProvider'
import { PomodoroProvider } from './pomodoro/PomodoroProvider'
import { SomProvider } from './sons/SomProvider'
import { DesfazerProvider } from './tasks/DesfazerProvider'
import { TasksProvider } from './tasks/TasksContext'
import { TemaProvider } from './tema/TemaProvider'

export function AppProviders({ storage, alertas, tocador, children }) {
  return (
    <TemaProvider storage={storage}>
      <TasksProvider storage={storage}>
        <MetasProvider storage={storage}>
          <PomodoroProvider storage={storage} alertas={alertas}>
            <SomProvider storage={storage} tocador={tocador}>
              <AvisoNaoSalvo />
              <AvisoNovaVersao />
              <DesfazerProvider>{children}</DesfazerProvider>
            </SomProvider>
          </PomodoroProvider>
        </MetasProvider>
      </TasksProvider>
    </TemaProvider>
  )
}
