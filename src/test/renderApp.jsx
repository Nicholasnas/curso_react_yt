import { render } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router-dom'
import { routes } from '../router'
import { TasksProvider } from '../tasks/TasksContext'

export function renderApp(caminho = '/', storage = window.localStorage) {
  const router = createMemoryRouter(routes, { initialEntries: [caminho] })
  const resultado = render(
    <TasksProvider storage={storage}>
      <RouterProvider router={router} />
    </TasksProvider>,
  )
  return { ...resultado, router }
}
