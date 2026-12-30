import { useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import BarraDoApp from "../components/BarraDoApp";
import Button from "../components/Button";
import Title from "../components/Title";
import { FOLHA } from "../components/folha";
import Catalogo from "../components/review/Catalogo";
import EstudoDoAssunto from "../components/review/EstudoDoAssunto";
import RevisaoDoDia from "../components/review/RevisaoDoDia";
import { REVISAO_DO_DIA, TODOS_OS_ASSUNTOS } from "../components/review/rotulos";
import { carregarProntos } from "../cards/catalogo";
import { carregarPreferencias, carregarRevisoes, comOsDaPessoa, salvarPreferencias } from "../cards/storage";
import { useAgora } from "../hooks/useAgora";
import { diaLocal } from "../lib/datas";

const FALHOU = "falhou";
const CATALOGO = "/review";

export default function ReviewPage({ storage = window.localStorage, carregar = carregarProntos }) {
  const { assunto } = useParams();
  const navigate = useNavigate();
  const hoje = diaLocal(useAgora());
  const [cartoes, setCartoes] = useState(null);
  const [preferencias, setPreferencias] = useState(() => carregarPreferencias(storage));
  const { escondidos } = preferencias;

  useEffect(() => {
    if (cartoes !== null) return undefined;
    let ativo = true;
    carregar().then(
      (lista) => ativo && setCartoes(comOsDaPessoa(lista, storage)),
      (erro) => {
        console.error("Não foi possível carregar os cartões.", erro);
        if (ativo) setCartoes(FALHOU);
      },
    );
    return () => {
      ativo = false;
    };
  }, [cartoes, carregar, storage]);

  function mudarPreferencias(mudanca) {
    const novas = { ...preferencias, ...mudanca };
    setPreferencias(novas);
    salvarPreferencias(storage, novas);
  }

  function esconder() {
    mudarPreferencias({ escondidos: [...escondidos, assunto] });
    navigate(CATALOGO);
  }

  function conteudo() {
    if (assunto === REVISAO_DO_DIA && Array.isArray(cartoes)) {
      return (
        <RevisaoDoDia storage={storage} cartoes={cartoes} preferencias={preferencias} onMudar={mudarPreferencias} />
      );
    }
    if (assunto !== undefined && Array.isArray(cartoes)) {
      const todos = assunto === TODOS_OS_ASSUNTOS;
      const existe = todos || (!escondidos.includes(assunto) && cartoes.some((cartao) => cartao.assunto === assunto));
      if (!existe) return <Navigate to={CATALOGO} replace />;
      return (
        <EstudoDoAssunto
          key={assunto}
          storage={storage}
          cartoes={cartoes}
          assunto={todos ? null : assunto}
          preferencias={preferencias}
          hoje={hoje}
          onMudar={mudarPreferencias}
          onEsconder={esconder}
        />
      );
    }
    return (
      <>
        <BarraDoApp />
        <Title>Review cards</Title>
        {cartoes === null && <p className="px-1 text-tinta-fraca">Loading cards</p>}
        {cartoes === FALHOU && (
          <div className={`${FOLHA} space-y-3 p-4 sm:p-5`}>
            <p role="alert">Could not load the cards.</p>
            <Button variante="principal" onClick={() => setCartoes(null)}>
              Try again
            </Button>
          </div>
        )}
        {Array.isArray(cartoes) && (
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
      <div className="mx-auto w-full max-w-[500px] space-y-4">{conteudo()}</div>
    </div>
  );
}
