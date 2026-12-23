import SortableList from "./SortableList";
import TaskCard from "./TaskCard";
import { FOLHA } from "./folha";
import { useAgora } from "../hooks/useAgora";
import { diaLocal } from "../lib/datas";
import { LIMITE_DE_HOJE, concluidaAntesDe, estaEmHoje, seloDeHoje } from "../tasks/hoje";

function Tasks({ tasks, andamentoDe, onTaskClick, onMove, onToday }) {
  const agora = useAgora();

  if (tasks.length === 0) {
    return (
      <p className={`${FOLHA} p-6 text-center text-tinta-fraca`}>No tasks yet. Add your first one above!</p>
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
        className={`${FOLHA} px-1 py-1`}
        renderItem={(task) => (
          <TaskCard
            task={task}
            agora={agora}
            hoje={hoje}
            andamento={andamentoDe(task.id)}
            selo={seloDeHoje(task, hoje)}
            onToggle={onTaskClick}
            onToday={onToday}
          />
        )}
      />
    );
  }

  return (
    <div className="space-y-5">
      <p className="px-1 text-sm text-tinta-fraca">
        {completed} of {tasks.length} completed
      </p>

      {(deHoje.length > 0 || temOutrasAbertas) && (
        <section aria-labelledby="hoje" className="space-y-2">
          <h2 id="hoje" className="px-1 text-lg font-semibold">
            Today
          </h2>
          {abertasHoje > LIMITE_DE_HOJE && (
            <p className="px-1 text-sm text-tinta-fraca">
              Busy day: {abertasHoje} tasks. It is easier to focus with up to {LIMITE_DE_HOJE}.
            </p>
          )}
          {deHoje.length > 0 ? (
            lista(deHoje)
          ) : (
            <p className="px-1 text-sm text-tinta-fraca">Choose up to {LIMITE_DE_HOJE} tasks to focus on today.</p>
          )}
        </section>
      )}

      {outras.length > 0 && (
        <section aria-labelledby="outras" className="space-y-2">
          <h2 id="outras" className="px-1 text-lg font-semibold">
            {temOutrasAbertas ? "Later" : "Done today"}
          </h2>
          {lista(outras)}
        </section>
      )}

      {antigas.length > 0 && (
        <details className="space-y-2">
          <summary className="cursor-pointer rounded-lg px-1 py-2 font-medium text-tinta-fraca focus-visible:outline focus-visible:outline-2 focus-visible:outline-tinta">
            Completed ({antigas.length})
          </summary>
          {lista(antigas)}
        </details>
      )}
    </div>
  );
}

export default Tasks;
