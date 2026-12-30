import { TEMAS } from "../tema/tema";
import { useTema } from "../tema/temaContexto";

function Amostra({ tema }) {
  return (
    <span
      data-tema={tema}
      aria-hidden="true"
      className="block rounded-xl border border-borda bg-fundo p-2 transition-shadow group-has-[:checked]:ring-2 group-has-[:checked]:ring-destaque group-has-[:focus-visible]:outline group-has-[:focus-visible]:outline-2 group-has-[:focus-visible]:outline-offset-4 group-has-[:focus-visible]:outline-destaque"
    >
      <span className="block space-y-1.5 rounded-lg bg-cartao p-2">
        <span className="block h-1.5 w-3/4 rounded-full bg-tinta" />
        <span className="block h-1.5 w-1/2 rounded-full bg-tinta-fraca" />
        <span className="flex gap-1 pt-0.5">
          <span className="h-3 flex-1 rounded bg-destaque" />
          <span className="h-3 w-3 rounded-full bg-tomate" />
          <span className="h-3 w-3 rounded-full bg-folha" />
        </span>
      </span>
    </span>
  );
}

export default function EscolhaDeCores() {
  const { tema, mudarTema } = useTema();

  return (
    <fieldset className="min-w-0 px-2 pb-2 pt-1">
      <legend className="mb-2 text-sm font-medium text-tinta-fraca">Colors</legend>
      <div className="grid grid-cols-2 gap-x-3 gap-y-2">
        {TEMAS.map(({ id, nome }) => (
          <label key={id} className="group relative cursor-pointer">
            <input
              type="radio"
              name="tema"
              value={id}
              checked={tema === id}
              onChange={() => mudarTema(id)}
              className="peer sr-only"
            />
            <Amostra tema={id} />
            <span className="mt-1 block text-center text-sm peer-checked:font-semibold">{nome}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
