import type { MedusaRequest, MedusaResponse } from '@medusajs/framework'
import type CarCompatibilityModuleService from '../../../../../modules/car-compatibility/service'

/**
 * GET /store/car-compatibility/:brandId/models
 * Получить список моделей автомобилей по марке
 */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const carService: CarCompatibilityModuleService = req.scope.resolve(
    'carCompatibilityModuleService'
  )

  const { brandId } = req.params
  const { year, search } = req.query as {
    year?: string
    search?: string
  }

  const models = await carService.listModelsByBrand(brandId, {
    year: year ? parseInt(year) : undefined,
    search,
  })

  res.json({
    models,
    count: models.length,
  })
}


