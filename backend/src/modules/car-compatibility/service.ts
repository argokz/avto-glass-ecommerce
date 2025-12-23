import { MedusaService } from '@medusajs/framework/utils'
import CarBrand from './models/car-brand'
import CarModel from './models/car-model'
import GlassCompatibility from './models/glass-compatibility'

type InjectedDependencies = {
  // Можно добавить зависимости
}

class CarCompatibilityModuleService extends MedusaService({
  CarBrand,
  CarModel,
  GlassCompatibility,
}) {
  protected options_: Record<string, unknown>

  constructor(container: InjectedDependencies, options?: Record<string, unknown>) {
    super(...arguments)
    this.options_ = options || {}
  }

  /**
   * Получить все марки автомобилей
   */
  async listBrands(options?: {
    popular_only?: boolean
    search?: string
  }) {
    const filters: any = {}
    
    if (options?.popular_only) {
      filters.is_popular = true
    }

    const brands = await this.listCarBrands({
      filters,
      order: { sort_order: 'ASC', name: 'ASC' },
    })

    if (options?.search) {
      const searchLower = options.search.toLowerCase()
      return brands.filter((b) => 
        b.name.toLowerCase().includes(searchLower)
      )
    }

    return brands
  }

  /**
   * Получить модели по марке
   */
  async listModelsByBrand(brandId: string, options?: {
    year?: number
    search?: string
  }) {
    const filters: any = {
      brand_id: brandId,
      is_active: true,
    }

    const models = await this.listCarModels({
      filters,
      order: { name: 'ASC' },
    })

    let result = models

    // Фильтр по году
    if (options?.year) {
      result = result.filter((m) => {
        const yearTo = m.year_to || new Date().getFullYear()
        return options.year! >= m.year_from && options.year! <= yearTo
      })
    }

    // Поиск по названию
    if (options?.search) {
      const searchLower = options.search.toLowerCase()
      result = result.filter((m) =>
        m.name.toLowerCase().includes(searchLower) ||
        (m.generation && m.generation.toLowerCase().includes(searchLower))
      )
    }

    return result
  }

  /**
   * Получить годы выпуска для модели
   */
  async getYearsForModel(modelId: string): Promise<number[]> {
    const model = await this.retrieveCarModel(modelId)
    
    if (!model) {
      return []
    }

    const years: number[] = []
    const endYear = model.year_to || new Date().getFullYear()
    
    for (let year = model.year_from; year <= endYear; year++) {
      years.push(year)
    }

    return years.reverse() // От новых к старым
  }

  /**
   * Найти стекла для автомобиля
   */
  async findGlassForCar(params: {
    brandId?: string
    modelId: string
    year?: number
    position?: string
  }) {
    const filters: any = {
      car_model_id: params.modelId,
    }

    if (params.position) {
      filters.position = params.position
    }

    const compatibilities = await this.listGlassCompatibilitys({
      filters,
    })

    // Вернём список product_id для дальнейшего запроса товаров
    return compatibilities.map((c) => ({
      productId: c.product_id,
      position: c.position,
      notes: c.notes,
      oemCodes: c.oem_codes,
    }))
  }

  /**
   * Поиск по OEM коду
   */
  async findByOemCode(oemCode: string) {
    const all = await this.listGlassCompatibilitys({})
    
    return all.filter((c) => {
      const codes = c.oem_codes as string[]
      return codes.some((code) => 
        code.toLowerCase().includes(oemCode.toLowerCase())
      )
    })
  }

  /**
   * Добавить совместимость товара с авто
   */
  async addCompatibility(data: {
    carModelId: string
    productId: string
    position: string
    oemCodes?: string[]
    notes?: string
  }) {
    return await this.createGlassCompatibilitys({
      car_model_id: data.carModelId,
      product_id: data.productId,
      position: data.position,
      oem_codes: data.oemCodes || [],
      notes: data.notes,
    })
  }

  /**
   * Удалить совместимость
   */
  async removeCompatibility(compatibilityId: string) {
    await this.deleteGlassCompatibilitys(compatibilityId)
  }
}

export default CarCompatibilityModuleService


