import { useState } from "react";
import { useMetas } from "../../metas/metasContexto";
import { idDaTarefa } from "../../metas/ligacao";
import { contarFeitas, etapasDe } from "../../metas/model";
import { prever } from "../../metas/ritmo";
import { diaDaSemanaEData, mesEDia } from "../../lib/datas";
import { estaEmHoje } from "../../tasks/hoje";
import { useTasks } from "../../tasks/TasksContext";
import { FOLHA } from "../folha";

function Etapa({ etapa, quando, onMarcar }) {
  const feita = etapa.feitaEm !== null;
  return (
    <li>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 py-1">
        <input
          type="checkbox"
          className="h-5 w-5 shrink-0 accent-folha"
          aria-label={`Step done: ${etapa.titulo}`}
          checked={feita}
          onChange={() => onMarcar(!feita)}
        />
        <span className={`min-w-0 flex-1 break-words ${feita ? "text-tinta-fraca line-through" : ""}`}>{etapa.titulo}</span>
        <span className="shrink-0 text-[13px] text-tinta-fraca">{quando}</span>
      </label>
    </li>
  );
}

export default function ModulosDaMeta({ meta, hoje }) {
  const { getTask } = useTasks();
  const { marcarEtapa } = useMetas();
  const datas = prever(meta, hoje);
  // Escolhido só ao abrir a tela: fechar o módulo na última etapa faria a lista pular debaixo do dedo
  const [aberto] = useState(() => meta.modulos.find(({ etapas }) => etapas.some(({ feitaEm }) => feitaEm === null))?.id);

  function quando({ id, feitaEm }) {
    if (feitaEm !== null) return mesEDia(feitaEm);
    const task = getTask(idDaTarefa(id));
    if (task !== undefined && estaEmHoje(task, hoje)) return "Today";
    const dia = datas.get(id);
    if (dia === undefined) return "";
    return dia === hoje ? "Today" : diaDaSemanaEData(dia);
  }

  if (etapasDe(meta).length === 0) return null;

  return meta.modulos.map((modulo) => {
    const lista = (
      <ul>
        {modulo.etapas.map((etapa) => (
          <Etapa
            key={etapa.id}
            etapa={etapa}
            quando={quando(etapa)}
            onMarcar={(feita) => marcarEtapa(meta.id, etapa.id, feita)}
          />
        ))}
      </ul>
    );
    if (modulo.nome === "") {
      return (
        <div key={modulo.id} className={`${FOLHA} px-4 py-2 sm:px-5`}>
          {lista}
        </div>
      );
    }
    return (
      <details key={modulo.id} open={modulo.id === aberto || meta.modulos.length === 1} className={`${FOLHA} px-4 py-2 sm:px-5`}>
        <summary className="min-h-10 cursor-pointer rounded-lg py-2 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-tinta">
          <span className="break-words">{modulo.nome}</span>{" "}
          <span className="text-sm font-normal text-tinta-fraca">
            {`${contarFeitas(modulo.etapas)} of ${modulo.etapas.length}`}
          </span>
        </summary>
        {lista}
      </details>
    );
  });
}
