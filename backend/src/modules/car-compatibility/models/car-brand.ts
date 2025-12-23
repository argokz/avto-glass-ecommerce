import { model } from '@medusajs/framework/utils'

/**
 * Модель марки автомобиля
 * Примеры: Toyota, BMW, Mercedes-Benz, Hyundai, Kia
 */
const CarBrand = model.define('car_brand', {
  id: model.id().primaryKey(),
  name: model.text().searchable(),
  slug: model.text().unique(),
  logo_url: model.text().nullable(),
  country: model.text().nullable(), // Страна производитель
  is_popular: model.boolean().default(false), // Популярные марки в топе
  sort_order: model.number().default(0),
  created_at: model.dateTime().default(() => new Date()),
  updated_at: model.dateTime().default(() => new Date()),
})

export default CarBrand


