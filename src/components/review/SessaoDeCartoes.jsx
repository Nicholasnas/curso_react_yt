import { useRef, useState } from "react";
import { avancar, iniciar, responderItem } from "../../cards/andamento";
import { nivelDe, segundosPorCartao } from "../../cards/sessao";
import { carregarRevisoes, registrarResposta, registrarTempoEsgotado } from "../../cards/storage";
import { diaLocal } from "../../lib/datas";
import CartaoDaSessao from "./CartaoDaSessao";
import FimDaSessao from "./FimDaSessao";

export default function SessaoDeCartoes({
  storage,
  itens,
  formato,
  preferencias,
  linhaDasBases,
  onMudar,
  onNova,
  onEncerrar,
}) {
  const [sessao, setSessao] = useState(() => iniciar(itens));
  const [naoSalvou, setNaoSalvou] = useState(false);
  const vezRespondida = useRef(null);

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

  const cartao = sessao.fila[0]?.cartao;
  const travou = cartao === undefined && (sessao.total - sessao.errados.length) * 2 < sessao.total;

  return (
    <>
      {naoSalvou && (
        <p role="alert" className="rounded-xl bg-tomate-fundo p-3 text-sm text-tomate-escuro">
          Your last answer was not saved. Free up space in this browser before you go on.
        </p>
      )}
      {cartao === undefined ? (
        <FimDaSessao
          sessao={sessao}
          formato={formato}
          bases={travou && linhaDasBases?.(carregarRevisoes(storage))}
          onNova={onNova}
        />
      ) : (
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
          onEncerrar={onEncerrar}
        />
      )}
    </>
  );
}
