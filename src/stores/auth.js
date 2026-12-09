import { defineStore } from 'pinia'
import { api } from '@/utils/api'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || null,
    user: JSON.parse(localStorage.getItem('user') || 'null')
  }),
  getters: {
    isLoggedIn: (state) => !!state.token,
    isAdmin: (state) => state.user?.rol === 'admin',
    nombrePila: (state) => (state.user?.name || '').split(' ')[0],
    rolTexto: (state) => (state.user?.rol === 'admin' ? 'Administrador' : 'Cliente')
  },
  actions: {
    guardarSesion(data) {
      this.token = data.token
      this.user = data.user
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
    },
    async login(email, password) {
      this.guardarSesion(await api('/login', { method: 'POST', body: { email, password } }))
    },
    async registrar(datos) {
      this.guardarSesion(await api('/register', { method: 'POST', body: datos }))
    },
    async logout() {
      try {
        await api('/logout', { method: 'POST' })
      } catch {
        // si el token ya no es válido, igual se cierra la sesión local
      }
      this.clear()
    },
    clear() {
      this.token = null
      this.user = null
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    }
  }
})
