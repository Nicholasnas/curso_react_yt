import { CheckIcon, ChevronRightIcon, TrashIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Button from "./Button";

function Tasks({ tasks, onTaskClick, onDeleteTaskClick }) {
  const navigate = useNavigate();

  function onSeeDetailsClick(task) {
    const query = new URLSearchParams();
    query.set("title", task.title);
    query.set("description", task.description ?? "");
    navigate(`/task?${query.toString()}`);
  }

  // Estado vazio: mostra uma mensagem em vez de uma caixa vazia
  if (tasks.length === 0) {
    return (
      <div className="p-6 bg-white/90 rounded-xl shadow-sm text-center text-slate-500">
        Nenhuma tarefa ainda. Adicione a primeira acima!
      </div>
    );
  }

  const completed = tasks.filter((task) => task.iscompleted).length;

  return (
    <div className="p-4 bg-white/90 rounded-xl shadow-sm">
      <p className="px-2 pb-3 text-sm text-slate-500">
        {completed} de {tasks.length} concluída(s)
      </p>
      <ul className="space-y-2">
        {tasks.map((task) => (
          <li className="flex gap-2" key={task.id}>
            {/* O título fica DENTRO do botão, assim a linha inteira é clicável */}
            <button
              type="button"
              onClick={() => onTaskClick(task.id)}
              aria-pressed={!!task.iscompleted}
              className={`flex flex-1 min-w-0 items-center gap-3 text-left p-2 rounded-md transition-colors ${
                task.iscompleted
                  ? "bg-slate-200 text-slate-400"
                  : "bg-slate-400 text-white hover:bg-slate-500"
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 ${
                  task.iscompleted ? "border-green-500 bg-green-500" : "border-white"
                }`}
              >
                {task.iscompleted && <CheckIcon className="w-4 h-4 text-white" />}
              </span>
              <span className={`truncate ${task.iscompleted ? "line-through" : ""}`}>
                {task.title}
              </span>
            </button>

            <Button
              aria-label="Ver detalhes"
              title="Ver detalhes"
              onClick={() => onSeeDetailsClick(task)}
            >
              <ChevronRightIcon className="w-5 h-5" />
            </Button>

            <Button
              aria-label="Excluir tarefa"
              title="Excluir tarefa"
              className="hover:bg-red-500"
              onClick={() => onDeleteTaskClick(task.id)}
            >
              <TrashIcon className="w-5 h-5" />
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Tasks;
