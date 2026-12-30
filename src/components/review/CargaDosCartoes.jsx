import Button from "../Button";
import { FOLHA } from "../folha";

export default function CargaDosCartoes({ falhou, onTentarDeNovo }) {
  if (!falhou) return <p className="px-1 text-tinta-fraca">Loading cards</p>;
  return (
    <div className={`${FOLHA} space-y-3 p-4 sm:p-5`}>
      <p role="alert">Could not load the cards.</p>
      <Button variante="principal" onClick={onTentarDeNovo}>
        Try again
      </Button>
    </div>
  );
}
