import { MINUTOS_DE_FOCO } from "../pomodoro/pomodoro";
import OpcoesEmLinha from "./OpcoesEmLinha";

const OPCOES = MINUTOS_DE_FOCO.map((minutos) => ({
  valor: minutos,
  rotulo: minutos,
  descricao: `${minutos} minutes`,
}));

export default function DuracaoDoFoco({ minutos, onChange }) {
  return (
    <fieldset className="mt-4 min-w-0">
      <legend className="sr-only">Focus minutes</legend>
      <OpcoesEmLinha nome="duracao" opcoes={OPCOES} valor={minutos} onChange={onChange} />
    </fieldset>
  );
}
