import Tasks from "../components/Tasks.jsx";
import AddTask from "../components/AddTask.jsx";
import EmAndamento from "../components/EmAndamento.jsx";
import MenuConfiguracoes from "../components/MenuConfiguracoes.jsx";
import Title from "../components/Title.jsx";
import { useAgora } from "../hooks/useAgora.js";
import { diaDaSemanaEData, diaLocal } from "../lib/datas.js";
import { timerDe } from "../pomodoro/timers.js";
import { useTimers } from "../pomodoro/usePomodoro.js";
import { useAcoesComDesfazer } from "../tasks/desfazerContexto.js";
import { useTasks } from "../tasks/TasksContext.jsx";

function HomePage(){
  const { tasks, getTask, addTask, toggleTask } = useTasks();
  const { planejar } = useAcoesComDesfazer();
  const { timers } = useTimers();
  const hoje = diaLocal(useAgora());
  const emAndamento = timers.ativa === null ? undefined : getTask(timers.ativa);

  function andamentoDe(id) {
    if (id !== emAndamento?.id) return null;
    return timerDe(timers, id).rodando ? "rodando" : "pausada";
  }

  return (
    <div
      className={`grid min-h-screen grid-cols-[minmax(0,500px)] content-start items-start justify-center gap-4 px-4 pt-5 sm:px-6 lg:grid-cols-[minmax(0,1fr)_500px_minmax(0,1fr)] lg:pb-8 ${
        emAndamento ? "pb-60" : "pb-8"
      }`}
    >
      <div className="space-y-5 lg:col-start-2">
        <header className="flex items-center justify-between gap-3">
          <Title>{diaDaSemanaEData(hoje)}</Title>
          <MenuConfiguracoes />
        </header>
        <AddTask hoje={hoje} onTaskSubmit={addTask} />
        <Tasks tasks={tasks}
          andamentoDe={andamentoDe}
          onTaskClick={toggleTask}
          onPlan={planejar}
          />
      </div>
      {emAndamento && <EmAndamento task={emAndamento} />}
    </div>
  );
}

export default HomePage;
