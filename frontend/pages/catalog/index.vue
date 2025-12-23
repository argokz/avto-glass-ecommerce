<script setup lang="ts">
definePageMeta({
  layout: 'default',
})

useHead({
  title: 'Каталог автостёкол',
})

const route = useRoute()
const config = useRuntimeConfig()

// Фильтры из URL
const filters = computed(() => ({
  brand: route.query.brand as string | undefined,
  model: route.query.model as string | undefined,
  year: route.query.year ? Number(route.query.year) : undefined,
  type: route.query.type as string | undefined,
  search: route.query.q as string | undefined,
}))

// Загрузка товаров (заглушка для демо)
const products = ref([
  {
    id: '1',
    name: 'Лобовое стекло Toyota Camry XV70',
    sku: 'FG-TOYOTA-CAMRY-70',
    price: 65000,
    wholesalePrice: 55000,
    image: '/images/products/windshield-1.jpg',
    type: 'front',
    features: ['Датчик дождя', 'Обогрев'],
    inStock: true,
  },
  {
    id: '2',
    name: 'Лобовое стекло Hyundai Sonata DN8',
    sku: 'FG-HYUNDAI-SONATA-DN8',
    price: 58000,
    wholesalePrice: 49000,
    image: '/images/products/windshield-2.jpg',
    type: 'front',
    features: ['Антенна', 'Зелёная тонировка'],
    inStock: true,
  },
  {
    id: '3',
    name: 'Заднее стекло Kia K5 DL3',
    sku: 'RG-KIA-K5-DL3',
    price: 42000,
    wholesalePrice: 35000,
    image: '/images/products/rear-glass-1.jpg',
    type: 'rear',
    features: ['Обогрев', 'Антенна'],
    inStock: true,
  },
  {
    id: '4',
    name: 'Боковое стекло Toyota RAV4 XA50 переднее левое',
    sku: 'SG-TOYOTA-RAV4-50-FL',
    price: 28000,
    wholesalePrice: 23000,
    image: '/images/products/side-glass-1.jpg',
    type: 'side',
    features: ['Опускное'],
    inStock: false,
  },
])

const glassTypes = [
  { value: '', label: 'Все типы' },
  { value: 'front', label: 'Лобовые' },
  { value: 'rear', label: 'Задние' },
  { value: 'side', label: 'Боковые' },
]

const sortOptions = [
  { value: 'popular', label: 'По популярности' },
  { value: 'price_asc', label: 'Сначала дешевле' },
  { value: 'price_desc', label: 'Сначала дороже' },
  { value: 'name', label: 'По названию' },
]

const selectedType = ref(filters.value.type || '')
const selectedSort = ref('popular')
const searchQuery = ref(filters.value.search || '')

const filteredProducts = computed(() => {
  let result = [...products.value]
  
  if (selectedType.value) {
    result = result.filter(p => p.type === selectedType.value)
  }
  
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    result = result.filter(p => 
      p.name.toLowerCase().includes(q) || 
      p.sku.toLowerCase().includes(q)
    )
  }
  
  // Сортировка
  switch (selectedSort.value) {
    case 'price_asc':
      result.sort((a, b) => a.price - b.price)
      break
    case 'price_desc':
      result.sort((a, b) => b.price - a.price)
      break
    case 'name':
      result.sort((a, b) => a.name.localeCompare(b.name))
      break
  }
  
  return result
})

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('ru-KZ', {
    style: 'currency',
    currency: 'KZT',
    minimumFractionDigits: 0,
  }).format(price)
}
</script>

<template>
  <div class="section">
    <div class="container-custom">
      <!-- Breadcrumbs -->
      <nav class="mb-6 text-sm">
        <ol class="flex items-center gap-2 text-neutral-500">
          <li>
            <NuxtLink to="/" class="hover:text-primary-500">Главная</NuxtLink>
          </li>
          <li>/</li>
          <li class="text-neutral-800">Каталог</li>
        </ol>
      </nav>

      <h1 class="text-3xl font-bold mb-8">Каталог автостёкол</h1>

      <div class="lg:flex gap-8">
        <!-- Sidebar Filters -->
        <aside class="lg:w-64 flex-shrink-0 mb-8 lg:mb-0">
          <div class="card p-6 sticky top-24">
            <h2 class="font-heading font-semibold text-lg mb-4">Фильтры</h2>

            <!-- Поиск -->
            <div class="mb-6">
              <label class="block text-sm font-medium mb-2">Поиск</label>
              <input
                v-model="searchQuery"
                type="text"
                class="input"
                placeholder="Артикул или название"
              >
            </div>

            <!-- Тип стекла -->
            <div class="mb-6">
              <label class="block text-sm font-medium mb-2">Тип стекла</label>
              <select v-model="selectedType" class="select">
                <option
                  v-for="type in glassTypes"
                  :key="type.value"
                  :value="type.value"
                >
                  {{ type.label }}
                </option>
              </select>
            </div>

            <!-- Подбор по авто -->
            <div class="pt-4 border-t border-neutral-200">
              <NuxtLink
                to="/car-selection"
                class="btn-outline w-full text-center"
              >
                🚗 Подобрать по авто
              </NuxtLink>
            </div>
          </div>
        </aside>

        <!-- Products Grid -->
        <div class="flex-1">
          <!-- Toolbar -->
          <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div class="text-neutral-600">
              Найдено: <span class="font-semibold text-neutral-800">{{ filteredProducts.length }}</span> товаров
            </div>
            <div class="flex items-center gap-3">
              <label class="text-sm text-neutral-600">Сортировка:</label>
              <select v-model="selectedSort" class="select py-2 w-auto">
                <option
                  v-for="option in sortOptions"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </option>
              </select>
            </div>
          </div>

          <!-- Products -->
          <div class="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
            <article
              v-for="product in filteredProducts"
              :key="product.id"
              class="card-hover group"
            >
              <!-- Image -->
              <div class="aspect-[4/3] bg-neutral-100 relative overflow-hidden">
                <div class="absolute inset-0 flex items-center justify-center text-neutral-400">
                  <svg class="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                
                <!-- Badges -->
                <div class="absolute top-3 left-3 flex flex-col gap-2">
                  <span
                    v-if="!product.inStock"
                    class="badge-warning"
                  >
                    Под заказ
                  </span>
                </div>
              </div>

              <!-- Content -->
              <div class="p-4">
                <div class="text-xs text-neutral-500 mb-1">{{ product.sku }}</div>
                <h3 class="font-medium text-neutral-800 mb-2 line-clamp-2 group-hover:text-primary-600 transition">
                  <NuxtLink :to="`/catalog/${product.id}`">
                    {{ product.name }}
                  </NuxtLink>
                </h3>

                <!-- Features -->
                <div class="flex flex-wrap gap-1 mb-3">
                  <span
                    v-for="feature in product.features"
                    :key="feature"
                    class="text-2xs px-2 py-0.5 bg-neutral-100 text-neutral-600 rounded-full"
                  >
                    {{ feature }}
                  </span>
                </div>

                <!-- Price -->
                <div class="flex items-end justify-between">
                  <div>
                    <div class="text-xl font-bold text-neutral-800">
                      {{ formatPrice(product.price) }}
                    </div>
                    <div class="text-xs text-neutral-500">
                      Опт: {{ formatPrice(product.wholesalePrice) }}
                    </div>
                  </div>
                  <button class="btn-primary btn-sm">
                    В корзину
                  </button>
                </div>
              </div>
            </article>
          </div>

          <!-- Empty state -->
          <div
            v-if="filteredProducts.length === 0"
            class="text-center py-16"
          >
            <div class="text-6xl mb-4">🔍</div>
            <h3 class="text-xl font-semibold mb-2">Ничего не найдено</h3>
            <p class="text-neutral-600 mb-6">
              Попробуйте изменить фильтры или воспользуйтесь подбором по авто
            </p>
            <NuxtLink to="/car-selection" class="btn-primary">
              Подобрать по авто
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>


