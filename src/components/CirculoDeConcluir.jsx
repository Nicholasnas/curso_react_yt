import { CheckIcon } from "lucide-react";

export default function CirculoDeConcluir({ titulo, feito, onClick }) {
  return (
    <button
      type="button"
      aria-label={`Done: ${titulo}`}
      aria-pressed={feito}
      onClick={onClick}
      className="group flex h-12 w-11 shrink-0 items-center justify-center rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-tinta"
    >
      <span
        className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition-colors ${
          feito ? "border-folha bg-folha" : "border-borda group-hover:border-folha"
        }`}
      >
        {feito && <CheckIcon className="h-4 w-4 text-sobre" strokeWidth={3} aria-hidden="true" />}
      </span>
    </button>
  );
}
