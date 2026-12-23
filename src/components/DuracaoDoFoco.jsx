import { MINUTOS_DE_FOCO } from "../pomodoro/pomodoro";

export default function DuracaoDoFoco({ minutos, onChange }) {
  return (
    <fieldset className="mt-4 min-w-0">
      <legend className="sr-only">Focus minutes</legend>
      <div className="flex rounded-xl bg-fundo p-1">
        {MINUTOS_DE_FOCO.map((opcao) => (
          <label key={opcao} className="relative flex-1 cursor-pointer">
            <input
              type="radio"
              name="duracao"
              value={opcao}
              aria-label={`${opcao} minutes`}
              checked={minutos === opcao}
              onChange={() => onChange(opcao)}
              className="peer sr-only"
            />
            <span className="flex min-h-10 items-center justify-center rounded-lg font-medium tabular-nums transition-colors hover:bg-apagado peer-checked:bg-tinta peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-1 peer-focus-visible:outline-tinta">
              {opcao}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
