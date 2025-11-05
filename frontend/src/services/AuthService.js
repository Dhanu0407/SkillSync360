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

   async forgotPassword(email) {
    const { data } = await api.post('/auth/forgot-password', { email })
    return data  // e.g., { message: 'Password reset email sent' }
  },

  
async resetPassword(token, password) {
  return await api.post(`/auth/reset-password/${token}`, { password });
},

  logout() {
    try {
      // Clear all auth-related data
      localStorage.removeItem(STORAGE_KEYS.TOKEN)
      localStorage.removeItem(STORAGE_KEYS.USER)
      
      // Clear any other potential auth data
      localStorage.removeItem('auth_token')
      localStorage.removeItem('auth_user')
      localStorage.removeItem('user')
      localStorage.removeItem('token')
      
      // Clear session storage as well
      sessionStorage.clear()
      
      // Remove any axios interceptors or pending requests
      if (api.defaults.headers.common['Authorization']) {
        delete api.defaults.headers.common['Authorization']
      }
      
      console.log('User logged out successfully')
    } catch (error) {
      console.error('Error during logout cleanup:', error)
    }
  },

  getCurrentUser() {
    const raw = localStorage.getItem(STORAGE_KEYS.USER)
    try { return raw ? JSON.parse(raw) : null } catch { return null }
  },

  updateCurrentUser(userData) {
    try {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData))
      return userData
    } catch (error) {
      console.error('Error updating current user:', error)
      return null
    }
  },

  async refreshCurrentUser() {
    try {
      // Try to get user profile based on their role
      const currentUser = this.getCurrentUser()
      if (!currentUser || !currentUser.role) {
        return null
      }

      let endpoint = ''
      if (currentUser.role === 'Admin') {
        endpoint = '/admin/profile'
      } else if (currentUser.role === 'Manager') {
        endpoint = '/manager/profile'
      } else if (currentUser.role === 'Employee') {
        endpoint = '/employees/profile'
      } else {
        return null
      }

      const { data } = await api.get(endpoint)
      if (data) {
        // For employee profile, the structure might be different
        const userData = data.userId || data.user || data
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData))
        return userData
      }
      return null
    } catch (error) {
      console.error('Error refreshing current user:', error)
      return null
    }
  },

  getToken() {
    return localStorage.getItem(STORAGE_KEYS.TOKEN)
  }
}

export default AuthService 

