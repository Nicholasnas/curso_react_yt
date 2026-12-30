import { useEffect, useState } from "react";
import Button from "../components/Button";
import PageHeader from "../components/PageHeader";
import { FOLHA } from "../components/folha";
import CartaoDaSessao from "../components/review/CartaoDaSessao";
import FimDaSessao from "../components/review/FimDaSessao";
import InicioDaRevisao from "../components/review/InicioDaRevisao";
import { avancar, iniciar, responderItem } from "../cards/andamento";
import { carregarProntos } from "../cards/catalogo";
import { prioridadePorNivel } from "../cards/nivel";
import { ajustarEscolha, montarSessao, nivelDe, segundosPorCartao } from "../cards/sessao";
import {
  carregarPreferencias,
  carregarRevisoes,
  registrarResposta,
  salvarPreferencias,
} from "../cards/storage";
import { useAgora } from "../hooks/useAgora";
import { diaLocal } from "../lib/datas";

const FALHOU = "falhou";

export default function ReviewPage({ storage = window.localStorage, carregar = carregarProntos }) {
  const hoje = diaLocal(useAgora());
  const [cartoes, setCartoes] = useState(null);
  const [preferencias, setPreferencias] = useState(() => carregarPreferencias(storage));
  const [sessao, setSessao] = useState(null);
  const [formato, setFormato] = useState(null);
  const [naoSalvou, setNaoSalvou] = useState(false);

  useEffect(() => {
    if (cartoes !== null) return undefined;
    let ativo = true;
    carregar().then(
      (lista) => ativo && setCartoes(lista),
      (erro) => {
        console.error("Não foi possível carregar os cartões.", erro);
        if (ativo) setCartoes(FALHOU);
      },
    );
    return () => {
      ativo = false;
    };
  }, [cartoes, carregar]);

  function mudarPreferencias(mudanca) {
    const novas = { ...preferencias, ...mudanca };
    setPreferencias(novas);
    salvarPreferencias(storage, novas);
  }

  function comecar(escolha) {
    const revisoes = carregarRevisoes(storage);
    const { itens } = montarSessao({
      ...escolha,
      quantidade: preferencias.quantidade,
      revisoes,
      prioridade:
        preferencias.nivel === null ? prioridadePorNivel(cartoes, revisoes, preferencias.niveis) : undefined,
      hoje: diaLocal(Date.now()),
      sorteio: Math.random,
    });
    setFormato(escolha.formato);
    setSessao(iniciar(itens));
  }

  function responder(certo) {
    if (sessao.resposta !== null) return;
    const { id } = sessao.fila[0].cartao;
    if (!Object.hasOwn(sessao.primeiras, id)) {
      setNaoSalvou(!registrarResposta(storage, id, { certo, formato, hoje: diaLocal(Date.now()) }));
    }
    // Pelo estado mais novo: o tempo pode acabar no mesmo instante do toque, e só o primeiro vale
    setSessao((atual) => {
      const respondida = responderItem(atual, certo);
      // No flashcard a explicação já foi lida antes de a pessoa dizer se sabia
      return formato === "flashcards" ? avancar(respondida) : respondida;
    });
  }

  function conteudo() {
    if (cartoes === null) return <p className="px-1 text-tinta-fraca">Loading cards</p>;
    if (cartoes === FALHOU) {
      return (
        <div className={`${FOLHA} space-y-3 p-4 sm:p-5`}>
          <p role="alert">Could not load the cards.</p>
          <Button variante="principal" onClick={() => setCartoes(null)}>
            Try again
          </Button>
        </div>
      );
    }
    if (sessao === null) {
      return (
        <InicioDaRevisao
          cartoes={cartoes}
          revisoes={carregarRevisoes(storage)}
          preferencias={ajustarEscolha(preferencias, cartoes)}
          hoje={hoje}
          onMudar={mudarPreferencias}
          onComecar={comecar}
        />
      );
    }
    if (sessao.fila.length === 0) return <FimDaSessao sessao={sessao} onNova={() => setSessao(null)} />;

    const { cartao } = sessao.fila[0];
    return (
      <CartaoDaSessao
        key={sessao.vez}
        sessao={sessao}
        formato={formato}
        segundos={preferencias.tempo ? segundosPorCartao(formato) : null}
        nivel={nivelDe(cartao, preferencias.niveis)}
        onResponder={responder}
        onAvancar={() => setSessao(avancar(sessao))}
        onMudarNivel={(nivel) => mudarPreferencias({ niveis: { ...preferencias.niveis, [cartao.id]: nivel } })}
        onEncerrar={() => setSessao(null)}
      />
    );
  }

  return (
    <div className="min-h-screen px-4 py-5 sm:px-6">
      <div className="mx-auto w-full max-w-[500px] space-y-4">
        <PageHeader>Review cards</PageHeader>
        {naoSalvou && (
          <p role="alert" className="rounded-xl bg-tomate-fundo p-3 text-sm text-tomate-escuro">
            Your last answer was not saved. Free up space in this browser before you go on.
          </p>
        )}
        {conteudo()}
      </div>
    </div>
  );
}
