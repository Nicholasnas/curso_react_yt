import AboutPage from './pages/AboutPage'
import HomePage from './pages/HomePage'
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
    path: '/sobre',
    element: <AboutPage />,
  },
]
