import { StrictMode } from 'react'
import { render } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router-dom'
import { PomodoroProvider } from '@/pomodoro/PomodoroProvider'
import { routes } from '@/router'
import { TasksProvider } from '@/tasks/TasksContext'

export function renderApp(caminho = '/', { storage = window.localStorage, alertas } = {}) {
  const router = createMemoryRouter(routes, { initialEntries: [caminho] })
  const resultado = render(
    <StrictMode>
      <TasksProvider storage={storage}>
        <PomodoroProvider storage={storage} alertas={alertas}>
          <RouterProvider router={router} />
        </PomodoroProvider>
      </TasksProvider>
    </StrictMode>,
  )
  return { ...resultado, router }
}
