import React, { useState, useEffect } from 'react';
import {
  User,
  ChevronDown,
  ArrowLeft,
  Package,
  List,
  Tag,
  FileText,
  DollarSign,
  Boxes,
  AlertTriangle,
  Info,
  Check,
  X,
  MessageSquare,
  RotateCw,
  Save,
} from 'lucide-react';
import './CadastroProduto.css';

const FORMULARIO_VAZIO = {
  nome: '',
  categoria: '',
  marca: '',
  descricao: '',
  precoCusto: '',
  precoVenda: '',
  estoque: '',
  estoqueMinimo: '',
  status: 'Ativo',
  observacoes: '',
};

function parseNumero(valor) {
  if (typeof valor === 'number') return valor;
  const limpo = String(valor || '')
    .replace('R$', '')
    .replace(/\s/g, '')
    .replace(',', '.');
  const numero = Number(limpo);
  return Number.isNaN(numero) ? 0 : numero;
}

function formatarCampoDecimal(valor) {
  if (valor === '' || valor === null || valor === undefined) return '';
  return String(valor).replace('.', ',');
}

function montarFormularioInicial(produto) {
  if (!produto) return FORMULARIO_VAZIO;
  return {
    nome: produto.nome || '',
    categoria: produto.categoria || '',
    marca: produto.marca || '',
    descricao: produto.descricao || '',
    precoCusto: formatarCampoDecimal(produto.precoCusto),
    precoVenda: formatarCampoDecimal(produto.preco),
    estoque:
      produto.estoque === '' || produto.estoque === undefined
        ? ''
        : String(produto.estoque),
    estoqueMinimo:
      produto.estoqueMinimo === '' || produto.estoqueMinimo === undefined
        ? ''
        : String(produto.estoqueMinimo),
    status: produto.status || 'Ativo',
    observacoes: produto.observacoes || '',
  };
}

export default function CadastroProduto({
  tipoAcesso = 'admin',
  usuarioLogado = '',
  produtoEditando = null,
  onVoltar,
  onSalvar,
}) {
  const [formData, setFormData] = useState(() =>
    montarFormularioInicial(produtoEditando)
  );

  useEffect(() => {
    setFormData(montarFormularioInicial(produtoEditando));
  }, [produtoEditando]);

  const estaEditando = Boolean(produtoEditando);
  const perfilLabel =
    tipoAcesso === 'funcionario' ? 'Funcionário' : 'Administrador';

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === 'descricao' && value.length > 500) return;
    if (name === 'observacoes' && value.length > 255) return;

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLimpar = () => {
    setFormData(FORMULARIO_VAZIO);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !formData.nome.trim() ||
      !formData.categoria ||
      !formData.marca.trim() ||
      formData.precoCusto === '' ||
      formData.precoVenda === '' ||
      formData.estoque === '' ||
      formData.estoqueMinimo === '' ||
      !formData.observacoes.trim()
    ) {
      return;
    }

    const dadosProduto = {
      nome: formData.nome.trim(),
      categoria: formData.categoria,
      marca: formData.marca.trim(),
      descricao: formData.descricao.trim(),
      precoCusto: parseNumero(formData.precoCusto),
      preco: parseNumero(formData.precoVenda),
      estoque: Math.max(0, parseInt(formData.estoque, 10) || 0),
      estoqueMinimo: Math.max(0, parseInt(formData.estoqueMinimo, 10) || 0),
      status: formData.status,
      observacoes: formData.observacoes.trim(),
    };

    if (onSalvar) {
      onSalvar(dadosProduto);
    }

    if (!estaEditando) {
      handleLimpar();
    }
  };

  return (
    <div className="cad-prod-wrapper">
      {/* Cabeçalho */}
      <header className="cad-prod-header">
        <div>
          <h1 className="cad-prod-title">
            {estaEditando ? 'Editar Produto' : 'Cadastrar Produto'}
          </h1>
          <p className="cad-prod-subtitle">
            {estaEditando
              ? 'Atualize as informações do produto selecionado.'
              : 'Preencha as informações para adicionar um novo produto no sistema.'}
          </p>
        </div>

        <div className="cad-prod-header-actions">
          {onVoltar && (
            <button
              type="button"
              className="cad-prod-back-btn"
              onClick={onVoltar}
            >
              <ArrowLeft size={15} />
              <span>Voltar</span>
            </button>
          )}

          <div
            className="cad-prod-user-badge"
            title={usuarioLogado ? `Usuário: ${usuarioLogado}` : perfilLabel}
          >
            <User size={16} color="#475569" />
            <span>{perfilLabel}</span>
            <ChevronDown size={14} color="#64748b" />
          </div>
        </div>
      </header>

      <form className="cad-prod-form" onSubmit={handleSubmit}>
        {/* Bloco Superior: Dados do Produto */}
        <section className="cad-prod-card">
          <h2 className="cad-prod-section-title">
            <Package size={17} color="#0f172a" />
            <span>Dados do Produto</span>
          </h2>

          <div className="cad-prod-dados-grid">
            <div className="cad-prod-dados-left">
              <div className="cad-prod-field">
                <label className="cad-prod-label">
                  Nome do Produto <span className="cad-prod-required">*</span>
                </label>
                <div className="cad-prod-input-wrap">
                  <input
                    type="text"
                    name="nome"
                    className="cad-prod-input cad-prod-input-plain"
                    placeholder="Digite o nome do produto"
                    value={formData.nome}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="cad-prod-field">
                <label className="cad-prod-label">
                  Marca <span className="cad-prod-required">*</span>
                </label>
                <div className="cad-prod-input-wrap">
                  <Tag size={15} className="cad-prod-input-icon" />
                  <input
                    type="text"
                    name="marca"
                    className="cad-prod-input"
                    placeholder="Digite a marca"
                    value={formData.marca}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="cad-prod-dados-right">
              <div className="cad-prod-field">
                <label className="cad-prod-label">
                  Categoria <span className="cad-prod-required">*</span>
                </label>
                <div className="cad-prod-input-wrap">
                  <List size={15} className="cad-prod-input-icon" />
                  <select
                    name="categoria"
                    className="cad-prod-select"
                    value={formData.categoria}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Selecione uma categoria</option>
                    <option value="Rações">Rações</option>
                    <option value="Acessórios">Acessórios</option>
                    <option value="Higiene">Higiene</option>
                    <option value="Brinquedos">Brinquedos</option>
                  </select>
                  <ChevronDown size={15} className="cad-prod-select-chevron" />
                </div>
              </div>

              <div className="cad-prod-field">
                <label className="cad-prod-label">Descrição</label>
                <div className="cad-prod-textarea-wrap">
                  <FileText size={15} className="cad-prod-textarea-icon" />
                  <textarea
                    name="descricao"
                    className="cad-prod-textarea-small"
                    placeholder="Descreva o produto (opcional)..."
                    value={formData.descricao}
                    onChange={handleChange}
                  />
                </div>
                <div className="cad-prod-char-count">
                  {formData.descricao.length}/500 caracteres
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bloco Médio: Preços e Estoque */}
        <section className="cad-prod-card">
          <h2 className="cad-prod-section-title">
            <DollarSign size={17} color="#0f172a" />
            <span>Preços e Estoque</span>
          </h2>

          <div className="cad-prod-fields-4col">
            <div className="cad-prod-field">
              <label className="cad-prod-label">
                Preço de Custo <span className="cad-prod-required">*</span>
              </label>
              <div className="cad-prod-input-wrap">
                <span className="cad-prod-mini-badge cad-prod-badge-slate">
                  <DollarSign size={12} />
                </span>
                <input
                  type="text"
                  name="precoCusto"
                  className="cad-prod-input"
                  placeholder="R$ 0,00"
                  value={formData.precoCusto}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="cad-prod-field">
              <label className="cad-prod-label">
                Preço de Venda <span className="cad-prod-required">*</span>
              </label>
              <div className="cad-prod-input-wrap">
                <Tag size={15} className="cad-prod-input-icon" />
                <input
                  type="text"
                  name="precoVenda"
                  className="cad-prod-input"
                  placeholder="R$ 0,00"
                  value={formData.precoVenda}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="cad-prod-field">
              <label className="cad-prod-label">
                Quantidade em Estoque{' '}
                <span className="cad-prod-required">*</span>
              </label>
              <div className="cad-prod-input-wrap">
                <span className="cad-prod-mini-badge cad-prod-badge-amber">
                  <Boxes size={12} />
                </span>
                <input
                  type="number"
                  min="0"
                  name="estoque"
                  className="cad-prod-input"
                  placeholder="0"
                  value={formData.estoque}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="cad-prod-field">
              <label className="cad-prod-label">
                Estoque Mínimo <span className="cad-prod-required">*</span>
              </label>
              <div className="cad-prod-input-wrap">
                <AlertTriangle
                  size={15}
                  className="cad-prod-input-icon cad-prod-icon-amber"
                />
                <input
                  type="number"
                  min="0"
                  name="estoqueMinimo"
                  className="cad-prod-input"
                  placeholder="0"
                  value={formData.estoqueMinimo}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>
        </section>

        {/* Bloco Inferior: Outras Informações + Ações */}
        <section className="cad-prod-card">
          <h2 className="cad-prod-section-title">
            <Info size={17} color="#0f172a" />
            <span>Outras Informações</span>
          </h2>

          <div className="cad-prod-other-grid">
            <div className="cad-prod-field">
              <label className="cad-prod-label">
                Status <span className="cad-prod-required">*</span>
              </label>

              <div className="cad-prod-status-group">
                <button
                  type="button"
                  className={`cad-prod-status-btn ${
                    formData.status === 'Ativo' ? 'cad-prod-status-ativo' : ''
                  }`}
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, status: 'Ativo' }))
                  }
                >
                  <Check size={14} strokeWidth={2.5} />
                  <span>Ativo</span>
                </button>

                <button
                  type="button"
                  className={`cad-prod-status-btn ${
                    formData.status === 'Inativo'
                      ? 'cad-prod-status-inativo'
                      : ''
                  }`}
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, status: 'Inativo' }))
                  }
                >
                  <X size={14} strokeWidth={2.5} />
                  <span>Inativo</span>
                </button>
              </div>
            </div>

            <div className="cad-prod-field">
              <label className="cad-prod-label">
                Observações <span className="cad-prod-required">*</span>
              </label>
              <div className="cad-prod-textarea-wrap">
                <MessageSquare size={15} className="cad-prod-textarea-icon" />
                <textarea
                  name="observacoes"
                  className="cad-prod-textarea-obs"
                  placeholder="Informações adicionais sobre o produto..."
                  value={formData.observacoes}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="cad-prod-char-count">
                {formData.observacoes.length}/255 caracteres
              </div>
            </div>
          </div>

          <footer className="cad-prod-footer">
            <button
              type="button"
              className="cad-prod-clear-btn"
              onClick={handleLimpar}
            >
              <RotateCw size={15} />
              <span>Limpar</span>
            </button>

            <button type="submit" className="cad-prod-save-btn">
              <Save size={15} />
              <span>
                {estaEditando ? 'Salvar Alterações' : 'Salvar Produto'}
              </span>
            </button>
          </footer>
        </section>
      </form>
    </div>
  );
}