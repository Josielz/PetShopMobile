import { useEffect, useState } from 'react'
import './adminDashboard.css'
import { listServicos } from './services/api'

const SECOES = [
  { id: 'visao-geral', label: '🏠 Visão geral' },
  { id: 'servicos', label: '✂️ Serviços' },
  { id: 'perfil', label: '👤 Meu perfil' },
]

const TIPOS = {
  ADMIN: 'Administrador',
  FUNCIONARIO: 'Funcionário',
}

const formatarPreco = (valor) =>
  Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

const formatarData = (valor) =>
  valor ? new Date(valor).toLocaleString('pt-BR') : '-'

function AdminDashboard({ token, user, onLogout }) {
  const [secao, setSecao] = useState('visao-geral')
  const [servicos, setServicos] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [recarregar, setRecarregar] = useState(0)

  const nome = user?.nome || user?.email || 'Usuário'
  const tipo = TIPOS[user?.tipo] || 'Usuário'
  const titulo =
    user?.tipo === 'ADMIN' ? 'Painel Administrativo' : 'Painel do Funcionário'

  useEffect(() => {
    let ativo = true

    listServicos(token)
      .then((lista) => {
        if (!ativo) return
        setServicos(lista)
        setErro('')
      })
      .catch((error) => {
        if (!ativo) return
        if (error.status === 401) {
          onLogout()
          return
        }
        setErro(error.message)
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })

    return () => {
      ativo = false
    }
  }, [token, recarregar, onLogout])

  const atualizarServicos = () => {
    setCarregando(true)
    setRecarregar((n) => n + 1)
  }

  const ativos = servicos.filter((s) => s.ativo).length
  const inativos = servicos.length - ativos
  const indicador = (valor) => (carregando ? '...' : erro ? '-' : valor)

  return (
    <div className="admin-container">
      {/* MENU LATERAL */}
      <aside className="admin-sidebar">
        <div className="admin-logo">
          <h2>🐾 PetShop</h2>
          <p>Sistema de Gerenciamento</p>
        </div>

        <nav className="admin-menu">
          {SECOES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={secao === item.id ? 'active' : ''}
              onClick={() => setSecao(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <button type="button" className="logout-button" onClick={onLogout}>
          ↪ Sair do sistema
        </button>
      </aside>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="admin-main">
        <header className="admin-header">
          <div>
            <h1>{titulo}</h1>
            <p>Bem-vindo ao sistema de gerenciamento!</p>
          </div>

          <div className="admin-user">
            👤 {nome} <small>({tipo})</small>
          </div>
        </header>

        {erro && (
          <div className="admin-alert" role="alert">
            <span>{erro}</span>
            <button type="button" onClick={atualizarServicos}>
              Tentar novamente
            </button>
          </div>
        )}

        {secao === 'visao-geral' && (
          <>
            <section className="admin-welcome">
              <h2>Olá, {nome}! 👋</h2>
              <p>Acompanhe as principais informações do seu PetShop.</p>
            </section>

            {/* INDICADORES */}
            <section className="admin-cards">
              <div className="admin-card">
                <span>✂️</span>
                <h3>Serviços</h3>
                <strong>{indicador(servicos.length)}</strong>
                <p>Serviços cadastrados</p>
              </div>

              <div className="admin-card">
                <span>✅</span>
                <h3>Ativos</h3>
                <strong>{indicador(ativos)}</strong>
                <p>Serviços disponíveis</p>
              </div>

              <div className="admin-card">
                <span>⏸️</span>
                <h3>Inativos</h3>
                <strong>{indicador(inativos)}</strong>
                <p>Serviços indisponíveis</p>
              </div>

              <div className="admin-card">
                <span>👤</span>
                <h3>Perfil</h3>
                <strong className="admin-card-text">{tipo}</strong>
                <p>Tipo de acesso</p>
              </div>
            </section>
          </>
        )}

        {secao === 'servicos' && (
          <section className="admin-panel">
            <div className="admin-panel-header">
              <h2>Serviços</h2>
              <button
                type="button"
                onClick={atualizarServicos}
                disabled={carregando}
              >
                {carregando ? 'Atualizando...' : '↻ Atualizar'}
              </button>
            </div>

            {carregando && servicos.length === 0 ? (
              <p className="admin-empty">Carregando serviços...</p>
            ) : servicos.length === 0 ? (
              <p className="admin-empty">Nenhum serviço cadastrado.</p>
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nome</th>
                      <th>Preço</th>
                      <th>Situação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {servicos.map((servico) => (
                      <tr key={servico.id}>
                        <td>{servico.id}</td>
                        <td>{servico.nome}</td>
                        <td>{formatarPreco(servico.preco)}</td>
                        <td>
                          <span
                            className={`admin-badge ${
                              servico.ativo ? 'ativo' : 'inativo'
                            }`}
                          >
                            {servico.ativo ? 'Ativo' : 'Inativo'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {secao === 'perfil' && (
          <section className="admin-panel">
            <div className="admin-panel-header">
              <h2>Meu perfil</h2>
            </div>

            <dl className="admin-profile">
              <dt>Nome</dt>
              <dd>{user?.nome || '-'}</dd>
              <dt>E-mail</dt>
              <dd>{user?.email || '-'}</dd>
              <dt>Tipo de acesso</dt>
              <dd>{tipo}</dd>
              <dt>Cadastrado em</dt>
              <dd>{formatarData(user?.createdAt)}</dd>
            </dl>
          </section>
        )}
      </main>
    </div>
  )
}

export default AdminDashboard
