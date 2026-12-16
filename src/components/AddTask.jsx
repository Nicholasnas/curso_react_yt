import { useState } from "react";
import Input from "./Input";

function AddTask({onTaskSubmit}) 
{
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  // console.log({title, description});
  return (
    <div className="space-y-3 mt-4 p-6 bg-slate-200 rounded-md shadow-sm flex flex-col">
      <Input
        type="text"
        placeholder="Título da tarefa"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />
      <Input
        type="text"
        placeholder="Descrição da tarefa"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
      />
      <button 
        onClick={() => {
          // verificar se o titulo e a descrição estao preechidos
          if(title.trim() === '' || description.trim() === ''){
            alert('Por favor, preencha o título e a descrição da tarefa.');
            return;
          }
          onTaskSubmit(title, description);
          setTitle('');
          setDescription(''); 
        }}
        className="bg-slate-500 text-white px-4 py-2" >Adicionar</button>
    </div >
  )
}

export default AddTask;