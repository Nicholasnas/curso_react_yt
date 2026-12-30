import { useId } from "react";
import { contar } from "./rotulos";

const ERROS_VISIVEIS = 3;

export default function CampoDeEtapas({ rotulo, valor, lista, onChange }) {
  const id = useId();
  const modulos = lista.modulos.filter(({ nome }) => nome !== "").length;
  const previa = [modulos > 0 && contar(modulos, "module"), contar(lista.etapas, "step")].filter(Boolean).join(", ");

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-tinta-fraca">
        {rotulo}
      </label>
      <textarea
        id={id}
        rows={5}
        value={valor}
        placeholder={"# Module 1\nFirst step\nSecond step"}
        onChange={(evento) => onChange(evento.target.value)}
        className="mt-1 block w-full rounded-xl border border-borda bg-cartao px-3 py-2 text-tinta placeholder:text-tinta-fraca outline-none focus:border-tinta focus:ring-2 focus:ring-apagado"
      />
      <p className="mt-1 text-sm text-tinta-fraca">One step per line. Start a line with # to name a module.</p>
      <div aria-live="polite" className="text-sm">
        {lista.etapas + modulos > 0 && <p className="mt-1 font-medium">{previa}</p>}
        {lista.erros.slice(0, ERROS_VISIVEIS).map((erro) => (
          <p key={erro} className="mt-1 text-tomate-escuro">
            {erro}
          </p>
        ))}
      </div>
    </div>
  );
}
