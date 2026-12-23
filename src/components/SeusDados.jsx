import { useState } from "react";
import { DownloadIcon, UploadIcon } from "lucide-react";
import Button from "./Button";
import { LIMITE_BYTES, criarCopia, lerCopia, nomeDoArquivo } from "../backup/backup";
import { acrescentarFocos, carregarFocos } from "../focos/storage";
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

export default function SeusDados({ storage = window.localStorage }) {
  const { tasks, getTask, importTasks } = useTasks();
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
    baixar(criarCopia({ tasks, focos: carregarFocos(storage), nowIso: agora.toISOString() }), nomeDoArquivo(agora));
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

  function importar(modo) {
    if (modo === "substituir" && !guardarBackup(storage, tasks)) {
      limpar("Not enough space to back up your current list. Nothing was changed.");
      return;
    }
    acrescentarFocos(storage, copia.focos);
    importTasks(copia.tasks, modo);
    limpar("Backup imported.");
  }

  const novas = copia?.tasks.filter((task) => !getTask(task.id)).length;

  return (
    <>
      <button type="button" className={ITEM_DE_MENU} onClick={exportar}>
        <DownloadIcon className="h-4 w-4" aria-hidden="true" />
        Export
      </button>
      <label
        className={`${ITEM_DE_MENU} focus-within:outline focus-within:outline-2 focus-within:outline-slate-600`}
      >
        <UploadIcon className="h-4 w-4" aria-hidden="true" />
        Import
        <input type="file" accept=".json,application/json" className="sr-only" onChange={escolher} />
      </label>

      {copia && (
        <div className="space-y-3 rounded-md bg-slate-100 p-3 text-sm text-slate-700">
          {confirmando ? (
            <p>
              This replaces your current list ({contar(tasks)}) with the backup ({contar(copia.tasks)}). Are you sure?
            </p>
          ) : (
            <p>
              This backup has {contar(copia.tasks)}, {novas} new to you.
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {confirmando ? (
              <Button className="bg-red-700 px-3 hover:bg-red-800" onClick={() => importar("substituir")}>
                Yes, replace all
              </Button>
            ) : (
              <>
                <Button className="bg-slate-600 px-3 hover:bg-slate-700" onClick={() => importar("juntar")}>
                  Merge
                </Button>
                <Button className="px-3" onClick={() => setConfirmando(true)}>
                  Replace
                </Button>
              </>
            )}
            <Button className="px-3" onClick={() => limpar()}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      <p aria-live="polite" className="px-3 py-2 text-sm text-slate-600 empty:hidden">
        {mensagem}
      </p>
    </>
  );
}
