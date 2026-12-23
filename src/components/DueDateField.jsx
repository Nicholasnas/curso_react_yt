import { REPETICOES } from "../tasks/prazo";

const campo =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-slate-600";

export default function DueDateField({ dueDate, repeat, onDueChange, onRepeatChange }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <div className="mb-1 flex items-center justify-between text-sm">
          <label htmlFor="prazo" className="font-medium text-slate-600">
            Due date
          </label>
          {dueDate && (
            <button
              type="button"
              className="rounded text-slate-500 underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-slate-600"
              onClick={() => onDueChange(null)}
            >
              Remove due date
            </button>
          )}
        </div>
        <input
          id="prazo"
          type="date"
          max="9999-12-31"
          value={dueDate ?? ""}
          onChange={(evento) => onDueChange(evento.target.value || null)}
          className={campo}
        />
      </div>

      {dueDate && (
        <div>
          <label htmlFor="repetir" className="mb-1 block text-sm font-medium text-slate-600">
            Repeat
          </label>
          <select
            id="repetir"
            value={repeat ?? ""}
            onChange={(evento) => onRepeatChange(evento.target.value || null)}
            className={campo}
          >
            <option value="">Don't repeat</option>
            {Object.entries(REPETICOES).map(([valor, rotulo]) => (
              <option key={valor} value={valor}>
                {rotulo}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
