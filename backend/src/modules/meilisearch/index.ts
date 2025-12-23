import { Module } from '@medusajs/framework/utils'
import MeiliSearchService from './service'

export const MEILISEARCH_MODULE = 'meiliSearchModuleService'

export default Module(MEILISEARCH_MODULE, {
  service: MeiliSearchService,
})


