import { useState } from "react";
import PageHeader from "../PageHeader";
import { avancar, iniciar, responderItem } from "../../cards/andamento";
import { nomeDoAssunto } from "../../cards/catalogo";
import { prioridadePorNivel } from "../../cards/nivel";
import { montarSessao, nivelDe, segundosPorCartao } from "../../cards/sessao";
import { carregarRevisoes, registrarResposta } from "../../cards/storage";
import { diaLocal } from "../../lib/datas";
import CartaoDaSessao from "./CartaoDaSessao";
import FimDaSessao from "./FimDaSessao";
import InicioDaRevisao from "./InicioDaRevisao";

export default function EstudoDoAssunto({ storage, cartoes, assunto, preferencias, hoje, onMudar, onEsconder }) {
  const [tema, setTema] = useState(null);
  const [sessao, setSessao] = useState(null);
  const [formato, setFormato] = useState(null);
  const [naoSalvou, setNaoSalvou] = useState(false);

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
    if (sessao === null) {
      return (
        <InicioDaRevisao
          cartoes={cartoes}
          revisoes={carregarRevisoes(storage)}
          assunto={assunto}
          tema={tema}
          preferencias={preferencias}
          hoje={hoje}
          onMudar={onMudar}
          onMudarTema={setTema}
          onEsconder={onEsconder}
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
        onMudarNivel={(nivel) => onMudar({ niveis: { ...preferencias.niveis, [cartao.id]: nivel } })}
        onEncerrar={() => setSessao(null)}
      />
    );
  }

  return (
    <>
      <PageHeader voltarPara="/review">{assunto === null ? "All topics" : nomeDoAssunto(assunto)}</PageHeader>
      {naoSalvou && (
        <p role="alert" className="rounded-xl bg-tomate-fundo p-3 text-sm text-tomate-escuro">
          Your last answer was not saved. Free up space in this browser before you go on.
        </p>
      )}
      {conteudo()}
    </>
  );
}
