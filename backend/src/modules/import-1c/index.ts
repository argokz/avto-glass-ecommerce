import { Module } from '@medusajs/framework/utils'
import Import1CModuleService from './service'

export const IMPORT_1C_MODULE = 'import1CModuleService'

export default Module(IMPORT_1C_MODULE, {
  service: Import1CModuleService,
})


