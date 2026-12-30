import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import BarraDoApp from "../components/BarraDoApp";
import Button from "../components/Button";
import Title from "../components/Title";
import { FOLHA } from "../components/folha";
import CartaoDaMeta from "../components/goals/CartaoDaMeta";
import FormularioDaMeta from "../components/goals/FormularioDaMeta";
import { useAgora } from "../hooks/useAgora";
import { diaLocal } from "../lib/datas";
import { useMetas } from "../metas/metasContexto";
import { etapasDe } from "../metas/model";

const aberta = ({ concluidaEm }) => concluidaEm === null;

function secoesDas(metas, hoje) {
  const abertas = metas.filter(aberta);
  const noPrazo = abertas.filter(({ fimDoPeriodo }) => fimDoPeriodo >= hoje);
  return [
    ["Not finished", abertas.filter(({ fimDoPeriodo }) => fimDoPeriodo < hoje)],
    ["Week", noPrazo.filter(({ periodo }) => periodo === "semana")],
    ["Month", noPrazo.filter(({ periodo }) => periodo === "mes")],
    ["Year", noPrazo.filter(({ periodo }) => periodo === "ano")],
  ].filter(([, itens]) => itens.length > 0);
}

export default function GoalsPage() {
  const { metas, corrompidas, criar, concluir, reabrir } = useMetas();
  const navigate = useNavigate();
  const hoje = diaLocal(useAgora());
  const [criando, setCriando] = useState(false);
  const concluidas = metas.filter((meta) => !aberta(meta));

  const listar = (itens) => (
    <ul className={`${FOLHA} px-1 py-1`}>
      {itens.map((meta) => (
        <CartaoDaMeta
          key={meta.id}
          meta={meta}
          hoje={hoje}
          onAlternar={() => (aberta(meta) ? concluir(meta.id) : reabrir(meta.id))}
        />
      ))}
    </ul>
  );

  return (
    <div className="min-h-screen px-4 py-5 sm:px-6">
      <div className="mx-auto w-full max-w-[500px] space-y-5">
        <BarraDoApp />
        <div className="flex items-center justify-between gap-3">
          <Title>Goals</Title>
          {!criando && (
            <div className="flex items-center gap-1">
              {metas.some((meta) => etapasDe(meta).length > 0) && (
                <Link
                  to="/goals/calendar"
                  className="flex min-h-10 items-center rounded-xl px-3 font-medium transition-colors hover:bg-apagado focus-visible:outline focus-visible:outline-2 focus-visible:outline-tinta"
                >
                  Calendar
                </Link>
              )}
              <Button variante="principal" onClick={() => setCriando(true)}>
                New goal
              </Button>
            </div>
          )}
        </div>

        {corrompidas && (
          <p role="alert" className={`${FOLHA} p-4 text-sm`}>
            Your goals could not be opened. A copy of the damaged data was kept in this browser. Your tasks are safe.
          </p>
        )}

        {criando && (
          <FormularioDaMeta
            hoje={hoje}
            onSalvar={(dados) => navigate(`/goals/${criar(dados)}`)}
            onCancelar={() => setCriando(false)}
          />
        )}

        {metas.length === 0 && !criando && (
          <p className={`${FOLHA} p-6 text-center text-tinta-fraca`}>
            No goals yet. Add a course or a project, and do a little every day.
          </p>
        )}

        {secoesDas(metas, hoje).map(([titulo, itens]) => (
          <section key={titulo} aria-label={titulo} className="space-y-2">
            <h2 className="px-1 text-lg font-semibold">{titulo}</h2>
            {listar(itens)}
          </section>
        ))}

        {concluidas.length > 0 && (
          <details>
            <summary className="cursor-pointer rounded-lg px-1 py-2 font-medium text-tinta-fraca focus-visible:outline focus-visible:outline-2 focus-visible:outline-tinta">
              Completed ({concluidas.length})
            </summary>
            <div className="pt-1">{listar(concluidas)}</div>
          </details>
        )}
      </div>
    </div>
  );
}
