import { useSortable } from "@dnd-kit/sortable";
import { GripVerticalIcon } from "lucide-react";
import { BOTAO_DE_ICONE } from "./folha";

const paraCss = (t) => (t ? `translate3d(${t.x}px, ${t.y}px, 0)` : undefined);

const LINHA = "relative before:pointer-events-none before:absolute before:inset-x-3 before:h-0.5 before:rounded-full before:bg-destaque";
const ONDE_ENTRA = { antes: `${LINHA} before:-top-px`, depois: `${LINHA} before:-bottom-px` };

const EM_ARRASTE = {
  direto: "relative z-10 rounded-xl bg-cartao shadow-lg",
  comCopia: "opacity-30",
};

export default function SortableItem({ id, label, className = "", marca = null, arraste = "direto", children }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: paraCss(transform), transition }}
      className={`flex items-center ${isDragging ? EM_ARRASTE[arraste] : ""} ${
        marca ? ONDE_ENTRA[marca] : ""
      } ${className}`}
    >
      {children}
      <button
        type="button"
        ref={setActivatorNodeRef}
        aria-label={`Drag: ${label}`}
        className={`${BOTAO_DE_ICONE} touch-none cursor-grab active:cursor-grabbing`}
        {...attributes}
        {...listeners}
      >
        <GripVerticalIcon className="h-5 w-5" aria-hidden="true" />
      </button>
    </li>
  );
}
