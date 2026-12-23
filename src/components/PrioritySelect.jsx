const OPCOES = [
  { valor: "baixa", rotulo: "Baixa", cor: "peer-checked:bg-sky-600", ponto: "bg-sky-500" },
  { valor: "media", rotulo: "Média", cor: "peer-checked:bg-amber-700", ponto: "bg-amber-500" },
  { valor: "alta", rotulo: "Alta", cor: "peer-checked:bg-rose-600", ponto: "bg-rose-500" },
];

export default function PrioritySelect({ priority, onChange }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1 text-sm font-medium text-slate-600">Prioridade</legend>
      <div className="flex rounded-lg bg-slate-200 p-1">
        {OPCOES.map(({ valor, rotulo, cor, ponto }) => (
          <label key={valor} className="relative flex-1 cursor-pointer">
            <input
              type="radio"
              name="prioridade"
              value={valor}
              checked={priority === valor}
              onChange={() => onChange(valor)}
              className="peer sr-only"
            />
            <span
              className={`flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-300 peer-checked:text-white peer-checked:shadow-sm peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-1 peer-focus-visible:outline-slate-600 ${cor}`}
            >
              {priority !== valor && <span className={`h-2 w-2 rounded-full ${ponto}`} />}
              {rotulo}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
