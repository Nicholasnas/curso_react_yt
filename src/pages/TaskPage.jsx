import { useNavigate, useSearchParams } from "react-router-dom"
import { ChevronLeftIcon } from "lucide-react"
import Title from "../components/Title";

export default function TaskPage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const title = searchParams.get('title');
    const description = searchParams.get('description');

    return (
        <div className="h-screen w-screen bg-slate-500 p-6"> 
            <div className="w-[500px] mx-auto space-y-4 ">
                <div className="flex justify-center relative mb-6">
                    <button 
                        className="absolute left-0 top-0 buttom-0 text-slate-100"
                        onClick={() => navigate(-1)}> {/* Volta para a página anterior */}
                        <ChevronLeftIcon></ChevronLeftIcon>
                    </button>
                    <Title>Detalhes da Tarefa</Title>
                </div>
        
                <div className="space-y-3 mt-4 p-6 bg-slate-200 rounded-md shadow-sm flex flex-col">
                    <h2 className="text-xl font-bold text-slate-600">{title}</h2>
                    <p className="text-slate-600">{description}</p>
                </div>
            </div>
        </div>
    )
}
