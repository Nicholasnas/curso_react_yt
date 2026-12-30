import Tasks from "../components/Tasks.jsx";
import AddTask from "../components/AddTask.jsx";
import EmAndamento from "../components/EmAndamento.jsx";
import BarraDoApp from "../components/BarraDoApp.jsx";
import Title from "../components/Title.jsx";
import { useCartoesDoDia } from "../cards/useCartoesDoDia.js";
import { REVISAO } from "../focos/revisao.js";
import { useAgora } from "../hooks/useAgora.js";
import { diaDaSemanaEData, diaLocal } from "../lib/datas.js";
import { metaDaEtapa } from "../metas/ligacao.js";
import { useMetas } from "../metas/metasContexto.js";
import { timerDe } from "../pomodoro/timers.js";
import { useTimers } from "../pomodoro/usePomodoro.js";
import { useAcoesComDesfazer } from "../tasks/desfazerContexto.js";
import { useTasks } from "../tasks/TasksContext.jsx";

function HomePage(){
  const { tasks, getTask, addTask, toggleTask } = useTasks();
  const { planejar } = useAcoesComDesfazer();
  const { timers } = useTimers();
  const { metas } = useMetas();
  const hoje = diaLocal(useAgora());
  const emAndamento = timers.ativa === REVISAO.id ? REVISAO : getTask(timers.ativa);
  const paraRevisar = useCartoesDoDia(hoje);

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
        <BarraDoApp />
        <Title>{diaDaSemanaEData(hoje)}</Title>
        <AddTask hoje={hoje} onTaskSubmit={addTask} />
        <Tasks tasks={tasks}
          paraRevisar={paraRevisar}
          andamentoDe={andamentoDe}
          metaDe={({ stepId }) => metaDaEtapa(metas, stepId)?.nome}
          onTaskClick={toggleTask}
          onPlan={planejar}
          />
      </div>
      {emAndamento && <EmAndamento task={emAndamento} />}
    </div>
  );
}

export default HomePage;
