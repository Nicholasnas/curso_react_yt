import { TimerIcon } from "lucide-react";
import Button from "../Button";
import { REVISAO } from "../../focos/revisao";
import { situacaoDoTimer } from "../../pomodoro/avisos";
import { formatarMmSs, naoComecou, rotuloIniciar } from "../../pomodoro/pomodoro";
import { usePomodoro } from "../../pomodoro/usePomodoro";

export default function FocoDaRevisao() {
  const { estado, restanteMs, iniciar, pausar, encerrar } = usePomodoro(REVISAO);
  const emFoco = estado.periodo === "foco";

  return (
    <section aria-label="Focus timer" className="flex min-h-10 flex-wrap items-center gap-x-3 text-sm">
      {emFoco && naoComecou(estado) ? (
        <Button variante="discreto" className="-ml-2 px-3 hover:bg-apagado" onClick={iniciar}>
          <TimerIcon className="h-4 w-4" aria-hidden="true" />
          Focus for {estado.minutos} min
        </Button>
      ) : (
        <>
          <p role="timer" className="pl-1 text-base font-semibold tabular-nums">
            {formatarMmSs(restanteMs)}
          </p>
          <p className="flex-1 text-tinta-fraca">{situacaoDoTimer(estado)}</p>
          <div className="flex gap-1">
            <Button variante="discreto" className="px-3 hover:bg-apagado" onClick={estado.rodando ? pausar : iniciar}>
              {estado.rodando ? "Pause" : rotuloIniciar(estado)}
            </Button>
            <Button variante="discreto" className="px-3 hover:bg-apagado" onClick={encerrar}>
              {emFoco ? "End focus" : "End break"}
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
