import { useState } from "react";
import { DownloadIcon, UploadIcon } from "lucide-react";
import Button from "./Button";
import { avisarImportacao } from "../backup/aviso";
import { LIMITE_BYTES, criarCopia, lerCopia, nomeDoArquivo } from "../backup/backup";
import { juntarCartoes } from "../cards/model";
import {
  acrescentarRespostas,
  acrescentarRevisoes,
  carregarCartoes,
  carregarPreferencias,
  carregarRespostas,
  carregarRevisoes,
  juntarPreferencias,
  salvarCartoes,
  salvarPreferencias,
} from "../cards/storage";
import { acrescentarFocos, carregarFocos } from "../focos/storage";
import { useMetas } from "../metas/metasContexto";
import { guardarMetas } from "../metas/storage";
import { guardarBackup } from "../tasks/storage";
import { ITEM_DE_MENU } from "./itemDeMenu";
import { useTasks } from "../tasks/TasksContext";

function baixar(texto, nome) {
  const url = URL.createObjectURL(new Blob([texto], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = nome;
  link.click();
  URL.revokeObjectURL(url);
}

const contar = ({ length }) => `${length} ${length === 1 ? "task" : "tasks"}`;

function contarMetas({ length } = []) {
  return length === 0 ? "" : ` It also has ${length} ${length === 1 ? "goal" : "goals"}.`;
}

function contarRevisados(revisoes = {}) {
  const total = Object.keys(revisoes).length;
  return total === 0 ? "" : ` It also has ${total} reviewed ${total === 1 ? "card" : "cards"}.`;
}

function contarCartoes({ length } = []) {
  return length === 0 ? "" : ` It also has ${length} of your own cards.`;
}

// Nenhum cartão é apagado. No mesmo id, Merge mantém o texto do aparelho e Replace usa o da cópia
function importarCartoes(storage, cartoes, modo) {
  const atuais = carregarCartoes(storage);
  const juntos = juntarCartoes(atuais, cartoes);
  return salvarCartoes(storage, modo === "substituir" ? juntos : juntarCartoes(juntos, atuais));
}

function importarRevisao(storage, { cartoes, revisoes, respostas, preferencias }, modo) {
  const comCartoes = cartoes === undefined || importarCartoes(storage, cartoes, modo);
  const comRevisoes = revisoes === undefined || acrescentarRevisoes(storage, revisoes);
  const comRespostas = respostas === undefined || acrescentarRespostas(storage, respostas, Date.now());
  const salvas = comCartoes && comRevisoes && comRespostas;
  if (preferencias === undefined) return salvas;
  return salvarPreferencias(storage, juntarPreferencias(carregarPreferencias(storage), preferencias)) && salvas;
}

export default function SeusDados({ storage = window.localStorage }) {
  const { tasks, getTask, importTasks } = useTasks();
  const { metas, importar: importarMetas } = useMetas();
  const [copia, setCopia] = useState(null);
  const [confirmando, setConfirmando] = useState(false);
  const [mensagem, setMensagem] = useState("");

  function limpar(texto = "") {
    setCopia(null);
    setConfirmando(false);
    setMensagem(texto);
  }

  function exportar() {
    const agora = new Date();
    const copiaAtual = criarCopia({
      tasks,
      focos: carregarFocos(storage),
      metas,
      cartoes: carregarCartoes(storage),
      revisoes: carregarRevisoes(storage),
      respostas: carregarRespostas(storage),
      preferencias: carregarPreferencias(storage),
      nowIso: agora.toISOString(),
    });
    baixar(copiaAtual, nomeDoArquivo(agora));
    limpar("Backup downloaded.");
  }

  async function escolher(event) {
    const arquivo = event.target.files[0];
    if (!arquivo) return;
    limpar();
    if (arquivo.size > LIMITE_BYTES) {
      setMensagem("The file is larger than 5 MB.");
    } else {
      try {
        setCopia(lerCopia(await arquivo.text(), new Date().toISOString()));
      } catch (erro) {
        setMensagem(erro.message);
      }
    }
    event.target.value = "";
  }

  function guardarAtuais() {
    return guardarBackup(storage, tasks) && (copia.metas === undefined || guardarMetas(storage, metas));
  }

  function importar(modo) {
    if (modo === "substituir" && !guardarAtuais()) {
      limpar("Not enough space to back up your current list. Nothing was changed.");
      return;
    }
    acrescentarFocos(storage, copia.focos);
    importTasks(copia.tasks, modo);
    if (copia.metas !== undefined) importarMetas(copia.metas, modo);
    const comRevisao = importarRevisao(storage, copia, modo);
    avisarImportacao();
    limpar(comRevisao ? "Backup imported." : "Tasks imported, but there was no space for the card reviews.");
  }

  const novas = copia?.tasks.filter((task) => !getTask(task.id)).length;

  return (
    <>
      <button type="button" className={ITEM_DE_MENU} onClick={exportar}>
        <DownloadIcon className="h-5 w-5" aria-hidden="true" />
        Export
      </button>
      <label
        className={`${ITEM_DE_MENU} focus-within:outline focus-within:outline-2 focus-within:outline-tinta`}
      >
        <UploadIcon className="h-5 w-5" aria-hidden="true" />
        Import
        <input type="file" accept=".json,application/json" className="sr-only" onChange={escolher} />
      </label>

      {copia && (
        <div className="space-y-3 rounded-xl bg-fundo p-3 text-sm">
          {confirmando ? (
            <p>
              This replaces your current list ({contar(tasks)}) with the backup ({contar(copia.tasks)}). Are you sure?
            </p>
          ) : (
            <p>
              This backup has {contar(copia.tasks)}, {novas} new to you.{contarMetas(copia.metas)}
              {contarCartoes(copia.cartoes)}
              {contarRevisados(copia.revisoes)}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {confirmando ? (
              <Button variante="foco" onClick={() => importar("substituir")}>
                Yes, replace all
              </Button>
            ) : (
              <>
                <Button variante="principal" onClick={() => importar("juntar")}>
                  Merge
                </Button>
                <Button className="bg-cartao" onClick={() => setConfirmando(true)}>
                  Replace
                </Button>
              </>
            )}
            <Button variante="discreto" onClick={() => limpar()}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      <p aria-live="polite" className="px-3 py-2 text-sm text-tinta-fraca empty:hidden">
        {mensagem}
      </p>
    </>
  );
}
