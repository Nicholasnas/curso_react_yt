import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom"
import { ChevronLeftIcon, PencilIcon } from "lucide-react"
import Title from "../components/Title";
import Button from "../components/Button";
import PomodoroTimer from "../components/PomodoroTimer";
import EstimateStepper from "../components/EstimateStepper";
import PrioritySelect from "../components/PrioritySelect";
import SubtaskList from "../components/SubtaskList";
import TaskEditor from "../components/TaskEditor";
import { useTasks } from "../tasks/TasksContext";

const cartao = "space-y-3 p-6 bg-white/90 rounded-xl shadow-sm flex flex-col";

export default function TaskPage() {
    const navigate = useNavigate();
    const { id } = useParams();
    const {
        getTask,
        editTask,
        setPriority,
        setEstimate,
        addSubtask,
        toggleSubtask,
        removeSubtask,
        moveSubtask,
    } = useTasks();
    const task = getTask(id);
    const [editando, setEditando] = useState(false);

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
                            {editando ? (
                                <TaskEditor
                                    task={task}
                                    onSave={(title, description) => {
                                        editTask(task.id, title, description);
                                        setEditando(false);
                                    }}
                                    onCancel={() => setEditando(false)}
                                />
                            ) : (
                                <>
                                    <div className="flex items-start justify-between gap-2">
                                        <h2 className="text-xl font-bold text-slate-700 break-words min-w-0">
                                            {task.title}
                                        </h2>
                                        <Button aria-label="Editar tarefa" title="Editar tarefa" onClick={() => setEditando(true)}>
                                            <PencilIcon className="w-4 h-4" />
                                        </Button>
                                    </div>
                                    <p className="text-slate-600 whitespace-pre-wrap break-words">
                                        {task.description || <span className="italic text-slate-400">Sem descrição.</span>}
                                    </p>
                                </>
                            )}
                            <div className="grid gap-4 sm:grid-cols-2">
                                <PrioritySelect
                                    priority={task.priority}
                                    onChange={(priority) => setPriority(task.id, priority)}
                                />
                                <EstimateStepper
                                    estimate={task.pomodorosEstimated}
                                    done={task.pomodorosDone}
                                    onChange={(value) => setEstimate(task.id, value)}
                                />
                            </div>
                        </div>

                        <div className={cartao}>
                            <PomodoroTimer task={task} />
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
