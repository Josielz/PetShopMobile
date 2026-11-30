import React, { useState } from 'react';
import {
  User,
  ChevronDown,
  ShoppingBag,
  PawPrint,
  AlertTriangle,
  Package,
  Search,
  Plus,
  Download,
  RefreshCw,
  Pencil,
  Trash2,
} from 'lucide-react';
import './Produto.css';
import CadastroProduto from './CadastroProduto';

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

function formatarPreco(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

function getCategoriaClasse(categoria) {
  switch (categoria) {
    case 'Rações':
      return 'prod-cat-racoes';
    case 'Acessórios':
      return 'prod-cat-acessorios';
    case 'Higiene':
      return 'prod-cat-higiene';
    case 'Brinquedos':
      return 'prod-cat-brinquedos';
    default:
      return 'prod-cat-outros';
  }
}

function obterEstoqueMinimo(produto) {
  if (
    produto.estoqueMinimo !== '' &&
    produto.estoqueMinimo !== null &&
    produto.estoqueMinimo !== undefined
  ) {
    const minimo = Number(produto.estoqueMinimo);
    if (!Number.isNaN(minimo) && minimo >= 0) {
      return minimo;
    }
  }
  return 10;
}

export default function Produto({
  produtos: produtosProp,
  setProdutos: setProdutosProp,
  tipoAcesso = 'admin',
  usuarioLogado = '',
}) {
  const [produtosLocais, setProdutosLocais] = useState([]);
  const [busca, setBusca] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('Todas');
  const [telaCadastro, setTelaCadastro] = useState(false);
  const [produtoEditando, setProdutoEditando] = useState(null);

  const produtos = produtosProp ?? produtosLocais;
  const setProdutos = setProdutosProp ?? setProdutosLocais;

  const perfilLabel =
    tipoAcesso === 'funcionario' ? 'Funcionário' : 'Administrador';

  const totalProdutos = produtos.length;
  const semEstoque = produtos.filter((p) => Number(p.estoque) === 0).length;
  const estoqueBaixo = produtos.filter((p) => {
    const qtd = Number(p.estoque);
    const minimo = obterEstoqueMinimo(p);
    return !Number.isNaN(qtd) && qtd > 0 && qtd <= minimo;
  }).length;
  const emEstoque = produtos.filter((p) => {
    const qtd = Number(p.estoque);
    const minimo = obterEstoqueMinimo(p);
    return !Number.isNaN(qtd) && qtd > minimo;
  }).length;

  const produtosFiltrados = produtos.filter((produto) => {
    const termo = busca.toLowerCase().trim();
    const correspondeBusca =
      !termo ||
      (produto.nome || '').toLowerCase().includes(termo) ||
      (produto.categoria || '').toLowerCase().includes(termo) ||
      (produto.marca || '').toLowerCase().includes(termo);

    const correspondeCategoria =
      filtroCategoria === 'Todas' || produto.categoria === filtroCategoria;

    return correspondeBusca && correspondeCategoria;
  });

  const handleAbrirNovoCadastro = () => {
    setProdutoEditando(null);
    setTelaCadastro(true);
  };

  const handleEditar = (produto) => {
    setProdutoEditando(produto);
    setTelaCadastro(true);
  };

  const handleVoltarCadastro = () => {
    setProdutoEditando(null);
    setTelaCadastro(false);
  };

  const handleSalvarProduto = (dadosProduto) => {
    const produtoNormalizado = {
      ...dadosProduto,
      precoCusto: Number(dadosProduto.precoCusto) || 0,
      preco: Number(dadosProduto.preco) || 0,
      estoque: Math.max(0, Number(dadosProduto.estoque) || 0),
      estoqueMinimo: Math.max(0, Number(dadosProduto.estoqueMinimo) || 0),
      status: dadosProduto.status || 'Ativo',
    };

    if (produtoEditando) {
      setProdutos((prev) =>
        prev.map((item) =>
          item.id === produtoEditando.id
            ? { ...item, ...produtoNormalizado, id: produtoEditando.id }
            : item
        )
      );
    } else {
      const proximoNumero = String(produtos.length + 1).padStart(3, '0');
      const produtoFormatado = {
        ...produtoNormalizado,
        id: `PR${proximoNumero}`,
      };

      setProdutos((prev) => [...prev, produtoFormatado]);
    }

    setProdutoEditando(null);
    setTelaCadastro(false);
  };

  const handleExcluir = (id) => {
    setProdutos((prev) => prev.filter((item) => item.id !== id));
  };

  const handleLimparFiltros = () => {
    setBusca('');
    setFiltroCategoria('Todas');
  };

  const handleExportar = () => {
    const colunas = [
      'ID',
      'Nome',
      'Categoria',
      'Marca',
      'Preço de Custo',
      'Preço de Venda',
      'Estoque',
      'Estoque Mínimo',
      'Status',
      'Observações',
    ];

    const linhas = produtosFiltrados.map((produto) => [
      produto.id,
      produto.nome,
      produto.categoria,
      produto.marca,
      formatarPreco(produto.precoCusto),
      formatarPreco(produto.preco),
      produto.estoque,
      obterEstoqueMinimo(produto),
      produto.status,
      produto.observacoes || '',
    ]);

    exportarCSV('produtos.csv', colunas, linhas);
  };

  if (telaCadastro) {
    return (
      <CadastroProduto
        tipoAcesso={tipoAcesso}
        usuarioLogado={usuarioLogado}
        produtoEditando={produtoEditando}
        onVoltar={handleVoltarCadastro}
        onSalvar={handleSalvarProduto}
      />
    );
  }

  return (
    <div className="prod-container">
      {/* Cabeçalho */}
      <header className="prod-header">
        <div>
          <h1 className="prod-title">Produtos</h1>
          <p className="prod-subtitle">
            Gerencie os produtos da loja do PetShop.
          </p>
        </div>

        <button
          type="button"
          className="prod-user-badge"
          title={usuarioLogado ? `Usuário: ${usuarioLogado}` : perfilLabel}
        >
          <User size={16} color="#475569" />
          <span>{perfilLabel}</span>
          <ChevronDown size={14} color="#64748b" />
        </button>
      </header>

      {/* Cards de Métricas */}
      <section className="prod-metrics-grid">
        <div className="prod-metric-card">
          <ShoppingBag size={24} className="prod-icon-blue" strokeWidth={2.2} />
          <div className="prod-metric-value">{totalProdutos}</div>
          <div className="prod-metric-label">Total de Produtos</div>
        </div>

        <div className="prod-metric-card">
          <PawPrint size={24} className="prod-icon-sky" strokeWidth={2.2} />
          <div className="prod-metric-value">{emEstoque}</div>
          <div className="prod-metric-label">Em Estoque</div>
        </div>

        <div className="prod-metric-card">
          <AlertTriangle
            size={24}
            className="prod-icon-red"
            strokeWidth={2.2}
          />
          <div className="prod-metric-value">{estoqueBaixo}</div>
          <div className="prod-metric-label">Estoque Baixo</div>
        </div>

        <div className="prod-metric-card">
          <Package size={24} className="prod-icon-amber" strokeWidth={2.2} />
          <div className="prod-metric-value">{semEstoque}</div>
          <div className="prod-metric-label">Sem Estoque</div>
        </div>
      </section>

      {/* Barra de Busca, Filtro e Cadastro */}
      <section className="prod-filter-bar">
        <div className="prod-search-wrapper">
          <Search size={18} className="prod-search-icon" />
          <input
            type="text"
            className="prod-search-input"
            placeholder="Buscar por nome, categoria ou marca..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>

        <div className="prod-select-wrapper">
          <select
            className="prod-filter-select"
            value={filtroCategoria}
            onChange={(e) => setFiltroCategoria(e.target.value)}
          >
            <option value="Todas">Todas as Categorias</option>
            <option value="Rações">Rações</option>
            <option value="Acessórios">Acessórios</option>
            <option value="Higiene">Higiene</option>
            <option value="Brinquedos">Brinquedos</option>
          </select>
          <ChevronDown size={15} className="prod-select-icon" />
        </div>

        <button
          type="button"
          className="prod-refresh-button"
          title="Limpar filtros"
          onClick={handleLimparFiltros}
        >
          <RefreshCw size={16} />
        </button>

        <button
          type="button"
          className="prod-add-button"
          onClick={handleAbrirNovoCadastro}
        >
          <Plus size={18} strokeWidth={2.4} />
          <span>Cadastrar Produto</span>
        </button>
      </section>

      {/* Tabela de Produtos */}
      <section className="prod-table-card">
        <div className="prod-table-header">
          <div className="prod-table-title-group">
            <Package size={20} color="#0f172a" />
            <span>Lista de Produtos</span>
          </div>

          <div className="prod-table-actions">
            <button
              type="button"
              className="prod-export-button"
              onClick={handleExportar}
            >
              <Download size={15} />
              <span>Exportar</span>
            </button>
          </div>
        </div>

        <div className="prod-table-wrapper">
          <table className="prod-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Nome</th>
                <th>Categoria</th>
                <th>Marca</th>
                <th>Preço</th>
                <th>Estoque</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {produtosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="8" className="prod-empty-state">
                    Nenhum produto cadastrado ainda. Clique em{' '}
                    <strong>+ Cadastrar Produto</strong> para adicionar.
                  </td>
                </tr>
              ) : (
                produtosFiltrados.map((produto) => (
                  <tr key={produto.id}>
                    <td className="prod-id-cell">{produto.id}</td>
                    <td className="prod-name-cell">{produto.nome}</td>
                    <td>
                      <span
                        className={`prod-category-badge ${getCategoriaClasse(
                          produto.categoria
                        )}`}
                      >
                        {produto.categoria}
                      </span>
                    </td>
                    <td>{produto.marca}</td>
                    <td className="prod-price-cell">
                      {formatarPreco(produto.preco)}
                    </td>
                    <td className="prod-stock-cell">{produto.estoque}</td>
                    <td>
                      <span
                        className={`prod-status-badge ${
                          produto.status === 'Ativo'
                            ? 'prod-status-ativo'
                            : 'prod-status-inativo'
                        }`}
                      >
                        {produto.status}
                      </span>
                    </td>
                    <td>
                      <div className="prod-row-actions">
                        <button
                          type="button"
                          className="prod-edit-btn"
                          title="Editar"
                          onClick={() => handleEditar(produto)}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          className="prod-delete-btn"
                          title="Excluir"
                          onClick={() => handleExcluir(produto.id)}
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
        <footer className="prod-table-footer">
          <span>
            {produtosFiltrados.length === 0
              ? 'Mostrando 0 de 0 registros'
              : `Mostrando 1 a ${produtosFiltrados.length} de ${produtosFiltrados.length} registros`}
          </span>
        </footer>
      </section>
    </div>
  );
}