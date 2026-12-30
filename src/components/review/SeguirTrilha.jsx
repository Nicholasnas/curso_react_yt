import { useEffect, useRef, useState } from "react";
import Button from "../Button";
import { FOLHA } from "../folha";
import EscolhaDoPeriodo from "../goals/EscolhaDoPeriodo";
import EscolhaDoRitmo from "../goals/EscolhaDoRitmo";
import { situacaoDoConceito } from "../../cards/trilhas";
import { RITMO_SUGERIDO, fimDoPeriodo, normalizarRitmo } from "../../metas/model";
import { NOMES_DAS_SITUACOES } from "./rotulos";

export default function SeguirTrilha({ trilha, cartoes, revisoes, hoje, onSalvar, onCancelar }) {
  const conceitos = trilha.conceitos.map((conceito) => ({
    ...conceito,
    situacao: situacaoDoConceito(conceito, cartoes, revisoes),
  }));
  const [{ periodo, fim }, setPeriodo] = useState({ periodo: "mes", fim: fimDoPeriodo("mes", false, hoje) });
  const [ritmo, setRitmo] = useState(RITMO_SUGERIDO);
  const [marcados, setMarcados] = useState(() =>
    conceitos.filter(({ situacao }) => situacao !== "firme").map(({ id }) => id),
  );
  const [erro, setErro] = useState("");
  const formulario = useRef(null);

  // O botão que abriu o formulário sai da tela, e sem isto o teclado voltaria ao começo da página
  useEffect(() => formulario.current.focus(), []);

  function alternar(id) {
    setMarcados(marcados.includes(id) ? marcados.filter((outro) => outro !== id) : [...marcados, id]);
    setErro("");
  }

  function salvar(evento) {
    evento.preventDefault();
    const escolhidos = conceitos.filter(({ id }) => marcados.includes(id));
    if (escolhidos.length === 0) {
      setErro("Choose at least one topic.");
      return;
    }
    onSalvar({
      nome: trilha.nome,
      trilhaId: trilha.id,
      periodo,
      proximo: fim === fimDoPeriodo(periodo, true, hoje),
      ritmo: normalizarRitmo(ritmo),
      modulos: [{ nome: "", etapas: escolhidos.map(({ id, tema }) => ({ titulo: tema, conceitoId: id })) }],
    });
  }

  return (
    <form
      ref={formulario}
      tabIndex={-1}
      aria-label="Follow this path"
      onSubmit={salvar}
      className={`${FOLHA} space-y-4 p-4 outline-none sm:p-5`}
    >
      <EscolhaDoPeriodo periodo={periodo} fim={fim} hoje={hoje} onChange={setPeriodo} />

      <fieldset className="min-w-0">
        <legend className="mb-1 text-sm font-medium text-tinta-fraca">Topics</legend>
        {conceitos.map(({ id, tema, situacao }) => (
          <label key={id} className="flex min-h-11 cursor-pointer items-center gap-3 py-1">
            <input
              type="checkbox"
              className="h-5 w-5 shrink-0 accent-folha"
              checked={marcados.includes(id)}
              onChange={() => alternar(id)}
            />
            <span lang="pt-BR" className="min-w-0 flex-1 break-words">
              {tema}
            </span>
            {situacao !== "novo" && (
              <span className="shrink-0 text-sm text-tinta-fraca">{NOMES_DAS_SITUACOES[situacao]}</span>
            )}
          </label>
        ))}
        {erro && (
          <p role="alert" className="mt-1 text-sm text-tomate-escuro">
            {erro}
          </p>
        )}
      </fieldset>

      <EscolhaDoRitmo {...ritmo} onChange={setRitmo} />

      <div className="flex justify-end gap-2">
        <Button onClick={onCancelar}>Cancel</Button>
        <Button type="submit" variante="principal">
          Save
        </Button>
      </div>
    </form>
  );
}
