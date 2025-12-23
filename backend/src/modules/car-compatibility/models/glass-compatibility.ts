import { model } from '@medusajs/framework/utils'

/**
 * Типы позиций стекла
 */
export const GlassPosition = {
  FRONT: 'front',           // Лобовое
  REAR: 'rear',             // Заднее
  LEFT_FRONT: 'left_front', // Левое переднее боковое
  LEFT_REAR: 'left_rear',   // Левое заднее боковое
  RIGHT_FRONT: 'right_front', // Правое переднее боковое
  RIGHT_REAR: 'right_rear',   // Правое заднее боковое
  ROOF: 'roof',             // Люк/панорама
} as const

/**
 * Совместимость стекла с моделью автомобиля
 */
const GlassCompatibility = model.define('glass_compatibility', {
  id: model.id().primaryKey(),
  car_model_id: model.text(), // Связь с CarModel
  product_id: model.text(),   // Связь с Product (Medusa)
  position: model.enum(Object.values(GlassPosition)),
  oem_codes: model.json().default([]), // OEM коды для поиска
  notes: model.text().nullable(), // Примечания (с датчиком дождя, с подогревом)
  is_verified: model.boolean().default(false), // Проверено менеджером
  created_at: model.dateTime().default(() => new Date()),
  updated_at: model.dateTime().default(() => new Date()),
})

export default GlassCompatibility


