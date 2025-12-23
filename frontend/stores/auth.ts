import { defineStore } from 'pinia'

interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  phone?: string
  isWholesale: boolean // Оптовый клиент
}

interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    user: null,
    token: null,
    isLoading: false,
  }),

  getters: {
    isAuthenticated: (state) => !!state.token && !!state.user,
    isWholesaleCustomer: (state) => state.user?.isWholesale ?? false,
    fullName: (state) => {
      if (!state.user) return ''
      return `${state.user.firstName} ${state.user.lastName}`.trim()
    },
  },

  actions: {
    async login(email: string, password: string) {
      this.isLoading = true
      
      try {
        const config = useRuntimeConfig()
        const response = await $fetch<{ customer: User; token: string }>(
          `${config.public.apiBase}/store/auth`,
          {
            method: 'POST',
            body: { email, password },
          }
        )

        this.user = response.customer
        this.token = response.token
        
        // Сохраняем в cookie
        const tokenCookie = useCookie('auth_token', { maxAge: 60 * 60 * 24 * 7 })
        tokenCookie.value = response.token

        return { success: true }
      } catch (error: any) {
        return { 
          success: false, 
          error: error.data?.message || 'Ошибка авторизации' 
        }
      } finally {
        this.isLoading = false
      }
    },

    async register(data: {
      email: string
      password: string
      firstName: string
      lastName: string
      phone?: string
    }) {
      this.isLoading = true
      
      try {
        const config = useRuntimeConfig()
        const response = await $fetch<{ customer: User; token: string }>(
          `${config.public.apiBase}/store/customers`,
          {
            method: 'POST',
            body: {
              email: data.email,
              password: data.password,
              first_name: data.firstName,
              last_name: data.lastName,
              phone: data.phone,
            },
          }
        )

        this.user = response.customer
        this.token = response.token
        
        const tokenCookie = useCookie('auth_token', { maxAge: 60 * 60 * 24 * 7 })
        tokenCookie.value = response.token

        return { success: true }
      } catch (error: any) {
        return { 
          success: false, 
          error: error.data?.message || 'Ошибка регистрации' 
        }
      } finally {
        this.isLoading = false
      }
    },

    async fetchCurrentUser() {
      const tokenCookie = useCookie('auth_token')
      
      if (!tokenCookie.value) {
        return
      }

      this.token = tokenCookie.value
      this.isLoading = true

      try {
        const config = useRuntimeConfig()
        const response = await $fetch<{ customer: User }>(
          `${config.public.apiBase}/store/customers/me`,
          {
            headers: {
              Authorization: `Bearer ${this.token}`,
            },
          }
        )

        this.user = response.customer
      } catch {
        // Токен недействителен
        this.logout()
      } finally {
        this.isLoading = false
      }
    },

    logout() {
      this.user = null
      this.token = null
      
      const tokenCookie = useCookie('auth_token')
      tokenCookie.value = null

      navigateTo('/')
    },
  },
})


