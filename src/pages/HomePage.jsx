import Tasks from "../components/Tasks.jsx";
import AddTask from "../components/AddTask.jsx";
import Title from "../components/Title.jsx";
import { useTasks } from "../tasks/TasksContext.jsx";

function HomePage(){
  const { tasks, addTask, toggleTask, removeTask, moveTask } = useTasks();

  return (
    <div className="min-h-screen bg-slate-500 flex justify-center p-6">
      <div className="w-full max-w-[500px] space-y-4">
        <Title>Gerenciador de Tarefas</Title>
        <AddTask onTaskSubmit={addTask} />
        <Tasks tasks={tasks}
          onTaskClick={toggleTask}
          onDeleteTaskClick={removeTask}
          onMove={moveTask}
          />
      </div>
    </div>
  );
}

export default HomePage;
