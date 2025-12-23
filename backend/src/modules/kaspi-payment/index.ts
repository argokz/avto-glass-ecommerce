import { ModuleProvider, Modules } from '@medusajs/framework/utils'
import KaspiPaymentService from './service'

export default ModuleProvider(Modules.PAYMENT, {
  services: [KaspiPaymentService],
})


