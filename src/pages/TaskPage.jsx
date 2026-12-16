import { useNavigate, useSearchParams } from "react-router-dom"
import { ChevronLeftIcon } from "lucide-react"
import Title from "../components/Title";

export default function TaskPage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const title = searchParams.get('title');
    const description = searchParams.get('description');

    return (
        <div className="min-h-screen bg-slate-500 p-6">
            <div className="w-full max-w-[500px] mx-auto space-y-4">
                <div className="flex justify-center items-center relative mb-6">
                    <button
                        type="button"
                        aria-label="Voltar"
                        className="absolute left-0 p-1 rounded-md text-slate-100 hover:bg-slate-600"
                        // Volta para a lista (funciona mesmo se a página foi aberta direto pelo link)
                        onClick={() => navigate('/')}>
                        <ChevronLeftIcon />
                    </button>
                    <Title>Detalhes da Tarefa</Title>
                </div>

                <div className="space-y-3 p-6 bg-white/90 rounded-xl shadow-sm flex flex-col">
                    <h2 className="text-xl font-bold text-slate-700 break-words">
                        {title || 'Tarefa não encontrada'}
                    </h2>
                    <p className="text-slate-600 whitespace-pre-wrap break-words">
                        {description || <span className="italic text-slate-400">Sem descrição.</span>}
                    </p>
                </div>
            </div>
        </div>
    )
}
