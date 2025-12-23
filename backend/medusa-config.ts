import { defineConfig, loadEnv, Modules } from '@medusajs/framework/utils'

loadEnv(process.env.NODE_ENV || 'development', process.cwd())

export default defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    redisUrl: process.env.REDIS_URL,
    http: {
      storeCors: process.env.STORE_CORS || 'http://localhost:3000',
      adminCors: process.env.ADMIN_CORS || 'http://localhost:9000',
      authCors: process.env.AUTH_CORS || 'http://localhost:9000,http://localhost:3000',
      jwtSecret: process.env.JWT_SECRET || 'supersecret',
      cookieSecret: process.env.COOKIE_SECRET || 'supersecret',
    },
  },
  
  admin: {
    backendUrl: process.env.MEDUSA_BACKEND_URL || 'http://localhost:9000',
  },

  modules: {
    // Модуль совместимости автомобилей
    carCompatibilityModuleService: {
      resolve: './src/modules/car-compatibility',
    },

    // Модуль импорта из 1C
    import1CModuleService: {
      resolve: './src/modules/import-1c',
    },

    // MeiliSearch для поиска (self-hosted)
    meiliSearchModuleService: {
      resolve: './src/modules/meilisearch',
      options: {
        host: process.env.MEILI_HOST || 'http://localhost:7700',
        apiKey: process.env.MEILI_MASTER_KEY,
      },
    },

    // Настройка Payment с Kaspi
    [Modules.PAYMENT]: {
      resolve: '@medusajs/medusa/payment',
      options: {
        providers: [
          // Kaspi Payment Provider
          {
            resolve: './src/modules/kaspi-payment',
            id: 'kaspi',
            options: {
              merchantId: process.env.KASPI_MERCHANT_ID,
              secretKey: process.env.KASPI_SECRET_KEY,
              testMode: process.env.KASPI_TEST_MODE === 'true',
            },
          },
        ],
      },
    },

    // Кэширование через Redis
    [Modules.CACHE]: {
      resolve: '@medusajs/medusa/cache-redis',
      options: {
        redisUrl: process.env.REDIS_URL,
      },
    },

    // Event Bus через Redis
    [Modules.EVENT_BUS]: {
      resolve: '@medusajs/medusa/event-bus-redis',
      options: {
        redisUrl: process.env.REDIS_URL,
      },
    },

    // Файловое хранилище S3/MinIO
    [Modules.FILE]: {
      resolve: '@medusajs/medusa/file',
      options: {
        providers: [
          {
            resolve: '@medusajs/medusa/file-s3',
            id: 's3',
            options: {
              file_url: process.env.S3_URL,
              access_key_id: process.env.S3_ACCESS_KEY_ID,
              secret_access_key: process.env.S3_SECRET_ACCESS_KEY,
              region: process.env.S3_REGION,
              bucket: process.env.S3_BUCKET,
              endpoint: process.env.S3_URL, // Для MinIO
              s3_force_path_style: true, // Для MinIO
            },
          },
        ],
      },
    },
  },
})

