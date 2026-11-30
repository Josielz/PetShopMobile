import { useEffect, useState } from 'react';
import './adminDashboard.css';
import './UserDashboard.css';
import Pet from './Pet';
import Produto from './Produto';
import { listServicos } from './services/api';

// Mesmas chaves do painel administrativo: os dois painéis enxergam os mesmos registros.
const STORAGE_KEYS = {
  pets: 'petshop_pets',
  produtos: 'petshop_produtos',
};

function carregarListaStorage(chave) {
  try {
    const salvo = localStorage.getItem(chave);
    if (!salvo) return [];
    const parsed = JSON.parse(salvo);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function salvarListaStorage(chave, lista) {
  try {
    localStorage.setItem(chave, JSON.stringify(lista));
  } catch {
    // Armazenamento indisponível: os dados valem só enquanto a página estiver aberta.
  }
}

function formatarPreco(valor) {
  const numero = Number(valor);
  if (Number.isNaN(numero)) return '-';
  return numero.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function UserDashboard({ token, user = null, onLogout }) {
  const [abaAtiva, setAbaAtiva] = useState('visao-geral');
  const [pets, setPets] = useState(() => carregarListaStorage(STORAGE_KEYS.pets));
  const [produtos, setProdutos] = useState(() =>
    carregarListaStorage(STORAGE_KEYS.produtos)
  );
  const [servicos, setServicos] = useState([]);
  const [carregandoServicos, setCarregandoServicos] = useState(true);
  const [erroServicos, setErroServicos] = useState('');

  useEffect(() => {
    salvarListaStorage(STORAGE_KEYS.pets, pets);
  }, [pets]);

  useEffect(() => {
    salvarListaStorage(STORAGE_KEYS.produtos, produtos);
  }, [produtos]);

  useEffect(() => {
    let ativo = true;

    listServicos(token)
      .then((lista) => {
        if (ativo) setServicos(Array.isArray(lista) ? lista : []);
      })
      .catch((error) => {
        if (!ativo) return;
        if (error.status === 401 && typeof onLogout === 'function') {
          onLogout();
          return;
        }
        setErroServicos(error.message);
      })
      .finally(() => {
        if (ativo) setCarregandoServicos(false);
      });

    return () => {
      ativo = false;
    };
  }, [token, onLogout]);

  const nomeUsuario = user?.nome || 'Funcionário';
  const usuarioExibido = user?.email || nomeUsuario;
  const servicosAtivos = servicos.filter((s) => s.ativo !== false);
  // Mesma regra da tela de Produtos: estoque mínimo do produto ou 10 por padrão.
  const produtosEstoqueBaixo = produtos.filter((p) => {
    const qtd = Number(p.estoque);
    const minimo =
      p.estoqueMinimo === '' || p.estoqueMinimo == null || Number.isNaN(Number(p.estoqueMinimo))
        ? 10
        : Number(p.estoqueMinimo);
    return !Number.isNaN(qtd) && qtd <= minimo;
  }).length;

  const handleSair = () => {
    if (typeof onLogout === 'function') onLogout();
  };

  const menu = [
    { id: 'visao-geral', label: '🏠 Início' },
    { id: 'pets', label: '🐶 Pets' },
    { id: 'produtos', label: '📦 Produtos' },
    { id: 'servicos', label: '✂️ Serviços' },
  ];

  return (
    <div className="admin-container user-dashboard">
      <aside className="admin-sidebar">
        <div className="admin-logo">
          <h2>🐾 PetShop</h2>
          <p>Área do Funcionário</p>
        </div>

        <nav className="admin-menu">
          {menu.map((item) => (
            <button
              key={item.id}
              type="button"
              className={abaAtiva === item.id ? 'active' : ''}
              onClick={() => setAbaAtiva(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <button type="button" className="logout-button" onClick={handleSair}>
          ↪ Sair do sistema
        </button>
      </aside>

      <main className="admin-main">
        {abaAtiva === 'visao-geral' && (
          <>
            <header className="admin-header">
              <div>
                <h1>Área do Funcionário</h1>
                <p>Atendimento e rotina do PetShop.</p>
              </div>

              <div className="admin-user" title={usuarioExibido}>
                👤 {nomeUsuario}
              </div>
            </header>

            <section className="admin-welcome">
              <h2>Olá, {nomeUsuario}!</h2>
              <p>Cadastre pets, consulte produtos e veja os serviços disponíveis.</p>
            </section>

            <section className="admin-cards">
              <button
                type="button"
                className="admin-card user-card-link"
                onClick={() => setAbaAtiva('pets')}
              >
                <span>🐶</span>
                <h3>Pets</h3>
                <strong>{pets.length}</strong>
                <p>Pets cadastrados</p>
              </button>

              <button
                type="button"
                className="admin-card user-card-link"
                onClick={() => setAbaAtiva('produtos')}
              >
                <span>📦</span>
                <h3>Produtos</h3>
                <strong>{produtos.length}</strong>
                <p>
                  {produtosEstoqueBaixo > 0
                    ? `${produtosEstoqueBaixo} com estoque baixo`
                    : 'Produtos cadastrados'}
                </p>
              </button>

              <button
                type="button"
                className="admin-card user-card-link"
                onClick={() => setAbaAtiva('servicos')}
              >
                <span>✂️</span>
                <h3>Serviços</h3>
                <strong>{carregandoServicos ? '…' : servicosAtivos.length}</strong>
                <p>Serviços disponíveis</p>
              </button>
            </section>
          </>
        )}

        {abaAtiva === 'pets' && (
          <Pet
            pets={pets}
            setPets={setPets}
            tipoAcesso="funcionario"
            usuarioLogado={usuarioExibido}
            token={token}
          />
        )}

        {abaAtiva === 'produtos' && (
          <Produto
            produtos={produtos}
            setProdutos={setProdutos}
            tipoAcesso="funcionario"
            usuarioLogado={usuarioExibido}
            token={token}
          />
        )}

        {abaAtiva === 'servicos' && (
          <>
            <header className="admin-header">
              <div>
                <h1>Serviços</h1>
                <p>Serviços oferecidos pelo PetShop.</p>
              </div>

              <div className="admin-user" title={usuarioExibido}>
                👤 {nomeUsuario}
              </div>
            </header>

            <section className="user-panel">
              {carregandoServicos && <p className="user-info">Carregando serviços...</p>}

              {!carregandoServicos && erroServicos && (
                <p className="user-error" role="alert">
                  {erroServicos}
                </p>
              )}

              {!carregandoServicos && !erroServicos && servicos.length === 0 && (
                <p className="user-info">Nenhum serviço cadastrado.</p>
              )}

              {!carregandoServicos && !erroServicos && servicos.length > 0 && (
                <div className="user-table-wrapper">
                  <table className="user-table">
                    <thead>
                      <tr>
                        <th>Serviço</th>
                        <th>Preço</th>
                        <th>Situação</th>
                      </tr>
                    </thead>
                    <tbody>
                      {servicos.map((servico) => (
                        <tr key={servico.id}>
                          <td>{servico.nome}</td>
                          <td>{formatarPreco(servico.preco)}</td>
                          <td>
                            <span
                              className={
                                servico.ativo === false
                                  ? 'user-badge inativo'
                                  : 'user-badge ativo'
                              }
                            >
                              {servico.ativo === false ? 'Inativo' : 'Ativo'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default UserDashboard;
