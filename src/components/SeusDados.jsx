import { useState } from "react";
import { DownloadIcon, UploadIcon } from "lucide-react";
import Button from "./Button";
import { LIMITE_BYTES, criarCopia, lerCopia, nomeDoArquivo } from "../backup/backup";
import { acrescentarFocos, carregarFocos } from "../focos/storage";
import { guardarBackup } from "../tasks/storage";
import { useTasks } from "../tasks/TasksContext";

const acao =
  "flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-md bg-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-600";

function baixar(texto, nome) {
  const url = URL.createObjectURL(new Blob([texto], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = nome;
  link.click();
  URL.revokeObjectURL(url);
}

export default function SeusDados({ storage = window.localStorage }) {
  const { tasks, getTask, importTasks } = useTasks();
  const [aberto, setAberto] = useState(false);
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
    limpar("Cópia exportada. Guarde o arquivo em um lugar seguro.");
  }

  async function escolher(event) {
    const arquivo = event.target.files[0];
    if (!arquivo) return;
    limpar();
    if (arquivo.size > LIMITE_BYTES) {
      setMensagem("O arquivo passa de 5 MB.");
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
      limpar("Sem espaço para guardar a lista atual. Nada foi alterado.");
      return;
    }
    acrescentarFocos(storage, copia.focos);
    importTasks(copia.tasks, modo);
    limpar("Cópia importada.");
  }

  const novas = copia?.tasks.filter((task) => !getTask(task.id)).length;

  const link = (
    <button
      type="button"
      aria-expanded={aberto}
      className="mx-auto block rounded px-2 py-1 text-sm text-slate-100 underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
      onClick={() => {
        setAberto(!aberto);
        limpar();
      }}
    >
      Seus dados
    </button>
  );

  if (!aberto) return link;

  return (
    <>
      {link}
      <section aria-label="Seus dados" className="space-y-3 rounded-xl bg-white/90 p-4 shadow-sm">
        <p className="text-sm text-slate-600">As tarefas ficam só neste navegador.</p>

        <div className="flex flex-wrap gap-2">
          <button type="button" className={acao} onClick={exportar}>
            <DownloadIcon className="h-4 w-4" aria-hidden="true" />
            Exportar cópia
          </button>
          <label className={`${acao} focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-slate-600`}>
            <UploadIcon className="h-4 w-4" aria-hidden="true" />
            Importar cópia
            <input type="file" accept=".json,application/json" className="sr-only" onChange={escolher} />
          </label>
        </div>

        {copia && (
          <div className="space-y-3 rounded-md bg-slate-100 p-3 text-sm text-slate-700">
            {confirmando ? (
              <p>
                As {tasks.length} tarefa(s) de agora dão lugar às {copia.tasks.length} da cópia. Substituir mesmo?
              </p>
            ) : (
              <p>
                A cópia tem {copia.tasks.length} tarefa(s), {novas} nova(s) para você.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {confirmando ? (
                <Button className="bg-red-700 px-3 hover:bg-red-800" onClick={() => importar("substituir")}>
                  Sim, substituir tudo
                </Button>
              ) : (
                <>
                  <Button className="bg-slate-600 px-3 hover:bg-slate-700" onClick={() => importar("juntar")}>
                    Juntar
                  </Button>
                  <Button className="px-3" onClick={() => setConfirmando(true)}>
                    Substituir
                  </Button>
                </>
              )}
              <Button className="px-3" onClick={() => limpar()}>
                Cancelar
              </Button>
            </div>
          </div>
        )}

        <p aria-live="polite" className="text-sm text-slate-700 empty:hidden">
          {mensagem}
        </p>
      </section>
    </>
  );
}
