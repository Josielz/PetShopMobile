import React, { useState } from 'react';
import {
  User,
  ChevronDown,
  PawPrint,
  Dog,
  Cat,
  Heart,
  Search,
  Plus,
  Download,
  RotateCw,
  Pencil,
  Trash2,
} from 'lucide-react';
import './Pet.css';
import CadastroPet from './CadastroPet';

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

export default function Pet({
  pets: petsProp,
  setPets: setPetsProp,
  tipoAcesso = 'admin',
  usuarioLogado = '',
}) {
  const [petsLocais, setPetsLocais] = useState([]);
  const [busca, setBusca] = useState('');
  const [filtroEspecie, setFiltroEspecie] = useState('Todos');
  const [telaCadastro, setTelaCadastro] = useState(false);
  const [petEditando, setPetEditando] = useState(null);

  const pets = petsProp ?? petsLocais;
  const setPets = setPetsProp ?? setPetsLocais;

  const perfilLabel =
    tipoAcesso === 'funcionario' ? 'Funcionário' : 'Administrador';

  const totalPets = pets.length;
  const totalCaes = pets.filter((p) => p.especie === 'Cão').length;
  const totalGatos = pets.filter((p) => p.especie === 'Gato').length;
  const totalOutros = pets.filter(
    (p) => p.especie !== 'Cão' && p.especie !== 'Gato'
  ).length;

  const petsFiltrados = pets.filter((pet) => {
    const termo = busca.toLowerCase();
    const correspondeBusca =
      (pet.nome || '').toLowerCase().includes(termo) ||
      (pet.especie || '').toLowerCase().includes(termo) ||
      (pet.raca || '').toLowerCase().includes(termo) ||
      (pet.tutor || '').toLowerCase().includes(termo);

    const correspondeEspecie =
      filtroEspecie === 'Todos' || pet.especie === filtroEspecie;

    return correspondeBusca && correspondeEspecie;
  });

  const handleAbrirNovoCadastro = () => {
    setPetEditando(null);
    setTelaCadastro(true);
  };

  const handleEditar = (pet) => {
    setPetEditando(pet);
    setTelaCadastro(true);
  };

  const handleVoltarCadastro = () => {
    setPetEditando(null);
    setTelaCadastro(false);
  };

  const handleSalvarPet = (dadosPet) => {
    if (petEditando) {
      setPets((prev) =>
        prev.map((item) =>
          item.id === petEditando.id
            ? {
                ...item,
                ...dadosPet,
                id: petEditando.id,
                raca: dadosPet.raca || 'SRD',
                idade: dadosPet.idade || '-',
              }
            : item
        )
      );
    } else {
      const proximoNumero = String(pets.length + 1).padStart(3, '0');

      const petFormatado = {
        ...dadosPet,
        id: `P${proximoNumero}`,
        raca: dadosPet.raca || 'SRD',
        idade: dadosPet.idade || '-',
      };

      setPets((prev) => [...prev, petFormatado]);
    }

    setPetEditando(null);
    setTelaCadastro(false);
  };

  const handleExcluir = (id) => {
    setPets((prev) => prev.filter((item) => item.id !== id));
  };

  const handleExportar = () => {
    const colunas = [
      'ID',
      'Nome',
      'Espécie',
      'Raça',
      'Sexo',
      'Data de Nascimento',
      'Idade',
      'Peso (kg)',
      'Cor',
      'Status',
      'Observações',
    ];

    const linhas = petsFiltrados.map((pet) => [
      pet.id,
      pet.nome,
      pet.especie,
      pet.raca,
      pet.sexo || '',
      pet.dataNascimento || '',
      pet.idade,
      pet.peso || '',
      pet.cor || '',
      pet.status,
      pet.observacoes || '',
    ]);

    exportarCSV('pets.csv', colunas, linhas);
  };

  if (telaCadastro) {
    return (
      <CadastroPet
        tipoAcesso={tipoAcesso}
        usuarioLogado={usuarioLogado}
        petEditando={petEditando}
        onVoltar={handleVoltarCadastro}
        onSalvar={handleSalvarPet}
      />
    );
  }

  return (
    <div className="pet-container">
      {/* Cabeçalho */}
      <header className="pet-header">
        <div>
          <h1 className="pet-title">Pets</h1>
          <p className="pet-subtitle">Gerencie os pets cadastrados no PetShop.</p>
        </div>

        <button
          type="button"
          className="pet-user-badge"
          title={usuarioLogado ? `Usuário: ${usuarioLogado}` : perfilLabel}
        >
          <User size={16} color="#475569" />
          <span>{perfilLabel}</span>
          <ChevronDown size={14} color="#64748b" />
        </button>
      </header>

      {/* Cards de Métricas */}
      <section className="pet-metrics-grid">
        <div className="pet-metric-card">
          <PawPrint size={22} className="pet-icon-blue" />
          <div className="pet-metric-value">{totalPets}</div>
          <div className="pet-metric-label">Total de Pets</div>
        </div>

        <div className="pet-metric-card">
          <Dog size={22} className="pet-icon-amber" />
          <div className="pet-metric-value">{totalCaes}</div>
          <div className="pet-metric-label">Cães</div>
        </div>

        <div className="pet-metric-card">
          <Cat size={22} className="pet-icon-orange" />
          <div className="pet-metric-value">{totalGatos}</div>
          <div className="pet-metric-label">Gatos</div>
        </div>

        <div className="pet-metric-card">
          <Heart size={22} className="pet-icon-rose" />
          <div className="pet-metric-value">{totalOutros}</div>
          <div className="pet-metric-label">Outros</div>
        </div>
      </section>

      {/* Barra de Busca, Filtro, Limpar Filtros e Cadastro */}
      <section className="pet-filter-bar">
        <div className="pet-search-wrapper">
          <Search size={18} className="pet-search-icon" />
          <input
            type="text"
            className="pet-search-input"
            placeholder="Buscar por nome, espécie ou raça..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>

        <div className="pet-select-wrapper">
          <select
            className="pet-filter-select"
            value={filtroEspecie}
            onChange={(e) => setFiltroEspecie(e.target.value)}
          >
            <option value="Todos">Todos os tipos</option>
            <option value="Cão">Cão</option>
            <option value="Gato">Gato</option>
            <option value="Outros">Outros</option>
          </select>
          <ChevronDown size={15} className="pet-select-icon" />
        </div>

        <button
          type="button"
          className="pet-refresh-button"
          title="Limpar filtros"
          onClick={() => {
            setBusca('');
            setFiltroEspecie('Todos');
          }}
        >
          <RotateCw size={15} />
        </button>

        <button
          type="button"
          className="pet-add-button"
          onClick={handleAbrirNovoCadastro}
        >
          <Plus size={19} strokeWidth={2.4} />
          <span>Cadastrar Pet</span>
        </button>
      </section>

      {/* Tabela de Pets */}
      <section className="pet-table-card">
        <div className="pet-table-header">
          <div className="pet-table-title-group">
            <PawPrint size={20} color="#0f172a" />
            <span>Lista de Pets</span>
          </div>

          <div className="pet-table-actions">
            <button
              type="button"
              className="pet-export-button"
              onClick={handleExportar}
            >
              <Download size={15} />
              <span>Exportar</span>
            </button>
          </div>
        </div>

        <div className="pet-table-wrapper">
          <table className="pet-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Nome</th>
                <th>Espécie</th>
                <th>Raça</th>
                <th>Idade</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {petsFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="7" className="pet-empty-state">
                    Nenhum pet cadastrado ainda. Clique em{' '}
                    <strong>+ Cadastrar Pet</strong> para adicionar.
                  </td>
                </tr>
              ) : (
                petsFiltrados.map((pet) => (
                  <tr key={pet.id}>
                    <td className="pet-id-cell">{pet.id}</td>
                    <td className="pet-name-cell">{pet.nome}</td>
                    <td>{pet.especie}</td>
                    <td>{pet.raca}</td>
                    <td>{pet.idade}</td>
                    <td>
                      <span
                        className={`pet-status-badge ${
                          pet.status === 'Ativo'
                            ? 'pet-status-ativo'
                            : 'pet-status-inativo'
                        }`}
                      >
                        <span className="pet-status-dot" />
                        {pet.status}
                      </span>
                    </td>
                    <td>
                      <div className="pet-row-actions">
                        <button
                          type="button"
                          className="pet-edit-btn"
                          title="Editar"
                          onClick={() => handleEditar(pet)}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          className="pet-delete-btn"
                          title="Excluir"
                          onClick={() => handleExcluir(pet.id)}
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
        <footer className="pet-table-footer">
          <span>
            {petsFiltrados.length === 0
              ? 'Mostrando 0 de 0 registros'
              : `Mostrando 1 a ${petsFiltrados.length} de ${petsFiltrados.length} registros`}
          </span>
        </footer>
      </section>
    </div>
  );
}