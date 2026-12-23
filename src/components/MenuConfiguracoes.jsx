import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { BarChart3Icon, InfoIcon, SettingsIcon } from "lucide-react";
import SeusDados from "./SeusDados";
import { ITEM_DE_MENU } from "./itemDeMenu";

export default function MenuConfiguracoes() {
  const [aberto, setAberto] = useState(false);
  const caixa = useRef(null);
  const engrenagem = useRef(null);

  useEffect(() => {
    if (!aberto) return undefined;
    function fecharFora(evento) {
      if (!caixa.current.contains(evento.target)) setAberto(false);
    }
    function fecharComEsc(evento) {
      if (evento.key !== "Escape") return;
      setAberto(false);
      engrenagem.current.focus();
    }
    document.addEventListener("pointerdown", fecharFora);
    document.addEventListener("keydown", fecharComEsc);
    return () => {
      document.removeEventListener("pointerdown", fecharFora);
      document.removeEventListener("keydown", fecharComEsc);
    };
  }, [aberto]);

  return (
    <div ref={caixa} className="absolute left-4 top-6 z-20">
      <button
        type="button"
        ref={engrenagem}
        aria-label="Configurações"
        title="Configurações"
        aria-expanded={aberto}
        className="rounded-md p-1 text-slate-100 transition-colors hover:bg-slate-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
        onClick={() => setAberto(!aberto)}
      >
        <SettingsIcon aria-hidden="true" />
      </button>

      {aberto && (
        <div
          role="group"
          aria-label="Configurações"
          className="absolute left-0 top-full mt-2 w-64 rounded-xl bg-white p-2 shadow-xl ring-1 ring-slate-300"
        >
          <Link to="/resumo" className={ITEM_DE_MENU}>
            <BarChart3Icon className="h-4 w-4" aria-hidden="true" />
            Resumo da semana
          </Link>
          <SeusDados />
          <Link to="/sobre" className={ITEM_DE_MENU}>
            <InfoIcon className="h-4 w-4" aria-hidden="true" />
            Sobre o site
          </Link>
        </div>
      )}
    </div>
  );
}
