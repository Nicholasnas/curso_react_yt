import { CheckIcon, XIcon } from "lucide-react";
import TextoComCodigo from "./TextoComCodigo";

function Motivo({ texto, className = "" }) {
  if (texto === "") return <p className={className}>No explanation yet</p>;
  return (
    <p lang="pt-BR" className={`break-words ${className}`}>
      <TextoComCodigo texto={texto} />
    </p>
  );
}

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
        <Motivo texto={motivo} className="text-tinta-fraca" />
        {escolhida && <p className="mt-1 font-medium">Your answer</p>}
      </div>
    </li>
  );
}

export function RespostaDoFlashcard({ cartao }) {
  const certa = cartao.alternativas.find((alternativa) => alternativa.certa);
  return (
    <div data-testid="resposta" className="space-y-1 rounded-xl bg-fundo p-4">
      <p lang="pt-BR" className={`break-words ${certa ? "font-semibold" : ""}`}>
        <TextoComCodigo texto={certa ? certa.texto : cartao.resposta} />
      </p>
      {certa && <Motivo texto={certa.motivo} />}
    </div>
  );
}

// Só a frase julgada é explicada. A pergunta e as alternativas são da múltipla escolha
export function ExplicacaoDaFrase({ cartao, afirmacao }) {
  const verdadeira = cartao.alternativas.find(({ certa, afirmacao: frase }) => certa && frase !== "");
  return (
    <div className="space-y-3">
      <Motivo texto={afirmacao.motivo} />
      {!afirmacao.certa && (
        <div className="border-t border-apagado pt-3">
          <p className="text-sm text-tinta-fraca">What is true</p>
          <p lang="pt-BR" className="break-words">
            <TextoComCodigo texto={verdadeira.afirmacao} />
          </p>
        </div>
      )}
    </div>
  );
}

export function MotivosDasAlternativas({ cartao, ordem, escolhida }) {
  return (
    <ul aria-label="Why" className="divide-y divide-apagado border-y border-apagado">
      {ordem.map((indice) => (
        <Alternativa key={indice} alternativa={cartao.alternativas[indice]} escolhida={indice === escolhida} />
      ))}
    </ul>
  );
}
