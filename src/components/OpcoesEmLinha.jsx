export default function OpcoesEmLinha({ nome, opcoes, valor, onChange }) {
  return (
    <div className="flex rounded-xl bg-fundo p-1">
      {opcoes.map((opcao) => (
        <label key={opcao.valor} className="relative flex-1 cursor-pointer">
          <input
            type="radio"
            name={nome}
            value={opcao.valor}
            aria-label={opcao.descricao}
            checked={valor === opcao.valor}
            onChange={() => onChange(opcao.valor)}
            className="peer sr-only"
          />
          <span className="flex min-h-10 items-center justify-center rounded-lg font-medium tabular-nums transition-colors hover:bg-apagado peer-checked:bg-tinta peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-1 peer-focus-visible:outline-tinta">
            {opcao.rotulo}
          </span>
        </label>
      ))}
    </div>
  );
}
