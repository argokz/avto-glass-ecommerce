import type { MedusaRequest, MedusaResponse } from '@medusajs/framework'
import type CarCompatibilityModuleService from '../../../../../../../modules/car-compatibility/service'

/**
 * GET /store/car-compatibility/:brandId/models/:modelId/years
 * Получить доступные годы выпуска для модели
 */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const carService: CarCompatibilityModuleService = req.scope.resolve(
    'carCompatibilityModuleService'
  )

  const { modelId } = req.params

  const years = await carService.getYearsForModel(modelId)

  res.json({
    years,
    count: years.length,
  })
}


