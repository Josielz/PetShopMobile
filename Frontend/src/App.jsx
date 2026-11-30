import { useCallback, useEffect, useState } from 'react'
import './App.css'
import AdminDashboard from './adminDashboard'
import UserDashboard from './UserDashboard'
import {
  clearSession,
  getCurrentUser,
  loadSession,
  login,
  saveSession,
} from './services/api'

function App() {
  const [session, setSession] = useState(loadSession)
  const [verificando, setVerificando] = useState(() => loadSession() !== null)
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  const token = session?.accessToken

  // Mantém a sessão salva no navegador sempre que ela mudar.
  useEffect(() => {
    if (session) saveSession(session)
  }, [session])

  // Ao abrir o sistema com uma sessão salva, confirma o token no backend.
  useEffect(() => {
    if (!verificando || !token) {
      return undefined
    }

    let ativo = true

    getCurrentUser(token)
      .then((user) => {
        if (ativo) setSession((atual) => (atual ? { ...atual, user } : atual))
      })
      .catch((error) => {
        if (ativo && (error.status === 401 || error.status === 404)) {
          clearSession()
          setSession(null)
        }
      })
      .finally(() => {
        if (ativo) setVerificando(false)
      })

    return () => {
      ativo = false
    }
  }, [token, verificando])

  const handleLogin = async (e) => {
    e.preventDefault()
    setErro('')
    setEnviando(true)

    try {
      const dados = await login(email.trim(), senha)
      setSession({
        accessToken: dados.accessToken,
        expiresAt: dados.expiresAt,
        user: dados.user,
      })
      setSenha('')
    } catch (error) {
      setErro(error.message)
    } finally {
      setEnviando(false)
    }
  }

  const handleLogout = useCallback(() => {
    clearSession()
    setSession(null)
    setSenha('')
    setErro('')
  }, [])

  if (verificando) {
    return (
      <div className="login-container">
        <p className="login-loading">Carregando...</p>
      </div>
    )
  }

  if (session) {
    // O tipo vem do perfil no banco (ADMIN ou FUNCIONARIO).
    if (session.user?.tipo !== 'ADMIN') {
      return (
        <UserDashboard
          token={session.accessToken}
          user={session.user}
          onLogout={handleLogout}
        />
      )
    }

    return (
      <AdminDashboard
        token={session.accessToken}
        user={session.user}
        onLogout={handleLogout}
      />
    )
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-logo">
          <span>🐾</span>
          <h1>PetShop</h1>
          <p>Sistema de Gerenciamento</p>
        </div>

        <h2>Bem-vindo!</h2>
        <p className="login-subtitle">Faça login para acessar o sistema.</p>

        <form onSubmit={handleLogin}>
          <label htmlFor="email">E-mail</label>
          <input
            id="email"
            type="email"
            placeholder="Digite seu e-mail"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label htmlFor="senha">Senha</label>
          <input
            id="senha"
            type="password"
            placeholder="Digite sua senha"
            autoComplete="current-password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
          />

          {erro && (
            <p className="login-error" role="alert">
              {erro}
            </p>
          )}

          <button type="submit" disabled={enviando}>
            {enviando ? 'Entrando...' : 'Entrar no sistema'}
          </button>
        </form>

        <p className="login-footer">
          PetShop © 2026 - Todos os direitos reservados
        </p>
      </div>
    </div>
  )
}

export default App