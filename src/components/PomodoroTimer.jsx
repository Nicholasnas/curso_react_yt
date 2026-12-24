import Button from "./Button";
import DuracaoDoFoco from "./DuracaoDoFoco";
import SomDoFoco from "./SomDoFoco";
import Tracos from "./Tracos";
import { duracaoDe, formatarMmSs, naoComecou, passoAtual, rotuloIniciar } from "../pomodoro/pomodoro";
import { usePomodoro } from "../pomodoro/usePomodoro";

const SITUACOES = {
  foco: { parado: "Ready to focus", rodando: "Focusing", pausado: "Focus paused" },
  pausaCurta: { parado: "Ready for a short break", rodando: "Short break", pausado: "Short break paused" },
  pausaLonga: { parado: "Ready for a long break", rodando: "Long break", pausado: "Long break paused" },
};

export default function PomodoroTimer({ task, onMinutesChange }) {
  const { estado, restanteMs, iniciar, pausar, reiniciar, pular, voltarAoFoco } = usePomodoro(task);
  const concluida = task.iscompleted;
  const emFoco = estado.periodo === "foco";
  const parado = naoComecou(estado);
  const situacao = SITUACOES[estado.periodo][estado.rodando ? "rodando" : parado ? "parado" : "pausado"];

  return (
    <section aria-label="Focus timer">
      <p role="timer" className="text-6xl font-semibold leading-none tabular-nums tracking-tight">
        {formatarMmSs(restanteMs)}
      </p>
      <div className="mb-5 mt-2 flex items-baseline justify-between gap-3 text-sm text-tinta-fraca">
        <p>{situacao}</p>
        <p className="shrink-0">
          {task.pomodorosDone} of {task.pomodorosEstimated} pomodoros
        </p>
      </div>

      <Tracos duracaoMs={duracaoDe(estado)} restanteMs={restanteMs} tom={emFoco ? "foco" : "descanso"} />

      {emFoco && parado && !concluida && <DuracaoDoFoco minutos={task.focusMinutes} onChange={onMinutesChange} />}

      <p className="mt-4 break-words">Now: {passoAtual(task)}</p>

      <div className="mt-4 flex gap-2">
        {estado.rodando ? (
          <Button variante="principal" className="min-h-12 flex-1" onClick={pausar}>
            Pause
          </Button>
        ) : (
          <Button
            variante={emFoco ? "foco" : "principal"}
            className="min-h-12 flex-1"
            disabled={concluida}
            onClick={iniciar}
          >
            {rotuloIniciar(estado)}
          </Button>
        )}
        {!parado && (
          <Button className="min-h-12 flex-1" disabled={concluida} onClick={reiniciar}>
            Restart
          </Button>
        )}
      </div>

      <Button
        variante="discreto"
        className="mt-1 w-full text-sm"
        disabled={concluida}
        onClick={emFoco ? pular : voltarAoFoco}
      >
        {emFoco ? "Skip to break" : "Back to focus"}
      </Button>

      {emFoco && !concluida && <SomDoFoco />}

      {concluida && (
        <p className="mt-2 text-sm text-tinta-fraca">Task completed. Reopen it in the list to use the timer.</p>
      )}
    </section>
  );
}
