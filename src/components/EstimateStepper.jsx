import { MinusIcon, PlusIcon } from "lucide-react";
import { LIMITES } from "../tasks/model";

const botao =
  "flex h-10 w-10 items-center justify-center rounded-lg bg-cartao transition-colors hover:bg-apagado focus-visible:outline focus-visible:outline-2 focus-visible:outline-tinta disabled:cursor-not-allowed disabled:opacity-40";

export default function EstimateStepper({ estimate, done, onChange }) {
  const extras = done - estimate;

  return (
    <div role="group" aria-label="Estimated pomodoros" className="min-w-0">
      <p className="mb-1 text-sm font-medium text-tinta-fraca">Estimated pomodoros</p>
      <div className="flex items-center justify-between rounded-xl bg-fundo p-1">
        <button
          type="button"
          aria-label="Decrease estimated pomodoros"
          className={botao}
          disabled={estimate <= LIMITES.pomodorosMin}
          onClick={() => onChange(estimate - 1)}
        >
          <MinusIcon className="h-4 w-4" />
        </button>
        <output className="font-semibold tabular-nums">{estimate}</output>
        <button
          type="button"
          aria-label="Increase estimated pomodoros"
          className={botao}
          disabled={estimate >= LIMITES.pomodorosMax}
          onClick={() => onChange(estimate + 1)}
        >
          <PlusIcon className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-2 flex items-center gap-1.5">
        <div role="img" aria-label={`${done} of ${estimate} focus sessions completed`} className="flex flex-wrap gap-1.5">
          {Array.from({ length: estimate }, (_, posicao) => (
            <span
              key={posicao}
              data-feito={posicao < done}
              className={`h-3 w-3 rounded-full border-2 border-tomate ${posicao < done ? "bg-tomate" : ""}`}
            />
          ))}
        </div>
        {extras > 0 && <span className="text-xs font-medium text-tomate-escuro">+{extras}</span>}
      </div>
    </div>
  );
}
