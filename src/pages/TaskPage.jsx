import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom"
import { PencilIcon, TrashIcon } from "lucide-react"
import PageHeader from "../components/PageHeader";
import Button from "../components/Button";
import PomodoroTimer from "../components/PomodoroTimer";
import DescricaoDaTarefa from "../components/DescricaoDaTarefa";
import DueDateField from "../components/DueDateField";
import EstimateStepper from "../components/EstimateStepper";
import PrioritySelect from "../components/PrioritySelect";
import SubtaskList from "../components/SubtaskList";
import TitleEditor from "../components/TitleEditor";
import { FOLHA } from "../components/folha";
import { conceitoPorId, enderecoDoConceito } from "../cards/trilhas";
import { formatarCriadaEm } from "../lib/datas";
import { etapaDaTarefa, metaDaEtapa } from "../metas/ligacao";
import { useMetas } from "../metas/metasContexto";
import { useAcoesComDesfazer } from "../tasks/desfazerContexto";
import { useTasks } from "../tasks/TasksContext";

const cartao = `${FOLHA} p-4 sm:p-5`;

function Detalhes({ task }) {
    const navigate = useNavigate();
    const {
        setTitle,
        setDescription,
        setPriority,
        setEstimate,
        setFocusMinutes,
        setDue,
        setRepeat,
        setStudy,
        addSubtask,
        toggleSubtask,
        removeSubtask,
        moveSubtask,
    } = useTasks();
    const { excluir: excluirTarefa } = useAcoesComDesfazer();
    const { metas } = useMetas();
    const [editando, setEditando] = useState(false);

    const conceito = conceitoPorId(etapaDaTarefa(metas, task.stepId)?.conceitoId);
    const estudar = () => navigate(enderecoDoConceito(conceito, metaDaEtapa(metas, task.stepId).trilhaId));

    function excluir() {
        navigate('/');
        excluirTarefa(task.id);
    }

    return (
        <>
            <PageHeader
                acao={
                    !editando && (
                        <Button
                            variante="discreto"
                            className="-mr-2 px-0 hover:bg-apagado"
                            aria-label="Edit title"
                            title="Edit title"
                            onClick={() => setEditando(true)}
                        >
                            <PencilIcon className="h-5 w-5" aria-hidden="true" />
                        </Button>
                    )
                }
            >
                {task.title}
            </PageHeader>

            {editando && (
                <div className={cartao}>
                    <TitleEditor
                        title={task.title}
                        onSave={(title) => {
                            setTitle(task.id, title);
                            setEditando(false);
                        }}
                        onCancel={() => setEditando(false)}
                    />
                </div>
            )}

            {conceito !== undefined && (
                <Button variante="principal" className="w-full" onClick={estudar}>
                    Study this topic
                </Button>
            )}

            <DescricaoDaTarefa
                description={task.description}
                onChange={(description) => setDescription(task.id, description)}
            />

            <div className={cartao}>
                <PomodoroTimer task={task} onMinutesChange={(minutes) => setFocusMinutes(task.id, minutes)} />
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

            <div className={`${cartao} space-y-4`}>
                <DueDateField
                    dueDate={task.dueDate}
                    repeat={task.repeat}
                    onDueChange={(day) => setDue(task.id, day)}
                    onRepeatChange={(repeat) => setRepeat(task.id, repeat)}
                />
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
                <label className="flex min-h-11 cursor-pointer items-center gap-3">
                    <input
                        type="checkbox"
                        className="h-5 w-5 shrink-0 accent-folha"
                        aria-describedby="sobre-estudo"
                        checked={task.study}
                        onChange={() => setStudy(task.id, !task.study)}
                    />
                    Study task
                </label>
                <p id="sobre-estudo" className="!mt-0 text-sm text-tinta-fraca">
                    Helps you recall after each focus and review it later.
                </p>
            </div>

            <div className="flex items-center justify-between gap-3 px-1">
                <p className="text-sm text-tinta-fraca">{formatarCriadaEm(task.createdAt)}</p>
                <Button variante="perigo" className="-mr-3" onClick={excluir}>
                    <TrashIcon className="h-5 w-5" aria-hidden="true" />
                    Delete task
                </Button>
            </div>
        </>
    );
}

export default function TaskPage() {
    const navigate = useNavigate();
    const { id } = useParams();
    const { getTask } = useTasks();
    const task = getTask(id);

    return (
        <div className="min-h-screen px-4 py-5 sm:px-6">
            <div className="mx-auto w-full max-w-[500px] space-y-4">
                {task ? (
                    <Detalhes key={task.id} task={task} />
                ) : (
                    <>
                        <PageHeader>Task not found</PageHeader>
                        <Button variante="principal" className="w-full" onClick={() => navigate('/')}>
                            Back to the list
                        </Button>
                    </>
                )}
            </div>
        </div>
    )
}
