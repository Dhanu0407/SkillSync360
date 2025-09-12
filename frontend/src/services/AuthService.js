import axios from 'axios'

const STORAGE_KEYS = {
  TOKEN: 'auth_token',
  USER: 'auth_user',
}

const api = axios.create({
  baseURL: '/api',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(STORAGE_KEYS.TOKEN)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

const AuthService = {
  async login({ email, password, role }) {
    const { data } = await api.post('/auth/login', { email, password, role })
    const { token, ...user } = data
    localStorage.setItem(STORAGE_KEYS.TOKEN, token)
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user))
    return user
  },

  logout() {
    localStorage.removeItem(STORAGE_KEYS.TOKEN)
    localStorage.removeItem(STORAGE_KEYS.USER)
  },

  getCurrentUser() {
    const raw = localStorage.getItem(STORAGE_KEYS.USER)
    try { return raw ? JSON.parse(raw) : null } catch { return null }
  },

  getToken() {
    return localStorage.getItem(STORAGE_KEYS.TOKEN)
  }
}

export default AuthService 

