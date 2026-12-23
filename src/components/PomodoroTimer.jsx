import Button from "./Button";
import { ROTULOS, formatarMmSs, passoAtual, rotuloIniciar } from "../pomodoro/pomodoro";
import { usePomodoro } from "../pomodoro/usePomodoro";

const CORES = {
  foco: "bg-rose-100 text-rose-800",
  pausaCurta: "bg-emerald-100 text-emerald-800",
  pausaLonga: "bg-sky-100 text-sky-800",
};

export default function PomodoroTimer({ task }) {
  const { estado, restanteMs, iniciar, pausar, reiniciar, pular, voltarAoFoco } = usePomodoro(task.id);
  const concluida = task.iscompleted;

  return (
    <section className="space-y-3 text-center">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-slate-700">Pomodoro</h3>
        <span className="text-sm text-slate-500">
          {task.pomodorosDone} de {task.pomodorosEstimated} pomodoros
        </span>
      </div>

      <span className={`inline-block rounded-full px-3 py-1 text-sm font-medium ${CORES[estado.periodo]}`}>
        {ROTULOS[estado.periodo]}
      </span>

      <p role="timer" className="font-mono text-5xl font-bold tabular-nums text-slate-700">
        {formatarMmSs(restanteMs)}
      </p>

      <p className="break-words text-slate-600">Agora: {passoAtual(task)}</p>

      <div className="flex justify-center gap-2">
        {estado.rodando ? (
          <Button className="px-4 bg-slate-600 hover:bg-slate-700" onClick={pausar}>
            Pausar
          </Button>
        ) : (
          <Button className="px-4 bg-slate-600 hover:bg-slate-700" disabled={concluida} onClick={iniciar}>
            {rotuloIniciar(estado)}
          </Button>
        )}
        <Button className="px-4" disabled={concluida} onClick={reiniciar}>
          Reiniciar
        </Button>
      </div>

      <div className="flex justify-center">
        {estado.periodo === "foco" ? (
          <Button className="px-4 text-sm" disabled={concluida} onClick={pular}>
            Pular para a pausa
          </Button>
        ) : (
          <Button className="px-4 text-sm" disabled={concluida} onClick={voltarAoFoco}>
            Voltar ao foco
          </Button>
        )}
      </div>

      {concluida && (
        <p className="text-sm text-slate-500">Tarefa concluída. Reabra na lista para usar o timer.</p>
      )}
    </section>
  );
}
