import { useState } from "react";
import { Trash2Icon } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { BOTAO_DE_ICONE, FOLHA } from "../components/folha";
import ImportarCartoes from "../components/review/ImportarCartoes";
import TextoComCodigo from "../components/review/TextoComCodigo";
import { contarCartoes } from "../components/review/rotulos";
import { carregarProntos, nomeDoAssunto } from "../cards/catalogo";
import { juntarCartoes } from "../cards/model";
import { carregarCartoes, salvarCartoes } from "../cards/storage";
import { useAcoesComDesfazer } from "../tasks/desfazerContexto";

function BotaoExcluir({ nome, onClick }) {
  return (
    <button type="button" aria-label={nome} className={BOTAO_DE_ICONE} onClick={onClick}>
      <Trash2Icon className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}

export default function CardsPage({ storage = window.localStorage }) {
  const [cartoes, setCartoes] = useState(() => carregarCartoes(storage));
  const { oferecerDesfazer } = useAcoesComDesfazer();
  const atualizar = () => setCartoes(carregarCartoes(storage));

  function excluir(texto, sai) {
    const antes = carregarCartoes(storage);
    if (!salvarCartoes(storage, antes.filter((cartao) => !sai(cartao)))) return;
    atualizar();
    oferecerDesfazer(texto, () => {
      // Junta com o que entrou depois da exclusão, em vez de trocar a lista toda
      salvarCartoes(storage, juntarCartoes(antes, carregarCartoes(storage)));
      atualizar();
    });
  }

  const assuntos = [...new Set(cartoes.map(({ assunto }) => assunto))];

  return (
    <div className="min-h-screen px-4 py-5 sm:px-6">
      <div className="mx-auto w-full max-w-[500px] space-y-4">
        <PageHeader voltarPara="/review">Your cards</PageHeader>
        <ImportarCartoes storage={storage} carregarProntos={carregarProntos} onImportar={atualizar} />
        {assuntos.map((assunto) => {
          const doAssunto = cartoes.filter((cartao) => cartao.assunto === assunto);
          return (
            <section key={assunto} aria-label={nomeDoAssunto(assunto)} className={`${FOLHA} p-4 sm:p-5`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 py-1">
                  <h2 className="break-words font-semibold">{nomeDoAssunto(assunto)}</h2>
                  <p className="text-sm text-tinta-fraca">{contarCartoes(doAssunto.length)}</p>
                </div>
                <BotaoExcluir
                  nome={`Delete topic: ${nomeDoAssunto(assunto)}`}
                  onClick={() => excluir("Topic deleted", (cartao) => cartao.assunto === assunto)}
                />
              </div>
              <details className="text-sm">
                <summary className="flex min-h-10 cursor-pointer items-center rounded-xl text-tinta-fraca focus-visible:outline focus-visible:outline-2 focus-visible:outline-tinta">
                  Show cards
                </summary>
                <ul className="divide-y divide-apagado">
                  {doAssunto.map(({ id, pergunta }) => (
                    <li key={id} className="flex items-start justify-between gap-2 py-1">
                      <span lang="pt-BR" className="min-w-0 break-words py-2">
                        <TextoComCodigo texto={pergunta} />
                      </span>
                      <BotaoExcluir
                        nome={`Delete card: ${pergunta}`}
                        onClick={() => excluir("Card deleted", (cartao) => cartao.id === id)}
                      />
                    </li>
                  ))}
                </ul>
              </details>
            </section>
          );
        })}
      </div>
    </div>
  );
}
