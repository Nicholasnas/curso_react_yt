import { useState } from "react";
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import BarraDoApp from "../components/BarraDoApp";
import Title from "../components/Title";
import CargaDosCartoes from "../components/review/CargaDosCartoes";
import Catalogo from "../components/review/Catalogo";
import EstudoDoAssunto from "../components/review/EstudoDoAssunto";
import RevisaoDoDia from "../components/review/RevisaoDoDia";
import { REVISAO_DO_DIA, TODOS_OS_ASSUNTOS } from "../components/review/rotulos";
import { carregarProntos } from "../cards/catalogo";
import { carregarPreferencias, carregarRevisoes, salvarPreferencias } from "../cards/storage";
import { conceitoPorId, enderecoDaTrilha, enderecoDoConceito, trilhaDoConceito, trilhaPorId } from "../cards/trilhas";
import { useCartoes } from "../cards/useCartoes";
import { useAgora } from "../hooks/useAgora";
import { diaLocal } from "../lib/datas";

const CATALOGO = "/review";

export default function ReviewPage({ storage = window.localStorage, carregar = carregarProntos }) {
  const { assunto } = useParams();
  const [escolha] = useSearchParams();
  const { key: visita } = useLocation();
  const navigate = useNavigate();
  const hoje = diaLocal(useAgora());
  const { cartoes, falhou, tentarDeNovo } = useCartoes(carregar, storage);
  const [preferencias, setPreferencias] = useState(() => carregarPreferencias(storage));
  const { escondidos } = preferencias;

  function mudarPreferencias(mudanca) {
    const novas = { ...preferencias, ...mudanca };
    setPreferencias(novas);
    salvarPreferencias(storage, novas);
  }

  function esconder() {
    mudarPreferencias({ escondidos: [...escondidos, assunto] });
    navigate(CATALOGO);
  }

  function estudo() {
    if (assunto === REVISAO_DO_DIA) {
      return (
        <RevisaoDoDia storage={storage} cartoes={cartoes} preferencias={preferencias} onMudar={mudarPreferencias} />
      );
    }
    const todos = assunto === TODOS_OS_ASSUNTOS;
    const conceito = conceitoPorId(escolha.get("concept"));
    const doAssunto = conceito?.assunto === assunto ? conceito : undefined;
    const trilha = trilhaPorId(escolha.get("path"));
    // Esconder organiza o catálogo. Quem chega pela trilha escolheu estudar este conceito
    const escondido = escondidos.includes(assunto);
    const liberado = !escondido || (doAssunto !== undefined && trilha !== undefined);
    const existe = todos || (liberado && cartoes.some((cartao) => cartao.assunto === assunto));
    // Um assunto escondido só abre por uma trilha, então a base dele leva à trilha em que está
    const enderecoDaBase = (base) =>
      enderecoDoConceito(base, (trilha ?? (escondidos.includes(base.assunto) ? trilhaDoConceito(base) : undefined))?.id);
    if (!existe) return <Navigate to={CATALOGO} replace />;
    return (
      <EstudoDoAssunto
        key={visita}
        storage={storage}
        cartoes={cartoes}
        assunto={todos ? null : assunto}
        temaInicial={doAssunto?.tema}
        voltarPara={trilha === undefined ? CATALOGO : enderecoDaTrilha(trilha)}
        preferencias={escondido ? { ...preferencias, escondidos: escondidos.filter((id) => id !== assunto) } : preferencias}
        hoje={hoje}
        enderecoDaBase={enderecoDaBase}
        onMudar={mudarPreferencias}
        onEsconder={escondido ? undefined : esconder}
      />
    );
  }

  function catalogo() {
    return (
      <>
        <BarraDoApp />
        <Title>Review cards</Title>
        {cartoes === null ? (
          <CargaDosCartoes falhou={falhou} onTentarDeNovo={tentarDeNovo} />
        ) : (
          <Catalogo
            cartoes={cartoes}
            revisoes={carregarRevisoes(storage)}
            escondidos={escondidos}
            hoje={hoje}
            onMostrar={(id) => mudarPreferencias({ escondidos: escondidos.filter((outro) => outro !== id) })}
          />
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen px-4 py-5 sm:px-6">
      <div className="mx-auto w-full max-w-[500px] space-y-4">
        {assunto !== undefined && cartoes !== null ? estudo() : catalogo()}
      </div>
    </div>
  );
}
