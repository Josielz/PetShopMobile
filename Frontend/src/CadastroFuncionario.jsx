import React, { useState, useEffect } from 'react';
import {
  User,
  ChevronDown,
  ArrowLeft,
  Users,
  IdCard,
  Mail,
  Phone,
  Briefcase,
  Calendar,
  DollarSign,
  MapPin,
  Building2,
  Power,
  Check,
  X,
  RotateCcw,
  Save,
} from 'lucide-react';
import './CadastroFuncionario.css';

const FORMULARIO_VAZIO = {
  nomeCompleto: '',
  cpf: '',
  email: '',
  telefone: '',
  cargo: '',
  dataAdmissao: '',
  salario: '',
  endereco: '',
  bairro: '',
  cidade: '',
  status: 'Ativo',
};

function montarFormularioInicial(funcionario) {
  if (!funcionario) return FORMULARIO_VAZIO;
  return {
    nomeCompleto: funcionario.nome || funcionario.nomeCompleto || '',
    cpf: funcionario.cpf || '',
    email: funcionario.email || '',
    telefone: funcionario.telefone || '',
    cargo: funcionario.cargo || '',
    dataAdmissao: funcionario.dataAdmissao || '',
    salario: funcionario.salario || '',
    endereco: funcionario.endereco || '',
    bairro: funcionario.bairro || '',
    cidade: funcionario.cidade || '',
    status: funcionario.status || 'Ativo',
  };
}

export default function CadastroFuncionario({
  tipoAcesso = 'admin',
  usuarioLogado = '',
  funcionarioEditando = null,
  onVoltar,
  onSalvar,
}) {
  const [formData, setFormData] = useState(() =>
    montarFormularioInicial(funcionarioEditando)
  );

  useEffect(() => {
    setFormData(montarFormularioInicial(funcionarioEditando));
  }, [funcionarioEditando]);

  const estaEditando = Boolean(funcionarioEditando);
  const perfilLabel =
    tipoAcesso === 'funcionario' ? 'Funcionário' : 'Administrador';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLimpar = () => {
    setFormData(FORMULARIO_VAZIO);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !formData.nomeCompleto.trim() ||
      !formData.cpf.trim() ||
      !formData.email.trim() ||
      !formData.telefone.trim() ||
      !formData.cargo ||
      !formData.dataAdmissao
    ) {
      return;
    }

    const iniciais = formData.nomeCompleto
      .trim()
      .split(' ')
      .slice(0, 2)
      .map((parte) => parte[0])
      .join('')
      .toUpperCase();

    const dadosFuncionario = {
      nome: formData.nomeCompleto.trim(),
      cpf: formData.cpf.trim(),
      email: formData.email.trim(),
      telefone: formData.telefone.trim(),
      cargo: formData.cargo,
      dataAdmissao: formData.dataAdmissao,
      salario: formData.salario.trim(),
      endereco: formData.endereco.trim(),
      bairro: formData.bairro.trim(),
      cidade: formData.cidade.trim(),
      status: formData.status,
      avatar:
        funcionarioEditando?.avatar ||
        `https://ui-avatars.com/api/?name=${encodeURIComponent(
          iniciais
        )}&background=e2e8f0&color=1e293b`,
    };

    if (onSalvar) {
      onSalvar(dadosFuncionario);
    }

    if (!estaEditando) {
      handleLimpar();
    }
  };

  return (
    <div className="cad-func-wrapper">
      {/* Cabeçalho */}
      <header className="cad-func-header">
        <div>
          <h1 className="cad-func-title">
            {estaEditando ? 'Editar Funcionário' : 'Cadastrar Funcionário'}
          </h1>
          <p className="cad-func-subtitle">
            {estaEditando
              ? 'Atualize os dados do funcionário selecionado.'
              : 'Preencha os dados para adicionar um novo funcionário ao PetShop.'}
          </p>
        </div>

        <div className="cad-func-header-actions">
          {onVoltar && (
            <button
              type="button"
              className="cad-func-back-btn"
              onClick={onVoltar}
            >
              <ArrowLeft size={15} />
              <span>Voltar</span>
            </button>
          )}

          <div
            className="cad-func-user-badge"
            title={usuarioLogado ? `Usuário: ${usuarioLogado}` : perfilLabel}
          >
            <User size={16} color="#475569" />
            <span>{perfilLabel}</span>
            <ChevronDown size={14} color="#64748b" />
          </div>
        </div>
      </header>

      <form className="cad-func-card" onSubmit={handleSubmit}>
        {/* Seção 1: Dados Pessoais */}
        <section className="cad-func-section">
          <h2 className="cad-func-section-title">
            <Users size={18} color="#0f172a" />
            <span>Dados Pessoais</span>
          </h2>

          <div className="cad-func-fields-2col">
            <div className="cad-func-field">
              <label className="cad-func-label">
                Nome Completo <span className="cad-func-required">*</span>
              </label>
              <div className="cad-func-input-wrap">
                <User size={16} className="cad-func-input-icon" />
                <input
                  type="text"
                  name="nomeCompleto"
                  className="cad-func-input"
                  placeholder="Digite o nome completo"
                  value={formData.nomeCompleto}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="cad-func-field">
              <label className="cad-func-label">
                CPF <span className="cad-func-required">*</span>
              </label>
              <div className="cad-func-input-wrap">
                <IdCard size={16} className="cad-func-input-icon" />
                <input
                  type="text"
                  name="cpf"
                  className="cad-func-input"
                  placeholder="Digite o CPF"
                  value={formData.cpf}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="cad-func-field">
              <label className="cad-func-label">
                E-mail <span className="cad-func-required">*</span>
              </label>
              <div className="cad-func-input-wrap">
                <Mail size={16} className="cad-func-input-icon" />
                <input
                  type="email"
                  name="email"
                  className="cad-func-input"
                  placeholder="Digite o e-mail"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="cad-func-field">
              <label className="cad-func-label">
                Telefone <span className="cad-func-required">*</span>
              </label>
              <div className="cad-func-input-wrap">
                <Phone size={16} className="cad-func-input-icon" />
                <input
                  type="text"
                  name="telefone"
                  className="cad-func-input"
                  placeholder="(99) 99999-9999"
                  value={formData.telefone}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>
        </section>

        {/* Seção 2: Dados Profissionais */}
        <section className="cad-func-section">
          <h2 className="cad-func-section-title">
            <Briefcase size={18} color="#0f172a" />
            <span>Dados Profissionais</span>
          </h2>

          <div className="cad-func-fields-3col">
            <div className="cad-func-field">
              <label className="cad-func-label">
                Cargo <span className="cad-func-required">*</span>
              </label>
              <div className="cad-func-input-wrap">
                <Briefcase size={16} className="cad-func-input-icon" />
                <select
                  name="cargo"
                  className="cad-func-select"
                  value={formData.cargo}
                  onChange={handleChange}
                  required
                >
                  <option value="">Selecione o cargo</option>
                  <option value="Atendente">Atendente</option>
                  <option value="Banho e Tosa">Banho e Tosa</option>
                  <option value="Veterinária">Veterinária</option>
                </select>
                <ChevronDown size={16} className="cad-func-select-chevron" />
              </div>
            </div>

            <div className="cad-func-field">
              <label className="cad-func-label">
                Data de Admissão <span className="cad-func-required">*</span>
              </label>
              <div className="cad-func-input-wrap">
                <Calendar size={16} className="cad-func-input-icon" />
                <input
                  type="date"
                  name="dataAdmissao"
                  className="cad-func-input"
                  value={formData.dataAdmissao}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="cad-func-field">
              <label className="cad-func-label">Salário (R$)</label>
              <div className="cad-func-input-wrap">
                <DollarSign size={16} className="cad-func-input-icon" />
                <input
                  type="text"
                  name="salario"
                  className="cad-func-input"
                  placeholder="Ex: 2500,00"
                  value={formData.salario}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Seção 3: Endereço */}
        <section className="cad-func-section">
          <h2 className="cad-func-section-title">
            <MapPin size={18} color="#0f172a" />
            <span>Endereço</span>
          </h2>

          <div className="cad-func-fields-3col">
            <div className="cad-func-field">
              <label className="cad-func-label">Endereço</label>
              <div className="cad-func-input-wrap">
                <MapPin size={16} className="cad-func-input-icon" />
                <input
                  type="text"
                  name="endereco"
                  className="cad-func-input"
                  placeholder="Digite o endereço completo"
                  value={formData.endereco}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="cad-func-field">
              <label className="cad-func-label">Bairro</label>
              <div className="cad-func-input-wrap">
                <MapPin size={16} className="cad-func-input-icon" />
                <input
                  type="text"
                  name="bairro"
                  className="cad-func-input"
                  placeholder="Digite o bairro"
                  value={formData.bairro}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="cad-func-field">
              <label className="cad-func-label">Cidade</label>
              <div className="cad-func-input-wrap">
                <Building2 size={16} className="cad-func-input-icon" />
                <input
                  type="text"
                  name="cidade"
                  className="cad-func-input"
                  placeholder="Digite a cidade"
                  value={formData.cidade}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Seção 4: Status */}
        <section className="cad-func-section">
          <h2 className="cad-func-section-title">
            <Power size={18} color="#0f172a" />
            <span>Status</span>
          </h2>

          <div className="cad-func-status-group">
            <button
              type="button"
              className={`cad-func-status-btn ${
                formData.status === 'Ativo' ? 'cad-func-status-ativo' : ''
              }`}
              onClick={() =>
                setFormData((prev) => ({ ...prev, status: 'Ativo' }))
              }
            >
              <Check size={15} strokeWidth={2.4} />
              <span>Ativo</span>
            </button>

            <button
              type="button"
              className={`cad-func-status-btn ${
                formData.status === 'Inativo' ? 'cad-func-status-inativo' : ''
              }`}
              onClick={() =>
                setFormData((prev) => ({ ...prev, status: 'Inativo' }))
              }
            >
              <X size={15} strokeWidth={2.4} />
              <span>Inativo</span>
            </button>
          </div>
        </section>

        {/* Rodapé */}
        <footer className="cad-func-footer">
          <button
            type="button"
            className="cad-func-clear-btn"
            onClick={handleLimpar}
          >
            <RotateCcw size={15} />
            <span>Limpar</span>
          </button>

          <button type="submit" className="cad-func-save-btn">
            <Save size={16} />
            <span>
              {estaEditando ? 'Salvar Alterações' : 'Salvar Funcionário'}
            </span>
          </button>
        </footer>
      </form>
    </div>
  );
}