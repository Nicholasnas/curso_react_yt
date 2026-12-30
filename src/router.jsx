import AboutPage from './pages/AboutPage'
import CalendarPage from './pages/CalendarPage'
import GoalPage from './pages/GoalPage'
import GoalsPage from './pages/GoalsPage'
import HomePage from './pages/HomePage'
import ReviewPage from './pages/ReviewPage'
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
    path: '/goals',
    element: <GoalsPage />,
  },
  {
    path: '/goals/calendar',
    element: <CalendarPage />,
  },
  {
    path: '/goals/:id',
    element: <GoalPage />,
  },
  {
    path: '/review/:assunto?',
    element: <ReviewPage />,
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
