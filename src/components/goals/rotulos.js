import { anoSeDiferente, mesEDia } from "../../lib/datas";
import { contarFeitas } from "../../metas/model";
import { resumoDoRitmo } from "../../metas/ritmo";

export const contar = (total, nome) => `${total} ${nome}${total === 1 ? "" : "s"}`;

export const dataCurta = (dia, hoje) => `${mesEDia(dia)}${anoSeDiferente(dia, hoje)}`;

export const progresso = (etapas) => `${contarFeitas(etapas)} of ${contar(etapas.length, "step")}`;

export function previsao(meta, hoje) {
  if (meta.concluidaEm !== null) return "Completed";
  if (meta.pausada) return "Paused";
  const resumo = resumoDoRitmo(meta, hoje);
  const fim = dataCurta(meta.fimDoPeriodo, hoje);
  if (resumo === null) return `Until ${fim}`;
  const termino = `Ends around ${dataCurta(resumo.termino, hoje)}`;
  return resumo.termino > meta.fimDoPeriodo ? `${termino}, after ${fim}` : termino;
}
