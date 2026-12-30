import { Navigate, useParams } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import CargaDosCartoes from "../components/review/CargaDosCartoes";
import ConceitosDaTrilha from "../components/review/ConceitosDaTrilha";
import { carregarProntos } from "../cards/catalogo";
import { carregarRevisoes } from "../cards/storage";
import { trilhaPorId } from "../cards/trilhas";
import { useCartoes } from "../cards/useCartoes";

export default function PathPage({ storage = window.localStorage, carregar = carregarProntos }) {
  const { trilhaId } = useParams();
  const { cartoes, falhou, tentarDeNovo } = useCartoes(carregar, storage);
  const trilha = trilhaPorId(trilhaId);

  if (trilha === undefined) return <Navigate to="/review" replace />;

  return (
    <div className="min-h-screen px-4 py-5 sm:px-6">
      <div className="mx-auto w-full max-w-[500px] space-y-4">
        <PageHeader voltarPara="/review">{trilha.nome}</PageHeader>
        {cartoes === null ? (
          <CargaDosCartoes falhou={falhou} onTentarDeNovo={tentarDeNovo} />
        ) : (
          <>
            <p className="px-1 text-tinta-fraca">Follow the order, or open any topic.</p>
            <ConceitosDaTrilha trilha={trilha} cartoes={cartoes} revisoes={carregarRevisoes(storage)} />
          </>
        )}
      </div>
    </div>
  );
}
