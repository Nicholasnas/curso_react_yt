import { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import BarraDoApp from "../components/BarraDoApp";
import Title from "../components/Title";
import { BOTAO_DE_ICONE, FOLHA } from "../components/folha";
import { diasDaSemana, formatarMinutos, linhasDaSemana, minutosPorDia } from "../focos/resumo";
import { carregarFocos } from "../focos/storage";
import { useAgora } from "../hooks/useAgora";
import { diaLocal, mesEDia } from "../lib/datas";
import { useTasks } from "../tasks/TasksContext";

const NOMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const cartao = `${FOLHA} space-y-4 p-4 sm:p-5`;
const seta =
  `${BOTAO_DE_ICONE} disabled:opacity-30 disabled:hover:bg-transparent`;

const passou = ({ excluida, revisao, estimados, feitos }) => !excluida && !revisao && feitos > estimados;

function situacao({ excluida, vezes }) {
  if (excluida) return "Deleted";
  if (vezes === 0) return "Not completed";
  return vezes === 1 ? "Completed" : `${vezes} times`;
}

export default function SummaryPage({ storage = window.localStorage }) {
  const { tasks } = useTasks();
  const hoje = diaLocal(useAgora());
  const [deslocamento, setDeslocamento] = useState(0);

  const dias = diasDaSemana(hoje, deslocamento);
  const focos = carregarFocos(storage);
  const minutos = minutosPorDia(focos, dias);
  const total = minutos.reduce((soma, n) => soma + n, 0);
  const maior = Math.max(...minutos, 1);
  const linhas = linhasDaSemana(tasks, focos, dias);
  const concluidas = linhas.reduce((soma, { vezes }) => soma + vezes, 0);

  return (
    <div className="min-h-screen px-4 py-5 sm:px-6">
      <div className="mx-auto w-full max-w-[500px] space-y-4">
        <BarraDoApp />
        <Title>Weekly summary</Title>

        <div className={cartao}>
          <div className="flex items-center justify-between">
            <button
              type="button"
              aria-label="Previous week"
              className={seta}
              onClick={() => setDeslocamento(deslocamento - 1)}
            >
              <ChevronLeftIcon aria-hidden="true" />
            </button>
            <h2 aria-live="polite" className="font-semibold">
              {mesEDia(dias[0])} to {mesEDia(dias[6])}
            </h2>
            <button
              type="button"
              aria-label="Next week"
              disabled={deslocamento === 0}
              className={seta}
              onClick={() => setDeslocamento(deslocamento + 1)}
            >
              <ChevronRightIcon aria-hidden="true" />
            </button>
          </div>

          {linhas.length === 0 ? (
            <p className="text-tinta-fraca">Nothing recorded this week.</p>
          ) : (
            <>
              <dl className="flex gap-8">
                <div className="flex flex-col-reverse">
                  <dt className="text-sm text-tinta-fraca">Focus time</dt>
                  <dd className="text-2xl font-semibold">{formatarMinutos(total)}</dd>
                </div>
                <div className="flex flex-col-reverse">
                  <dt className="text-sm text-tinta-fraca">{concluidas === 1 ? "Task completed" : "Tasks completed"}</dt>
                  <dd className="text-2xl font-semibold">{concluidas}</dd>
                </div>
              </dl>
              <ul aria-label="Focus time per day" className="space-y-2">
                {dias.map((dia, indice) => (
                  <li
                    key={dia}
                    className={`flex items-center gap-3 text-sm ${
                      dia === hoje ? "font-semibold" : "text-tinta-fraca"
                    }`}
                  >
                    <span className="w-8">{NOMES[indice]}</span>
                    <span aria-hidden="true" className="h-3 flex-1">
                      <span
                        className="block h-3 rounded-r bg-tomate"
                        style={{ width: `${(minutos[indice] / maior) * 100}%` }}
                      />
                    </span>
                    <span className="w-20 text-right tabular-nums">{formatarMinutos(minutos[indice])}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {linhas.length > 0 && (
          <div className={cartao}>
            <h2 className="font-semibold">What you did</h2>
            <ul aria-label="What you did" className="space-y-3">
              {linhas.map((linha) => (
                <li key={`${linha.revisao}:${linha.title}`} className="flex items-baseline justify-between gap-4">
                  <div className="min-w-0">
                    <p className="break-words font-medium">{linha.title}</p>
                    <p className="text-sm text-tinta-fraca">
                      {!linha.revisao && `${situacao(linha)}, `}
                      {!linha.revisao && !linha.excluida && `estimated ${linha.estimados}, `}
                      <span className={`whitespace-nowrap ${passou(linha) ? "font-semibold text-tomate-escuro" : ""}`}>
                        {linha.revisao ? "Did" : "did"} {linha.feitos}
                      </span>
                    </p>
                  </div>
                  {linha.minutos > 0 && (
                    <span className="shrink-0 font-medium tabular-nums">{formatarMinutos(linha.minutos)}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
