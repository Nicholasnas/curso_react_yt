import OpcoesEmLinha from "../OpcoesEmLinha";

const DIAS = [[1, "Mon"], [2, "Tue"], [3, "Wed"], [4, "Thu"], [5, "Fri"], [6, "Sat"], [0, "Sun"]];
const QUANTIDADES = [
  { valor: 0, rotulo: "None", descricao: "No daily pace" },
  { valor: 1, rotulo: 1, descricao: "1 step" },
  { valor: 2, rotulo: 2, descricao: "2 steps" },
  { valor: 3, rotulo: 3, descricao: "3 steps" },
];

export default function EscolhaDoRitmo({ porDia, dias, onChange }) {
  const trocarDia = (dia) =>
    onChange({ porDia, dias: dias.includes(dia) ? dias.filter((outro) => outro !== dia) : [...dias, dia] });

  return (
    <div className="space-y-3 text-sm">
      <fieldset className="min-w-0">
        <legend className="mb-1 font-medium text-tinta-fraca">Steps per day</legend>
        <OpcoesEmLinha
          nome="porDia"
          opcoes={QUANTIDADES}
          valor={porDia}
          onChange={(novo) => onChange({ porDia: novo, dias })}
        />
      </fieldset>
      {porDia > 0 && (
        <fieldset className="min-w-0">
          <legend className="mb-1 font-medium text-tinta-fraca">Days</legend>
          <div className="grid grid-cols-7 gap-0.5 rounded-xl bg-fundo p-1">
            {DIAS.map(([dia, nome]) => (
              <label key={dia} className="relative cursor-pointer">
                <input
                  type="checkbox"
                  aria-label={nome}
                  checked={dias.includes(dia)}
                  onChange={() => trocarDia(dia)}
                  className="peer sr-only"
                />
                <span className="flex min-h-10 items-center justify-center rounded-lg font-medium transition-colors hover:bg-apagado peer-checked:bg-destaque peer-checked:text-sobre peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-1 peer-focus-visible:outline-tinta">
                  {nome}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <p aria-live="polite" className="text-tinta-fraca">
        {porDia > 0 && dias.length > 0
          ? "The next step goes to Today on these days."
          : "Steps will not go to Today by themselves."}
      </p>
    </div>
  );
}
