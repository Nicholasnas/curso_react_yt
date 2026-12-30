import { useState } from "react";
import Button from "../Button";
import Input from "../Input";
import { FOLHA } from "../folha";
import { lerLista } from "../../metas/lista";
import { LIMITES_DA_META, RITMO_SUGERIDO, fimDoPeriodo, normalizarRitmo } from "../../metas/model";
import CampoDeEtapas from "./CampoDeEtapas";
import EscolhaDoPeriodo from "./EscolhaDoPeriodo";
import EscolhaDoRitmo from "./EscolhaDoRitmo";

const SEM_RITMO = { ...RITMO_SUGERIDO, porDia: 0 };

const mesmoRitmo = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export default function FormularioDaMeta({ meta = null, hoje, onSalvar, onCancelar }) {
  const [nome, setNome] = useState(meta?.nome ?? "");
  const [{ periodo, fim }, setPeriodo] = useState({
    periodo: meta?.periodo ?? "mes",
    fim: meta?.fimDoPeriodo ?? fimDoPeriodo("mes", false, hoje),
  });
  const [ritmo, setRitmo] = useState(meta === null ? RITMO_SUGERIDO : (meta.ritmo ?? SEM_RITMO));
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState("");
  const lista = lerLista(texto);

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

      <EscolhaDoPeriodo periodo={periodo} fim={fim} hoje={hoje} onChange={setPeriodo} />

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
