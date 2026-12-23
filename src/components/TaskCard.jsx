import { Link } from "react-router-dom";
import { CheckIcon, ClockIcon, SunIcon } from "lucide-react";
import PontoDePrioridade from "./PontoDePrioridade";
import { BOTAO_DE_ICONE } from "./folha";
import { diasPendente } from "../lib/datas";
import { FOCO_PADRAO } from "../pomodoro/pomodoro";
import { estaEmHoje } from "../tasks/hoje";
import { REPETICOES, seloDePrazo } from "../tasks/prazo";

const ROTULO_ANDAMENTO = { rodando: "In progress", pausada: "Paused" };

const IR_PARA = {
  hoje: { secao: "hoje", rotulo: "Do today", Icone: SunIcon },
  depois: { secao: "depois", rotulo: "Move to Later", Icone: ClockIcon },
};

const comMinuscula = (texto) => texto[0].toLowerCase() + texto.slice(1);

function informacoes({ task, agora, hoje, andamento, selo }) {
  const prazo = seloDePrazo(task, hoje);
  const dias = task.todaySince || task.dueDate ? null : diasPendente(task, agora);
  return [
    andamento && { texto: ROTULO_ANDAMENTO[andamento], destaque: true },
    prazo && { texto: prazo.texto, destaque: prazo.texto === "Overdue" },
    selo && { texto: selo },
    dias !== null && { texto: `Pending for ${dias} ${dias === 1 ? "day" : "days"}` },
    task.repeat && { texto: REPETICOES[task.repeat] },
    task.focusMinutes !== FOCO_PADRAO && { texto: `${task.focusMinutes} min` },
  ].filter(Boolean);
}

export default function TaskCard({ task, agora, hoje, andamento = null, selo = null, onToggle, onPlan }) {
  const mudanca = estaEmHoje(task, hoje) ? IR_PARA.depois : IR_PARA.hoje;
  const infos = informacoes({ task, agora, hoje, andamento, selo });

  return (
    <div className="flex min-w-0 flex-1 items-center">
      <button
        type="button"
        aria-label={`Done: ${task.title}`}
        aria-pressed={task.iscompleted}
        onClick={() => onToggle(task.id)}
        className="group flex h-12 w-11 shrink-0 items-center justify-center rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-tinta"
      >
        <span
          className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition-colors ${
            task.iscompleted ? "border-folha bg-folha" : "border-borda group-hover:border-folha"
          }`}
        >
          {task.iscompleted && <CheckIcon className="h-4 w-4 text-white" strokeWidth={3} aria-hidden="true" />}
        </span>
      </button>

      <Link
        to={`/task/${encodeURIComponent(task.id)}`}
        className="min-w-0 flex-1 rounded-lg py-2.5 pr-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-tinta"
      >
        <span
          className={`line-clamp-2 break-words font-medium leading-snug ${
            task.iscompleted ? "text-tinta-fraca line-through" : "text-tinta"
          }`}
        >
          {task.title}
        </span>
        <span className="mt-0.5 block text-[13px] leading-snug text-tinta-fraca">
          <PontoDePrioridade priority={task.priority} />
          {infos.map(({ texto, destaque }, indice) => (
            <span key={texto}>
              {indice > 0 && ", "}
              <span className={destaque ? "font-semibold text-tomate-escuro" : ""}>{indice > 0 ? comMinuscula(texto) : texto}</span>
            </span>
          ))}
        </span>
      </Link>

      {!task.iscompleted && (
        <button
          type="button"
          aria-label={mudanca.rotulo}
          title={mudanca.rotulo}
          className={BOTAO_DE_ICONE}
          onClick={() => onPlan(task.id, mudanca.secao)}
        >
          <mudanca.Icone className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
