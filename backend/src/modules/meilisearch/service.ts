import { MedusaService } from '@medusajs/framework/utils'
import { MeiliSearch, Index, SearchResponse } from 'meilisearch'

interface MeiliSearchOptions {
  host: string
  apiKey?: string
}

interface ProductDocument {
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
  oem_codes?: string[]
  brand_name?: string
  model_name?: string
  years?: string
  in_stock: boolean
  created_at: string
}

interface SearchResult {
  hits: ProductDocument[]
  query: string
  processingTimeMs: number
  limit: number
  offset: number
  estimatedTotalHits: number
}

/**
 * MeiliSearch Service
 * Self-hosted поиск для интернет-магазина
 */
class MeiliSearchService extends MedusaService({}) {
  private client: MeiliSearch
  private productsIndex: Index<ProductDocument>
  private readonly PRODUCTS_INDEX = 'products'

  constructor(container: any, options: MeiliSearchOptions) {
    super(...arguments)

    const host = options.host || process.env.MEILI_HOST || 'http://localhost:7700'
    const apiKey = options.apiKey || process.env.MEILI_MASTER_KEY

    this.client = new MeiliSearch({
      host,
      apiKey,
    })

    this.productsIndex = this.client.index(this.PRODUCTS_INDEX)
    
    // Настраиваем индекс при инициализации
    this.setupIndex()
  }

  /**
   * Настройка индекса MeiliSearch
   */
  private async setupIndex() {
    try {
      // Создаём индекс если не существует
      await this.client.createIndex(this.PRODUCTS_INDEX, {
        primaryKey: 'id',
      })

      // Настраиваем поисковые атрибуты
      await this.productsIndex.updateSearchableAttributes([
        'title',
        'description',
        'sku',
        'oem_codes',
        'brand_name',
        'model_name',
        'features',
      ])

      // Настраиваем фильтруемые атрибуты
      await this.productsIndex.updateFilterableAttributes([
        'glass_type',
        'brand_name',
        'model_name',
        'in_stock',
        'price',
      ])

      // Настраиваем сортируемые атрибуты
      await this.productsIndex.updateSortableAttributes([
        'price',
        'title',
        'created_at',
      ])

      // Настраиваем ранжирование
      await this.productsIndex.updateRankingRules([
        'words',
        'typo',
        'proximity',
        'attribute',
        'sort',
        'exactness',
      ])

      // Настраиваем синонимы для автостекол
      await this.productsIndex.updateSynonyms({
        'лобовое': ['windshield', 'ветровое', 'переднее'],
        'заднее': ['rear', 'back'],
        'боковое': ['side', 'дверное'],
        'стекло': ['glass', 'автостекло'],
      })

      // Настраиваем стоп-слова
      await this.productsIndex.updateStopWords([
        'для', 'на', 'с', 'и', 'в', 'по', 'из', 'к', 'от', 'до',
      ])

      console.log('MeiliSearch: индекс products настроен')
    } catch (error) {
      console.error('MeiliSearch: ошибка настройки индекса:', error)
    }
  }

  /**
   * Добавить/обновить товар в индексе
   */
  async indexProduct(product: ProductDocument): Promise<void> {
    try {
      await this.productsIndex.addDocuments([product], { primaryKey: 'id' })
    } catch (error) {
      console.error('MeiliSearch: ошибка индексации товара:', error)
      throw error
    }
  }

  /**
   * Добавить несколько товаров
   */
  async indexProducts(products: ProductDocument[]): Promise<void> {
    if (products.length === 0) return

    try {
      // Разбиваем на батчи по 1000 документов
      const batchSize = 1000
      for (let i = 0; i < products.length; i += batchSize) {
        const batch = products.slice(i, i + batchSize)
        await this.productsIndex.addDocuments(batch, { primaryKey: 'id' })
      }
    } catch (error) {
      console.error('MeiliSearch: ошибка массовой индексации:', error)
      throw error
    }
  }

  /**
   * Удалить товар из индекса
   */
  async deleteProduct(productId: string): Promise<void> {
    try {
      await this.productsIndex.deleteDocument(productId)
    } catch (error) {
      console.error('MeiliSearch: ошибка удаления товара:', error)
    }
  }

  /**
   * Поиск товаров
   */
  async search(
    query: string,
    options?: {
      limit?: number
      offset?: number
      filter?: string
      sort?: string[]
    }
  ): Promise<SearchResult> {
    try {
      const searchParams: any = {
        limit: options?.limit || 20,
        offset: options?.offset || 0,
      }

      if (options?.filter) {
        searchParams.filter = options.filter
      }

      if (options?.sort) {
        searchParams.sort = options.sort
      }

      const response = await this.productsIndex.search(query, searchParams)

      return {
        hits: response.hits as ProductDocument[],
        query: response.query || query,
        processingTimeMs: response.processingTimeMs,
        limit: response.limit || 20,
        offset: response.offset || 0,
        estimatedTotalHits: response.estimatedTotalHits || response.hits.length,
      }
    } catch (error) {
      console.error('MeiliSearch: ошибка поиска:', error)
      return {
        hits: [],
        query,
        processingTimeMs: 0,
        limit: options?.limit || 20,
        offset: options?.offset || 0,
        estimatedTotalHits: 0,
      }
    }
  }

  /**
   * Мгновенный поиск (для автодополнения)
   */
  async instantSearch(
    query: string,
    limit: number = 5
  ): Promise<{ id: string; title: string; sku: string; thumbnail?: string }[]> {
    try {
      const response = await this.productsIndex.search(query, {
        limit,
        attributesToRetrieve: ['id', 'title', 'sku', 'thumbnail'],
      })

      return response.hits.map((hit) => ({
        id: hit.id,
        title: hit.title,
        sku: hit.sku,
        thumbnail: hit.thumbnail,
      }))
    } catch (error) {
      console.error('MeiliSearch: ошибка instant search:', error)
      return []
    }
  }

  /**
   * Поиск по OEM коду
   */
  async searchByOem(oemCode: string): Promise<SearchResult> {
    return this.search(oemCode, {
      limit: 50,
    })
  }

  /**
   * Полная переиндексация всех товаров
   */
  async reindexAll(products: ProductDocument[]): Promise<void> {
    try {
      // Очищаем индекс
      await this.productsIndex.deleteAllDocuments()
      
      // Индексируем все товары
      await this.indexProducts(products)
      
      console.log(`MeiliSearch: переиндексировано ${products.length} товаров`)
    } catch (error) {
      console.error('MeiliSearch: ошибка переиндексации:', error)
      throw error
    }
  }

  /**
   * Получить статистику индекса
   */
  async getStats(): Promise<{
    numberOfDocuments: number
    isIndexing: boolean
    fieldDistribution: Record<string, number>
  }> {
    try {
      const stats = await this.productsIndex.getStats()
      return {
        numberOfDocuments: stats.numberOfDocuments,
        isIndexing: stats.isIndexing,
        fieldDistribution: stats.fieldDistribution,
      }
    } catch (error) {
      console.error('MeiliSearch: ошибка получения статистики:', error)
      return {
        numberOfDocuments: 0,
        isIndexing: false,
        fieldDistribution: {},
      }
    }
  }

  /**
   * Проверка здоровья MeiliSearch
   */
  async healthCheck(): Promise<boolean> {
    try {
      const health = await this.client.health()
      return health.status === 'available'
    } catch {
      return false
    }
  }
}

export default MeiliSearchService


