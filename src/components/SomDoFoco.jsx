import { Volume2Icon } from "lucide-react";
import { temSom } from "../sons/preferencia";
import { useSom } from "../sons/somContexto";
import OpcoesEmLinha from "./OpcoesEmLinha";

const OPCOES = [
  { valor: "nenhum", rotulo: "Off" },
  { valor: "rosa", rotulo: "Pink" },
  { valor: "branco", rotulo: "White" },
  { valor: "marrom", rotulo: "Brown" },
];

export default function SomDoFoco() {
  const { som, mudarSom } = useSom();

  return (
    <fieldset className="mt-4 min-w-0 border-t border-apagado pt-4 text-sm">
      <legend className="float-left mb-2 w-full text-tinta-fraca">Background noise</legend>
      <div className="clear-both">
        <OpcoesEmLinha nome="som" opcoes={OPCOES} valor={som.tipo} onChange={(tipo) => mudarSom({ tipo })} />
      </div>
      {temSom(som) && (
        <label className="mt-1 flex min-h-11 items-center gap-3">
          <Volume2Icon className="h-5 w-5 shrink-0 text-tinta-fraca" aria-hidden="true" />
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            aria-label="Volume"
            value={som.volume}
            onChange={(evento) => mudarSom({ volume: Number(evento.target.value) })}
            className="h-10 min-w-0 flex-1 cursor-pointer accent-destaque"
          />
        </label>
      )}
    </fieldset>
  );
}
