import { CheckIcon, ChevronRightIcon, TrashIcon } from "lucide-react";
import Button from "./Button";
import { diasPendente, formatarCriadaEm } from "../lib/datas";

export default function TaskCard({ task, agora, andamento = null, onToggle, onSeeDetails, onDelete }) {
  const primeiraLinha = task.description.split("\n")[0];
  const dias = diasPendente(task, agora);

  return (
    <div className="flex flex-1 min-w-0 gap-2">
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
          <span className={`truncate font-medium ${task.iscompleted ? "line-through" : ""}`}>
            {task.title}
          </span>
          {primeiraLinha && <span className="line-clamp-1 text-sm opacity-90">{primeiraLinha}</span>}
          <span className="flex flex-wrap items-center gap-2 text-xs opacity-80">
            {andamento && (
              <span className="rounded-full bg-rose-100 px-2 py-0.5 font-medium text-rose-800">
                {andamento === "rodando" ? "Em andamento" : "Pausada"}
              </span>
            )}
            <span>{formatarCriadaEm(task.createdAt)}</span>
            {dias !== null && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-800">
                Pendente há {dias} dia(s)
              </span>
            )}
          </span>
        </span>
      </button>

      <Button aria-label="Ver detalhes" title="Ver detalhes" onClick={() => onSeeDetails(task)}>
        <ChevronRightIcon className="w-5 h-5" />
      </Button>

      <Button
        aria-label="Excluir tarefa"
        title="Excluir tarefa"
        className="hover:bg-red-500"
        onClick={() => onDelete(task.id)}
      >
        <TrashIcon className="w-5 h-5" />
      </Button>
    </div>
  );
}
