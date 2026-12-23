import { useNavigate } from "react-router-dom";
import { ChevronLeftIcon } from "lucide-react";
import Title from "./Title";

export default function PageHeader({ children }) {
  const navigate = useNavigate();

  return (
    <div className="relative mb-6 flex items-center justify-center">
      <button
        type="button"
        aria-label="Voltar"
        className="absolute left-0 rounded-md p-1 text-slate-100 hover:bg-slate-600"
        onClick={() => navigate("/")}
      >
        <ChevronLeftIcon />
      </button>
      <Title>{children}</Title>
    </div>
  );
}
