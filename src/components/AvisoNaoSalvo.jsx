import { useTasks } from "../tasks/TasksContext";

export default function AvisoNaoSalvo() {
  const { naoSalvo } = useTasks();
  if (!naoSalvo) return null;

  return (
    <p role="alert" className="sticky top-0 z-40 bg-tomate-escuro px-4 py-2 text-center text-sm font-medium text-white">
      Your last change was not saved. Your browser storage may be full.
    </p>
  );
}
