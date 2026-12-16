import { ChevronRightIcon, TrashIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Button from "./Button";

function Tasks({tasks, onTaskClick, onDeleteTaskClick}) {
  const navigate = useNavigate(); 
  
  function onSeeDetailsClick(task){
    const query = new URLSearchParams();
    query.set('title', task.title);
    query.set('description', task.description);
    navigate(`/task?${query.toString()}`);
  }
  
  return (
    <div>
      <ul className="space-y-3 mt-4 p-6 bg-slate-200 rounded-md shadow-sm">
        {tasks.map((task) => (
          <li className="flex gap-2" key={task.id}>
            <Button 
             onClick={() => onTaskClick(task.id)}
              className={`w-full text-left ${task.iscompleted ? 'line-through' : ''}`}>
              {task.title}
            </Button>

            <Button
              onClick={() => onSeeDetailsClick(task)}>
              <ChevronRightIcon className="w-6 h-6 text-white" />
            </Button>

            <Button 
              onClick={() => onDeleteTaskClick(task.id)}> 
              <TrashIcon className="w-6 h-6 text-white" />
            </Button>
          </li>
        ))}
      </ul>
    </div> 
  );
}

export default Tasks;