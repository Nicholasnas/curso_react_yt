import { useNavigate } from "react-router-dom";
import TaskCard from "./TaskCard";
import { useAgora } from "../hooks/useAgora";

function Tasks({ tasks, onTaskClick, onDeleteTaskClick }) {
  const navigate = useNavigate();
  const agora = useAgora();

  function onSeeDetailsClick(task) {
    navigate(`/task/${encodeURIComponent(task.id)}`);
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
        {tasks.map((task) => (
          <li className="flex gap-2" key={task.id}>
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
