
import { useEffect, useState } from 'react';
import api from './services/api';
import './App.css';

function App() {
  const [tarefas, setTarefas] = useState([]);
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [status, setStatus] = useState(false);
  const [carregando, setCarregando] = useState(true);

  // Estados da edição
  const [editandoId, setEditandoId] = useState(null);
  const [novoTitulo, setNovoTitulo] = useState('');
  const [novaDescricao, setNovaDescricao] = useState('');

  // BUSCAR TAREFAS
  async function buscarTarefas() {
    try {
      const resposta = await api.get('/tarefas');
      setTarefas(resposta.data);
    } catch (erro) {
      console.error('Erro ao buscar tarefas:', erro);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    buscarTarefas();
  }, []);

  // CADASTRAR TAREFA
  async function cadastrarTarefa(event) {
    event.preventDefault();

    if (!titulo.trim()) {
      alert('O título é obrigatório!');
      return;
    }

    try {
      await api.post('/tarefas', {
        titulo: titulo.trim(),
        descricao: descricao,
        concluida: status
      });

      setTitulo('');
      setDescricao('');
      setStatus(false);

      await buscarTarefas();
      alert('Tarefa cadastrada com sucesso!');

    } catch (erro) {
      console.error('Erro ao cadastrar:', erro);
      alert('Não foi possível cadastrar a tarefa.');
    }
  }

  // ALTERAR STATUS DA TAREFA
  async function alternarConclusao(tarefa) {
    try {
      await api.put(`/tarefas/${tarefa.id}`, {
        titulo: tarefa.titulo,
        descricao: tarefa.descricao,
        concluida: !tarefa.concluida
      });

      await buscarTarefas();

    } catch (erro) {
      console.error('Erro ao atualizar tarefa:', erro);
      alert('Não foi possível atualizar a tarefa.');
    }
  }

  // INICIAR EDIÇÃO
  function iniciarEdicao(tarefa) {
    setEditandoId(tarefa.id);
    setNovoTitulo(tarefa.titulo);
    setNovaDescricao(tarefa.descricao || '');
  }

  // SALVAR EDIÇÃO
  async function salvarEdicao(id) {
    if (!novoTitulo.trim()) {
      alert('O título é obrigatório!');
      return;
    }

    try {
      const tarefa = tarefas.find((item) => item.id === id);

      await api.put(`/tarefas/${id}`, {
        titulo: novoTitulo.trim(),
        descricao: novaDescricao,
        concluida: tarefa.concluida
      });

      setEditandoId(null);
      await buscarTarefas();

      alert('Tarefa atualizada com sucesso!');

    } catch (erro) {
      console.error('Erro ao editar tarefa:', erro);
      alert('Não foi possível editar a tarefa.');
    }
  }
  // EXCLUIR TAREFA
async function excluirTarefa(id) {
  const confirmar = window.confirm(
    'Tem certeza que deseja excluir esta tarefa?'
  );

  if (!confirmar) {
    return;
  }

  try {
    await api.delete(`/tarefas/${id}`);

    await buscarTarefas();

    alert('Tarefa excluída com sucesso!');

  } catch (erro) {
    console.error('Erro ao excluir tarefa:', erro);
    alert('Não foi possível excluir a tarefa.');
  }
}

  return (
    <div className="container">

      <header>
        <h1>TaskFlow</h1>
        <p>Seu gerenciador de tarefas!</p>
      </header>

      {/* FORMULÁRIO DE CADASTRO */}
      <section>
        <h2>Nova tarefa</h2>

        <form onSubmit={cadastrarTarefa}>

          <label>Título</label>

          <input
            type="text"
            placeholder="Ex: Estudar JavaScript"
            value={titulo}
            onChange={(event) => setTitulo(event.target.value)}
          />

          <label>Descrição</label>

          <textarea
            placeholder="Descreva sua tarefa..."
            value={descricao}
            onChange={(event) => setDescricao(event.target.value)}
          />

          <label>Status</label>

          <select
            value={status}
            onChange={(event) =>
              setStatus(event.target.value === 'true')
            }
          >
            <option value="false">Pendente</option>
            <option value="true">Concluída</option>
          </select>

          <label>Data de criação</label>

          <input
            type="date"
            value={new Date().toISOString().split('T')[0]}
            disabled
          />

          <button type="submit">
            Cadastrar tarefa
          </button>

        </form>
      </section>

      {/* LISTA DE TAREFAS */}
      <section>
        <h2>Minhas tarefas</h2>

        {carregando ? (
          <p>Carregando tarefas...</p>

        ) : tarefas.length === 0 ? (
          <p>Nenhuma tarefa cadastrada.</p>

        ) : (
          tarefas.map((tarefa) => (
            <div
  className={`tarefa ${tarefa.concluida ? 'concluida' : 'pendente'}`}
  key={tarefa.id}
>

              {editandoId === tarefa.id ? (

                
                <div>
                  <h3>Editando tarefa</h3>

                  <label>Novo título</label>

                  <input
                    type="text"
                    value={novoTitulo}
                    onChange={(event) =>
                      setNovoTitulo(event.target.value)
                    }
                  />

                  <label>Nova descrição</label>

                  <textarea
                    value={novaDescricao}
                    onChange={(event) =>
                      setNovaDescricao(event.target.value)
                    }
                  />

                  <button
                    onClick={() => salvarEdicao(tarefa.id)}
                  >
                    Salvar alterações
                  </button>

                  <button
                    onClick={() => setEditandoId(null)}
                  >
                    Cancelar
                  </button>
                  <button
  onClick={() => iniciarEdicao(tarefa)}
>
  Editar tarefa
</button>
<button
  onClick={() => excluirTarefa(tarefa.id)}
>
  Excluir tarefa
</button>
                </div>

              ) : (

                // EXIBIÇÃO DA TAREFA
                <>
                  <h3>{tarefa.titulo}</h3>

                  <p>
                    {tarefa.descricao || 'Sem descrição'}
                  </p>

                  <span>
                    {tarefa.concluida ? 'Concluída' : 'Pendente'}
                  </span>

                  <p>
                    Criada em: {
                      new Date(tarefa.criado_em).toLocaleDateString(
                        'pt-BR'
                      )
                    }
                  </p>

                  <button
                    onClick={() => alternarConclusao(tarefa)}
                  >
                    {tarefa.concluida
                      ? 'Desmarcar conclusão'
                      : 'Concluir tarefa'}
                  </button>

                  <button
                    onClick={() => iniciarEdicao(tarefa)}
                  >
                    Editar tarefa
                  </button>
                </>
              )}

            </div>
          ))
        )}
      </section>

    </div>
  );
}

export default App;
