import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { createBrowserRouter, RouterProvider} from 'react-router-dom';
import { routes } from './router.jsx';
import { TasksProvider } from './tasks/TasksContext.jsx';
import { PomodoroProvider } from './pomodoro/PomodoroProvider.jsx';

const router = createBrowserRouter(routes);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <TasksProvider>
      <PomodoroProvider>
        <RouterProvider router={router} />
      </PomodoroProvider>
    </TasksProvider>
  </StrictMode>,
)
