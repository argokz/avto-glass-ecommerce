import { defineRouteConfig } from '@medusajs/admin-sdk'
import { Container, Heading, Button, Table, Badge, Text } from '@medusajs/ui'
import { DocumentText } from '@medusajs/icons'
import { useState, useRef } from 'react'

interface ImportResult {
  created: number
  updated: number
  skipped: number
  errors: number
  errorDetails: string[]
  processedAt: string
}

const Import1CPage = () => {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isImporting, setIsImporting] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [result, setResult] = useState<ImportResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null
    setSelectedFile(file)
    setResult(null)
    setError(null)
  }

  const handleImport = async () => {
    if (!selectedFile) return

    setIsImporting(true)
    setError(null)
    setResult(null)

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)

      const response = await fetch('/admin/import-1c', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Ошибка импорта')
      }

      const data = await response.json()
      setResult(data)
      setSelectedFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsImporting(false)
    }
  }

  const handleSync = async () => {
    setIsSyncing(true)
    setError(null)
    setResult(null)

    try {
      const response = await fetch('/admin/import-1c/sync')

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Ошибка синхронизации')
      }

      const data = await response.json()
      setResult(data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsSyncing(false)
    }
  }

  return (
    <Container>
      <Heading level="h1" className="mb-6">
        📦 Импорт из 1C
      </Heading>

      {/* File Upload Section */}
      <div className="bg-gray-50 p-6 rounded-lg mb-6">
        <Heading level="h2" className="mb-4">
          Загрузка файла выгрузки
        </Heading>
        <Text className="text-gray-600 mb-4">
          Поддерживаемые форматы: XML (CommerceML), YAML, CSV, Excel (XLSX, XLS)
        </Text>

        <div className="flex items-center gap-4">
          <input
            ref={fileInputRef}
            type="file"
            accept=".xml,.yaml,.yml,.csv,.xlsx,.xls"
            onChange={handleFileChange}
            className="flex-1 p-2 border rounded"
          />
          <Button
            variant="primary"
            onClick={handleImport}
            disabled={!selectedFile || isImporting}
            isLoading={isImporting}
          >
            {isImporting ? 'Импорт...' : 'Начать импорт'}
          </Button>
        </div>

        {selectedFile && (
          <div className="mt-3 text-sm text-gray-600">
            Выбран файл: <strong>{selectedFile.name}</strong> (
            {(selectedFile.size / 1024).toFixed(1)} KB)
          </div>
        )}
      </div>

      {/* Sync with 1C API */}
      <div className="bg-blue-50 p-6 rounded-lg mb-6">
        <Heading level="h2" className="mb-4">
          Синхронизация с 1C через API
        </Heading>
        <Text className="text-gray-600 mb-4">
          Автоматическая загрузка данных из HTTP-сервиса 1C (если настроено)
        </Text>
        <Button
          variant="secondary"
          onClick={handleSync}
          disabled={isSyncing}
          isLoading={isSyncing}
        >
          {isSyncing ? 'Синхронизация...' : 'Синхронизировать сейчас'}
        </Button>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6">
          <strong>Ошибка:</strong> {error}
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="bg-white border rounded-lg p-6">
          <Heading level="h2" className="mb-4">
            Результаты импорта
          </Heading>

          <div className="grid grid-cols-4 gap-4 mb-6">
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-3xl font-bold text-green-600">
                {result.created}
              </div>
              <Badge color="green">Создано</Badge>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-3xl font-bold text-blue-600">
                {result.updated}
              </div>
              <Badge color="blue">Обновлено</Badge>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-3xl font-bold text-gray-600">
                {result.skipped}
              </div>
              <Badge color="grey">Пропущено</Badge>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <div className="text-3xl font-bold text-red-600">
                {result.errors}
              </div>
              <Badge color="red">Ошибок</Badge>
            </div>
          </div>

          {result.errorDetails && result.errorDetails.length > 0 && (
            <div>
              <Heading level="h3" className="mb-2">
                Детали ошибок:
              </Heading>
              <div className="max-h-48 overflow-y-auto bg-gray-50 p-3 rounded text-sm">
                {result.errorDetails.map((err, idx) => (
                  <div key={idx} className="text-red-600 py-1 border-b border-gray-200 last:border-0">
                    {err}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-4 text-sm text-gray-500">
            Обработано: {new Date(result.processedAt).toLocaleString('ru-RU')}
          </div>
        </div>
      )}

      {/* Help */}
      <div className="mt-8 p-6 bg-gray-50 rounded-lg">
        <Heading level="h3" className="mb-4">
          📋 Формат файла YAML
        </Heading>
        <pre className="bg-gray-800 text-gray-100 p-4 rounded text-sm overflow-x-auto">
{`products:
  - sku: "FG-TOYOTA-CAMRY-70"
    name: "Лобовое стекло Toyota Camry XV70"
    price: 65000
    wholesale_price: 55000
    stock: 10
    glass_type: "front"
    features:
      - "Датчик дождя"
      - "Подогрев"
    compatible_cars:
      - brand: "Toyota"
        model: "Camry"
        year_from: 2018
        year_to: 2024`}
        </pre>
      </div>
    </Container>
  )
}

// Конфигурация для отображения в меню
export const config = defineRouteConfig({
  label: 'Импорт 1C',
  icon: DocumentText,
})

export default Import1CPage


