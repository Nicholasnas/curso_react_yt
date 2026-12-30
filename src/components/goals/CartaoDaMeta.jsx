import { Link } from "react-router-dom";
import CirculoDeConcluir from "../CirculoDeConcluir";
import { etapasDe } from "../../metas/model";
import { textoDoRitmo } from "../../metas/ritmo";
import { previsao, progresso } from "./rotulos";

export default function CartaoDaMeta({ meta, hoje, onAlternar }) {
  const etapas = etapasDe(meta);
  const concluida = meta.concluidaEm !== null;
  const infos = [
    etapas.length > 0 && progresso(etapas),
    etapas.length > 0 && !concluida && meta.ritmo !== null && textoDoRitmo(meta.ritmo),
    !concluida && previsao(meta, hoje),
  ].filter(Boolean);

  return (
    <li className="flex items-center">
      {etapas.length === 0 && (
        <CirculoDeConcluir titulo={meta.nome} feito={concluida} onClick={() => onAlternar(meta)} />
      )}
      <Link
        to={`/goals/${encodeURIComponent(meta.id)}`}
        className={`min-w-0 flex-1 rounded-lg py-2.5 pr-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-tinta ${
          etapas.length > 0 ? "pl-3" : ""
        }`}
      >
        <span className={`block break-words font-medium leading-snug ${concluida ? "text-tinta-fraca line-through" : ""}`}>
          {meta.nome}
        </span>
        {infos.map((info) => (
          <span key={info} className="block text-[13px] leading-snug text-tinta-fraca">
            {info}
          </span>
        ))}
      </Link>
    </li>
  );
}
