import type { MedusaRequest, MedusaResponse } from '@medusajs/framework'
import type CarCompatibilityModuleService from '../../../../modules/car-compatibility/service'

/**
 * GET /store/car-compatibility/search
 * Поиск стекол по автомобилю
 */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const carService: CarCompatibilityModuleService = req.scope.resolve(
    'carCompatibilityModuleService'
  )

  const { brand_id, model_id, year, position, oem_code } = req.query as {
    brand_id?: string
    model_id?: string
    year?: string
    position?: string
    oem_code?: string
  }

  // Поиск по OEM коду
  if (oem_code) {
    const results = await carService.findByOemCode(oem_code)
    return res.json({
      results: results.map((r) => ({
        product_id: r.product_id,
        position: r.position,
        notes: r.notes,
      })),
      count: results.length,
    })
  }

  // Поиск по автомобилю
  if (!model_id) {
    return res.status(400).json({
      error: 'model_id is required',
    })
  }

  const results = await carService.findGlassForCar({
    brandId: brand_id,
    modelId: model_id,
    year: year ? parseInt(year) : undefined,
    position,
  })

  res.json({
    results,
    count: results.length,
  })
}


