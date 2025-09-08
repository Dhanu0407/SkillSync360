import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AuthService from '../services/AuthService.js'
import './LoginPage.css'
import Logo from '../assets/Logo.png'

function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('Employee')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await AuthService.login({ email, password, role })
      const redirect = user.role === 'Admin' ? '/admin' : user.role === 'Manager' ? '/manager' : '/employee'
      navigate(redirect, { replace: true })
    } catch (err) {
      setError(err?.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-wrapper">
      <form className="login-card" onSubmit={onSubmit}>
        <div className="login-logo">
          <img src={Logo} alt="Logo" />
        </div>
        <h2 className="login-title">Sign in</h2>

        {error && (
          <div className="error-text">{error}</div>
        )}

        <div className="form-group">
          <label className="form-label" htmlFor="email">Email</label>
          <input className="form-input" id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="password">Password</label>
          <input className="form-input" id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="role">Role</label>
          <select className="form-select" id="role" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="Admin">Admin</option>
            <option value="Manager">Manager</option>
            <option value="Employee">Employee</option>
          </select>
        </div>

        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}

export default LoginPage

