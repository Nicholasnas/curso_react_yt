import { useState } from "react";
import Button from "../Button";
import Input from "../Input";
import OpcoesEmLinha from "../OpcoesEmLinha";
import { FOLHA } from "../folha";
import { lerLista } from "../../metas/lista";
import { LIMITES_DA_META, fimDoPeriodo, normalizarRitmo } from "../../metas/model";
import CampoDeEtapas from "./CampoDeEtapas";
import EscolhaDoRitmo from "./EscolhaDoRitmo";
import { dataCurta } from "./rotulos";

const PERIODOS = [
  { valor: "semana", rotulo: "Week" },
  { valor: "mes", rotulo: "Month" },
  { valor: "ano", rotulo: "Year" },
];
const NOMES = { semana: "week", mes: "month", ano: "year" };
const RITMO_SUGERIDO = { porDia: 1, dias: [1, 2, 3, 4, 5] };
const SEM_RITMO = { ...RITMO_SUGERIDO, porDia: 0 };

const mesmoRitmo = (a, b) => JSON.stringify(a) === JSON.stringify(b);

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

export default function FormularioDaMeta({ meta = null, hoje, onSalvar, onCancelar }) {
  const [nome, setNome] = useState(meta?.nome ?? "");
  const [periodo, setPeriodo] = useState(meta?.periodo ?? "mes");
  const [fim, setFim] = useState(meta?.fimDoPeriodo ?? fimDoPeriodo("mes", false, hoje));
  const [ritmo, setRitmo] = useState(meta === null ? RITMO_SUGERIDO : (meta.ritmo ?? SEM_RITMO));
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState("");
  const lista = lerLista(texto);

  function trocarPeriodo(novo) {
    setPeriodo(novo);
    setFim(fimDoPeriodo(novo, false, hoje));
  }

  function salvar(evento) {
    evento.preventDefault();
    if (nome.trim() === "") {
      setErro("Enter a goal name.");
      return;
    }
    if (lista.erros.length > 0) return;
    const proximo = fim === fimDoPeriodo(periodo, true, hoje);
    const escolhido = normalizarRitmo(ritmo);
    if (meta === null) {
      onSalvar({ nome, periodo, proximo, modulos: lista.modulos, ritmo: lista.etapas > 0 ? escolhido : null });
      return;
    }
    const mudouPeriodo = periodo !== meta.periodo || fim !== meta.fimDoPeriodo;
    onSalvar({
      nome,
      periodo: mudouPeriodo ? { periodo, proximo } : undefined,
      ritmo: mesmoRitmo(escolhido, meta.ritmo) ? undefined : escolhido,
    });
  }

  return (
    <form onSubmit={salvar} className={`${FOLHA} space-y-4 p-4 sm:p-5`}>
      <div>
        <label className="block text-sm font-medium text-tinta-fraca">
          Name
          <Input
            type="text"
            autoFocus
            maxLength={LIMITES_DA_META.nome}
            className="mt-1 text-base font-normal"
            value={nome}
            onChange={(evento) => {
              setNome(evento.target.value);
              if (erro) setErro("");
            }}
          />
        </label>
        {erro && (
          <p role="alert" className="mt-1 text-sm text-tomate-escuro">
            {erro}
          </p>
        )}
      </div>

      <fieldset className="min-w-0 space-y-2 text-sm">
        <legend className="mb-1 font-medium text-tinta-fraca">Period</legend>
        <OpcoesEmLinha nome="periodo" opcoes={PERIODOS} valor={periodo} onChange={trocarPeriodo} />
        <OpcoesEmLinha nome="fim" opcoes={opcoesDeFim(periodo, fim, hoje)} valor={fim} onChange={setFim} />
      </fieldset>

      {meta === null && <CampoDeEtapas rotulo="Steps" valor={texto} lista={lista} onChange={setTexto} />}
      {(meta !== null || lista.etapas > 0) && <EscolhaDoRitmo {...ritmo} onChange={setRitmo} />}

      <div className="flex justify-end gap-2">
        <Button onClick={onCancelar}>Cancel</Button>
        <Button type="submit" variante="principal">
          Save
        </Button>
      </div>
    </form>
  );
}
