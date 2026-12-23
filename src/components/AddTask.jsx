import { useState } from "react";
import Button from "./Button";
import { FOLHA } from "./folha";
import { LIMITES } from "../tasks/model";

function AddTask({ onTaskSubmit }) {
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");

  // Usar <form> + onSubmit faz o Enter também adicionar a tarefa
  function handleSubmit(event) {
    event.preventDefault(); // impede o navegador de recarregar a página

    if (title.trim() === "") {
      setError("Enter a task title.");
      return;
    }

    onTaskSubmit(title.trim());
    setTitle("");
    setError("");
  }

  return (
    <form onSubmit={handleSubmit} className={`${FOLHA} p-2 focus-within:ring-2 focus-within:ring-tinta`}>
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
          className="min-h-10 min-w-0 flex-1 rounded-xl bg-transparent px-2 text-tinta outline-none placeholder:text-tinta-fraca"
        />
        <Button type="submit" variante="principal">
          Add
        </Button>
      </div>
      {error && (
        <p role="alert" className="px-2 pt-1 text-sm text-tomate-escuro">
          {error}
        </p>
      )}
    </form>
  );
}

export default AddTask;
