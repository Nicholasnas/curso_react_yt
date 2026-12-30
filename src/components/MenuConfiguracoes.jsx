import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { BarChart3Icon, GraduationCapIcon, InfoIcon, SettingsIcon } from "lucide-react";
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
    <div ref={caixa} className="relative z-20 shrink-0">
      <button
        type="button"
        ref={engrenagem}
        aria-label="Settings"
        title="Settings"
        aria-expanded={aberto}
        className="-mr-2 flex h-10 w-10 items-center justify-center rounded-xl transition-colors hover:bg-apagado focus-visible:outline focus-visible:outline-2 focus-visible:outline-tinta"
        onClick={() => setAberto(!aberto)}
      >
        <SettingsIcon aria-hidden="true" />
      </button>

      {aberto && (
        <div
          role="group"
          aria-label="Settings"
          className="absolute right-0 top-full mt-2 w-64 rounded-2xl bg-white p-2 shadow-xl ring-1 ring-apagado"
        >
          <Link to="/review" className={ITEM_DE_MENU}>
            <GraduationCapIcon className="h-5 w-5" aria-hidden="true" />
            Review cards
          </Link>
          <Link to="/resumo" className={ITEM_DE_MENU}>
            <BarChart3Icon className="h-5 w-5" aria-hidden="true" />
            Weekly summary
          </Link>
          <SeusDados />
          <Link to="/sobre" className={ITEM_DE_MENU}>
            <InfoIcon className="h-5 w-5" aria-hidden="true" />
            About
          </Link>
        </div>
      )}
    </div>
  );
}
