import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import PageHeader from "../PageHeader";
import { cartoesDoDia, montarSessao, temAlternativas } from "../../cards/sessao";
import { carregarRevisoes } from "../../cards/storage";
import { diaLocal } from "../../lib/datas";
import FocoDaRevisao from "./FocoDaRevisao";
import SessaoDeCartoes from "./SessaoDeCartoes";

function montar({ storage, cartoes, preferencias }) {
  const hoje = diaLocal(Date.now());
  const revisoes = carregarRevisoes(storage);
  const doDia = cartoesDoDia(cartoes, { revisoes, escondidos: preferencias.escondidos, hoje });
  // Pergunta aberta só funciona como flashcard. Sem esta troca, ela nunca sairia da lista do dia
  const formato = doDia.some(temAlternativas) ? preferencias.formato : "flashcards";
  const { quantidade } = preferencias;
  return { ...montarSessao({ cartoes: doDia, revisoes, formato, quantidade, hoje, sorteio: Math.random }), formato };
}

export default function RevisaoDoDia({ storage, cartoes, preferencias, onMudar }) {
  const navigate = useNavigate();
  const [{ itens, formato, numero }, setSessao] = useState(() => ({
    ...montar({ storage, cartoes, preferencias }),
    numero: 0,
  }));

  function seguir() {
    setSessao({ ...montar({ storage, cartoes, preferencias }), numero: numero + 1 });
  }

  if (itens.length === 0) return <Navigate to="/review" replace />;
  return (
    <>
      <PageHeader>Review for today</PageHeader>
      <FocoDaRevisao />
      <SessaoDeCartoes
        key={numero}
        storage={storage}
        itens={itens}
        formato={formato}
        preferencias={preferencias}
        onMudar={onMudar}
        onNova={seguir}
        onEncerrar={() => navigate("/")}
      />
    </>
  );
}
