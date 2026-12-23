import { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { diasDaSemana, focosPorDia, tarefasDaSemana, tempoDeFoco } from "../focos/resumo";
import { carregarFocos } from "../focos/storage";
import { useAgora } from "../hooks/useAgora";
import { diaLocal } from "../lib/datas";
import { useTasks } from "../tasks/TasksContext";

const NOMES = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"];
const cartao = "space-y-4 rounded-xl bg-white/90 p-6 shadow-sm";
const seta =
  "rounded-md p-1 text-slate-600 transition-colors hover:bg-slate-200 disabled:opacity-30 disabled:hover:bg-transparent focus-visible:outline focus-visible:outline-2 focus-visible:outline-slate-600";

const diaEMes = (dia) => `${dia.slice(8)}/${dia.slice(5, 7)}`;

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
    <div className="min-h-screen bg-slate-500 px-4 py-6 sm:px-6">
      <div className="mx-auto w-full max-w-[500px] space-y-4">
        <PageHeader>Resumo da semana</PageHeader>

        <div className={cartao}>
          <div className="flex items-center justify-between">
            <button
              type="button"
              aria-label="Semana anterior"
              className={seta}
              onClick={() => setDeslocamento(deslocamento - 1)}
            >
              <ChevronLeftIcon aria-hidden="true" />
            </button>
            <h2 aria-live="polite" className="font-semibold text-slate-700">
              {diaEMes(dias[0])} a {diaEMes(dias[6])}
            </h2>
            <button
              type="button"
              aria-label="Próxima semana"
              disabled={deslocamento === 0}
              className={seta}
              onClick={() => setDeslocamento(deslocamento + 1)}
            >
              <ChevronRightIcon aria-hidden="true" />
            </button>
          </div>

          {total === 0 ? (
            <p className="text-center text-slate-600">Nenhum foco registrado nesta semana.</p>
          ) : (
            <>
              <p className="text-center text-xl font-bold text-slate-700">
                {total} {total === 1 ? "foco" : "focos"}, {tempoDeFoco(total)}
              </p>
              <ul aria-label="Focos por dia" className="space-y-2">
                {dias.map((dia, indice) => (
                  <li
                    key={dia}
                    className={`flex items-center gap-3 text-sm ${
                      dia === hoje ? "font-semibold text-slate-900" : "text-slate-600"
                    }`}
                  >
                    <span className="w-8">{NOMES[indice]}</span>
                    <span aria-hidden="true" className="h-3 flex-1">
                      <span
                        className="block h-3 rounded-r bg-rose-500"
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
            <h2 className="font-semibold text-slate-700">Tarefas concluídas</h2>
            <ul aria-label="Tarefas concluídas" className="space-y-3">
              {concluidas.map(({ id, title, estimados, feitos }) => (
                <li key={id} className="flex items-baseline justify-between gap-4 text-sm">
                  <span className="min-w-0 break-words text-slate-700">{title}</span>
                  <span className={`shrink-0 ${feitos > estimados ? "font-semibold text-rose-700" : "text-slate-600"}`}>
                    Estimou {estimados}, fez {feitos}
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
