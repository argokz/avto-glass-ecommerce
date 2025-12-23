import { defineStore } from 'pinia'

interface SearchHit {
  id: string
  title: string
  description: string
  sku: string
  handle: string
  thumbnail?: string
  price: number
  wholesale_price?: number
  glass_type?: string
  features?: string[]
  brand_name?: string
  model_name?: string
  in_stock: boolean
}

interface SearchState {
  query: string
  hits: SearchHit[]
  total: number
  isLoading: boolean
  processingTimeMs: number
  filters: {
    glass_type?: string
    brand?: string
    in_stock?: boolean
  }
  sort: string
  offset: number
  limit: number
}

export const useSearchStore = defineStore('search', {
  state: (): SearchState => ({
    query: '',
    hits: [],
    total: 0,
    isLoading: false,
    processingTimeMs: 0,
    filters: {},
    sort: 'relevance',
    offset: 0,
    limit: 20,
  }),

  getters: {
    hasResults: (state) => state.hits.length > 0,
    hasMoreResults: (state) => state.offset + state.hits.length < state.total,
    currentPage: (state) => Math.floor(state.offset / state.limit) + 1,
    totalPages: (state) => Math.ceil(state.total / state.limit),
  },

  actions: {
    async search(query: string) {
      if (!query.trim()) {
        this.hits = []
        this.total = 0
        return
      }

      this.query = query
      this.offset = 0
      this.isLoading = true

      try {
        const config = useRuntimeConfig()
        const params: Record<string, string> = {
          q: query,
          limit: String(this.limit),
          offset: String(this.offset),
        }

        if (this.filters.glass_type) {
          params.glass_type = this.filters.glass_type
        }
        if (this.filters.brand) {
          params.brand = this.filters.brand
        }
        if (this.filters.in_stock) {
          params.in_stock = 'true'
        }
        if (this.sort !== 'relevance') {
          params.sort = this.sort
        }

        const response = await $fetch<{
          hits: SearchHit[]
          total: number
          processing_time_ms: number
        }>(`${config.public.apiBase}/store/search`, { params })

        this.hits = response.hits
        this.total = response.total
        this.processingTimeMs = response.processing_time_ms
      } catch (error) {
        console.error('Search error:', error)
        this.hits = []
        this.total = 0
      } finally {
        this.isLoading = false
      }
    },

    async loadMore() {
      if (!this.hasMoreResults || this.isLoading) return

      this.offset += this.limit
      this.isLoading = true

      try {
        const config = useRuntimeConfig()
        const params: Record<string, string> = {
          q: this.query,
          limit: String(this.limit),
          offset: String(this.offset),
        }

        if (this.filters.glass_type) {
          params.glass_type = this.filters.glass_type
        }
        if (this.filters.brand) {
          params.brand = this.filters.brand
        }
        if (this.sort !== 'relevance') {
          params.sort = this.sort
        }

        const response = await $fetch<{
          hits: SearchHit[]
          total: number
        }>(`${config.public.apiBase}/store/search`, { params })

        this.hits = [...this.hits, ...response.hits]
        this.total = response.total
      } catch (error) {
        console.error('Load more error:', error)
        this.offset -= this.limit
      } finally {
        this.isLoading = false
      }
    },

    setFilter(key: keyof SearchState['filters'], value: any) {
      this.filters[key] = value
      if (this.query) {
        this.search(this.query)
      }
    },

    setSort(sort: string) {
      this.sort = sort
      if (this.query) {
        this.search(this.query)
      }
    },

    clearFilters() {
      this.filters = {}
      if (this.query) {
        this.search(this.query)
      }
    },

    reset() {
      this.query = ''
      this.hits = []
      this.total = 0
      this.offset = 0
      this.filters = {}
      this.sort = 'relevance'
    },
  },
})


