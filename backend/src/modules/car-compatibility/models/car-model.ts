import { model } from '@medusajs/framework/utils'

/**
 * Модель автомобиля
 * Примеры: Camry, 3 Series, E-Class
 */
const CarModel = model.define('car_model', {
  id: model.id().primaryKey(),
  brand_id: model.text(), // Связь с CarBrand
  name: model.text().searchable(),
  slug: model.text(),
  generation: model.text().nullable(), // E90, XV70, W213
  body_types: model.json().default([]), // ['sedan', 'wagon', 'coupe']
  year_from: model.number(),
  year_to: model.number().nullable(), // null = до сих пор выпускается
  is_active: model.boolean().default(true),
  created_at: model.dateTime().default(() => new Date()),
  updated_at: model.dateTime().default(() => new Date()),
})

export default CarModel


