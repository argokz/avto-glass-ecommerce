import { defineWidgetConfig } from '@medusajs/admin-sdk'
import { Container, Heading, Table, Button, Badge } from '@medusajs/ui'
import { useEffect, useState } from 'react'

interface CarCompatibility {
  id: string
  car_model: {
    id: string
    name: string
    generation?: string
    brand: {
      id: string
      name: string
    }
  }
  position: string
  notes?: string
  is_verified: boolean
}

const positionLabels: Record<string, string> = {
  front: 'Лобовое',
  rear: 'Заднее',
  left_front: 'Левое переднее',
  left_rear: 'Левое заднее',
  right_front: 'Правое переднее',
  right_rear: 'Правое заднее',
  roof: 'Люк/панорама',
}

const CarCompatibilityWidget = ({ data }: { data: { id: string } }) => {
  const [compatibilities, setCompatibilities] = useState<CarCompatibility[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)

  useEffect(() => {
    fetchCompatibilities()
  }, [data.id])

  const fetchCompatibilities = async () => {
    setIsLoading(true)
    try {
      const response = await fetch(
        `/admin/car-compatibility?product_id=${data.id}`
      )
      const result = await response.json()
      setCompatibilities(result.items || [])
    } catch (error) {
      console.error('Ошибка загрузки совместимости:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Удалить эту совместимость?')) return

    try {
      await fetch(`/admin/car-compatibility/${id}`, {
        method: 'DELETE',
      })
      setCompatibilities((prev) => prev.filter((c) => c.id !== id))
    } catch (error) {
      console.error('Ошибка удаления:', error)
    }
  }

  return (
    <Container>
      <div className="flex justify-between items-center mb-4">
        <Heading level="h2">🚗 Совместимость с авто</Heading>
        <Button variant="secondary" size="small" onClick={() => setShowAddModal(true)}>
          + Добавить авто
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-gray-500">Загрузка...</div>
      ) : compatibilities.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <p className="mb-4">Нет данных о совместимости</p>
          <Button variant="primary" onClick={() => setShowAddModal(true)}>
            Добавить первое авто
          </Button>
        </div>
      ) : (
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Марка</Table.HeaderCell>
              <Table.HeaderCell>Модель</Table.HeaderCell>
              <Table.HeaderCell>Позиция</Table.HeaderCell>
              <Table.HeaderCell>Примечание</Table.HeaderCell>
              <Table.HeaderCell>Статус</Table.HeaderCell>
              <Table.HeaderCell></Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {compatibilities.map((item) => (
              <Table.Row key={item.id}>
                <Table.Cell>{item.car_model.brand.name}</Table.Cell>
                <Table.Cell>
                  {item.car_model.name}
                  {item.car_model.generation && (
                    <span className="text-gray-500 ml-1">
                      ({item.car_model.generation})
                    </span>
                  )}
                </Table.Cell>
                <Table.Cell>
                  {positionLabels[item.position] || item.position}
                </Table.Cell>
                <Table.Cell>
                  <span className="text-gray-500">{item.notes || '—'}</span>
                </Table.Cell>
                <Table.Cell>
                  {item.is_verified ? (
                    <Badge color="green">Проверено</Badge>
                  ) : (
                    <Badge color="orange">На проверке</Badge>
                  )}
                </Table.Cell>
                <Table.Cell>
                  <Button
                    variant="danger"
                    size="small"
                    onClick={() => handleDelete(item.id)}
                  >
                    Удалить
                  </Button>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      )}
    </Container>
  )
}

// Показывать на странице товара после основных деталей
export const config = defineWidgetConfig({
  zone: 'product.details.after',
})

export default CarCompatibilityWidget


