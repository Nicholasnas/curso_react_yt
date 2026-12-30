import { CheckIcon, XIcon } from "lucide-react";
import TextoComCodigo from "./TextoComCodigo";

function Alternativa({ alternativa: { texto, certa, motivo }, escolhida }) {
  const Icone = certa ? CheckIcon : XIcon;
  return (
    <li className="flex gap-3 py-3">
      <span className={certa ? "text-folha" : "text-tomate"}>
        <Icone className="h-5 w-5" aria-hidden="true" />
        <span className="sr-only">{certa ? "Right" : "Wrong"}</span>
      </span>
      <div className="min-w-0 flex-1 text-sm">
        <p lang="pt-BR" className={`break-words ${certa ? "font-semibold" : "font-medium"}`}>
          <TextoComCodigo texto={texto} />
        </p>
        {motivo === "" ? (
          <p className="text-tinta-fraca">No explanation yet</p>
        ) : (
          <p lang="pt-BR" className="break-words text-tinta-fraca">
            <TextoComCodigo texto={motivo} />
          </p>
        )}
        {escolhida && <p className="mt-1 font-medium">Your answer</p>}
      </div>
    </li>
  );
}

export default function Explicacoes({ cartao, ordem, escolhida = null }) {
  if (cartao.tipo === "aberta") {
    return (
      <p lang="pt-BR" data-testid="resposta" className="break-words rounded-xl bg-fundo p-4">
        <TextoComCodigo texto={cartao.resposta} />
      </p>
    );
  }
  const certa = cartao.alternativas.findIndex((alternativa) => alternativa.certa);
  const indices = ordem ?? [certa, ...cartao.alternativas.map((_, i) => i).filter((i) => i !== certa)];
  return (
    <ul aria-label="Why" className="divide-y divide-apagado border-y border-apagado">
      {indices.map((indice) => (
        <Alternativa key={indice} alternativa={cartao.alternativas[indice]} escolhida={indice === escolhida} />
      ))}
    </ul>
  );
}
