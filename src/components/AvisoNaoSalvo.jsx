import { useMetas } from "../metas/metasContexto";
import { useTasks } from "../tasks/TasksContext";

export default function AvisoNaoSalvo() {
  const tarefas = useTasks();
  const metas = useMetas();
  if (!tarefas.naoSalvo && !metas.naoSalvo) return null;

  return (
    <p role="alert" className="sticky top-0 z-40 bg-tomate-escuro px-4 py-2 text-center text-sm font-medium text-sobre">
      Your last change was not saved. Your browser storage may be full.
    </p>
  );
}
