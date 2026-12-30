import { REPETICOES } from "../tasks/prazo";

const campo =
  "min-h-10 w-full rounded-xl border border-borda bg-cartao px-3 text-tinta focus-visible:outline focus-visible:outline-2 focus-visible:outline-tinta";

export default function DueDateField({ dueDate, repeat, onDueChange, onRepeatChange }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <div className="mb-1 flex items-center justify-between text-sm">
          <label htmlFor="prazo" className="font-medium text-tinta-fraca">
            Due date
          </label>
          {dueDate && (
            <button
              type="button"
              className="-my-3 min-h-10 rounded-lg text-tinta-fraca underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-tinta"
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
          <label htmlFor="repetir" className="mb-1 block text-sm font-medium text-tinta-fraca">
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
