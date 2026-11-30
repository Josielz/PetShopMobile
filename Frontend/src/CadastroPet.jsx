import React, { useState, useEffect } from 'react';
import {
  User,
  ChevronDown,
  ArrowLeft,
  PawPrint,
  Sparkles,
  List,
  Calendar,
  Scale,
  Palette,
  Info,
  FileText,
  Power,
  Check,
  X,
  RotateCcw,
  Save,
} from 'lucide-react';
import './CadastroPet.css';

const FORMULARIO_VAZIO = {
  nome: '',
  especie: '',
  raca: '',
  sexo: 'Macho',
  dataNascimento: '',
  peso: '',
  cor: '',
  observacoes: '',
  status: 'Ativo',
};

function calcularIdade(dataNasc) {
  if (!dataNasc) return '-';
  const nascimento = new Date(`${dataNasc}T00:00:00`);
  if (Number.isNaN(nascimento.getTime())) return '-';

  const hoje = new Date();
  let anos = hoje.getFullYear() - nascimento.getFullYear();
  const mesDiff = hoje.getMonth() - nascimento.getMonth();

  if (mesDiff < 0 || (mesDiff === 0 && hoje.getDate() < nascimento.getDate())) {
    anos -= 1;
  }

  if (anos <= 0) {
    const meses = Math.max(
      1,
      (hoje.getFullYear() - nascimento.getFullYear()) * 12 +
        (hoje.getMonth() - nascimento.getMonth())
    );
    return `${meses} ${meses === 1 ? 'mês' : 'meses'}`;
  }

  return `${anos} ${anos === 1 ? 'ano' : 'anos'}`;
}

function montarFormularioInicial(pet) {
  if (!pet) return FORMULARIO_VAZIO;
  return {
    nome: pet.nome || '',
    especie: pet.especie || '',
    raca: pet.raca || '',
    sexo: pet.sexo || 'Macho',
    dataNascimento: pet.dataNascimento || '',
    peso: pet.peso || '',
    cor: pet.cor || '',
    observacoes: pet.observacoes || '',
    status: pet.status || 'Ativo',
  };
}

export default function CadastroPet({
  tipoAcesso = 'admin',
  usuarioLogado = '',
  petEditando = null,
  onVoltar,
  onSalvar,
}) {
  const [formData, setFormData] = useState(() =>
    montarFormularioInicial(petEditando)
  );

  useEffect(() => {
    setFormData(montarFormularioInicial(petEditando));
  }, [petEditando]);

  const estaEditando = Boolean(petEditando);
  const perfilLabel =
    tipoAcesso === 'funcionario' ? 'Funcionário' : 'Administrador';

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'observacoes' && value.length > 500) return;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLimpar = () => {
    setFormData(FORMULARIO_VAZIO);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !formData.nome.trim() ||
      !formData.especie ||
      !formData.raca.trim() ||
      !formData.dataNascimento
    ) {
      return;
    }

    const dadosPet = {
      nome: formData.nome.trim(),
      especie: formData.especie,
      raca: formData.raca.trim(),
      sexo: formData.sexo,
      dataNascimento: formData.dataNascimento,
      idade: calcularIdade(formData.dataNascimento),
      peso: formData.peso.trim(),
      cor: formData.cor.trim(),
      observacoes: formData.observacoes.trim(),
      status: formData.status,
    };

    if (onSalvar) {
      onSalvar(dadosPet);
    }

    if (!estaEditando) {
      handleLimpar();
    }
  };

  return (
    <div className="cad-pet-wrapper">
      {/* Cabeçalho */}
      <header className="cad-pet-header">
        <div>
          <h1 className="cad-pet-title">
            {estaEditando ? 'Editar Pet' : 'Cadastrar Pet'}
          </h1>
          <p className="cad-pet-subtitle">
            {estaEditando
              ? 'Atualize os dados do pet selecionado.'
              : 'Preencha os dados para cadastrar um novo pet no sistema.'}
          </p>
        </div>

        <div className="cad-pet-header-right">
          <button
            type="button"
            className="cad-pet-back-btn"
            onClick={onVoltar}
          >
            <ArrowLeft size={14} />
            <span>Voltar</span>
          </button>

          <div
            className="cad-pet-user-badge"
            title={usuarioLogado ? `Usuário: ${usuarioLogado}` : perfilLabel}
          >
            <User size={15} color="#475569" />
            <span>{perfilLabel}</span>
            <ChevronDown size={14} color="#64748b" />
          </div>
        </div>
      </header>

      <form className="cad-pet-card" onSubmit={handleSubmit}>
        {/* Dados do Pet */}
        <section className="cad-pet-section">
          <h2 className="cad-pet-section-title">
            <PawPrint size={16} color="#0f172a" />
            <span>Dados do Pet</span>
          </h2>

          <div className="cad-pet-fields-2col">
            <div className="cad-pet-field">
              <label className="cad-pet-label">
                Nome do Pet <span className="cad-pet-required">*</span>
              </label>
              <div className="cad-pet-input-wrap">
                <PawPrint size={15} className="cad-pet-input-icon" />
                <input
                  type="text"
                  name="nome"
                  className="cad-pet-input"
                  placeholder="Digite o nome do pet"
                  value={formData.nome}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="cad-pet-field">
              <label className="cad-pet-label">
                Espécie <span className="cad-pet-required">*</span>
              </label>
              <div className="cad-pet-input-wrap">
                <Sparkles size={15} className="cad-pet-input-icon" />
                <select
                  name="especie"
                  className="cad-pet-select"
                  value={formData.especie}
                  onChange={handleChange}
                  required
                >
                  <option value="">Selecione a espécie</option>
                  <option value="Cão">Cão</option>
                  <option value="Gato">Gato</option>
                  <option value="Outros">Outros</option>
                </select>
                <ChevronDown size={15} className="cad-pet-select-chevron" />
              </div>
            </div>

            <div className="cad-pet-field">
              <label className="cad-pet-label">
                Raça <span className="cad-pet-required">*</span>
              </label>
              <div className="cad-pet-input-wrap">
                <List size={15} className="cad-pet-input-icon" />
                <input
                  type="text"
                  name="raca"
                  className="cad-pet-input"
                  placeholder="Selecione ou digite a raça"
                  value={formData.raca}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="cad-pet-field">
              <label className="cad-pet-label">
                Sexo <span className="cad-pet-required">*</span>
              </label>
              <div className="cad-pet-radio-group">
                <label className="cad-pet-radio-label">
                  <input
                    type="radio"
                    name="sexo"
                    value="Macho"
                    checked={formData.sexo === 'Macho'}
                    onChange={handleChange}
                    className="cad-pet-radio-input"
                  />
                  <span>Macho</span>
                </label>

                <label className="cad-pet-radio-label">
                  <input
                    type="radio"
                    name="sexo"
                    value="Fêmea"
                    checked={formData.sexo === 'Fêmea'}
                    onChange={handleChange}
                    className="cad-pet-radio-input"
                  />
                  <span>Fêmea</span>
                </label>
              </div>
            </div>
          </div>
        </section>

        {/* Informações Adicionais */}
        <section className="cad-pet-section">
          <h2 className="cad-pet-section-title">
            <Info size={16} color="#0f172a" />
            <span>Informações Adicionais</span>
          </h2>

          <div className="cad-pet-fields-3col">
            <div className="cad-pet-field">
              <label className="cad-pet-label">
                Data de Nascimento <span className="cad-pet-required">*</span>
              </label>
              <div className="cad-pet-input-wrap">
                <Calendar size={15} className="cad-pet-input-icon" />
                <input
                  type="date"
                  name="dataNascimento"
                  className="cad-pet-input"
                  value={formData.dataNascimento}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="cad-pet-field">
              <label className="cad-pet-label">Peso (kg)</label>
              <div className="cad-pet-input-wrap">
                <Scale size={15} className="cad-pet-input-icon" />
                <input
                  type="text"
                  name="peso"
                  className="cad-pet-input"
                  placeholder="Ex: 12.5"
                  value={formData.peso}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="cad-pet-field">
              <label className="cad-pet-label">Cor</label>
              <div className="cad-pet-input-wrap">
                <Palette size={15} className="cad-pet-input-icon" />
                <input
                  type="text"
                  name="cor"
                  className="cad-pet-input"
                  placeholder="Ex: Caramelo"
                  value={formData.cor}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Observações */}
        <section className="cad-pet-section">
          <h2 className="cad-pet-section-title">
            <FileText size={16} color="#0f172a" />
            <span>Observações</span>
          </h2>

          <div className="cad-pet-field">
            <textarea
              name="observacoes"
              className="cad-pet-textarea"
              placeholder="Informações adicionais sobre o pet..."
              value={formData.observacoes}
              onChange={handleChange}
            />
            <div className="cad-pet-char-count">
              {formData.observacoes.length}/500 caracteres
            </div>
          </div>
        </section>

        {/* Status */}
        <section className="cad-pet-status-section">
          <h2 className="cad-pet-section-title">
            <Power size={16} color="#0f172a" />
            <span>Status</span>
          </h2>

          <div className="cad-pet-status-buttons">
            <button
              type="button"
              className={`cad-pet-status-option ${
                formData.status === 'Ativo' ? 'is-ativo-selected' : ''
              }`}
              onClick={() =>
                setFormData((prev) => ({ ...prev, status: 'Ativo' }))
              }
            >
              <Check size={14} />
              <span>Ativo</span>
            </button>

            <button
              type="button"
              className={`cad-pet-status-option ${
                formData.status === 'Inativo' ? 'is-inativo-selected' : ''
              }`}
              onClick={() =>
                setFormData((prev) => ({ ...prev, status: 'Inativo' }))
              }
            >
              <X size={14} />
              <span>Inativo</span>
            </button>
          </div>
        </section>

        {/* Ações */}
        <footer className="cad-pet-footer">
          <div className="cad-pet-actions">
            <button
              type="button"
              className="cad-pet-clear-btn"
              onClick={handleLimpar}
            >
              <RotateCcw size={15} />
              <span>Limpar</span>
            </button>

            <button type="submit" className="cad-pet-save-btn">
              <Save size={15} />
              <span>{estaEditando ? 'Salvar Alterações' : 'Salvar Pet'}</span>
            </button>
          </div>
        </footer>
      </form>
    </div>
  );
}