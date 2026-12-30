import { useState } from "react";
import { UploadIcon } from "lucide-react";
import Button from "../Button";
import { FOLHA } from "../folha";
import { LIMITE_BYTES } from "../../backup/backup";
import { comparar, lerArquivoDeCartoes } from "../../cards/importar";
import { juntarCartoes } from "../../cards/model";
import { acrescentarRevisoes, carregarCartoes, salvarCartoes } from "../../cards/storage";
import { contarCartoes } from "./rotulos";

function Previa({ previa: { total, revisoes, incompletos, semMotivo } }) {
  const datas = Object.keys(revisoes).length;
  const frases = [
    `${total.novos} new, ${total.alterados} changed, ${total.iguais} repeated.`,
    total.noApp > 0 &&
      (total.noApp === 1
        ? "1 already comes with the app and stays as it is."
        : `${total.noApp} already come with the app and stay as they are.`),
    incompletos > 0 && `${incompletos} ${incompletos === 1 ? "was" : "were"} left out, with no question or no answer.`,
    semMotivo > 0 && `${contarCartoes(semMotivo)} with an answer that has no explanation.`,
    datas > 0 && `It also has the review dates of ${contarCartoes(datas)}.`,
  ].filter(Boolean);
  return (
    <ul className="space-y-1">
      {frases.map((frase, i) => (
        <li key={frase} className={i === 0 ? "font-medium" : ""}>
          {frase}
        </li>
      ))}
    </ul>
  );
}

export default function ImportarCartoes({ storage, carregarProntos, onImportar }) {
  const [previa, setPrevia] = useState(null);
  const [mensagem, setMensagem] = useState("");

  function limpar(texto = "") {
    setPrevia(null);
    setMensagem(texto);
  }

  async function lerArquivo(arquivo) {
    if (arquivo.size > LIMITE_BYTES) throw new Error("The file is larger than 5 MB.");
    const lido = lerArquivoDeCartoes(await arquivo.text());
    const prontos = await carregarProntos().catch(() => {
      throw new Error("Could not load the cards of the app. Try again.");
    });
    const idsProntos = new Set(prontos.map(({ id }) => id));
    return {
      ...lido,
      total: comparar({ atuais: carregarCartoes(storage), novos: lido.cartoes, prontos }),
      cartoes: lido.cartoes.filter(({ id }) => !idsProntos.has(id)),
    };
  }

  async function escolher(evento) {
    const campo = evento.target;
    const arquivo = campo.files[0];
    if (!arquivo) return;
    limpar();
    try {
      setPrevia(await lerArquivo(arquivo));
    } catch (erro) {
      setMensagem(erro.message);
    }
    // Sem isto, escolher o mesmo arquivo de novo não avisa a tela
    campo.value = "";
  }

  function importar() {
    if (!salvarCartoes(storage, juntarCartoes(carregarCartoes(storage), previa.cartoes))) {
      limpar("There is not enough space in this browser. Nothing was changed.");
      return;
    }
    const comDatas = acrescentarRevisoes(storage, previa.revisoes);
    limpar(comDatas ? "Cards imported." : "Cards imported, but there was no space for the review dates.");
    onImportar();
  }

  return (
    <div className={`${FOLHA} space-y-3 p-4 text-sm sm:p-5`}>
      <p>Import a file with your own cards. They join the topics of the app and follow the same review dates.</p>
      <div className="flex flex-wrap items-center gap-2">
        <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl bg-destaque px-4 font-medium text-sobre transition-colors hover:bg-destaque-forte focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-tinta">
          <UploadIcon className="h-4 w-4" aria-hidden="true" />
          Choose file
          <input type="file" accept=".json,application/json" className="sr-only" onChange={escolher} />
        </label>
        <a
          href="/example-cards.json"
          download
          className="inline-flex min-h-10 items-center rounded-xl px-3 font-medium text-tinta-fraca transition-colors hover:bg-fundo hover:text-tinta focus-visible:outline focus-visible:outline-2 focus-visible:outline-tinta"
        >
          Download an example
        </a>
      </div>
      <div aria-live="polite" className="empty:hidden">
        {previa && <Previa previa={previa} />}
        {mensagem && <p>{mensagem}</p>}
      </div>
      {previa && (
        <div className="flex gap-2">
          <Button variante="principal" onClick={importar}>
            Import
          </Button>
          <Button variante="discreto" onClick={() => limpar()}>
            Cancel
          </Button>
        </div>
      )}
    </div>
  );
}
