import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../Button";
import { FOLHA } from "../folha";
import TextoComCodigo from "./TextoComCodigo";

function paraReler({ tipo, pergunta, alternativas, resposta }, formato) {
  if (tipo === "aberta") return [pergunta, resposta, ""];
  const { texto, motivo, afirmacao } = alternativas.find(({ certa }) => certa);
  return formato === "verdadeiro-falso" ? [afirmacao, "", motivo] : [pergunta, texto, motivo];
}

export default function FimDaSessao({ sessao: { total, errados }, formato, bases, onNova }) {
  const navigate = useNavigate();
  const cabecalho = useRef(null);

  useEffect(() => cabecalho.current.focus(), []);

  return (
    <div className={`${FOLHA} space-y-4 p-4 sm:p-5`}>
      <div>
        <h2 ref={cabecalho} tabIndex={-1} className="text-lg font-semibold outline-none">
          Session complete
        </h2>
        <p className="text-tinta-fraca">
          {total - errados.length} of {total} right the first time
        </p>
        {bases}
      </div>

      {errados.length === 0 ? (
        <p>No mistakes this time.</p>
      ) : (
        <div>
          <h3 id="reler" className="font-semibold">
            Worth reading again
          </h3>
          <ul aria-labelledby="reler" lang="pt-BR" className="divide-y divide-apagado text-sm">
            {errados.map((cartao) => {
              const [titulo, texto, motivo] = paraReler(cartao, formato);
              return (
                <li key={cartao.id} className="space-y-1 break-words py-3">
                  <p className="font-medium">
                    <TextoComCodigo texto={titulo} />
                  </p>
                  {texto !== "" && (
                    <p>
                      <TextoComCodigo texto={texto} />
                    </p>
                  )}
                  {motivo !== "" && (
                    <p className="text-tinta-fraca">
                      <TextoComCodigo texto={motivo} />
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <Button onClick={() => navigate("/")}>Back to tasks</Button>
        <Button variante="principal" onClick={onNova}>
          New session
        </Button>
      </div>
    </div>
  );
}
