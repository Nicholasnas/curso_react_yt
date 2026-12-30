import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import Button from "../components/Button";
import PageHeader from "../components/PageHeader";
import CargaDosCartoes from "../components/review/CargaDosCartoes";
import ConceitosDaTrilha from "../components/review/ConceitosDaTrilha";
import SeguirTrilha from "../components/review/SeguirTrilha";
import { carregarProntos } from "../cards/catalogo";
import { carregarRevisoes } from "../cards/storage";
import { trilhaPorId } from "../cards/trilhas";
import { useCartoes } from "../cards/useCartoes";
import { useAgora } from "../hooks/useAgora";
import { diaLocal } from "../lib/datas";
import { metaDaTrilha } from "../metas/ligacao";
import { useMetas } from "../metas/metasContexto";

function Conteudo({ trilha, cartoes, revisoes }) {
  const { metas, criar } = useMetas();
  const navigate = useNavigate();
  const hoje = diaLocal(useAgora());
  const [escolhendo, setEscolhendo] = useState(false);
  const meta = metaDaTrilha(metas, trilha.id);

  if (escolhendo && meta === undefined) {
    return (
      <SeguirTrilha
        trilha={trilha}
        cartoes={cartoes}
        revisoes={revisoes}
        hoje={hoje}
        onSalvar={(dados) => navigate(`/goals/${criar(dados)}`)}
        onCancelar={() => setEscolhendo(false)}
      />
    );
  }

  return (
    <>
      <p className="px-1 text-tinta-fraca">Follow the order, or open any topic.</p>
      <ConceitosDaTrilha trilha={trilha} cartoes={cartoes} revisoes={revisoes} meta={meta} />
      {meta === undefined ? (
        <Button variante="principal" className="w-full" onClick={() => setEscolhendo(true)}>
          Follow this path
        </Button>
      ) : (
        <Button variante="principal" className="w-full" onClick={() => navigate(`/goals/${meta.id}`)}>
          Open goal
        </Button>
      )}
    </>
  );
}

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
          <Conteudo trilha={trilha} cartoes={cartoes} revisoes={carregarRevisoes(storage)} />
        )}
      </div>
    </div>
  );
}
