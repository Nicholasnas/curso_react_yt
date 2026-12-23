const PONTOS = {
  alta: { cor: "bg-tomate", texto: "High priority" },
  media: { cor: "bg-amber-500", texto: "Medium priority" },
  baixa: { cor: "bg-sky-500", texto: "Low priority" },
};

export default function PontoDePrioridade({ priority }) {
  const { cor, texto } = PONTOS[priority];
  return (
    <span
      data-prioridade={priority}
      title={texto}
      className={`mr-1.5 inline-block h-2 w-2 shrink-0 rounded-full ${cor}`}
    >
      <span className="sr-only">{texto}</span>
    </span>
  );
}
