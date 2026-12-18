import { useRef } from "react";
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import TaskCard from "./TaskCard";
import { useAgora } from "../hooks/useAgora";

const botaoSeta =
  "flex h-1/2 items-center justify-center rounded px-1 text-slate-500 hover:bg-slate-200 disabled:opacity-30 disabled:hover:bg-transparent";

function Tasks({ tasks, onTaskClick, onDeleteTaskClick, onMove }) {
  const navigate = useNavigate();
  const agora = useAgora();
  const arrastando = useRef(null);

  function onSeeDetailsClick(task) {
    navigate(`/task/${encodeURIComponent(task.id)}`);
  }

  function onDragStart(event, index) {
    arrastando.current = index;
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", tasks[index].id);
  }

  function onDrop(event, index) {
    event.preventDefault();
    if (arrastando.current !== null) onMove(arrastando.current, index);
    arrastando.current = null;
  }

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
        {tasks.map((task, index) => (
          <li
            className="flex gap-1"
            key={task.id}
            draggable
            onDragStart={(event) => onDragStart(event, index)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => onDrop(event, index)}
          >
            <div className="flex flex-col">
              <button
                type="button"
                aria-label={`Mover para cima: ${task.title}`}
                className={botaoSeta}
                disabled={index === 0}
                onClick={() => onMove(index, index - 1)}
              >
                <ChevronUpIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label={`Mover para baixo: ${task.title}`}
                className={botaoSeta}
                disabled={index === tasks.length - 1}
                onClick={() => onMove(index, index + 1)}
              >
                <ChevronDownIcon className="w-4 h-4" />
              </button>
            </div>
            <TaskCard
              task={task}
              agora={agora}
              onToggle={onTaskClick}
              onSeeDetails={onSeeDetailsClick}
              onDelete={onDeleteTaskClick}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Tasks;
