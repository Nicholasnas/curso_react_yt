const PONTOS = {
  alta: { cor: "bg-rose-500", texto: "High priority" },
  media: { cor: "bg-amber-400", texto: "Medium priority" },
  baixa: { cor: "bg-sky-400", texto: "Low priority" },
};

export default function PontoDePrioridade({ priority }) {
  const { cor, texto } = PONTOS[priority];
  return (
    <span
      data-prioridade={priority}
      title={texto}
      className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-white ${cor}`}
    >
      <span className="sr-only">{texto}</span>
    </span>
  );
}
