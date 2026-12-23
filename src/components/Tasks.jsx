import { useNavigate } from "react-router-dom";
import SortableList from "./SortableList";
import TaskCard from "./TaskCard";
import { useAgora } from "../hooks/useAgora";

function Tasks({ tasks, andamentoDe, onTaskClick, onDeleteTaskClick, onMove }) {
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
      <SortableList
        items={tasks}
        getLabel={(task) => task.title}
        onMove={onMove}
        className="space-y-2"
        renderItem={(task) => (
          <TaskCard
            task={task}
            agora={agora}
            andamento={andamentoDe(task.id)}
            onToggle={onTaskClick}
            onSeeDetails={onSeeDetailsClick}
            onDelete={onDeleteTaskClick}
          />
        )}
      />
    </div>
  );
}

export default Tasks;
