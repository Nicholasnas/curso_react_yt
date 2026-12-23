import { Link } from "react-router-dom";
import { SettingsIcon } from "lucide-react";
import Tasks from "../components/Tasks.jsx";
import AddTask from "../components/AddTask.jsx";
import EmAndamento from "../components/EmAndamento.jsx";
import Title from "../components/Title.jsx";
import { timerDe } from "../pomodoro/timers.js";
import { useTimers } from "../pomodoro/usePomodoro.js";
import { useExcluirTarefa } from "../tasks/desfazerContexto.js";
import { useTasks } from "../tasks/TasksContext.jsx";

function HomePage(){
  const { tasks, getTask, addTask, toggleTask, moveTask } = useTasks();
  const { timers } = useTimers();
  const excluirTarefa = useExcluirTarefa();
  const emAndamento = timers.ativa === null ? undefined : getTask(timers.ativa);

  function andamentoDe(id) {
    if (id !== emAndamento?.id) return null;
    return timerDe(timers, id).rodando ? "rodando" : "pausada";
  }

  return (
    <div
      className={`relative grid min-h-screen grid-cols-[minmax(0,500px)] content-start items-start justify-center gap-4 bg-slate-500 p-6 lg:grid-cols-[1fr_500px_1fr] lg:pb-6 ${
        emAndamento ? "pb-48" : ""
      }`}
    >
      <Link
        to="/configuracoes"
        aria-label="Configurações"
        title="Configurações"
        className="absolute left-4 top-6 rounded-md p-1 text-slate-100 transition-colors hover:bg-slate-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
      >
        <SettingsIcon aria-hidden="true" />
      </Link>
      <div className="space-y-4 lg:col-start-2">
        <Title>Gerenciador de Tarefas</Title>
        <AddTask onTaskSubmit={addTask} />
        <Tasks tasks={tasks}
          andamentoDe={andamentoDe}
          onTaskClick={toggleTask}
          onDeleteTaskClick={excluirTarefa}
          onMove={moveTask}
          />
      </div>
      {emAndamento && <EmAndamento task={emAndamento} />}
    </div>
  );
}

export default HomePage;
