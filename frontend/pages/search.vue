<script setup lang="ts">
definePageMeta({
  layout: 'default',
})

const route = useRoute()
const searchStore = useSearchStore()

// Получаем query из URL
const query = computed(() => (route.query.q as string) || '')

// Выполняем поиск при загрузке и изменении query
watch(query, (newQuery) => {
  if (newQuery) {
    searchStore.search(newQuery)
  } else {
    searchStore.reset()
  }
}, { immediate: true })

useHead({
  title: computed(() => query.value ? `Поиск: ${query.value}` : 'Поиск'),
})

const glassTypes = [
  { value: '', label: 'Все типы' },
  { value: 'front', label: 'Лобовые' },
  { value: 'rear', label: 'Задние' },
  { value: 'side', label: 'Боковые' },
]

const sortOptions = [
  { value: 'relevance', label: 'По релевантности' },
  { value: 'price_asc', label: 'Сначала дешевле' },
  { value: 'price_desc', label: 'Сначала дороже' },
  { value: 'title', label: 'По названию' },
]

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
          <li class="text-neutral-800">Поиск</li>
        </ol>
      </nav>

      <!-- Search header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold mb-2">
          Результаты поиска
        </h1>
        <p v-if="query" class="text-neutral-600">
          По запросу «<span class="font-medium text-neutral-800">{{ query }}</span>»
          <span v-if="!searchStore.isLoading">
            найдено {{ searchStore.total }} товаров
            <span class="text-sm text-neutral-400">
              ({{ searchStore.processingTimeMs }} мс)
            </span>
          </span>
        </p>
      </div>

      <div class="lg:flex gap-8">
        <!-- Filters sidebar -->
        <aside class="lg:w-64 flex-shrink-0 mb-8 lg:mb-0">
          <div class="card p-6 sticky top-24">
            <h2 class="font-heading font-semibold text-lg mb-4">Фильтры</h2>

            <!-- Glass type -->
            <div class="mb-6">
              <label class="block text-sm font-medium mb-2">Тип стекла</label>
              <select
                :value="searchStore.filters.glass_type || ''"
                class="select"
                @change="searchStore.setFilter('glass_type', ($event.target as HTMLSelectElement).value || undefined)"
              >
                <option
                  v-for="type in glassTypes"
                  :key="type.value"
                  :value="type.value"
                >
                  {{ type.label }}
                </option>
              </select>
            </div>

            <!-- In stock -->
            <div class="mb-6">
              <label class="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  :checked="searchStore.filters.in_stock"
                  class="w-5 h-5 rounded border-neutral-300 text-primary-500 focus:ring-primary-500"
                  @change="searchStore.setFilter('in_stock', ($event.target as HTMLInputElement).checked || undefined)"
                >
                <span class="text-sm">Только в наличии</span>
              </label>
            </div>

            <!-- Clear filters -->
            <button
              v-if="Object.keys(searchStore.filters).length > 0"
              class="text-sm text-primary-500 hover:underline"
              @click="searchStore.clearFilters()"
            >
              Сбросить фильтры
            </button>
          </div>
        </aside>

        <!-- Results -->
        <div class="flex-1">
          <!-- Toolbar -->
          <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div class="text-neutral-600">
              <template v-if="searchStore.isLoading">
                Загрузка...
              </template>
              <template v-else>
                Показано: {{ searchStore.hits.length }} из {{ searchStore.total }}
              </template>
            </div>
            <div class="flex items-center gap-3">
              <label class="text-sm text-neutral-600">Сортировка:</label>
              <select
                :value="searchStore.sort"
                class="select py-2 w-auto"
                @change="searchStore.setSort(($event.target as HTMLSelectElement).value)"
              >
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

          <!-- Loading skeleton -->
          <div v-if="searchStore.isLoading && searchStore.hits.length === 0" class="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
            <div v-for="i in 6" :key="i" class="card">
              <div class="aspect-[4/3] skeleton" />
              <div class="p-4 space-y-3">
                <div class="h-4 skeleton w-1/3" />
                <div class="h-5 skeleton w-full" />
                <div class="h-5 skeleton w-2/3" />
                <div class="flex justify-between">
                  <div class="h-6 skeleton w-24" />
                  <div class="h-10 skeleton w-28 rounded-xl" />
                </div>
              </div>
            </div>
          </div>

          <!-- Products grid -->
          <div v-else-if="searchStore.hits.length > 0" class="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
            <article
              v-for="product in searchStore.hits"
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
                  <span v-if="!product.in_stock" class="badge-warning">
                    Под заказ
                  </span>
                  <span v-if="product.glass_type" class="badge-primary">
                    {{ product.glass_type === 'front' ? 'Лобовое' : product.glass_type === 'rear' ? 'Заднее' : 'Боковое' }}
                  </span>
                </div>
              </div>

              <!-- Content -->
              <div class="p-4">
                <div class="text-xs text-neutral-500 mb-1">{{ product.sku }}</div>
                <h3 class="font-medium text-neutral-800 mb-2 line-clamp-2 group-hover:text-primary-600 transition">
                  <NuxtLink :to="`/catalog/${product.id}`">
                    {{ product.title }}
                  </NuxtLink>
                </h3>

                <!-- Car info -->
                <div v-if="product.brand_name" class="text-sm text-neutral-500 mb-2">
                  {{ product.brand_name }} {{ product.model_name }}
                </div>

                <!-- Features -->
                <div v-if="product.features?.length" class="flex flex-wrap gap-1 mb-3">
                  <span
                    v-for="feature in product.features.slice(0, 3)"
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
                    <div v-if="product.wholesale_price" class="text-xs text-neutral-500">
                      Опт: {{ formatPrice(product.wholesale_price) }}
                    </div>
                  </div>
                  <button class="btn-primary btn-sm">
                    В корзину
                  </button>
                </div>
              </div>
            </article>
          </div>

          <!-- No results -->
          <div
            v-else-if="query && !searchStore.isLoading"
            class="text-center py-16"
          >
            <div class="text-6xl mb-4">🔍</div>
            <h2 class="text-2xl font-semibold mb-2">Ничего не найдено</h2>
            <p class="text-neutral-600 mb-6">
              По запросу «{{ query }}» ничего не найдено.<br>
              Попробуйте изменить запрос или воспользуйтесь подбором по авто.
            </p>
            <div class="flex gap-4 justify-center">
              <NuxtLink to="/catalog" class="btn-secondary">
                Весь каталог
              </NuxtLink>
              <NuxtLink to="/car-selection" class="btn-primary">
                Подобрать по авто
              </NuxtLink>
            </div>
          </div>

          <!-- No query -->
          <div
            v-else-if="!query"
            class="text-center py-16"
          >
            <div class="text-6xl mb-4">🔍</div>
            <h2 class="text-2xl font-semibold mb-2">Введите запрос</h2>
            <p class="text-neutral-600 mb-6">
              Для поиска введите артикул, название или OEM код стекла
            </p>
          </div>

          <!-- Load more -->
          <div
            v-if="searchStore.hasMoreResults && !searchStore.isLoading"
            class="text-center mt-8"
          >
            <button
              class="btn-outline"
              @click="searchStore.loadMore()"
            >
              Загрузить ещё
            </button>
          </div>

          <!-- Loading more indicator -->
          <div
            v-if="searchStore.isLoading && searchStore.hits.length > 0"
            class="text-center mt-8 text-neutral-500"
          >
            Загрузка...
          </div>
        </div>
      </div>
    </div>
  </div>
</template>


