import type { MedusaRequest, MedusaResponse } from '@medusajs/framework'
import type Import1CModuleService from '../../../modules/import-1c/service'

/**
 * POST /admin/import-1c
 * Импорт товаров из файла выгрузки
 */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const importService: Import1CModuleService = req.scope.resolve(
    'import1CModuleService'
  )

  // Получаем файл из multipart/form-data
  const file = (req as any).file

  if (!file) {
    return res.status(400).json({
      error: 'Файл не загружен',
    })
  }

  const content = file.buffer.toString('utf-8')
  const extension = file.originalname.split('.').pop()?.toLowerCase()

  let result

  try {
    switch (extension) {
      case 'xml':
        result = await importService.importCommerceML(content)
        break
      case 'yaml':
      case 'yml':
        result = await importService.importYAML(content)
        break
      case 'xlsx':
      case 'xls':
        result = await importService.importExcel(file.buffer)
        break
      case 'csv':
        result = await importService.importCSV(content)
        break
      default:
        return res.status(400).json({
          error: `Неподдерживаемый формат файла: ${extension}`,
          supportedFormats: ['xml', 'yaml', 'yml', 'xlsx', 'xls', 'csv'],
        })
    }

    res.json(result)
  } catch (error: any) {
    res.status(500).json({
      error: 'Ошибка импорта',
      message: error.message,
    })
  }
}

/**
 * GET /admin/import-1c/sync
 * Синхронизация с 1C через API
 */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const importService: Import1CModuleService = req.scope.resolve(
    'import1CModuleService'
  )

  try {
    const result = await importService.syncFrom1CAPI()
    res.json(result)
  } catch (error: any) {
    res.status(500).json({
      error: 'Ошибка синхронизации',
      message: error.message,
    })
  }
}


