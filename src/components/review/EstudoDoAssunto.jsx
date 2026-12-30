import { useRef, useState } from "react";
import PageHeader from "../PageHeader";
import { avancar, iniciar, responderItem } from "../../cards/andamento";
import { nomeDoAssunto } from "../../cards/catalogo";
import { prioridadePorNivel } from "../../cards/nivel";
import { montarSessao, nivelDe, segundosPorCartao } from "../../cards/sessao";
import { carregarRevisoes, registrarResposta, registrarTempoEsgotado } from "../../cards/storage";
import { basesQueFaltam } from "../../cards/trilhas";
import { diaLocal } from "../../lib/datas";
import BasesQueFaltam from "./BasesQueFaltam";
import CartaoDaSessao from "./CartaoDaSessao";
import FimDaSessao from "./FimDaSessao";
import InicioDaRevisao from "./InicioDaRevisao";

export default function EstudoDoAssunto({
  storage,
  cartoes,
  assunto,
  temaInicial = null,
  voltarPara,
  preferencias,
  hoje,
  enderecoDaBase,
  onMudar,
  onEsconder,
}) {
  const [tema, setTema] = useState(temaInicial);
  const [sessao, setSessao] = useState(null);
  const [formato, setFormato] = useState(null);
  const [naoSalvou, setNaoSalvou] = useState(false);
  const vezRespondida = useRef(null);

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
    vezRespondida.current = null;
    setFormato(escolha.formato);
    setSessao(iniciar(itens));
  }

  function concluir(certo, registrar) {
    // O tempo pode acabar no mesmo instante do toque, antes de a tela mudar, e só o primeiro vale
    if (vezRespondida.current === sessao.vez) return;
    vezRespondida.current = sessao.vez;
    const { id } = sessao.fila[0].cartao;
    if (!Object.hasOwn(sessao.primeiras, id)) setNaoSalvou(!registrar(id, Date.now()));
    setSessao((atual) => {
      const respondida = responderItem(atual, certo);
      // No flashcard a explicação já foi lida antes de a pessoa dizer se sabia
      return formato === "flashcards" ? avancar(respondida) : respondida;
    });
  }

  const responder = (certo, ms) =>
    concluir(certo, (id, agora) =>
      registrarResposta(storage, id, { certo, formato, hoje: diaLocal(agora), agora, ms }),
    );

  // Para a sessão, o cartão ainda precisa ser acertado. Para a revisão, não é um erro
  const esgotar = () => concluir(false, (id, agora) => registrarTempoEsgotado(storage, id, diaLocal(agora)));

  const linhaDasBases = (revisoes) => (
    <BasesQueFaltam bases={basesQueFaltam({ assunto, tema }, cartoes, revisoes)} enderecoDaBase={enderecoDaBase} />
  );

  function conteudo() {
    if (sessao === null) {
      const revisoes = carregarRevisoes(storage);
      return (
        <InicioDaRevisao
          cartoes={cartoes}
          revisoes={revisoes}
          bases={linhaDasBases(revisoes)}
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
    if (sessao.fila.length === 0) {
      const travou = (sessao.total - sessao.errados.length) * 2 < sessao.total;
      return (
        <FimDaSessao
          sessao={sessao}
          bases={travou && linhaDasBases(carregarRevisoes(storage))}
          onNova={() => setSessao(null)}
        />
      );
    }

    const { cartao } = sessao.fila[0];
    return (
      <CartaoDaSessao
        key={sessao.vez}
        sessao={sessao}
        formato={formato}
        segundos={preferencias.tempo ? segundosPorCartao(formato) : null}
        nivel={nivelDe(cartao, preferencias.niveis)}
        onResponder={responder}
        onTempoEsgotado={esgotar}
        onAvancar={() => setSessao(avancar(sessao))}
        onMudarNivel={(nivel) => onMudar({ niveis: { ...preferencias.niveis, [cartao.id]: nivel } })}
        onEncerrar={() => setSessao(null)}
      />
    );
  }

  return (
    <>
      <PageHeader voltarPara={voltarPara}>{assunto === null ? "All topics" : nomeDoAssunto(assunto)}</PageHeader>
      {naoSalvou && (
        <p role="alert" className="rounded-xl bg-tomate-fundo p-3 text-sm text-tomate-escuro">
          Your last answer was not saved. Free up space in this browser before you go on.
        </p>
      )}
      {conteudo()}
    </>
  );
}
