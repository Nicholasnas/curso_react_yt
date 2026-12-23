import { useState } from "react";
import SortableList from "./SortableList";
import TaskCard from "./TaskCard";
import { FOLHA } from "./folha";
import { useAgora } from "../hooks/useAgora";
import { diaLocal } from "../lib/datas";
import { concluidaAntesDe, concluidasPorDia, estaEmHoje, progressoDeHoje, seloDeHoje } from "../tasks/hoje";

function Tasks({ tasks, andamentoDe, onTaskClick, onMove, onToday }) {
  const agora = useAgora();
  const [verConcluidas, setVerConcluidas] = useState(false);

  if (tasks.length === 0) {
    return (
      <p className={`${FOLHA} p-6 text-center text-tinta-fraca`}>No tasks yet. Add your first one above!</p>
    );
  }

  const hoje = diaLocal(agora);
  const deHoje = tasks.filter((task) => estaEmHoje(task, hoje));
  const antigas = tasks.filter((task) => concluidaAntesDe(task, hoje));
  const outras = tasks.filter((task) => !estaEmHoje(task, hoje) && !concluidaAntesDe(task, hoje));
  const temOutrasAbertas = outras.some((task) => !task.iscompleted);

  function cartao(task) {
    return (
      <TaskCard
        task={task}
        agora={agora}
        hoje={hoje}
        andamento={andamentoDe(task.id)}
        selo={seloDeHoje(task, hoje)}
        onToggle={onTaskClick}
        onToday={onToday}
      />
    );
  }

  function lista(itens) {
    const posicao = (indice) => tasks.findIndex((task) => task.id === itens[indice].id);
    return (
      <SortableList
        items={itens}
        getLabel={(task) => task.title}
        onMove={(from, to) => onMove(posicao(from), posicao(to))}
        className={`${FOLHA} px-1 py-1`}
        renderItem={cartao}
      />
    );
  }

  return (
    <div className="space-y-5">
      {(deHoje.length > 0 || temOutrasAbertas) && (
        <section aria-labelledby="hoje" className="space-y-2">
          <div className="flex items-baseline justify-between gap-3 px-1">
            <h2 id="hoje" className="text-lg font-semibold">
              Today
            </h2>
            {deHoje.length > 0 && <p className="text-sm text-tinta-fraca">{progressoDeHoje(deHoje)}</p>}
          </div>
          {deHoje.length > 0 ? (
            lista(deHoje)
          ) : (
            <p className="px-1 text-sm text-tinta-fraca">Tap the sun on a task to do it today.</p>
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
        <details onToggle={(evento) => setVerConcluidas(evento.currentTarget.open)}>
          <summary className="cursor-pointer rounded-lg px-1 py-2 font-medium text-tinta-fraca focus-visible:outline focus-visible:outline-2 focus-visible:outline-tinta">
            Completed ({antigas.length})
          </summary>
          {verConcluidas && (
            <div className="space-y-4 pt-1">
              {concluidasPorDia(antigas, hoje).map(({ rotulo, itens }) => (
                <section key={rotulo} aria-label={rotulo} className="space-y-2">
                  <h3 className="px-1 text-sm font-medium text-tinta-fraca">{rotulo}</h3>
                  <ul className={`${FOLHA} px-1 py-1`}>
                    {itens.map((task) => (
                      <li key={task.id} className="flex items-center">
                        {cartao(task)}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </details>
      )}
    </div>
  );
}

export default Tasks;
