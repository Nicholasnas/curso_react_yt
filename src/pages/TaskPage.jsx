import { useNavigate, useParams } from "react-router-dom"
import { ChevronLeftIcon } from "lucide-react"
import Title from "../components/Title";
import Button from "../components/Button";
import PomodoroTimer from "../components/PomodoroTimer";
import PrioritySelect from "../components/PrioritySelect";
import SubtaskList from "../components/SubtaskList";
import { useTasks } from "../tasks/TasksContext";

const cartao = "space-y-3 p-6 bg-white/90 rounded-xl shadow-sm flex flex-col";

export default function TaskPage() {
    const navigate = useNavigate();
    const { id } = useParams();
    const {
        getTask,
        setPriority,
        setEstimate,
        addSubtask,
        toggleSubtask,
        removeSubtask,
        moveSubtask,
        incrementPomodoro,
    } = useTasks();
    const task = getTask(id);

    return (
        <div className="min-h-screen bg-slate-500 p-6">
            <div className="w-full max-w-[500px] mx-auto space-y-4">
                <div className="flex justify-center items-center relative mb-6">
                    <button
                        type="button"
                        aria-label="Voltar"
                        className="absolute left-0 p-1 rounded-md text-slate-100 hover:bg-slate-600"
                        onClick={() => navigate('/')}>
                        <ChevronLeftIcon />
                    </button>
                    <Title>Detalhes da Tarefa</Title>
                </div>

                {task ? (
                    <>
                        <div className={cartao}>
                            <h2 className="text-xl font-bold text-slate-700 break-words">
                                {task.title}
                            </h2>
                            <p className="text-slate-600 whitespace-pre-wrap break-words">
                                {task.description || <span className="italic text-slate-400">Sem descrição.</span>}
                            </p>
                            <PrioritySelect
                                priority={task.priority}
                                estimate={task.pomodorosEstimated}
                                onPriorityChange={(priority) => setPriority(task.id, priority)}
                                onEstimateChange={(value) => setEstimate(task.id, value)}
                            />
                        </div>

                        <div className={cartao}>
                            <PomodoroTimer task={task} onFocoConcluido={() => incrementPomodoro(task.id)} />
                        </div>

                        <div className={cartao}>
                            <SubtaskList
                                subtasks={task.subtasks}
                                onAdd={(title) => addSubtask(task.id, title)}
                                onToggle={(subId) => toggleSubtask(task.id, subId)}
                                onRemove={(subId) => removeSubtask(task.id, subId)}
                                onMove={(from, to) => moveSubtask(task.id, from, to)}
                            />
                        </div>
                    </>
                ) : (
                    <div className={`${cartao} items-center text-center`}>
                        <h2 className="text-xl font-bold text-slate-700">Tarefa não encontrada</h2>
                        <Button className="px-4 bg-slate-600 hover:bg-slate-700" onClick={() => navigate('/')}>
                            Voltar para a lista
                        </Button>
                    </div>
                )}
            </div>
        </div>
    )
}
