const RETA_FINAL = 5;

export default function BarraDeTempo({ restante, segundos }) {
  const acabando = restante <= RETA_FINAL;
  return (
    <div className="flex items-center gap-3">
      <span aria-hidden="true" className="h-1.5 flex-1 overflow-hidden rounded-full bg-apagado">
        <span
          className={`block h-full transition-all ${acabando ? "bg-tomate" : "bg-destaque"}`}
          style={{ width: `${(restante / segundos) * 100}%` }}
        />
      </span>
      <span
        aria-hidden="true"
        className={`w-9 text-right text-sm font-medium tabular-nums ${acabando ? "text-tomate-escuro" : "text-tinta-fraca"}`}
      >
        {restante} s
      </span>
      <span role="status" aria-label="Time left" className="sr-only">
        {acabando && restante > 0 && `${RETA_FINAL} seconds left`}
      </span>
    </div>
  );
}
