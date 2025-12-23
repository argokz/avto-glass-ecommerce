import { defineStore } from 'pinia'

interface CarBrand {
  id: string
  name: string
  slug: string
  logo_url?: string
  is_popular: boolean
}

interface CarModel {
  id: string
  brand_id: string
  name: string
  slug: string
  generation?: string
  year_from: number
  year_to?: number
  body_types: string[]
}

interface CarSelectionState {
  brands: CarBrand[]
  models: CarModel[]
  years: number[]
  selectedBrandId: string | null
  selectedModelId: string | null
  selectedYear: number | null
  isLoadingBrands: boolean
  isLoadingModels: boolean
  isLoadingYears: boolean
}

export const useCarSelectionStore = defineStore('carSelection', {
  state: (): CarSelectionState => ({
    brands: [],
    models: [],
    years: [],
    selectedBrandId: null,
    selectedModelId: null,
    selectedYear: null,
    isLoadingBrands: false,
    isLoadingModels: false,
    isLoadingYears: false,
  }),

  getters: {
    selectedBrand: (state) => 
      state.brands.find(b => b.id === state.selectedBrandId) || null,
    
    selectedModel: (state) => 
      state.models.find(m => m.id === state.selectedModelId) || null,

    popularBrands: (state) => 
      state.brands.filter(b => b.is_popular),

    isSelectionComplete: (state) => 
      !!(state.selectedBrandId && state.selectedModelId && state.selectedYear),

    selectionSummary(): string {
      if (!this.isSelectionComplete) return ''
      const brand = this.selectedBrand?.name || ''
      const model = this.selectedModel?.name || ''
      const generation = this.selectedModel?.generation ? ` (${this.selectedModel.generation})` : ''
      return `${brand} ${model}${generation}, ${this.selectedYear}`
    },
  },

  actions: {
    async fetchBrands(search?: string) {
      this.isLoadingBrands = true
      
      try {
        const config = useRuntimeConfig()
        const params = new URLSearchParams()
        if (search) params.set('search', search)

        const response = await $fetch<{ brands: CarBrand[] }>(
          `${config.public.apiBase}/store/car-compatibility?${params}`
        )

        this.brands = response.brands
      } catch (error) {
        console.error('Ошибка загрузки марок:', error)
        this.brands = []
      } finally {
        this.isLoadingBrands = false
      }
    },

    async fetchModels(brandId: string) {
      this.isLoadingModels = true
      this.models = []
      this.years = []
      this.selectedModelId = null
      this.selectedYear = null
      
      try {
        const config = useRuntimeConfig()
        const response = await $fetch<{ models: CarModel[] }>(
          `${config.public.apiBase}/store/car-compatibility/${brandId}/models`
        )

        this.models = response.models
      } catch (error) {
        console.error('Ошибка загрузки моделей:', error)
        this.models = []
      } finally {
        this.isLoadingModels = false
      }
    },

    async fetchYears(modelId: string) {
      this.isLoadingYears = true
      this.years = []
      this.selectedYear = null
      
      try {
        const config = useRuntimeConfig()
        const response = await $fetch<{ years: number[] }>(
          `${config.public.apiBase}/store/car-compatibility/${this.selectedBrandId}/models/${modelId}/years`
        )

        this.years = response.years
      } catch (error) {
        console.error('Ошибка загрузки годов:', error)
        this.years = []
      } finally {
        this.isLoadingYears = false
      }
    },

    async selectBrand(brandId: string) {
      this.selectedBrandId = brandId
      await this.fetchModels(brandId)
    },

    async selectModel(modelId: string) {
      this.selectedModelId = modelId
      await this.fetchYears(modelId)
    },

    selectYear(year: number) {
      this.selectedYear = year
    },

    reset() {
      this.selectedBrandId = null
      this.selectedModelId = null
      this.selectedYear = null
      this.models = []
      this.years = []
    },

    // Построить URL для поиска
    buildSearchUrl(): string {
      if (!this.isSelectionComplete) return '/catalog'
      
      const params = new URLSearchParams({
        brand: this.selectedBrandId!,
        model: this.selectedModelId!,
        year: String(this.selectedYear!),
      })
      
      return `/catalog?${params}`
    },
  },
})


