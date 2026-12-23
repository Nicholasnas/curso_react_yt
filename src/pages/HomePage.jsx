import Tasks from "../components/Tasks.jsx";
import AddTask from "../components/AddTask.jsx";
import EmAndamento from "../components/EmAndamento.jsx";
import MenuConfiguracoes from "../components/MenuConfiguracoes.jsx";
import Title from "../components/Title.jsx";
import { timerDe } from "../pomodoro/timers.js";
import { useTimers } from "../pomodoro/usePomodoro.js";
import { useExcluirTarefa } from "../tasks/desfazerContexto.js";
import { useTasks } from "../tasks/TasksContext.jsx";

function HomePage(){
  const { tasks, getTask, addTask, toggleTask, moveTask, setToday } = useTasks();
  const { timers } = useTimers();
  const excluirTarefa = useExcluirTarefa();
  const emAndamento = timers.ativa === null ? undefined : getTask(timers.ativa);

  function andamentoDe(id) {
    if (id !== emAndamento?.id) return null;
    return timerDe(timers, id).rodando ? "rodando" : "pausada";
  }

  return (
    <div
      className={`relative grid min-h-screen grid-cols-[minmax(0,500px)] content-start items-start justify-center gap-4 bg-slate-500 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_500px_1fr] lg:pb-6 ${
        emAndamento ? "pb-60" : ""
      }`}
    >
      <MenuConfiguracoes />
      <div className="space-y-4 lg:col-start-2">
        <Title>Gerenciador de Tarefas</Title>
        <AddTask onTaskSubmit={addTask} />
        <Tasks tasks={tasks}
          andamentoDe={andamentoDe}
          onTaskClick={toggleTask}
          onDeleteTaskClick={excluirTarefa}
          onMove={moveTask}
          onToday={setToday}
          />
      </div>
      {emAndamento && <EmAndamento task={emAndamento} />}
    </div>
  );
}

export default HomePage;
