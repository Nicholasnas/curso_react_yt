const TRECHO_DE_CODIGO = /`([^`]+)`/;

export default function TextoComCodigo({ texto }) {
  // O split com grupo devolve texto e código alternados: os de posição ímpar são código
  return texto.split(TRECHO_DE_CODIGO).map((parte, posicao) =>
    posicao % 2 === 1 ? (
      <code key={posicao} className="break-words rounded bg-apagado px-1 font-mono text-[0.9em] text-tinta">
        {parte}
      </code>
    ) : (
      parte
    ),
  );
}
