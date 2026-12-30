import { useNavigate } from "react-router-dom";
import { ChevronLeftIcon } from "lucide-react";
import Title from "./Title";

export default function PageHeader({ children, acao = null, voltarPara = "/" }) {
  const navigate = useNavigate();

  return (
    <header className="flex items-start gap-1">
      <button
        type="button"
        aria-label="Back"
        className="-ml-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-tinta transition-colors hover:bg-apagado focus-visible:outline focus-visible:outline-2 focus-visible:outline-tinta"
        onClick={() => navigate(voltarPara)}
      >
        <ChevronLeftIcon aria-hidden="true" />
      </button>
      <div className="min-w-0 flex-1 py-1">
        <Title>{children}</Title>
      </div>
      {acao}
    </header>
  );
}
