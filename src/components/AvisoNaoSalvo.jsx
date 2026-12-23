import { useTasks } from "../tasks/TasksContext";

export default function AvisoNaoSalvo() {
  const { naoSalvo } = useTasks();
  if (!naoSalvo) return null;

  return (
    <p role="alert" className="sticky top-0 z-40 bg-red-700 px-4 py-2 text-center text-sm font-medium text-white">
      A última mudança não foi salva. O armazenamento do navegador pode estar cheio.
    </p>
  );
}
