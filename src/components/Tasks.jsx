import { useState } from "react";
import { DndContext, DragOverlay } from "@dnd-kit/core";
import { GripVerticalIcon } from "lucide-react";
import SecaoDoDia from "./SecaoDoDia";
import LinhaDaRevisao from "./review/LinhaDaRevisao";
import TaskCard from "./TaskCard";
import { colisaoEntreSecoes, coordenadasEntreSecoes, destinoDoArraste, useSensoresDeArraste } from "./arraste";
import { BOTAO_DE_ICONE, FOLHA } from "./folha";
import { useAgora } from "../hooks/useAgora";
import { diaLocal } from "../lib/datas";
import { concluidaAntesDe, concluidasPorDia, estaEmHoje, progressoDeHoje, seloDeHoje } from "../tasks/hoje";

const mesmoAlvo = (a, b) => a?.secao === b?.secao && a?.antesDe === b?.antesDe && a?.depoisDe === b?.depoisDe;

function Tasks({ tasks, paraRevisar = 0, andamentoDe, metaDe, onTaskClick, onPlan }) {
  const agora = useAgora();
  const sensors = useSensoresDeArraste(coordenadasEntreSecoes);
  const [verConcluidas, setVerConcluidas] = useState(false);
  const [arrastada, setArrastada] = useState(null);
  const [alvo, setAlvo] = useState(null);

  const revisao = paraRevisar > 0 && <LinhaDaRevisao total={paraRevisar} />;

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col gap-5">
        <p className={`${FOLHA} p-6 text-center text-tinta-fraca`}>No tasks yet. Add your first one above!</p>
        {revisao && (
          <section aria-labelledby="hoje" className="space-y-2">
            <h2 id="hoje" className="px-1 text-lg font-semibold">
              Today
            </h2>
            {revisao}
          </section>
        )}
      </div>
    );
  }

  const hoje = diaLocal(agora);
  const deHoje = tasks.filter((task) => estaEmHoje(task, hoje));
  const antigas = tasks.filter((task) => concluidaAntesDe(task, hoje));
  const outras = tasks.filter((task) => !estaEmHoje(task, hoje) && !concluidaAntesDe(task, hoje));
  const secoes = { hoje: deHoje.map(({ id }) => id), depois: outras.map(({ id }) => id) };
  const emArraste = tasks.find((task) => task.id === arrastada);
  const arrastandoAberta = emArraste !== undefined && !emArraste.iscompleted;
  const temOutrasAbertas = arrastandoAberta || outras.some((task) => !task.iscompleted);

  function destino(evento) {
    const encontrado = destinoDoArraste(evento, secoes);
    if (encontrado === null) return null;
    const mudaDeSecao = !secoes[encontrado.secao].includes(evento.active.id);
    const concluida = tasks.some((task) => task.id === evento.active.id && task.iscompleted);
    return mudaDeSecao && concluida ? null : { ...encontrado, mudaDeSecao };
  }

  function mostrarAlvo(evento) {
    const novo = destino(evento);
    const visivel = novo?.mudaDeSecao ? novo : null;
    setAlvo((atual) => (mesmoAlvo(atual, visivel) ? atual : visivel));
  }

  function terminar() {
    setArrastada(null);
    setAlvo(null);
  }

  function soltar(evento) {
    const novo = destino(evento);
    if (novo !== null) onPlan(evento.active.id, novo.secao, novo);
    terminar();
  }

  function cartao(task) {
    return (
      <TaskCard
        task={task}
        agora={agora}
        hoje={hoje}
        andamento={andamentoDe(task.id)}
        selo={seloDeHoje(task, hoje)}
        meta={metaDe(task)}
        onToggle={onTaskClick}
        onPlan={onPlan}
      />
    );
  }

  const alvoEm = (secao) => (alvo?.secao === secao ? alvo : null);

  return (
    <div className="flex flex-col gap-5">
      <DndContext
        sensors={sensors}
        collisionDetection={colisaoEntreSecoes}
        onDragStart={({ active }) => setArrastada(active.id)}
        onDragMove={mostrarAlvo}
        onDragOver={mostrarAlvo}
        onDragEnd={soltar}
        onDragCancel={terminar}
      >
        {(deHoje.length > 0 || temOutrasAbertas || revisao) && (
          <SecaoDoDia
            secao="hoje"
            titulo="Today"
            resumo={deHoje.length > 0 ? progressoDeHoje(deHoje) : null}
            convite={temOutrasAbertas ? "Drag a task here, or tap its sun, to do it today." : null}
            tasks={deHoje}
            alvo={alvoEm("hoje")}
            renderTask={cartao}
          >
            {revisao}
          </SecaoDoDia>
        )}

        {(outras.length > 0 || arrastandoAberta) && (
          <SecaoDoDia
            secao="depois"
            titulo={temOutrasAbertas ? "Later" : "Done today"}
            convite="Drop here to do it later."
            tasks={outras}
            alvo={alvoEm("depois")}
            renderTask={cartao}
          />
        )}

        <DragOverlay dropAnimation={null}>
          {emArraste && (
            <div aria-hidden="true" inert className="flex items-center rounded-xl bg-cartao opacity-90 shadow-lg">
              {cartao(emArraste)}
              <span className={BOTAO_DE_ICONE}>
                <GripVerticalIcon className="h-5 w-5" />
              </span>
            </div>
          )}
        </DragOverlay>
      </DndContext>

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
