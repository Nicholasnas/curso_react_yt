import OpcoesEmLinha from "../OpcoesEmLinha";
import { fimDoPeriodo } from "../../metas/model";
import { dataCurta } from "./rotulos";

const PERIODOS = [
  { valor: "semana", rotulo: "Week" },
  { valor: "mes", rotulo: "Month" },
  { valor: "ano", rotulo: "Year" },
];
const NOMES = { semana: "week", mes: "month", ano: "year" };

function opcoesDeFim(periodo, fim, hoje) {
  const opcoes = [
    [`This ${NOMES[periodo]}`, fimDoPeriodo(periodo, false, hoje)],
    [`Next ${NOMES[periodo]}`, fimDoPeriodo(periodo, true, hoje)],
  ].map(([nome, valor]) => ({
    valor,
    descricao: `${nome}, until ${dataCurta(valor, hoje)}`,
    rotulo: (
      <span>
        {nome}
        <span className="block text-xs font-normal">until {dataCurta(valor, hoje)}</span>
      </span>
    ),
  }));
  // O período que já passou continua à vista, para uma edição do nome não o trocar sem querer
  if (opcoes.some(({ valor }) => valor === fim)) return opcoes;
  const anterior = `Until ${dataCurta(fim, hoje)}`;
  return [{ valor: fim, rotulo: anterior, descricao: anterior }, ...opcoes];
}

export default function EscolhaDoPeriodo({ periodo, fim, hoje, onChange }) {
  return (
    <fieldset className="min-w-0 space-y-2 text-sm">
      <legend className="mb-1 font-medium text-tinta-fraca">Period</legend>
      <OpcoesEmLinha
        nome="periodo"
        opcoes={PERIODOS}
        valor={periodo}
        onChange={(novo) => onChange({ periodo: novo, fim: fimDoPeriodo(novo, false, hoje) })}
      />
      <OpcoesEmLinha
        nome="fim"
        opcoes={opcoesDeFim(periodo, fim, hoje)}
        valor={fim}
        onChange={(novo) => onChange({ periodo, fim: novo })}
      />
    </fieldset>
  );
}
