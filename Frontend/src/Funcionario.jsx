import React, { useState } from 'react';
import {
  User,
  ChevronDown,
  Search,
  Plus,
  Users,
  CheckCircle2,
  MinusCircle,
  Briefcase,
  Download,
  RotateCw,
  Pencil,
  Trash2,
} from 'lucide-react';
import './Funcionario.css';
import CadastroFuncionario from './CadastroFuncionario';

function exportarCSV(nomeArquivo, colunas, linhas) {
  const escapar = (valor) => {
    const texto = String(valor ?? '').replace(/"/g, '""');
    return `"${texto}"`;
  };

  const cabecalho = colunas.map(escapar).join(';');
  const corpo = linhas.map((linha) => linha.map(escapar).join(';')).join('\n');
  const conteudo = `\uFEFF${cabecalho}\n${corpo}`;

  const blob = new Blob([conteudo], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = nomeArquivo;
  link.click();

  URL.revokeObjectURL(url);
}

export default function Funcionario({
  funcionarios: funcionariosProp,
  setFuncionarios: setFuncionariosProp,
  tipoAcesso = 'admin',
  usuarioLogado = '',
}) {
  const [funcionariosLocais, setFuncionariosLocais] = useState([]);
  const [busca, setBusca] = useState('');
  const [filtroCargo, setFiltroCargo] = useState('Todos');
  const [telaCadastro, setTelaCadastro] = useState(false);
  const [funcionarioEditando, setFuncionarioEditando] = useState(null);

  const funcionarios = funcionariosProp ?? funcionariosLocais;
  const setFuncionarios = setFuncionariosProp ?? setFuncionariosLocais;

  const perfilLabel =
    tipoAcesso === 'funcionario' ? 'Funcionário' : 'Administrador';

  const totalFuncionarios = funcionarios.length;
  const totalAtivos = funcionarios.filter((f) => f.status === 'Ativo').length;
  const totalInativos = funcionarios.filter((f) => f.status === 'Inativo').length;
  const cargosDiferentes = new Set(funcionarios.map((f) => f.cargo)).size;

  const funcionariosFiltrados = funcionarios.filter((func) => {
    const termo = busca.toLowerCase();
    const correspondeBusca =
      (func.nome || '').toLowerCase().includes(termo) ||
      (func.email || '').toLowerCase().includes(termo) ||
      (func.cargo || '').toLowerCase().includes(termo);

    const correspondeCargo =
      filtroCargo === 'Todos' || func.cargo === filtroCargo;

    return correspondeBusca && correspondeCargo;
  });

  const obterClasseCargo = (cargo) => {
    switch (cargo) {
      case 'Atendente':
        return 'role-atendente';
      case 'Banho e Tosa':
        return 'role-banho-tosa';
      case 'Veterinária':
        return 'role-veterinaria';
      default:
        return 'role-atendente';
    }
  };

  const handleAbrirNovoCadastro = () => {
    setFuncionarioEditando(null);
    setTelaCadastro(true);
  };

  const handleEditar = (func) => {
    setFuncionarioEditando(func);
    setTelaCadastro(true);
  };

  const handleVoltarCadastro = () => {
    setFuncionarioEditando(null);
    setTelaCadastro(false);
  };

  const handleSalvarFuncionario = (dadosFuncionario) => {
    if (funcionarioEditando) {
      setFuncionarios((prev) =>
        prev.map((item) =>
          item.id === funcionarioEditando.id
            ? { ...item, ...dadosFuncionario, id: funcionarioEditando.id }
            : item
        )
      );
    } else {
      const proximoNumero = String(funcionarios.length + 1).padStart(3, '0');
      const funcionarioFormatado = {
        ...dadosFuncionario,
        id: `F${proximoNumero}`,
      };

      setFuncionarios((prev) => [...prev, funcionarioFormatado]);
    }

    setFuncionarioEditando(null);
    setTelaCadastro(false);
  };

  const handleExcluir = (id) => {
    setFuncionarios((prev) => prev.filter((item) => item.id !== id));
  };

  const handleExportar = () => {
    const colunas = [
      'ID',
      'Nome',
      'CPF',
      'Email',
      'Telefone',
      'Cargo',
      'Data de Admissão',
      'Salário',
      'Status',
    ];

    const linhas = funcionariosFiltrados.map((func) => [
      func.id,
      func.nome,
      func.cpf || '',
      func.email,
      func.telefone,
      func.cargo,
      func.dataAdmissao || '',
      func.salario || '',
      func.status,
    ]);

    exportarCSV('funcionarios.csv', colunas, linhas);
  };

  if (telaCadastro) {
    return (
      <CadastroFuncionario
        tipoAcesso={tipoAcesso}
        usuarioLogado={usuarioLogado}
        funcionarioEditando={funcionarioEditando}
        onVoltar={handleVoltarCadastro}
        onSalvar={handleSalvarFuncionario}
      />
    );
  }

  return (
    <div className="func-container">
      {/* Cabeçalho */}
      <header className="func-header">
        <div>
          <h1 className="func-title">Funcionários</h1>
          <p className="func-subtitle">Gerencie os funcionários do PetShop.</p>
        </div>

        <button type="button" className="func-user-badge">
          <User size={16} color="#475569" />
          <span>{perfilLabel}</span>
          <ChevronDown size={14} color="#64748b" />
        </button>
      </header>

      {/* Cards de Métricas */}
      <section className="func-metrics-grid">
        <div className="func-metric-card">
          <Users size={24} className="func-icon-blue" />
          <div className="func-metric-value">{totalFuncionarios}</div>
          <div className="func-metric-label">Total de funcionários</div>
        </div>

        <div className="func-metric-card">
          <CheckCircle2 size={24} className="func-icon-green" />
          <div className="func-metric-value">{totalAtivos}</div>
          <div className="func-metric-label">Ativos</div>
        </div>

        <div className="func-metric-card">
          <MinusCircle size={24} className="func-icon-red" />
          <div className="func-metric-value">{totalInativos}</div>
          <div className="func-metric-label">Inativos</div>
        </div>

        <div className="func-metric-card">
          <Briefcase size={24} className="func-icon-brown" />
          <div className="func-metric-value">{cargosDiferentes}</div>
          <div className="func-metric-label">Cargos diferentes</div>
        </div>
      </section>

      {/* Barra de Busca, Filtro, Limpar Filtros e Cadastro */}
      <section className="func-filter-bar">
        <div className="func-search-wrapper">
          <Search size={18} className="func-search-icon" />
          <input
            type="text"
            className="func-search-input"
            placeholder="Buscar por nome, email ou cargo..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>

        <div className="func-select-wrapper">
          <select
            className="func-role-select"
            value={filtroCargo}
            onChange={(e) => setFiltroCargo(e.target.value)}
          >
            <option value="Todos">Todos os cargos</option>
            <option value="Atendente">Atendente</option>
            <option value="Banho e Tosa">Banho e Tosa</option>
            <option value="Veterinária">Veterinária</option>
          </select>
          <ChevronDown size={16} className="func-select-icon" />
        </div>

        <button
          type="button"
          className="func-refresh-button"
          title="Limpar filtros"
          onClick={() => {
            setBusca('');
            setFiltroCargo('Todos');
          }}
        >
          <RotateCw size={15} />
        </button>

        <button
          type="button"
          className="func-add-button"
          onClick={handleAbrirNovoCadastro}
        >
          <Plus size={18} />
          <span>Cadastrar Funcionário</span>
        </button>
      </section>

      {/* Tabela de Funcionários */}
      <section className="func-table-card">
        <div className="func-table-header">
          <div className="func-table-title-group">
            <Users size={20} color="#0f172a" />
            <span>Lista de Funcionários</span>
          </div>

          <div className="func-table-actions">
            <button
              type="button"
              className="func-export-button"
              onClick={handleExportar}
            >
              <Download size={15} />
              <span>Exportar</span>
            </button>
          </div>
        </div>

        <div className="func-table-wrapper">
          <table className="func-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Nome</th>
                <th>Email</th>
                <th>Telefone</th>
                <th>Cargo</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {funcionariosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="7" className="func-empty-state">
                    Nenhum funcionário cadastrado ainda. Clique em{' '}
                    <strong>+ Cadastrar Funcionário</strong> para adicionar.
                  </td>
                </tr>
              ) : (
                funcionariosFiltrados.map((func) => (
                  <tr key={func.id}>
                    <td className="func-id-cell">{func.id}</td>
                    <td>
                      <div className="func-name-cell">
                        <img
                          src={func.avatar}
                          alt={func.nome}
                          className="func-avatar"
                        />
                        <span>{func.nome}</span>
                      </div>
                    </td>
                    <td>{func.email}</td>
                    <td>{func.telefone}</td>
                    <td>
                      <span
                        className={`func-role-badge ${obterClasseCargo(
                          func.cargo
                        )}`}
                      >
                        {func.cargo}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`func-status-badge ${
                          func.status === 'Ativo'
                            ? 'func-status-ativo'
                            : 'func-status-inativo'
                        }`}
                      >
                        <span className="func-status-dot" />
                        {func.status}
                      </span>
                    </td>
                    <td>
                      <div className="func-row-actions">
                        <button
                          type="button"
                          className="func-edit-btn"
                          title="Editar"
                          onClick={() => handleEditar(func)}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          className="func-delete-btn"
                          title="Excluir"
                          onClick={() => handleExcluir(func.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Rodapé */}
        <footer className="func-table-footer">
          <span>
            {funcionariosFiltrados.length === 0
              ? 'Mostrando 0 de 0 registros'
              : `Mostrando 1 a ${funcionariosFiltrados.length} de ${funcionariosFiltrados.length} registros`}
          </span>
        </footer>
      </section>
    </div>
  );
}