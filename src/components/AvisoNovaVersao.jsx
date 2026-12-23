import { useEffect, useState } from "react";
import { aplicarVersao, vigiarVersao } from "../pwa/atualizacao";

const doNavegador = import.meta.env.PROD ? navigator.serviceWorker : undefined;

export default function AvisoNovaVersao({ container = doNavegador, recarregar = () => window.location.reload() }) {
  const [registro, setRegistro] = useState(null);

  useEffect(() => (container ? vigiarVersao(container, setRegistro) : undefined), [container]);

  return (
    <div role="status">
      {registro && (
        <p className="flex items-center justify-center gap-4 bg-tinta px-4 py-2 text-sm text-white">
          A new version of the app is available.
          <button
            type="button"
            onClick={() => aplicarVersao(container, registro, recarregar)}
            className="min-h-10 rounded-xl bg-white px-4 font-semibold text-tinta transition-colors hover:bg-apagado focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Update
          </button>
        </p>
      )}
    </div>
  );
}
