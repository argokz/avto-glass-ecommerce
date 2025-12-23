/**
 * Типы для интернет-магазина автостекол
 */

// ========================================
// Продукты
// ========================================

export interface Product {
  id: string
  title: string
  handle: string
  description: string
  thumbnail: string | null
  variants: ProductVariant[]
  metadata: ProductMetadata
  created_at: string
  updated_at: string
}

export interface ProductVariant {
  id: string
  title: string
  sku: string
  prices: Price[]
  inventory_quantity: number
  allow_backorder: boolean
}

export interface Price {
  id: string
  amount: number
  currency_code: string
  price_list_id?: string
}

export interface ProductMetadata {
  glass_type?: 'front' | 'rear' | 'side' | 'roof'
  features?: string[]
  oem_codes?: string[]
  compatible_cars?: CarCompatibility[]
}

// ========================================
// Автомобили и совместимость
// ========================================

export interface CarBrand {
  id: string
  name: string
  slug: string
  logo_url?: string
  country?: string
  is_popular: boolean
  sort_order: number
}

export interface CarModel {
  id: string
  brand_id: string
  name: string
  slug: string
  generation?: string
  body_types: string[]
  year_from: number
  year_to?: number
  is_active: boolean
}

export interface CarCompatibility {
  id: string
  car_model_id: string
  product_id: string
  position: GlassPosition
  oem_codes: string[]
  notes?: string
  is_verified: boolean
}

export type GlassPosition = 
  | 'front' 
  | 'rear' 
  | 'left_front' 
  | 'left_rear' 
  | 'right_front' 
  | 'right_rear' 
  | 'roof'

// ========================================
// Корзина и заказы
// ========================================

export interface CartItem {
  id: string
  product_id: string
  variant_id: string
  quantity: number
  unit_price: number
  title: string
  sku: string
  thumbnail?: string
}

export interface Cart {
  id: string
  items: CartItem[]
  subtotal: number
  discount_total: number
  shipping_total: number
  tax_total: number
  total: number
  region_id: string
  customer_id?: string
}

export interface Order {
  id: string
  display_id: number
  status: OrderStatus
  fulfillment_status: FulfillmentStatus
  payment_status: PaymentStatus
  items: CartItem[]
  subtotal: number
  discount_total: number
  shipping_total: number
  tax_total: number
  total: number
  customer: Customer
  shipping_address: Address
  billing_address: Address
  created_at: string
  updated_at: string
}

export type OrderStatus = 'pending' | 'completed' | 'archived' | 'canceled' | 'requires_action'
export type FulfillmentStatus = 'not_fulfilled' | 'partially_fulfilled' | 'fulfilled' | 'shipped' | 'returned'
export type PaymentStatus = 'not_paid' | 'awaiting' | 'captured' | 'refunded' | 'partially_refunded'

// ========================================
// Клиенты
// ========================================

export interface Customer {
  id: string
  email: string
  first_name: string
  last_name: string
  phone?: string
  billing_address_id?: string
  groups: CustomerGroup[]
  metadata: CustomerMetadata
}

export interface CustomerGroup {
  id: string
  name: string // 'retail' | 'wholesale'
}

export interface CustomerMetadata {
  is_wholesale: boolean
  company_name?: string
  bin?: string // БИН для юр.лиц в Казахстане
}

export interface Address {
  id: string
  first_name: string
  last_name: string
  phone: string
  address_1: string
  address_2?: string
  city: string
  province?: string
  postal_code: string
  country_code: string
}

// ========================================
// Импорт из 1C
// ========================================

export interface ImportResult {
  created: number
  updated: number
  skipped: number
  errors: number
  error_details: string[]
  processed_at: string
}

export interface Import1CProduct {
  sku: string
  name: string
  description?: string
  price: number
  wholesale_price?: number
  min_wholesale_qty?: number
  stock?: number
  category?: string
  glass_type?: GlassPosition
  features?: string[]
  compatible_cars?: Array<{
    brand: string
    model: string
    year_from: number
    year_to?: number
  }>
  images?: string[]
}

// ========================================
// API Response типы
// ========================================

export interface PaginatedResponse<T> {
  items: T[]
  count: number
  offset: number
  limit: number
}

export interface ApiError {
  message: string
  code?: string
  type?: string
}


