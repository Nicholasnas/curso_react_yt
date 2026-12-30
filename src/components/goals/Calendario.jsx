import { useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { BOTAO_DE_ICONE, FOLHA } from "../folha";
import { diaDaSemanaEData, mesPorExtenso } from "../../lib/datas";
import { montarMes } from "../../metas/calendario";
import { fimDaSemana, fimDoPeriodo, somarDias } from "../../metas/model";

const NOMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const mesDe = (dia) => dia.slice(0, 7);
const primeiroDia = (dia) => `${mesDe(dia)}-01`;
const ultimoDia = (dia) => fimDoPeriodo("mes", false, dia);

function mesmoDiaEm(dia, meses) {
  const noMes = meses > 0 ? somarDias(ultimoDia(dia), 1) : somarDias(primeiroDia(dia), -1);
  const candidato = `${mesDe(noMes)}-${dia.slice(8)}`;
  return candidato > ultimoDia(noMes) ? ultimoDia(noMes) : candidato;
}

const TECLAS = {
  ArrowLeft: (dia) => somarDias(dia, -1),
  ArrowRight: (dia) => somarDias(dia, 1),
  ArrowUp: (dia) => somarDias(dia, -7),
  ArrowDown: (dia) => somarDias(dia, 7),
  Home: (dia) => somarDias(fimDaSemana(dia), -6),
  End: fimDaSemana,
  PageUp: (dia) => mesmoDiaEm(dia, -1),
  PageDown: (dia) => mesmoDiaEm(dia, 1),
};

// Cheia para feita e vazada para prevista: a forma diz o mesmo que a cor
function Marca({ feita, emDestaque = false }) {
  const cor = emDestaque ? "border-sobre" : feita ? "border-folha" : "border-borda";
  const fundo = feita ? (emDestaque ? "bg-sobre" : "bg-folha") : "";
  return <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full border-2 ${cor} ${fundo}`} />;
}

function nomeDoDia({ dia, feitas, previstas }) {
  return [
    diaDaSemanaEData(dia),
    feitas.length > 0 && `${feitas.length} done`,
    previstas.length > 0 && `${previstas.length} planned`,
  ]
    .filter(Boolean)
    .join(", ");
}

export default function Calendario({ metas, hoje }) {
  const [escolhido, setEscolhido] = useState(hoje);
  const botao = useRef(null);
  const focar = useRef(false);
  const semanas = montarMes(metas, mesDe(escolhido), hoje);
  const { feitas, previstas } = semanas.flat().find(({ dia }) => dia === escolhido);

  useEffect(() => {
    if (!focar.current) return;
    focar.current = false;
    botao.current.focus();
  }, [escolhido]);

  function andar(evento) {
    const mover = TECLAS[evento.key];
    if (mover === undefined) return;
    evento.preventDefault();
    focar.current = true;
    setEscolhido(mover(escolhido));
  }

  function trocarMes(sentido) {
    const novo = sentido > 0 ? somarDias(ultimoDia(escolhido), 1) : primeiroDia(somarDias(primeiroDia(escolhido), -1));
    setEscolhido(mesDe(novo) === mesDe(hoje) ? hoje : novo);
  }

  const seta = (nome, sentido, Icone) => (
    <button type="button" aria-label={nome} className={BOTAO_DE_ICONE} onClick={() => trocarMes(sentido)}>
      <Icone aria-hidden="true" />
    </button>
  );

  function celula(item) {
    if (!item.doMes) return null;
    const { dia } = item;
    const atual = dia === escolhido;
    return (
      <button
        type="button"
        ref={atual ? botao : null}
        aria-label={nomeDoDia(item)}
        aria-pressed={atual}
        aria-current={dia === hoje ? "date" : undefined}
        tabIndex={atual ? 0 : -1}
        onClick={() => setEscolhido(dia)}
        className={`flex min-h-12 w-full flex-col items-center justify-center gap-1 rounded-lg text-sm tabular-nums transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-tinta ${
          atual ? "bg-destaque text-sobre" : "hover:bg-fundo"
        }`}
      >
        <span className={dia === hoje ? "font-bold underline underline-offset-2" : ""}>{Number(dia.slice(8))}</span>
        <span className="flex h-2 gap-0.5">
          {item.feitas.length > 0 && <Marca feita emDestaque={atual} />}
          {item.previstas.length > 0 && <Marca emDestaque={atual} />}
        </span>
      </button>
    );
  }

  const itens = [
    ...feitas.map((item) => ({ ...item, feita: true })),
    ...previstas.map((item) => ({ ...item, feita: false })),
  ];

  return (
    <>
      <div className={`${FOLHA} px-1 py-3 sm:px-4`}>
        <div className="flex items-center justify-between px-1">
          {seta("Previous month", -1, ChevronLeftIcon)}
          <h2 aria-live="polite" className="font-semibold">
            {mesPorExtenso(escolhido)}
          </h2>
          {seta("Next month", 1, ChevronRightIcon)}
        </div>
        <table className="mt-2 w-full table-fixed" onKeyDown={andar}>
          <thead>
            <tr>
              {NOMES.map((nome) => (
                <th key={nome} scope="col" className="pb-1 text-xs font-medium text-tinta-fraca">
                  {nome}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {semanas.map((semana) => (
              <tr key={semana[0].dia}>
                {semana.map((item) => (
                  <td key={item.dia} className="p-0">
                    {celula(item)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 flex justify-center gap-4 text-sm text-tinta-fraca">
          <span className="flex items-center gap-1.5">
            <Marca feita /> Done
          </span>
          <span className="flex items-center gap-1.5">
            <Marca /> Planned
          </span>
        </p>
      </div>

      <section aria-label={diaDaSemanaEData(escolhido)} aria-live="polite" className={`${FOLHA} p-4 sm:p-5`}>
        <h2 className="font-semibold">{diaDaSemanaEData(escolhido)}</h2>
        {itens.length === 0 ? (
          <p className="mt-1 text-sm text-tinta-fraca">No steps on this day.</p>
        ) : (
          <ul className="mt-2 space-y-3">
            {itens.map(({ id, titulo, meta, feita }) => (
              <li key={id} className="flex items-start gap-3">
                <span className="mt-2 flex">
                  <Marca feita={feita} />
                </span>
                <span className="min-w-0">
                  <span className="block break-words">{titulo}</span>
                  <span className="block break-words text-[13px] text-tinta-fraca">
                    {`${meta}, ${feita ? "done" : "planned"}`}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
