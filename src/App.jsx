import { useEffect, useState } from "react";
import Tasks from "./components/Tasks.jsx";
import AddTask from "./components/AddTask.jsx";
import {v4} from 'uuid';
import Title from "./components/Title.jsx";

function App(){
  // Recupera as tarefas do localStorage ou inicializa com um array vazio
  const [tasks, setTasks] = useState(JSON.parse(localStorage.getItem('tasks')) || []); 

  // sempre que o estado de tasks for atualizado, o useEffect será chamado, 
  // uma função de efeito colateral que será executada após a renderização do componente, 
  // e nesse caso, ele vai exibir no console a mensagem "Tarefas foi atualizada"

  useEffect(() => 
    {
      localStorage.setItem('tasks', JSON.stringify(tasks));
    },
       [tasks]);

  useEffect( () => {
    async function fetchTasks() {
      const response = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=10',
          {
            method: 'GET'
          }
        );
      const data = await response.json();

      setTasks(data);
    }
    // fetchTasks(); // se quiser pode chamar esta api para consumir dados de outro lugar

   }, []);

  function onTaskClick(taskId){
    const newTasks = tasks.map((task) => {
      if(task.id === taskId){
        return {
          ...task, // Retorna tudo que já existe no objeto task
           iscompleted: !task.iscompleted // Inverte o valor de iscompleted, se for true passa a ser false e vice-versa
          };
      }
      return task;
    });
    setTasks(newTasks); // Atualiza o estado com a nova lista de tarefas

  }
  function onDeleteTaskClick(taskId){
    // Filtra a lista de tarefas, removendo a tarefa com o id igual ao taskId
    // vai ter todas as tarefas que não tem o id igual ao taskId
    const newTasks = tasks.filter((task) => task.id !== taskId);
    setTasks(newTasks);
  }

  function onTaskSubmit(title, description){
    const newTask = {
      id: v4(), // Gera um id único para a nova tarefa
      title: title,
      description: description,
      iscompleted: false
    };
    setTasks([...tasks, newTask]); // todas as tarefas anteriores mais o novo objeto newTask
  }

  return (
    <div className="w-screen h-screen bg-slate-500 flex justify-center p-6">
      <div className="w-[500px] space-y-2">
        <Title>Gerenciador de Tarefas</Title>
        <AddTask onTaskSubmit={onTaskSubmit} />
        <Tasks tasks={tasks} 
          onTaskClick={onTaskClick}
          onDeleteTaskClick={onDeleteTaskClick}
          />
      </div>
    </div>
  );
}

export default App;
