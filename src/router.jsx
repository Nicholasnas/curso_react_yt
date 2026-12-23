import AboutPage from './pages/AboutPage'
import HomePage from './pages/HomePage'
import SummaryPage from './pages/SummaryPage'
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
    path: '/resumo',
    element: <SummaryPage />,
  },
  {
    path: '/sobre',
    element: <AboutPage />,
  },
]
