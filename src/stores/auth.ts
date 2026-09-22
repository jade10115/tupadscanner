import { defineStore } from 'pinia'
import axios from 'axios'

export const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: {
    'Accept': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('user') || 'null'),
    token: localStorage.getItem('token') || null,
  }),
  getters: {
    isAuthenticated: (state) => !!state.token || !!localStorage.getItem('token'),
    // Check state.user first, then fallback to parsing localStorage directly
    isAdmin: (state) => {
      if (state.user?.role === 'admin') return true
      const storedUser = localStorage.getItem('user')
      if (storedUser) {
        try {
          return JSON.parse(storedUser)?.role === 'admin'
        } catch {
          return false
        }
      }
      return false
    },
  },
  actions: {
    async login(credentials: { email: string; password: string }) {
      const response = await api.post('/login', credentials)
      const token = response.data.token || response.data.access_token

      if (token) {
        this.token = token
        this.user = response.data.user
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(response.data.user))
      }
      return response
    },
    async fetchUser() {
      if (!this.token) return
      try {
        const response = await api.get('/me')
        this.user = response.data
        localStorage.setItem('user', JSON.stringify(response.data))
      } catch (err) {
        this.logout()
      }
    },
    logout() {
      this.token = null
      this.user = null
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    },
  },
})