import { useEffect, useReducer } from "react";
import Tasks from "./components/Tasks.jsx";
import AddTask from "./components/AddTask.jsx";
import { v4 } from 'uuid';
import Title from "./components/Title.jsx";
import { loadTasks, saveTasks } from "./tasks/storage.js";
import { tasksReducer } from "./tasks/tasksReducer.js";

const agoraIso = () => new Date().toISOString();

function App(){
  const [tasks, dispatch] = useReducer(tasksReducer, window.localStorage, (storage) =>
    loadTasks(storage, agoraIso()),
  );

  useEffect(() => {
    saveTasks(window.localStorage, tasks);
  }, [tasks]);

  function onTaskClick(taskId){
    dispatch({ type: 'toggle', id: taskId, now: agoraIso() });
  }

  function onDeleteTaskClick(taskId){
    dispatch({ type: 'remove', id: taskId });
  }

  function onTaskSubmit(title, description){
    dispatch({ type: 'add', title, description, now: agoraIso(), id: v4() });
  }

  return (
    <div className="min-h-screen bg-slate-500 flex justify-center p-6">
      <div className="w-full max-w-[500px] space-y-4">
        <Title>Gerenciador de Tarefas</Title>
        <AddTask onTaskSubmit={onTaskSubmit} />
        <Tasks tasks={tasks}
          onTaskClick={onTaskClick}
          onDeleteTaskClick={onDeleteTaskClick}
          />
      </div>
    </div>
  );
}

export default App;
