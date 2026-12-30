import AboutPage from './pages/AboutPage'
import CalendarPage from './pages/CalendarPage'
import CardsPage from './pages/CardsPage'
import GoalPage from './pages/GoalPage'
import GoalsPage from './pages/GoalsPage'
import HomePage from './pages/HomePage'
import PathPage from './pages/PathPage'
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
    path: '/cards',
    element: <CardsPage />,
  },
  {
    path: '/review/path/:trilhaId',
    element: <PathPage />,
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
