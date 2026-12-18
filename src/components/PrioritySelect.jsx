import { LIMITES } from "../tasks/model";

const ROTULOS = { alta: "Alta", media: "Média", baixa: "Baixa" };

const campo =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-700 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-300";

export default function PrioritySelect({ priority, estimate, onPriorityChange, onEstimateChange }) {
  function handleEstimate(event) {
    if (event.target.value === "") return;
    const valor = Number(event.target.value);
    if (!Number.isFinite(valor)) return;
    onEstimateChange(Math.min(LIMITES.pomodorosMax, Math.max(LIMITES.pomodorosMin, Math.round(valor))));
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      <label className="flex flex-col gap-1 text-sm font-medium text-slate-600">
        Prioridade
        <select className={campo} value={priority} onChange={(event) => onPriorityChange(event.target.value)}>
          {Object.entries(ROTULOS).map(([valor, rotulo]) => (
            <option key={valor} value={valor}>
              {rotulo}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium text-slate-600">
        Pomodoros estimados
        <input
          type="number"
          className={campo}
          min={LIMITES.pomodorosMin}
          max={LIMITES.pomodorosMax}
          value={estimate}
          onChange={handleEstimate}
        />
      </label>
    </div>
  );
}
