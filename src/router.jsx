import HomePage from './pages/HomePage'
import SettingsPage from './pages/SettingsPage'
import TaskPage from './pages/TaskPage'

export const routes = [
  {
    path: '/',
    element: <HomePage />,
  },
  {
    path: '/task/:id',
    element: <TaskPage />,
  },
  {
    path: '/configuracoes',
    element: <SettingsPage />,
  },
]
