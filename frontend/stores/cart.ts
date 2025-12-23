import { defineStore } from 'pinia'

interface CartItem {
  id: string
  productId: string
  variantId: string
  name: string
  sku: string
  price: number
  wholesalePrice?: number
  quantity: number
  image?: string
  maxQuantity?: number
}

interface CartState {
  items: CartItem[]
  isLoading: boolean
}

export const useCartStore = defineStore('cart', {
  state: (): CartState => ({
    items: [],
    isLoading: false,
  }),

  getters: {
    totalItems: (state) => 
      state.items.reduce((sum, item) => sum + item.quantity, 0),
    
    totalPrice(): number {
      const authStore = useAuthStore()
      return this.items.reduce((sum, item) => {
        const price = authStore.isWholesaleCustomer && item.wholesalePrice 
          ? item.wholesalePrice 
          : item.price
        return sum + price * item.quantity
      }, 0)
    },
    
    isEmpty: (state) => state.items.length === 0,

    formattedTotal(): string {
      return new Intl.NumberFormat('ru-KZ', {
        style: 'currency',
        currency: 'KZT',
        minimumFractionDigits: 0,
      }).format(this.totalPrice)
    },
  },

  actions: {
    addItem(product: Omit<CartItem, 'id' | 'quantity'>, quantity = 1) {
      const existingIndex = this.items.findIndex(
        item => item.variantId === product.variantId
      )

      if (existingIndex > -1) {
        const existing = this.items[existingIndex]
        const newQuantity = existing.quantity + quantity
        
        // Проверяем максимальное количество
        if (existing.maxQuantity && newQuantity > existing.maxQuantity) {
          this.items[existingIndex].quantity = existing.maxQuantity
        } else {
          this.items[existingIndex].quantity = newQuantity
        }
      } else {
        this.items.push({
          ...product,
          id: `cart-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          quantity,
        })
      }

      this.saveToLocalStorage()
    },

    removeItem(itemId: string) {
      this.items = this.items.filter(item => item.id !== itemId)
      this.saveToLocalStorage()
    },

    updateQuantity(itemId: string, quantity: number) {
      const item = this.items.find(i => i.id === itemId)
      
      if (item) {
        if (quantity <= 0) {
          this.removeItem(itemId)
        } else if (item.maxQuantity && quantity > item.maxQuantity) {
          item.quantity = item.maxQuantity
        } else {
          item.quantity = quantity
        }
        this.saveToLocalStorage()
      }
    },

    incrementQuantity(itemId: string) {
      const item = this.items.find(i => i.id === itemId)
      if (item) {
        this.updateQuantity(itemId, item.quantity + 1)
      }
    },

    decrementQuantity(itemId: string) {
      const item = this.items.find(i => i.id === itemId)
      if (item) {
        this.updateQuantity(itemId, item.quantity - 1)
      }
    },

    clear() {
      this.items = []
      this.saveToLocalStorage()
    },

    saveToLocalStorage() {
      if (import.meta.client) {
        localStorage.setItem('cart', JSON.stringify(this.items))
      }
    },

    loadFromLocalStorage() {
      if (import.meta.client) {
        const saved = localStorage.getItem('cart')
        if (saved) {
          try {
            this.items = JSON.parse(saved)
          } catch {
            this.items = []
          }
        }
      }
    },

    // Синхронизация с Medusa Cart
    async syncWithServer() {
      const authStore = useAuthStore()
      if (!authStore.isAuthenticated) return

      this.isLoading = true
      
      try {
        const config = useRuntimeConfig()
        
        // Создаём или получаем корзину
        // TODO: Интеграция с Medusa Cart API
        
      } catch (error) {
        console.error('Ошибка синхронизации корзины:', error)
      } finally {
        this.isLoading = false
      }
    },
  },
})


