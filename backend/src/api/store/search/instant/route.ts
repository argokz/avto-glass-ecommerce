import type { MedusaRequest, MedusaResponse } from '@medusajs/framework'
import type MeiliSearchService from '../../../../modules/meilisearch/service'

/**
 * GET /store/search/instant
 * Мгновенный поиск для автодополнения
 */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const searchService: MeiliSearchService = req.scope.resolve(
    'meiliSearchModuleService'
  )

  const { q, limit = '5' } = req.query as {
    q?: string
    limit?: string
  }

  if (!q || q.trim().length === 0) {
    return res.json({ suggestions: [] })
  }

  try {
    const suggestions = await searchService.instantSearch(q, parseInt(limit))

    res.json({ suggestions })
  } catch (error: any) {
    res.json({ suggestions: [] })
  }
}


