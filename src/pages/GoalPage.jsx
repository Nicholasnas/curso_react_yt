import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PencilIcon, TrashIcon } from "lucide-react";
import Button from "../components/Button";
import PageHeader from "../components/PageHeader";
import { FOLHA } from "../components/folha";
import EdicaoDasEtapas from "../components/goals/EdicaoDasEtapas";
import FormularioDaMeta from "../components/goals/FormularioDaMeta";
import ModulosDaMeta from "../components/goals/ModulosDaMeta";
import { contar, dataCurta, previsao, progresso } from "../components/goals/rotulos";
import { useAgora } from "../hooks/useAgora";
import { diaLocal } from "../lib/datas";
import { useMetas } from "../metas/metasContexto";
import { contarFeitas, etapasDe } from "../metas/model";
import { proximaEtapa, resumoDoRitmo, textoDoRitmo } from "../metas/ritmo";
import { useAcoesComDesfazer } from "../tasks/desfazerContexto";
import { useTasks } from "../tasks/TasksContext";

function Resumo({ meta, hoje }) {
  const { tasks } = useTasks();
  const { pausar, concluir, reabrir, trazerMaisUma } = useMetas();
  const etapas = etapasDe(meta);
  const feitas = contarFeitas(etapas);
  const resumo = resumoDoRitmo(meta, hoje);
  const concluida = meta.concluidaEm !== null;
  const tudoFeito = feitas === etapas.length;

  return (
    <div className={`${FOLHA} space-y-4 p-4 sm:p-5`}>
      {etapas.length > 0 && (
        <div className="space-y-2">
          <p className="font-semibold">{progresso(etapas)}</p>
          <div
            role="progressbar"
            aria-label="Goal progress"
            aria-valuemin={0}
            aria-valuenow={feitas}
            aria-valuemax={etapas.length}
            className="h-1.5 overflow-hidden rounded-full bg-apagado"
          >
            <div
              className="h-full rounded-full bg-folha motion-safe:transition-all"
              style={{ width: `${(feitas / etapas.length) * 100}%` }}
            />
          </div>
        </div>
      )}
      <div className="text-sm text-tinta-fraca">
        {etapas.length > 0 && !concluida && <p>{textoDoRitmo(meta.ritmo)}</p>}
        <p>
          {previsao(meta, hoje) + (resumo ? `, ${contar(resumo.naSemana, "step")} this week` : "")}
        </p>
        {!concluida && meta.fimDoPeriodo < hoje && (
          <p className="mt-2 text-tinta">
            This goal ended on {dataCurta(meta.fimDoPeriodo, hoje)}. Edit it to choose a new period, complete it, or delete it.
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {concluida && <Button onClick={() => reabrir(meta.id)}>Reopen goal</Button>}
        {!concluida && tudoFeito && (
          <Button variante="principal" onClick={() => concluir(meta.id)}>
            Complete goal
          </Button>
        )}
        {!concluida && !tudoFeito && (
          <>
            <Button disabled={proximaEtapa(meta, tasks, hoje) === undefined} onClick={() => trazerMaisUma(meta)}>
              One more step
            </Button>
            {meta.ritmo !== null && (
              <Button onClick={() => pausar(meta.id, !meta.pausada)}>{meta.pausada ? "Resume" : "Pause"}</Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function Detalhes({ meta }) {
  const { metas, editar, excluir, devolver } = useMetas();
  const { oferecerDesfazer } = useAcoesComDesfazer();
  const navigate = useNavigate();
  const hoje = diaLocal(useAgora());
  const [editando, setEditando] = useState(false);
  const [editandoEtapas, setEditandoEtapas] = useState(false);
  const semEtapas = etapasDe(meta).length === 0;

  function apagar() {
    const index = metas.indexOf(meta);
    oferecerDesfazer("Goal deleted", () => devolver(meta, index));
    navigate("/goals");
    excluir(meta.id);
  }

  return (
    <>
      <PageHeader
        voltarPara="/goals"
        acao={
          !editando && (
            <Button
              variante="discreto"
              className="-mr-2 px-0 hover:bg-apagado"
              aria-label="Edit goal"
              title="Edit goal"
              onClick={() => setEditando(true)}
            >
              <PencilIcon className="h-5 w-5" aria-hidden="true" />
            </Button>
          )
        }
      >
        {meta.nome}
      </PageHeader>

      {editando ? (
        <FormularioDaMeta
          meta={meta}
          hoje={hoje}
          onSalvar={(dados) => {
            editar(meta.id, dados);
            setEditando(false);
          }}
          onCancelar={() => setEditando(false)}
        />
      ) : (
        <Resumo meta={meta} hoje={hoje} />
      )}

      {editandoEtapas ? <EdicaoDasEtapas meta={meta} /> : <ModulosDaMeta meta={meta} hoje={hoje} />}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variante="discreto" className="-ml-3" onClick={() => setEditandoEtapas(!editandoEtapas)}>
          {editandoEtapas ? "Finish editing" : semEtapas ? "Break into steps" : "Edit steps"}
        </Button>
        <Button variante="perigo" className="-mr-3" onClick={apagar}>
          <TrashIcon className="h-5 w-5" aria-hidden="true" />
          Delete goal
        </Button>
      </div>
    </>
  );
}

export default function GoalPage() {
  const { id } = useParams();
  const { metas } = useMetas();
  const navigate = useNavigate();
  const meta = metas.find((outra) => outra.id === id);

  return (
    <div className="min-h-screen px-4 py-5 sm:px-6">
      <div className="mx-auto w-full max-w-[500px] space-y-4">
        {meta ? (
          <Detalhes key={meta.id} meta={meta} />
        ) : (
          <>
            <PageHeader voltarPara="/goals">Goal not found</PageHeader>
            <Button variante="principal" className="w-full" onClick={() => navigate("/goals")}>
              Back to goals
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
