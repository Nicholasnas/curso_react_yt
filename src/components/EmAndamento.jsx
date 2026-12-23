import { Link } from "react-router-dom";
import { CheckIcon, PauseIcon, PlayIcon } from "lucide-react";
import { ROTULOS, formatarMmSs, passoAtual, rotuloIniciar } from "../pomodoro/pomodoro";
import { usePomodoro } from "../pomodoro/usePomodoro";
import { useTasks } from "../tasks/TasksContext";

const TONS = {
  foco: "bg-slate-900 ring-rose-400",
  descanso: "bg-emerald-900 ring-emerald-400",
};

const foco = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

function situacao(estado) {
  if (estado.periodo !== "foco") return ROTULOS[estado.periodo];
  return estado.rodando ? "Foque agora" : "Foco pausado";
}

export default function EmAndamento({ task }) {
  const { estado, restanteMs, iniciar, pausar } = usePomodoro(task.id);
  const { toggleTask, toggleSubtask } = useTasks();
  const etapa = task.subtasks.findIndex((sub) => !sub.done);
  const Icone = estado.rodando ? PauseIcon : PlayIcon;
  const linkDaTarefa = (
    <Link to={`/task/${encodeURIComponent(task.id)}`} className={`rounded underline-offset-4 hover:underline ${foco}`}>
      {task.title}
    </Link>
  );

  return (
    <aside
      aria-label="Em andamento"
      className={`fixed inset-x-3 bottom-3 z-20 space-y-3 rounded-xl p-4 text-white shadow-xl ring-2 lg:sticky lg:inset-auto lg:top-6 lg:w-full lg:max-w-80 lg:space-y-4 lg:p-5 ${
        estado.periodo === "foco" ? TONS.foco : TONS.descanso
      }`}
    >
      <p className="flex items-center gap-2 text-sm font-medium text-slate-200">
        <span
          aria-hidden="true"
          className={`h-2 w-2 rounded-full ${estado.rodando ? "bg-rose-400 motion-safe:animate-pulse" : "bg-slate-400"}`}
        />
        {situacao(estado)}
      </p>

      <div className="space-y-1">
        <h2 className="line-clamp-2 break-words text-xl font-bold leading-snug lg:line-clamp-4 lg:text-2xl">
          {etapa === -1 ? linkDaTarefa : passoAtual(task)}
        </h2>
        {etapa !== -1 && (
          <div className="flex items-baseline justify-between gap-3 text-sm text-slate-300 lg:block lg:space-y-1">
            <p className="truncate">{linkDaTarefa}</p>
            <p className="shrink-0">
              Etapa {etapa + 1} de {task.subtasks.length}
            </p>
          </div>
        )}
      </div>

      {etapa === -1 && task.subtasks.length > 0 && <p className="text-sm text-slate-300">Etapas concluídas</p>}

      <button
        type="button"
        onClick={() => (etapa === -1 ? toggleTask(task.id) : toggleSubtask(task.id, task.subtasks[etapa].id))}
        className={`flex w-full items-center justify-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-white ring-1 ring-white/40 transition-colors hover:bg-white/10 ${foco}`}
      >
        <CheckIcon className="h-4 w-4" aria-hidden="true" />
        {etapa === -1 ? "Concluir tarefa" : "Concluir etapa"}
      </button>

      <div className="flex items-center justify-between gap-2 border-t border-white/20 pt-3">
        <p role="timer" className="font-mono text-2xl font-semibold tabular-nums">
          {formatarMmSs(restanteMs)}
        </p>
        <button
          type="button"
          onClick={estado.rodando ? pausar : iniciar}
          className={`flex items-center gap-1.5 rounded-md bg-white px-3 py-2 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-200 ${foco}`}
        >
          <Icone className="h-4 w-4" aria-hidden="true" />
          {estado.rodando ? "Pausar" : rotuloIniciar(estado)}
        </button>
      </div>
    </aside>
  );
}
