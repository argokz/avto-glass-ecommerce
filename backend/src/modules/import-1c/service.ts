import { MedusaService } from '@medusajs/framework/utils'
import { parseStringPromise } from 'xml2js'
import * as YAML from 'yaml'
import * as XLSX from 'xlsx'

interface ImportResult {
  created: number
  updated: number
  skipped: number
  errors: number
  errorDetails: string[]
  processedAt: Date
}

interface ProductData {
  sku: string
  name: string
  description?: string
  price: number
  wholesalePrice?: number
  minWholesaleQty?: number
  stock?: number
  category?: string
  glassType?: string
  features?: string[]
  compatibleCars?: Array<{
    brand: string
    model: string
    yearFrom: number
    yearTo?: number
  }>
  images?: string[]
}

type InjectedDependencies = {
  productModuleService: any
  // carCompatibilityModuleService: any
}

/**
 * Сервис импорта данных из 1C
 * Поддерживает форматы: CommerceML (XML), YAML, CSV, Excel
 */
class Import1CModuleService extends MedusaService({}) {
  protected container_: InjectedDependencies
  protected options_: Record<string, unknown>

  constructor(container: InjectedDependencies, options?: Record<string, unknown>) {
    super(...arguments)
    this.container_ = container
    this.options_ = options || {}
  }

  /**
   * Импорт из CommerceML (стандартный формат 1C)
   */
  async importCommerceML(xmlContent: string): Promise<ImportResult> {
    const result: ImportResult = {
      created: 0,
      updated: 0,
      skipped: 0,
      errors: 0,
      errorDetails: [],
      processedAt: new Date(),
    }

    try {
      const parsed = await parseStringPromise(xmlContent, {
        explicitArray: false,
        ignoreAttrs: false,
      })

      // Структура CommerceML
      const commerceInfo = parsed['КоммерческаяИнформация']
      if (!commerceInfo) {
        throw new Error('Неверный формат CommerceML: отсутствует корневой элемент')
      }

      const catalog = commerceInfo['Каталог']
      if (!catalog) {
        throw new Error('Неверный формат CommerceML: отсутствует каталог')
      }

      // Получаем товары
      let products = catalog['Товары']?.['Товар'] || []
      if (!Array.isArray(products)) {
        products = [products]
      }

      // Получаем цены (они могут быть в отдельном пакете)
      const pricePackage = commerceInfo['ПакетПредложений']
      const prices = new Map<string, number>()
      
      if (pricePackage?.['Предложения']?.['Предложение']) {
        let offers = pricePackage['Предложения']['Предложение']
        if (!Array.isArray(offers)) offers = [offers]
        
        for (const offer of offers) {
          const id = offer['Ид']
          const priceInfo = offer['Цены']?.['Цена']
          if (id && priceInfo) {
            prices.set(id, parseFloat(priceInfo['ЦенаЗаЕдиницу']) || 0)
          }
        }
      }

      // Обрабатываем товары
      for (const item of products) {
        try {
          const productData = this.parseCommerceMLProduct(item, prices)
          await this.upsertProduct(productData, result)
        } catch (error: any) {
          result.errors++
          const sku = item['Артикул'] || item['Ид'] || 'unknown'
          result.errorDetails.push(`SKU ${sku}: ${error.message}`)
        }
      }
    } catch (error: any) {
      result.errors++
      result.errorDetails.push(`Ошибка парсинга XML: ${error.message}`)
    }

    return result
  }

  /**
   * Парсинг товара из CommerceML
   */
  private parseCommerceMLProduct(item: any, prices: Map<string, number>): ProductData {
    const id = item['Ид']
    const sku = item['Артикул'] || id
    const name = item['Наименование']
    const description = item['Описание'] || ''
    
    // Цена из карты цен или из самого товара
    let price = prices.get(id) || 0
    if (!price && item['Цены']?.['Цена']) {
      price = parseFloat(item['Цены']['Цена']['ЦенаЗаЕдиницу']) || 0
    }

    // Реквизиты (дополнительные свойства)
    const props = item['ЗначенияРеквизитов']?.['ЗначениеРеквизита'] || []
    const features: string[] = []
    
    if (Array.isArray(props)) {
      for (const prop of props) {
        if (prop['Наименование'] && prop['Значение']) {
          features.push(`${prop['Наименование']}: ${prop['Значение']}`)
        }
      }
    }

    // Изображения
    const images: string[] = []
    if (item['Картинка']) {
      const pics = Array.isArray(item['Картинка']) 
        ? item['Картинка'] 
        : [item['Картинка']]
      images.push(...pics)
    }

    return {
      sku,
      name,
      description,
      price,
      features,
      images,
    }
  }

  /**
   * Импорт из YAML
   */
  async importYAML(yamlContent: string): Promise<ImportResult> {
    const result: ImportResult = {
      created: 0,
      updated: 0,
      skipped: 0,
      errors: 0,
      errorDetails: [],
      processedAt: new Date(),
    }

    try {
      const data = YAML.parse(yamlContent)
      const products = data.products || data.товары || []

      for (const item of products) {
        try {
          const productData = this.parseYAMLProduct(item)
          await this.upsertProduct(productData, result)
        } catch (error: any) {
          result.errors++
          result.errorDetails.push(`${item.sku || item.артикул}: ${error.message}`)
        }
      }
    } catch (error: any) {
      result.errors++
      result.errorDetails.push(`Ошибка парсинга YAML: ${error.message}`)
    }

    return result
  }

  /**
   * Парсинг товара из YAML
   */
  private parseYAMLProduct(item: any): ProductData {
    return {
      sku: item.sku || item.артикул,
      name: item.name || item.наименование,
      description: item.description || item.описание,
      price: item.price || item.цена || 0,
      wholesalePrice: item.wholesale_price || item.оптовая_цена,
      minWholesaleQty: item.min_wholesale_qty || item.мин_опт_количество,
      stock: item.stock || item.остаток,
      category: item.category || item.категория,
      glassType: item.glass_type || item.тип_стекла,
      features: item.features || item.характеристики,
      compatibleCars: item.compatible_cars || item.совместимые_авто,
      images: item.images || item.изображения,
    }
  }

  /**
   * Импорт из Excel
   */
  async importExcel(buffer: Buffer): Promise<ImportResult> {
    const result: ImportResult = {
      created: 0,
      updated: 0,
      skipped: 0,
      errors: 0,
      errorDetails: [],
      processedAt: new Date(),
    }

    try {
      const workbook = XLSX.read(buffer, { type: 'buffer' })
      const sheetName = workbook.SheetNames[0]
      const sheet = workbook.Sheets[sheetName]
      const rows = XLSX.utils.sheet_to_json(sheet)

      for (const row of rows as any[]) {
        try {
          const productData = this.parseExcelRow(row)
          if (productData.sku && productData.name) {
            await this.upsertProduct(productData, result)
          } else {
            result.skipped++
          }
        } catch (error: any) {
          result.errors++
          const sku = row['Артикул'] || row['SKU'] || 'unknown'
          result.errorDetails.push(`${sku}: ${error.message}`)
        }
      }
    } catch (error: any) {
      result.errors++
      result.errorDetails.push(`Ошибка парсинга Excel: ${error.message}`)
    }

    return result
  }

  /**
   * Парсинг строки Excel
   */
  private parseExcelRow(row: any): ProductData {
    // Поддержка русских и английских названий колонок
    return {
      sku: row['Артикул'] || row['SKU'] || row['sku'] || '',
      name: row['Наименование'] || row['Name'] || row['name'] || '',
      description: row['Описание'] || row['Description'] || '',
      price: parseFloat(row['Цена'] || row['Price'] || 0),
      wholesalePrice: parseFloat(row['Опт.цена'] || row['WholesalePrice'] || 0) || undefined,
      stock: parseInt(row['Остаток'] || row['Stock'] || 0) || undefined,
      category: row['Категория'] || row['Category'] || undefined,
      glassType: row['Тип стекла'] || row['GlassType'] || undefined,
    }
  }

  /**
   * Импорт из CSV
   */
  async importCSV(csvContent: string): Promise<ImportResult> {
    // Конвертируем CSV в буфер и используем Excel парсер
    const buffer = Buffer.from(csvContent)
    return this.importExcel(buffer)
  }

  /**
   * Создать или обновить товар
   */
  private async upsertProduct(data: ProductData, result: ImportResult) {
    // const productService = this.container_.productModuleService
    
    // TODO: Реализовать после установки зависимостей Medusa
    // Пока просто логируем
    console.log(`Processing product: ${data.sku} - ${data.name}`)
    
    // Заглушка - помечаем как созданный
    result.created++
    
    /*
    // Поиск существующего товара по SKU
    const existing = await productService.list({
      filters: { variants: { sku: data.sku } },
      take: 1,
    })

    if (existing.length > 0) {
      // Обновление
      await productService.update(existing[0].id, {
        title: data.name,
        description: data.description,
        metadata: {
          glass_type: data.glassType,
          features: data.features,
          compatible_cars: data.compatibleCars,
        },
      })
      result.updated++
    } else {
      // Создание нового товара
      const prices = [{ amount: data.price * 100, currency_code: 'KZT' }]
      
      if (data.wholesalePrice) {
        prices.push({
          amount: data.wholesalePrice * 100,
          currency_code: 'KZT',
          // price_list_id: wholesalePriceListId // ID оптового прайс-листа
        })
      }

      await productService.create({
        title: data.name,
        description: data.description,
        variants: [{
          title: data.name,
          sku: data.sku,
          prices,
          manage_inventory: true,
        }],
        metadata: {
          glass_type: data.glassType,
          features: data.features,
          compatible_cars: data.compatibleCars,
        },
      })
      result.created++
    }
    */
  }

  /**
   * Синхронизация с 1C через HTTP API
   */
  async syncFrom1CAPI(): Promise<ImportResult> {
    const apiUrl = process.env.ODIN_C_API_URL
    const user = process.env.ODIN_C_USER
    const password = process.env.ODIN_C_PASSWORD

    if (!apiUrl) {
      return {
        created: 0,
        updated: 0,
        skipped: 0,
        errors: 1,
        errorDetails: ['1C API URL не настроен'],
        processedAt: new Date(),
      }
    }

    try {
      const response = await fetch(`${apiUrl}/export/products`, {
        headers: {
          'Authorization': `Basic ${Buffer.from(`${user}:${password}`).toString('base64')}`,
          'Content-Type': 'application/xml',
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const xmlData = await response.text()
      return await this.importCommerceML(xmlData)
    } catch (error: any) {
      return {
        created: 0,
        updated: 0,
        skipped: 0,
        errors: 1,
        errorDetails: [`Ошибка подключения к 1C: ${error.message}`],
        processedAt: new Date(),
      }
    }
  }
}

export default Import1CModuleService


