import { useState, useEffect } from 'react';
import './adminDashboard.css';
import Funcionario from './Funcionario';
import Pet from './Pet';
import Produto from './Produto';
import Relatorios from './Relatorios';

const STORAGE_KEYS = {
  funcionarios: 'petshop_funcionarios',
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

function AdminDashboard({
  token,
  user = null,
  tipoAcesso = 'admin',
  usuarioLogado = '',
  onLogout,
}) {
  const [abaAtiva, setAbaAtiva] = useState('visao-geral');
  const [funcionarios, setFuncionarios] = useState(() =>
    carregarListaStorage(STORAGE_KEYS.funcionarios)
  );
  const [pets, setPets] = useState(() =>
    carregarListaStorage(STORAGE_KEYS.pets)
  );
  const [produtos, setProdutos] = useState(() =>
    carregarListaStorage(STORAGE_KEYS.produtos)
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.funcionarios, JSON.stringify(funcionarios));
  }, [funcionarios]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.pets, JSON.stringify(pets));
  }, [pets]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.produtos, JSON.stringify(produtos));
  }, [produtos]);

  const roleAtual = user?.role || user?.perfil || tipoAcesso;
  const perfilLabel =
    user?.nome ||
    (roleAtual === 'funcionario' ? 'Funcionário' : 'Administrador');
  const usuarioExibido = user?.email || user?.nome || usuarioLogado || perfilLabel;

  const handleSair = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    localStorage.removeItem('adminAutenticado');

    if (typeof onLogout === 'function') {
      onLogout();
    } else {
      console.log('Logout acionado: conecte a prop onLogout no App.jsx para voltar à tela de login.');
    }
  };

  return (
    <div className="admin-container">
      {/* MENU LATERAL */}
      <aside className="admin-sidebar">
        <div className="admin-logo">
          <h2>🐾 PetShop</h2>
          <p>Sistema de Gerenciamento</p>
        </div>

        <nav className="admin-menu">
          <button
            type="button"
            className={abaAtiva === 'visao-geral' ? 'active' : ''}
            onClick={() => setAbaAtiva('visao-geral')}
          >
            🏠 Visão geral
          </button>

          <button
            type="button"
            className={abaAtiva === 'funcionarios' ? 'active' : ''}
            onClick={() => setAbaAtiva('funcionarios')}
          >
            👥 Funcionários
          </button>

          <button
            type="button"
            className={abaAtiva === 'pets' ? 'active' : ''}
            onClick={() => setAbaAtiva('pets')}
          >
            🐶 Pets
          </button>

          <button
            type="button"
            className={abaAtiva === 'produtos' ? 'active' : ''}
            onClick={() => setAbaAtiva('produtos')}
          >
            📦 Produtos
          </button>

          <button
            type="button"
            className={abaAtiva === 'relatorios' ? 'active' : ''}
            onClick={() => setAbaAtiva('relatorios')}
          >
            📊 Relatórios
          </button>
        </nav>

        <button
          type="button"
          className="logout-button"
          onClick={handleSair}
        >
          ↪ Sair do sistema
        </button>
      </aside>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="admin-main">
        {abaAtiva === 'visao-geral' && (
          <>
            <header className="admin-header">
              <div>
                <h1>Painel Administrativo</h1>
                <p>Bem-vindo ao sistema de gerenciamento!</p>
              </div>

              <div className="admin-user">
                👤 {perfilLabel}
              </div>
            </header>

            <section className="admin-welcome">
              <h2>Olá, {perfilLabel}!</h2>
              <p>
                Acompanhe as principais informações
                do seu PetShop.
              </p>
            </section>

            {/* INDICADORES */}
            <section className="admin-cards">
              <div className="admin-card">
                <span>👥</span>
                <h3>Funcionários</h3>
                <strong>{funcionarios.length}</strong>
                <p>Funcionários cadastrados</p>
              </div>

              <div className="admin-card">
                <span>🐶</span>
                <h3>Pets</h3>
                <strong>{pets.length}</strong>
                <p>Pets cadastrados</p>
              </div>

              <div className="admin-card">
                <span>📦</span>
                <h3>Produtos</h3>
                <strong>{produtos.length}</strong>
                <p>Produtos cadastrados</p>
              </div>

              <div className="admin-card">
                <span>📊</span>
                <h3>Relatórios</h3>
                <strong>{funcionarios.length + pets.length + produtos.length}</strong>
                <p>Registros contabilizados</p>
              </div>
            </section>
          </>
        )}

        {abaAtiva === 'funcionarios' && (
          <Funcionario
            funcionarios={funcionarios}
            setFuncionarios={setFuncionarios}
            tipoAcesso={roleAtual}
            usuarioLogado={usuarioExibido}
            token={token}
          />
        )}

        {abaAtiva === 'pets' && (
          <Pet
            pets={pets}
            setPets={setPets}
            tipoAcesso={roleAtual}
            usuarioLogado={usuarioExibido}
            token={token}
          />
        )}

        {abaAtiva === 'produtos' && (
          <Produto
            produtos={produtos}
            setProdutos={setProdutos}
            tipoAcesso={roleAtual}
            usuarioLogado={usuarioExibido}
            token={token}
          />
        )}

        {abaAtiva === 'relatorios' && (
          <Relatorios
            funcionarios={funcionarios}
            pets={pets}
            produtos={produtos}
            tipoAcesso={roleAtual}
            usuarioLogado={usuarioExibido}
            token={token}
          />
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;