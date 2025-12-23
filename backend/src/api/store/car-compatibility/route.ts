import type { MedusaRequest, MedusaResponse } from '@medusajs/framework'
import type CarCompatibilityModuleService from '../../../modules/car-compatibility/service'

/**
 * GET /store/car-compatibility/brands
 * Получить список марок автомобилей
 */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const carService: CarCompatibilityModuleService = req.scope.resolve(
    'carCompatibilityModuleService'
  )

  const { popular_only, search } = req.query as {
    popular_only?: string
    search?: string
  }

  const brands = await carService.listBrands({
    popular_only: popular_only === 'true',
    search,
  })

  res.json({
    brands,
    count: brands.length,
  })
}


