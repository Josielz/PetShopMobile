import React from 'react';
import {
  User,
  ChevronDown,
  BarChart2,
  Users,
  PawPrint,
  Package,
  Trophy,
  ClipboardList,
  AlertTriangle,
} from 'lucide-react';
import './Relatorios.css';

function DonutChart({ total, segments }) {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  let accumulatedOffset = 0;

  return (
    <div className="rel-donut-wrapper">
      <svg viewBox="0 0 100 100" className="rel-donut-svg">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="12"
        />

        {total > 0 &&
          segments.map((seg) => {
            if (!seg.value || seg.value <= 0) return null;
            const dashLength = (seg.value / total) * circumference;
            const dashArray = `${dashLength} ${circumference}`;
            const dashOffset = -accumulatedOffset;
            accumulatedOffset += dashLength;

            return (
              <circle
                key={seg.label}
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth="12"
                strokeDasharray={dashArray}
                strokeDashoffset={dashOffset}
                transform="rotate(-90 50 50)"
              />
            );
          })}
      </svg>

      <div className="rel-donut-center">
        <span className="rel-donut-total">{total}</span>
        <span className="rel-donut-sub">Total</span>
      </div>
    </div>
  );
}

function formatarPercentual(valor, total) {
  if (!total || total <= 0) return '0,0%';
  const pct = (valor / total) * 100;
  return `${pct.toFixed(1).replace('.', ',')}%`;
}

export default function Relatorios({
  funcionarios = [],
  pets = [],
  produtos = [],
  tipoAcesso = 'admin',
  usuarioLogado = '',
}) {
  const perfilLabel =
    tipoAcesso === 'funcionario' ? 'Funcionário' : 'Administrador';

  // Totais principais
  const totalFuncionarios = funcionarios.length;
  const totalPets = pets.length;
  const totalProdutos = produtos.length;

  // Funcionários: Ativos / Inativos
  const funcionariosAtivos = funcionarios.filter(
    (f) => f.status === 'Ativo'
  ).length;
  const funcionariosInativos = funcionarios.filter(
    (f) => f.status === 'Inativo'
  ).length;

  // Pets: Cães / Gatos / Outros
  const petsCaes = pets.filter((p) => {
    const esp = (p.especie || '').toLowerCase();
    return esp === 'cão' || esp === 'cao' || esp === 'cachorro';
  }).length;

  const petsGatos = pets.filter((p) => {
    const esp = (p.especie || '').toLowerCase();
    return esp === 'gato' || esp === 'felino';
  }).length;

  const petsOutros = Math.max(0, totalPets - petsCaes - petsGatos);

  // Produtos: Em Estoque / Estoque Baixo / Sem Estoque
  const produtosEmEstoque = produtos.filter(
    (p) => Number(p.estoque) > 10
  ).length;

  const produtosEstoqueBaixo = produtos.filter((p) => {
    const qtd = Number(p.estoque);
    return qtd > 0 && qtd <= 10;
  }).length;

  const produtosSemEstoque = produtos.filter(
    (p) => Number(p.estoque) === 0
  ).length;

  // Produtos mais cadastrados / maior quantidade
  const topProdutos = [...produtos]
    .sort((a, b) => Number(b.estoque || 0) - Number(a.estoque || 0))
    .slice(0, 5);

  const segmentosFuncionarios = [
    { label: 'Ativos', value: funcionariosAtivos, color: '#2563eb' },
    { label: 'Inativos', value: funcionariosInativos, color: '#cbd5e1' },
  ];

  const segmentosPets = [
    { label: 'Cães', value: petsCaes, color: '#16a34a' },
    { label: 'Gatos', value: petsGatos, color: '#8b5cf6' },
    { label: 'Outros', value: petsOutros, color: '#f97316' },
  ];

  const segmentosProdutos = [
    { label: 'Em Estoque', value: produtosEmEstoque, color: '#2563eb' },
    { label: 'Estoque Baixo', value: produtosEstoqueBaixo, color: '#ef4444' },
    { label: 'Sem Estoque', value: produtosSemEstoque, color: '#cbd5e1' },
  ];

  return (
    <div className="rel-container">
      {/* Cabeçalho */}
      <header className="rel-header">
        <div>
          <h1 className="rel-title">
            <span className="rel-title-icon">
              <BarChart2 size={20} strokeWidth={2.5} />
            </span>
            <span>Relatórios</span>
          </h1>
          <p className="rel-subtitle">
            Visualize informações e gere relatórios do seu PetShop.
          </p>
        </div>

        <button
          type="button"
          className="rel-user-badge"
          title={usuarioLogado ? `Usuário: ${usuarioLogado}` : perfilLabel}
        >
          <User size={16} color="#475569" />
          <span>{perfilLabel}</span>
          <ChevronDown size={14} color="#64748b" />
        </button>
      </header>

      {/* Cards Superiores de Totais */}
      <section className="rel-top-grid">
        <div className="rel-top-card">
          <Users size={30} className="rel-icon-blue" strokeWidth={2.3} />
          <div>
            <div className="rel-top-value">{totalFuncionarios}</div>
            <div className="rel-top-label">Total de Funcionários</div>
          </div>
        </div>

        <div className="rel-top-card">
          <PawPrint size={30} className="rel-icon-green" strokeWidth={2.3} />
          <div>
            <div className="rel-top-value">{totalPets}</div>
            <div className="rel-top-label">Total de Pets</div>
          </div>
        </div>

        <div className="rel-top-card">
          <Package size={30} className="rel-icon-orange" strokeWidth={2.3} />
          <div>
            <div className="rel-top-value">{totalProdutos}</div>
            <div className="rel-top-label">Total de Produtos</div>
          </div>
        </div>
      </section>

      {/* Cards de Gráficos Donut */}
      <section className="rel-charts-grid">
        {/* Funcionários */}
        <div className="rel-chart-card">
          <h2 className="rel-card-heading">
            <BarChart2 size={17} className="rel-icon-blue" strokeWidth={2.4} />
            <span>Funcionários</span>
          </h2>

          <div className="rel-chart-body">
            <DonutChart
              total={totalFuncionarios}
              segments={segmentosFuncionarios}
            />

            <ul className="rel-legend-list">
              <li className="rel-legend-item">
                <span className="rel-legend-left">
                  <span className="rel-dot rel-dot-blue" />
                  <span>Ativos</span>
                </span>
                <span className="rel-legend-right">
                  <strong>{funcionariosAtivos}</strong> (
                  {formatarPercentual(funcionariosAtivos, totalFuncionarios)})
                </span>
              </li>

              <li className="rel-legend-item">
                <span className="rel-legend-left">
                  <span className="rel-dot rel-dot-slate" />
                  <span>Inativos</span>
                </span>
                <span className="rel-legend-right">
                  <strong>{funcionariosInativos}</strong> (
                  {formatarPercentual(funcionariosInativos, totalFuncionarios)})
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Pets */}
        <div className="rel-chart-card">
          <h2 className="rel-card-heading">
            <PawPrint size={17} className="rel-icon-navy" strokeWidth={2.4} />
            <span>Pets</span>
          </h2>

          <div className="rel-chart-body">
            <DonutChart total={totalPets} segments={segmentosPets} />

            <ul className="rel-legend-list">
              <li className="rel-legend-item">
                <span className="rel-legend-left">
                  <span className="rel-dot rel-dot-green" />
                  <span>Cães</span>
                </span>
                <span className="rel-legend-right">
                  <strong>{petsCaes}</strong> (
                  {formatarPercentual(petsCaes, totalPets)})
                </span>
              </li>

              <li className="rel-legend-item">
                <span className="rel-legend-left">
                  <span className="rel-dot rel-dot-purple" />
                  <span>Gatos</span>
                </span>
                <span className="rel-legend-right">
                  <strong>{petsGatos}</strong> (
                  {formatarPercentual(petsGatos, totalPets)})
                </span>
              </li>

              <li className="rel-legend-item">
                <span className="rel-legend-left">
                  <span className="rel-dot rel-dot-orange" />
                  <span>Outros</span>
                </span>
                <span className="rel-legend-right">
                  <strong>{petsOutros}</strong> (
                  {formatarPercentual(petsOutros, totalPets)})
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Produtos */}
        <div className="rel-chart-card">
          <h2 className="rel-card-heading">
            <Package size={17} className="rel-icon-navy" strokeWidth={2.4} />
            <span>Produtos</span>
          </h2>

          <div className="rel-chart-body">
            <DonutChart total={totalProdutos} segments={segmentosProdutos} />

            <ul className="rel-legend-list">
              <li className="rel-legend-item">
                <span className="rel-legend-left">
                  <span className="rel-dot rel-dot-blue" />
                  <span>Em Estoque</span>
                </span>
                <span className="rel-legend-right">
                  <strong>{produtosEmEstoque}</strong> (
                  {formatarPercentual(produtosEmEstoque, totalProdutos)})
                </span>
              </li>

              <li className="rel-legend-item">
                <span className="rel-legend-left">
                  <span className="rel-dot rel-dot-red" />
                  <span>Estoque Baixo</span>
                </span>
                <span className="rel-legend-right">
                  <strong>{produtosEstoqueBaixo}</strong> (
                  {formatarPercentual(produtosEstoqueBaixo, totalProdutos)})
                </span>
              </li>

              <li className="rel-legend-item">
                <span className="rel-legend-left">
                  <span className="rel-dot rel-dot-slate" />
                  <span>Sem Estoque</span>
                </span>
                <span className="rel-legend-right">
                  <strong>{produtosSemEstoque}</strong> (
                  {formatarPercentual(produtosSemEstoque, totalProdutos)})
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Grid Inferior: Produtos Mais Cadastrados + Resumo Geral */}
      <section className="rel-bottom-grid">
        {/* Produtos Mais Cadastrados */}
        <div className="rel-table-card">
          <h2 className="rel-card-heading">
            <Trophy size={17} className="rel-icon-amber" strokeWidth={2.4} />
            <span>Produtos Mais Cadastrados</span>
          </h2>

          <div className="rel-table-wrapper">
            <table className="rel-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Produto</th>
                  <th>Categoria</th>
                  <th>Quantidade</th>
                </tr>
              </thead>
              <tbody>
                {topProdutos.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="rel-empty-row">
                      Nenhum produto cadastrado ainda.
                    </td>
                  </tr>
                ) : (
                  topProdutos.map((item, idx) => (
                    <tr key={item.id || idx}>
                      <td className="rel-rank-cell">{idx + 1}</td>
                      <td className="rel-prod-name">{item.nome}</td>
                      <td className="rel-prod-cat">{item.categoria}</td>
                      <td className="rel-prod-qtd">
                        {Number(item.estoque || 0)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Resumo Geral */}
        <div className="rel-summary-card">
          <h2 className="rel-card-heading">
            <ClipboardList
              size={17}
              className="rel-icon-navy"
              strokeWidth={2.4}
            />
            <span>Resumo Geral</span>
          </h2>

          <div className="rel-summary-content">
            <ul className="rel-summary-list">
              <li className="rel-summary-row">
                <span className="rel-summary-label">
                  <Users size={17} className="rel-icon-blue" />
                  <span>Funcionários Ativos</span>
                </span>
                <strong className="rel-summary-value">
                  {funcionariosAtivos}
                </strong>
              </li>

              <li className="rel-summary-row">
                <span className="rel-summary-label">
                  <PawPrint size={17} className="rel-icon-green" />
                  <span>Pets Cadastrados</span>
                </span>
                <strong className="rel-summary-value">{totalPets}</strong>
              </li>

              <li className="rel-summary-row">
                <span className="rel-summary-label">
                  <Package size={17} className="rel-icon-orange" />
                  <span>Produtos em Estoque</span>
                </span>
                <strong className="rel-summary-value">
                  {produtosEmEstoque}
                </strong>
              </li>

              <li className="rel-summary-row">
                <span className="rel-summary-label">
                  <AlertTriangle size={17} className="rel-icon-amber" />
                  <span>Produtos com Estoque Baixo</span>
                </span>
                <strong className="rel-summary-value">
                  {produtosEstoqueBaixo}
                </strong>
              </li>
            </ul>

            <div className="rel-brand-box">
              <PawPrint size={28} className="rel-icon-navy" strokeWidth={2.4} />
              <div className="rel-brand-title">PetShop</div>
              <p className="rel-brand-text">
                Relatórios completos para uma gestão ainda melhor!
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}