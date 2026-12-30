import { Link } from "react-router-dom";
import { ChevronRightIcon, GraduationCapIcon } from "lucide-react";
import { FOLHA } from "../folha";
import { REVISAO_DO_DIA, contarCartoes } from "./rotulos";

export default function LinhaDaRevisao({ total }) {
  return (
    <Link
      to={`/review/${REVISAO_DO_DIA}`}
      className={`${FOLHA} flex min-h-12 items-center gap-3 px-4 py-2 font-medium transition-colors hover:bg-apagado focus-visible:outline focus-visible:outline-2 focus-visible:outline-tinta`}
    >
      <GraduationCapIcon className="h-5 w-5 shrink-0 text-tinta-fraca" aria-hidden="true" />
      <span className="flex-1">Review {contarCartoes(total)}</span>
      <ChevronRightIcon className="h-5 w-5 shrink-0 text-tinta-fraca" aria-hidden="true" />
    </Link>
  );
}
