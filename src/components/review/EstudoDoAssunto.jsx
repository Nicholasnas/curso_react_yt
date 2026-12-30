import { useState } from "react";
import PageHeader from "../PageHeader";
import { nomeDoAssunto } from "../../cards/catalogo";
import { prioridadePorNivel } from "../../cards/nivel";
import { montarSessao } from "../../cards/sessao";
import { carregarRevisoes } from "../../cards/storage";
import { diaLocal } from "../../lib/datas";
import FocoDaRevisao from "./FocoDaRevisao";
import InicioDaRevisao from "./InicioDaRevisao";
import SessaoDeCartoes from "./SessaoDeCartoes";

export default function EstudoDoAssunto({ storage, cartoes, assunto, preferencias, hoje, onMudar, onEsconder }) {
  const [tema, setTema] = useState(null);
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

  return (
    <>
      <PageHeader voltarPara="/review">{assunto === null ? "All topics" : nomeDoAssunto(assunto)}</PageHeader>
      <FocoDaRevisao />
      {sessao === null ? (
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
      ) : (
        <SessaoDeCartoes
          {...sessao}
          storage={storage}
          preferencias={preferencias}
          onMudar={onMudar}
          onNova={() => setSessao(null)}
          onEncerrar={() => setSessao(null)}
        />
      )}
    </>
  );
}
