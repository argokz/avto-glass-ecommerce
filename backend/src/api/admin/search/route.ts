import type { MedusaRequest, MedusaResponse } from '@medusajs/framework'
import type MeiliSearchService from '../../../modules/meilisearch/service'

/**
 * GET /admin/search/stats
 * Статистика поискового индекса
 */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const searchService: MeiliSearchService = req.scope.resolve(
    'meiliSearchModuleService'
  )

  try {
    const [stats, isHealthy] = await Promise.all([
      searchService.getStats(),
      searchService.healthCheck(),
    ])

    res.json({
      healthy: isHealthy,
      stats,
    })
  } catch (error: any) {
    res.status(500).json({
      healthy: false,
      error: error.message,
    })
  }
}

/**
 * POST /admin/search/reindex
 * Полная переиндексация товаров
 */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const searchService: MeiliSearchService = req.scope.resolve(
    'meiliSearchModuleService'
  )
  
  // TODO: Получить товары из ProductService и переиндексировать
  // const productService = req.scope.resolve('productModuleService')
  // const products = await productService.list({})
  // await searchService.reindexAll(transformedProducts)

  res.json({
    message: 'Reindex started',
    note: 'Implement product fetching and transformation',
  })
}


