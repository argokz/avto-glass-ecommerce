import type { MedusaRequest, MedusaResponse } from '@medusajs/framework'
import type CarCompatibilityModuleService from '../../../modules/car-compatibility/service'

/**
 * POST /admin/car-compatibility
 * Добавить совместимость товара с автомобилем
 */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const carService: CarCompatibilityModuleService = req.scope.resolve(
    'carCompatibilityModuleService'
  )

  const { car_model_id, product_id, position, oem_codes, notes } = req.body as {
    car_model_id: string
    product_id: string
    position: string
    oem_codes?: string[]
    notes?: string
  }

  if (!car_model_id || !product_id || !position) {
    return res.status(400).json({
      error: 'car_model_id, product_id и position обязательны',
    })
  }

  try {
    const compatibility = await carService.addCompatibility({
      carModelId: car_model_id,
      productId: product_id,
      position,
      oemCodes: oem_codes,
      notes,
    })

    res.status(201).json({ compatibility })
  } catch (error: any) {
    res.status(500).json({
      error: 'Ошибка добавления совместимости',
      message: error.message,
    })
  }
}

/**
 * DELETE /admin/car-compatibility/:id
 * Удалить совместимость
 */
export async function DELETE(req: MedusaRequest, res: MedusaResponse) {
  const carService: CarCompatibilityModuleService = req.scope.resolve(
    'carCompatibilityModuleService'
  )

  const { id } = req.params

  try {
    await carService.removeCompatibility(id)
    res.status(204).send()
  } catch (error: any) {
    res.status(500).json({
      error: 'Ошибка удаления',
      message: error.message,
    })
  }
}


