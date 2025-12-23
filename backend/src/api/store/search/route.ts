import type { MedusaRequest, MedusaResponse } from '@medusajs/framework'
import type MeiliSearchService from '../../../modules/meilisearch/service'

/**
 * GET /store/search
 * Поиск товаров через MeiliSearch
 */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const searchService: MeiliSearchService = req.scope.resolve(
    'meiliSearchModuleService'
  )

  const {
    q,
    limit = '20',
    offset = '0',
    glass_type,
    brand,
    in_stock,
    sort,
  } = req.query as {
    q?: string
    limit?: string
    offset?: string
    glass_type?: string
    brand?: string
    in_stock?: string
    sort?: string
  }

  if (!q || q.trim().length === 0) {
    return res.status(400).json({
      error: 'Query parameter "q" is required',
    })
  }

  // Строим фильтр
  const filters: string[] = []
  
  if (glass_type) {
    filters.push(`glass_type = "${glass_type}"`)
  }
  
  if (brand) {
    filters.push(`brand_name = "${brand}"`)
  }
  
  if (in_stock === 'true') {
    filters.push('in_stock = true')
  }

  // Строим сортировку
  let sortOptions: string[] | undefined
  if (sort) {
    switch (sort) {
      case 'price_asc':
        sortOptions = ['price:asc']
        break
      case 'price_desc':
        sortOptions = ['price:desc']
        break
      case 'title':
        sortOptions = ['title:asc']
        break
      case 'newest':
        sortOptions = ['created_at:desc']
        break
    }
  }

  try {
    const result = await searchService.search(q, {
      limit: parseInt(limit),
      offset: parseInt(offset),
      filter: filters.length > 0 ? filters.join(' AND ') : undefined,
      sort: sortOptions,
    })

    res.json({
      hits: result.hits,
      query: result.query,
      processing_time_ms: result.processingTimeMs,
      limit: result.limit,
      offset: result.offset,
      total: result.estimatedTotalHits,
    })
  } catch (error: any) {
    res.status(500).json({
      error: 'Search error',
      message: error.message,
    })
  }
}


