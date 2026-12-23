import { useState } from "react";
import { CalendarIcon } from "lucide-react";
import Button from "./Button";
import { FOLHA } from "./folha";
import { diaLocal } from "../lib/datas";
import { LIMITES } from "../tasks/model";
import { REPETICOES, textoDoPrazo } from "../tasks/prazo";

const HOJE = "hoje";
const REPETICAO_PADRAO = "diaria";

const campo =
  "flex min-h-10 items-center gap-1.5 rounded-xl bg-fundo px-3 text-sm focus-within:outline focus-within:outline-2 focus-within:outline-tinta";

function abrirCalendario({ currentTarget }) {
  try {
    currentTarget.showPicker();
  } catch {
    currentTarget.focus();
  }
}

function AddTask({ hoje, onTaskSubmit }) {
  const [title, setTitle] = useState("");
  // Enquanto a pessoa não escolhe um dia, o prazo acompanha o relógio e muda à meia-noite
  const [prazo, setPrazo] = useState(HOJE);
  const [repeat, setRepeat] = useState(REPETICAO_PADRAO);
  const [error, setError] = useState("");
  const dueDate = prazo === HOJE ? hoje : prazo;

  // Usar <form> + onSubmit faz o Enter também adicionar a tarefa
  function handleSubmit(event) {
    event.preventDefault(); // impede o navegador de recarregar a página

    if (title.trim() === "") {
      setError("Enter a task title.");
      return;
    }

    onTaskSubmit(title.trim(), {
      dueDate: prazo === HOJE ? diaLocal(Date.now()) : prazo,
      repeat: prazo === null ? null : repeat || null,
    });
    setTitle("");
    setPrazo(HOJE);
    setRepeat(REPETICAO_PADRAO);
    setError("");
  }

  return (
    <form onSubmit={handleSubmit} className={`${FOLHA} p-2`}>
      <div className="flex items-center gap-2">
        <input
          type="text"
          placeholder="Add a task"
          aria-label="Task title"
          maxLength={LIMITES.titulo}
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            if (error) setError("");
          }}
          className="min-h-10 min-w-0 flex-1 rounded-xl px-2 outline-none placeholder:text-tinta-fraca focus-visible:outline focus-visible:outline-2 focus-visible:outline-tinta"
        />
        <Button type="submit" variante="principal">
          Add
        </Button>
      </div>
      {error && (
        <p role="alert" className="px-2 py-1 text-sm text-tomate-escuro">
          {error}
        </p>
      )}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className={`${campo} relative`}>
          <CalendarIcon className="h-4 w-4 text-tinta-fraca" aria-hidden="true" />
          <span aria-hidden="true">{dueDate ? textoDoPrazo(dueDate, hoje) : "No due date"}</span>
          <input
            type="date"
            aria-label="Due date"
            max="9999-12-31"
            value={dueDate ?? ""}
            onClick={abrirCalendario}
            onChange={(event) => setPrazo(event.target.value || null)}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </span>
        {dueDate && (
          <select
            aria-label="Repeat"
            value={repeat}
            onChange={(event) => setRepeat(event.target.value)}
            className={`${campo} cursor-pointer border-r-8 border-transparent`}
          >
            {Object.entries(REPETICOES).map(([valor, rotulo]) => (
              <option key={valor} value={valor}>
                {rotulo}
              </option>
            ))}
            <option value="">Don't repeat</option>
          </select>
        )}
      </div>
    </form>
  );
}

export default AddTask;
