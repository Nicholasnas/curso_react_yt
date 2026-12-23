import { useNavigate } from "react-router-dom";
import SortableList from "./SortableList";
import TaskCard from "./TaskCard";
import { useAgora } from "../hooks/useAgora";
import { diaLocal } from "../lib/datas";
import { LIMITE_DE_HOJE, concluidaAntesDe, estaEmHoje, seloDeHoje } from "../tasks/hoje";

function Tasks({ tasks, andamentoDe, onTaskClick, onDeleteTaskClick, onMove, onToday }) {
  const navigate = useNavigate();
  const agora = useAgora();

  function onSeeDetailsClick(task) {
    navigate(`/task/${encodeURIComponent(task.id)}`);
  }

  if (tasks.length === 0) {
    return (
      <div className="p-6 bg-white/90 rounded-xl shadow-sm text-center text-slate-500">
        Nenhuma tarefa ainda. Adicione a primeira acima!
      </div>
    );
  }

  const completed = tasks.filter((task) => task.iscompleted).length;
  const hoje = diaLocal(agora);
  const deHoje = tasks.filter((task) => estaEmHoje(task, hoje));
  const antigas = tasks.filter((task) => concluidaAntesDe(task, hoje));
  const outras = tasks.filter((task) => !estaEmHoje(task, hoje) && !concluidaAntesDe(task, hoje));
  const abertasHoje = deHoje.filter((task) => !task.iscompleted).length;
  const temOutrasAbertas = outras.some((task) => !task.iscompleted);

  function lista(itens) {
    const posicao = (indice) => tasks.findIndex((task) => task.id === itens[indice].id);
    return (
      <SortableList
        items={itens}
        getLabel={(task) => task.title}
        onMove={(from, to) => onMove(posicao(from), posicao(to))}
        className="space-y-2"
        renderItem={(task) => (
          <TaskCard
            task={task}
            agora={agora}
            hoje={hoje}
            andamento={andamentoDe(task.id)}
            selo={seloDeHoje(task, hoje)}
            onToggle={onTaskClick}
            onSeeDetails={onSeeDetailsClick}
            onDelete={onDeleteTaskClick}
            onToday={onToday}
          />
        )}
      />
    );
  }

  return (
    <div className="space-y-5 px-2 py-4 sm:p-4 bg-white/90 rounded-xl shadow-sm">
      <p className="px-2 text-sm text-slate-500">
        {completed} de {tasks.length} concluída(s)
      </p>

      {(deHoje.length > 0 || temOutrasAbertas) && (
        <section aria-labelledby="hoje" className="space-y-2">
          <h2 id="hoje" className="px-2 font-semibold text-slate-700">
            Hoje
          </h2>
          {abertasHoje > LIMITE_DE_HOJE && (
            <p className="px-2 text-sm text-amber-800">
              Dia cheio: {abertasHoje} tarefas. Com até {LIMITE_DE_HOJE} fica mais fácil focar.
            </p>
          )}
          {deHoje.length > 0 ? (
            lista(deHoje)
          ) : (
            <p className="px-2 text-sm text-slate-500">Escolha até {LIMITE_DE_HOJE} tarefas para focar hoje.</p>
          )}
        </section>
      )}

      {outras.length > 0 && (
        <section aria-labelledby="outras" className="space-y-2">
          <h2 id="outras" className="px-2 font-semibold text-slate-700">
            {temOutrasAbertas ? "Depois" : "Feitas hoje"}
          </h2>
          {lista(outras)}
        </section>
      )}

      {antigas.length > 0 && (
        <details className="space-y-2">
          <summary className="cursor-pointer px-2 text-sm font-medium text-slate-600">
            Concluídas ({antigas.length})
          </summary>
          {lista(antigas)}
        </details>
      )}
    </div>
  );
}

export default Tasks;
