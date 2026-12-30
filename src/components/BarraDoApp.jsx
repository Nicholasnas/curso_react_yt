import { NavLink } from "react-router-dom";
import { BarChart3Icon, GraduationCapIcon, ListChecksIcon, TargetIcon } from "lucide-react";
import MenuConfiguracoes from "./MenuConfiguracoes";

const SECOES = [
  { caminho: "/", nome: "Tasks", Icone: ListChecksIcon },
  { caminho: "/goals", nome: "Goals", Icone: TargetIcon },
  { caminho: "/review", nome: "Review", Icone: GraduationCapIcon },
  { caminho: "/resumo", nome: "Summary", Icone: BarChart3Icon },
];

const SECAO =
  "flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg px-1 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-tinta";

export default function BarraDoApp() {
  return (
    <div className="flex items-center gap-3">
      <nav aria-label="Main" className="flex flex-1 rounded-xl bg-cartao p-1">
        {SECOES.map(({ caminho, nome, Icone }) => (
          <NavLink
            key={caminho}
            to={caminho}
            end
            className={({ isActive }) => `${SECAO} ${isActive ? "bg-destaque text-sobre" : "text-tinta-fraca hover:bg-fundo"}`}
          >
            <Icone className="hidden h-4 w-4 shrink-0 min-[430px]:block" aria-hidden="true" />
            {nome}
          </NavLink>
        ))}
      </nav>
      <MenuConfiguracoes />
    </div>
  );
}
