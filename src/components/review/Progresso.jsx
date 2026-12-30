import { Link } from "react-router-dom";
import { nomeDoAssunto } from "../../cards/catalogo";
import { progressoPor } from "../../cards/progresso";
import { anoSeDiferente, mesEDia } from "../../lib/datas";

const NOME =
  "min-h-10 min-w-10 break-words text-left font-medium underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-tinta";

function numeros({ paraHoje, proxima, acerto }, hoje) {
  return [
    paraHoje > 0 && `${paraHoje} for today`,
    proxima !== null && `next ${mesEDia(proxima)}${anoSeDiferente(proxima, hoje)}`,
    acerto !== null && `${Math.round(acerto * 100)}% right`,
  ].filter(Boolean);
}

function etapas({ novos, aprendendo, firmando, dominados }) {
  return [
    novos > 0 && `${novos} new`,
    aprendendo > 0 && `${aprendendo} learning`,
    firmando > 0 && `${firmando} getting solid`,
    dominados > 0 && `${dominados} mastered`,
  ].filter(Boolean);
}

export default function Progresso({ cartoes, revisoes, porAssunto, hoje, onEscolherTema }) {
  const itens = progressoPor(porAssunto ? "assunto" : "tema", cartoes, revisoes, hoje);
  const comecados = itens.filter(({ acerto }) => acerto !== null);
  if (comecados.length === 0) return null;

  return (
    <details className="text-sm">
      <summary className="flex min-h-10 cursor-pointer items-center rounded-xl font-medium text-tinta-fraca focus-visible:outline focus-visible:outline-2 focus-visible:outline-tinta">
        Your progress
      </summary>
      <ul aria-label="Your progress" className="divide-y divide-apagado">
        {(porAssunto ? comecados : itens).map((item, indice) => (
          <li key={item.nome} className="py-2">
            <div className="flex flex-wrap items-center justify-between gap-x-3">
              {porAssunto ? (
                <Link to={`/review/${encodeURIComponent(item.nome)}`} className={`${NOME} flex items-center`}>
                  {nomeDoAssunto(item.nome)}
                </Link>
              ) : (
                <button type="button" lang="pt-BR" className={NOME} onClick={() => onEscolherTema(item.nome)}>
                  {item.nome}
                </button>
              )}
              {indice === 0 && item.paraHoje > 0 && (
                <span className="font-medium text-tomate-escuro">Review first</span>
              )}
            </div>
            {item.acerto !== null && <p>{numeros(item, hoje).join(", ")}</p>}
            <p className="text-tinta-fraca">{etapas(item).join(", ")}</p>
          </li>
        ))}
      </ul>
    </details>
  );
}
