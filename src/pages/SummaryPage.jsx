import { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { BOTAO_DE_ICONE, FOLHA } from "../components/folha";
import { diasDaSemana, focosPorDia, tarefasDaSemana, tempoDeFoco } from "../focos/resumo";
import { carregarFocos } from "../focos/storage";
import { useAgora } from "../hooks/useAgora";
import { diaLocal, mesEDia } from "../lib/datas";
import { useTasks } from "../tasks/TasksContext";

const NOMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const cartao = `${FOLHA} space-y-4 p-4 sm:p-5`;
const seta =
  `${BOTAO_DE_ICONE} disabled:opacity-30 disabled:hover:bg-transparent`;

export default function SummaryPage({ storage = window.localStorage }) {
  const { tasks } = useTasks();
  const hoje = diaLocal(useAgora());
  const [deslocamento, setDeslocamento] = useState(0);

  const dias = diasDaSemana(hoje, deslocamento);
  const contagem = focosPorDia(carregarFocos(storage), dias);
  const total = contagem.reduce((soma, n) => soma + n, 0);
  const maior = Math.max(...contagem);
  const concluidas = tarefasDaSemana(tasks, dias);

  return (
    <div className="min-h-screen px-4 py-5 sm:px-6">
      <div className="mx-auto w-full max-w-[500px] space-y-4">
        <PageHeader>Weekly summary</PageHeader>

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

          {total === 0 ? (
            <p className="text-center text-tinta-fraca">No focus sessions this week.</p>
          ) : (
            <>
              <p className="text-xl font-semibold">
                {total} {total === 1 ? "focus session" : "focus sessions"}, {tempoDeFoco(total)}
              </p>
              <ul aria-label="Focus sessions per day" className="space-y-2">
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
                        style={{ width: `${(contagem[indice] / maior) * 100}%` }}
                      />
                    </span>
                    <span className="w-6 text-right tabular-nums">{contagem[indice]}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {concluidas.length > 0 && (
          <div className={cartao}>
            <h2 className="font-semibold">Completed tasks</h2>
            <ul aria-label="Completed tasks" className="space-y-3">
              {concluidas.map(({ id, title, estimados, feitos }) => (
                <li key={id} className="flex items-baseline justify-between gap-4 text-sm">
                  <span className="min-w-0 break-words">{title}</span>
                  <span className={`shrink-0 ${feitos > estimados ? "font-semibold text-tomate-escuro" : "text-tinta-fraca"}`}>
                    Estimated {estimados}, did {feitos}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
