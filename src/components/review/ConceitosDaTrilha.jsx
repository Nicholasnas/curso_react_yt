import { Link } from "react-router-dom";
import { FOLHA } from "../folha";
import { nomeDoAssunto } from "../../cards/catalogo";
import { conceitoSugerido, enderecoDoConceito, situacaoDoConceito } from "../../cards/trilhas";
import { NOMES_DAS_SITUACOES } from "./rotulos";

export default function ConceitosDaTrilha({ trilha, cartoes, revisoes, meta }) {
  const sugerido = conceitoSugerido(trilha, { cartoes, revisoes, meta });

  return (
    <ol aria-label="Topics in this path" className={`${FOLHA} divide-y divide-apagado overflow-hidden`}>
      {trilha.conceitos.map((conceito, indice) => {
        const situacao = NOMES_DAS_SITUACOES[situacaoDoConceito(conceito, cartoes, revisoes)];
        return (
          <li key={conceito.id}>
            <Link
              to={enderecoDoConceito(conceito, trilha.id)}
              className="flex min-h-16 items-center gap-3 px-4 py-3 transition-colors hover:bg-apagado focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-tinta sm:px-5"
            >
              <span className="w-5 shrink-0 text-center tabular-nums text-tinta-fraca">{indice + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="block break-words font-semibold leading-tight">
                  <span lang="pt-BR">{conceito.tema}</span>
                </span>
                <span className="block text-sm text-tinta-fraca">{nomeDoAssunto(conceito.assunto)}</span>
                {conceito === sugerido && <span className="block text-sm font-medium">Suggested next</span>}
              </span>
              {situacao && <span className="shrink-0 text-sm text-tinta-fraca">{situacao}</span>}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
