import { useState } from "react";
import PageHeader from "../PageHeader";
import { nomeDoAssunto } from "../../cards/catalogo";
import { prioridadePorNivel } from "../../cards/nivel";
import { montarSessao } from "../../cards/sessao";
import { carregarRevisoes } from "../../cards/storage";
import { basesQueFaltam } from "../../cards/trilhas";
import { diaLocal } from "../../lib/datas";
import BasesQueFaltam from "./BasesQueFaltam";
import FocoDaRevisao from "./FocoDaRevisao";
import InicioDaRevisao from "./InicioDaRevisao";
import SessaoDeCartoes from "./SessaoDeCartoes";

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
    setSessao({ itens, formato: escolha.formato });
  }

  const linhaDasBases = (revisoes) => (
    <BasesQueFaltam bases={basesQueFaltam({ assunto, tema }, cartoes, revisoes)} enderecoDaBase={enderecoDaBase} />
  );

  function inicio() {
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

  return (
    <>
      <PageHeader voltarPara={voltarPara}>{assunto === null ? "All topics" : nomeDoAssunto(assunto)}</PageHeader>
      <FocoDaRevisao />
      {sessao === null ? (
        inicio()
      ) : (
        <SessaoDeCartoes
          {...sessao}
          storage={storage}
          preferencias={preferencias}
          linhaDasBases={linhaDasBases}
          onMudar={onMudar}
          onNova={() => setSessao(null)}
          onEncerrar={() => setSessao(null)}
        />
      )}
    </>
  );
}
