import { useState } from "react";
import Input from "./Input";
import Button from "./Button";
import { LIMITES } from "../tasks/model";

function AddTask({ onTaskSubmit }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  // Usar <form> + onSubmit faz o Enter também adicionar a tarefa
  function handleSubmit(event) {
    event.preventDefault(); // impede o navegador de recarregar a página

    // Só o título é obrigatório; a descrição é opcional
    if (title.trim() === "") {
      setError("Informe o título da tarefa.");
      return;
    }

    onTaskSubmit(title.trim(), description.trim());
    setTitle("");
    setDescription("");
    setError("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 p-6 bg-white/90 rounded-xl shadow-sm flex flex-col"
    >
      <Input
        type="text"
        placeholder="Título da tarefa"
        aria-label="Título da tarefa"
        maxLength={LIMITES.titulo}
        value={title}
        onChange={(event) => {
          setTitle(event.target.value);
          if (error) setError("");
        }}
      />
      <Input
        type="text"
        placeholder="Descrição da tarefa (opcional)"
        aria-label="Descrição da tarefa"
        maxLength={LIMITES.descricao}
        value={description}
        onChange={(event) => setDescription(event.target.value)}
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <Button type="submit" className="px-4 font-medium bg-slate-600 hover:bg-slate-700">
        Adicionar
      </Button>
    </form>
  );
}

export default AddTask;
