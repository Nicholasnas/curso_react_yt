import { CheckIcon, ChevronRightIcon, RepeatIcon, SunIcon, TrashIcon } from "lucide-react";
import PontoDePrioridade from "./PontoDePrioridade";
import { diasPendente, formatarCriadaEm } from "../lib/datas";
import { REPETICOES, seloDePrazo, venceAteHoje } from "../tasks/prazo";

const ACAO =
  "flex w-8 sm:w-9 shrink-0 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-slate-600";

export default function TaskCard({
  task,
  agora,
  hoje,
  andamento = null,
  selo = null,
  onToggle,
  onSeeDetails,
  onDelete,
  onToday,
}) {
  const primeiraLinha = task.description.split("\n")[0];
  const emHoje = Boolean(task.todaySince);
  const dias = emHoje || task.dueDate ? null : diasPendente(task, agora);
  const prazo = seloDePrazo(task, hoje);
  const rotuloDeHoje = emHoje ? "Move to Later" : "Do today";

  return (
    <div className="flex flex-1 min-w-0">
      <button
        type="button"
        onClick={() => onToggle(task.id)}
        aria-pressed={task.iscompleted}
        className={`flex flex-1 min-w-0 items-start gap-3 text-left p-2 rounded-md transition-colors ${
          task.iscompleted
            ? "bg-slate-200 text-slate-400"
            : "bg-slate-400 text-white hover:bg-slate-500"
        } ${andamento ? "ring-2 ring-rose-400" : ""}`}
      >
        <span
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 ${
            task.iscompleted ? "border-green-500 bg-green-500" : "border-white"
          }`}
        >
          {task.iscompleted && <CheckIcon className="w-4 h-4 text-white" />}
        </span>
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className={`line-clamp-2 break-words font-medium ${task.iscompleted ? "line-through" : ""}`}>
            {task.title}
          </span>
          {primeiraLinha && <span className="line-clamp-1 text-sm opacity-90">{primeiraLinha}</span>}
          <span className="flex flex-wrap items-center gap-2 text-xs opacity-80">
            <PontoDePrioridade priority={task.priority} />
            {andamento && (
              <span className="rounded-full bg-rose-100 px-2 py-0.5 font-medium text-rose-800">
                {andamento === "rodando" ? "In progress" : "Paused"}
              </span>
            )}
            <span>{formatarCriadaEm(task.createdAt)}</span>
            {prazo && (
              <span
                className={`rounded-full px-2 py-0.5 font-medium ${
                  prazo.urgente ? "bg-rose-100 text-rose-800" : "bg-slate-100 text-slate-700"
                }`}
              >
                {prazo.texto}
              </span>
            )}
            {task.repeat && (
              <span title={`Repeats: ${REPETICOES[task.repeat].toLowerCase()}`}>
                <RepeatIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sr-only">Repeats: {REPETICOES[task.repeat].toLowerCase()}</span>
              </span>
            )}
            {selo && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-800">{selo}</span>
            )}
            {dias !== null && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-800">
                Pending for {dias} {dias === 1 ? "day" : "days"}
              </span>
            )}
          </span>
        </span>
      </button>

      {!task.iscompleted && !venceAteHoje(task, hoje) && (
        <button
          type="button"
          aria-label={rotuloDeHoje}
          title={rotuloDeHoje}
          className={ACAO}
          onClick={() => onToday(task.id, !emHoje)}
        >
          <SunIcon className={`h-5 w-5 ${emHoje ? "fill-amber-400 text-amber-600" : ""}`} aria-hidden="true" />
        </button>
      )}

      <button
        type="button"
        aria-label="View details"
        title="View details"
        className={ACAO}
        onClick={() => onSeeDetails(task)}
      >
        <ChevronRightIcon className="h-5 w-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        aria-label="Delete task"
        title="Delete task"
        className={`${ACAO} hover:text-red-700`}
        onClick={() => onDelete(task.id)}
      >
        <TrashIcon className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );
}
