import { Link } from "react-router-dom";
import { CheckIcon, PauseIcon, PlayIcon } from "lucide-react";
import Tracos from "./Tracos";
import { REVISAO } from "../focos/revisao";
import { ROTULOS, duracaoDe, formatarMmSs, passoAtual, rotuloIniciar } from "../pomodoro/pomodoro";
import { usePomodoro } from "../pomodoro/usePomodoro";
import { useTasks } from "../tasks/TasksContext";

const foco = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-painel-texto";
const botao = `flex min-h-11 flex-auto items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2 text-sm font-semibold transition-colors ${foco}`;

function situacao(estado) {
  if (estado.periodo !== "foco") return ROTULOS[estado.periodo];
  return estado.rodando ? "Focus now" : "Focus paused";
}

export default function EmAndamento({ task }) {
  const { estado, restanteMs, iniciar, pausar, encerrar } = usePomodoro(task);
  const { toggleTask, toggleSubtask } = useTasks();
  const daRevisao = task.id === REVISAO.id;
  const etapa = task.subtasks.findIndex((sub) => !sub.done);
  const emFoco = estado.periodo === "foco";
  const Icone = estado.rodando ? PauseIcon : PlayIcon;
  const linkDaTarefa = (
    <Link to={daRevisao ? "/review" : `/task/${encodeURIComponent(task.id)}`} className={`rounded underline-offset-4 hover:underline ${foco}`}>
      {task.title}
    </Link>
  );

  return (
    <aside
      aria-label="In progress"
      className={`fixed inset-x-3 bottom-3 z-20 rounded-2xl p-4 text-painel-texto lg:sticky lg:inset-auto lg:top-6 lg:w-full lg:max-w-80 lg:p-5 ${
        emFoco ? "bg-painel" : "bg-painel-descanso"
      }`}
    >
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm text-painel-fraco">{situacao(estado)}</p>
        <p role="timer" className="text-2xl font-semibold leading-none tabular-nums">
          {formatarMmSs(restanteMs)}
        </p>
      </div>

      <h2 className="mt-1 line-clamp-2 break-words text-lg font-semibold leading-snug lg:mt-3 lg:line-clamp-4 lg:text-2xl">
        {etapa === -1 ? linkDaTarefa : passoAtual(task)}
      </h2>
      {etapa !== -1 && (
        <div className="flex items-baseline justify-between gap-3 text-sm text-painel-fraco lg:mt-1">
          <p className="truncate">{linkDaTarefa}</p>
          <p className="shrink-0">
            Step {etapa + 1} of {task.subtasks.length}
          </p>
        </div>
      )}
      {etapa === -1 && task.subtasks.length > 0 && <p className="text-sm text-painel-fraco">Steps completed</p>}

      <Tracos
        duracaoMs={duracaoDe(estado)}
        restanteMs={restanteMs}
        tom={emFoco ? "focoNoEscuro" : "descansoNoEscuro"}
        className="my-3 h-5 lg:my-5 lg:h-7"
      />

      <div className="flex flex-wrap gap-2">
        {daRevisao ? (
          <button type="button" onClick={encerrar} className={`${botao} bg-painel-texto/10 hover:bg-painel-texto/20`}>
            {emFoco ? "End focus" : "End break"}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => (etapa === -1 ? toggleTask(task.id) : toggleSubtask(task.id, task.subtasks[etapa].id))}
            className={`${botao} bg-painel-texto/10 hover:bg-painel-texto/20`}
          >
            <CheckIcon className="h-4 w-4" aria-hidden="true" />
            {etapa === -1 ? "Complete task" : "Complete step"}
          </button>
        )}
        <button
          type="button"
          onClick={estado.rodando ? pausar : iniciar}
          className={`${botao} bg-painel-texto text-painel hover:bg-painel-fraco`}
        >
          <Icone className="h-4 w-4" aria-hidden="true" />
          {estado.rodando ? "Pause" : rotuloIniciar(estado)}
        </button>
      </div>
    </aside>
  );
}
