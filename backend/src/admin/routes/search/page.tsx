import { defineRouteConfig } from '@medusajs/admin-sdk'
import { Container, Heading, Button, Badge, Text } from '@medusajs/ui'
import { MagnifyingGlass } from '@medusajs/icons'
import { useState, useEffect } from 'react'

interface SearchStats {
  healthy: boolean
  stats: {
    numberOfDocuments: number
    isIndexing: boolean
    fieldDistribution: Record<string, number>
  }
}

const SearchAdminPage = () => {
  const [stats, setStats] = useState<SearchStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isReindexing, setIsReindexing] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/admin/search/stats')
      const data = await response.json()
      setStats(data)
    } catch (error) {
      console.error('Error fetching stats:', error)
      setStats(null)
    } finally {
      setIsLoading(false)
    }
  }

  const handleReindex = async () => {
    setIsReindexing(true)
    setMessage(null)
    
    try {
      const response = await fetch('/admin/search/reindex', {
        method: 'POST',
      })
      
      if (response.ok) {
        setMessage({ type: 'success', text: 'Переиндексация запущена' })
        // Обновляем статистику через 2 секунды
        setTimeout(fetchStats, 2000)
      } else {
        throw new Error('Failed to start reindex')
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Ошибка запуска переиндексации' })
    } finally {
      setIsReindexing(false)
    }
  }

  return (
    <Container>
      <div className="flex justify-between items-center mb-6">
        <Heading level="h1">🔍 MeiliSearch</Heading>
        <Button
          variant="primary"
          onClick={handleReindex}
          disabled={isReindexing}
          isLoading={isReindexing}
        >
          {isReindexing ? 'Переиндексация...' : 'Переиндексировать все товары'}
        </Button>
      </div>

      {/* Message */}
      {message && (
        <div
          className={`p-4 rounded-lg mb-6 ${
            message.type === 'success'
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Stats */}
      {isLoading ? (
        <div className="text-center py-8 text-gray-500">Загрузка...</div>
      ) : stats ? (
        <div className="space-y-6">
          {/* Status */}
          <div className="bg-white border rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <Heading level="h2">Статус</Heading>
              <Badge color={stats.healthy ? 'green' : 'red'}>
                {stats.healthy ? 'Работает' : 'Недоступен'}
              </Badge>
            </div>

            <div className="grid grid-cols-3 gap-6">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-3xl font-bold text-blue-600">
                  {stats.stats.numberOfDocuments.toLocaleString()}
                </div>
                <Text className="text-gray-600">Товаров в индексе</Text>
              </div>
              
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-3xl font-bold text-gray-600">
                  {stats.stats.isIndexing ? '⏳' : '✓'}
                </div>
                <Text className="text-gray-600">
                  {stats.stats.isIndexing ? 'Индексация...' : 'Готов'}
                </Text>
              </div>

              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-3xl font-bold text-green-600">
                  {Object.keys(stats.stats.fieldDistribution).length}
                </div>
                <Text className="text-gray-600">Полей в индексе</Text>
              </div>
            </div>
          </div>

          {/* Field Distribution */}
          {Object.keys(stats.stats.fieldDistribution).length > 0 && (
            <div className="bg-white border rounded-lg p-6">
              <Heading level="h2" className="mb-4">Распределение полей</Heading>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(stats.stats.fieldDistribution).map(([field, count]) => (
                  <div key={field} className="flex justify-between p-3 bg-gray-50 rounded">
                    <span className="text-gray-600">{field}</span>
                    <span className="font-medium">{count.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <Heading level="h3" className="mb-3">ℹ️ О MeiliSearch</Heading>
            <Text className="text-gray-700 mb-4">
              MeiliSearch — это быстрый поисковый движок с открытым исходным кодом.
              Он развёрнут локально и работает бесплатно.
            </Text>
            <div className="flex gap-4">
              <a
                href="http://localhost:7700"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                Открыть Dashboard →
              </a>
              <a
                href="https://www.meilisearch.com/docs"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                Документация →
              </a>
            </div>
          </div>

          {/* Search Features */}
          <div className="bg-white border rounded-lg p-6">
            <Heading level="h2" className="mb-4">Возможности поиска</Heading>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded">
                <span className="text-xl">⚡</span>
                <div>
                  <div className="font-medium">Мгновенный поиск</div>
                  <Text className="text-sm text-gray-600">Результаты за миллисекунды</Text>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded">
                <span className="text-xl">🔤</span>
                <div>
                  <div className="font-medium">Опечатки</div>
                  <Text className="text-sm text-gray-600">Исправление ошибок ввода</Text>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded">
                <span className="text-xl">🔗</span>
                <div>
                  <div className="font-medium">Синонимы</div>
                  <Text className="text-sm text-gray-600">лобовое = windshield = ветровое</Text>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded">
                <span className="text-xl">🎯</span>
                <div>
                  <div className="font-medium">Фильтры</div>
                  <Text className="text-sm text-gray-600">По типу, марке, наличию</Text>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <div className="text-4xl mb-4">❌</div>
          <Heading level="h3" className="mb-2">MeiliSearch недоступен</Heading>
          <Text className="text-gray-600 mb-4">
            Проверьте, что контейнер запущен: <code>docker-compose up -d meilisearch</code>
          </Text>
          <Button variant="secondary" onClick={fetchStats}>
            Повторить проверку
          </Button>
        </div>
      )}
    </Container>
  )
}

export const config = defineRouteConfig({
  label: 'Поиск',
  icon: MagnifyingGlass,
})

export default SearchAdminPage


