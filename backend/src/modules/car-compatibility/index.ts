import { Module } from '@medusajs/framework/utils'
import CarCompatibilityModuleService from './service'

export const CAR_COMPATIBILITY_MODULE = 'carCompatibilityModuleService'

export default Module(CAR_COMPATIBILITY_MODULE, {
  service: CarCompatibilityModuleService,
})


