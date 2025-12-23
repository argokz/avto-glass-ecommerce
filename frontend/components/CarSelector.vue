<script setup lang="ts">
const store = useCarSelectionStore()
const router = useRouter()

// Загружаем марки при монтировании
onMounted(() => {
  if (store.brands.length === 0) {
    store.fetchBrands()
  }
})

const handleBrandChange = (event: Event) => {
  const target = event.target as HTMLSelectElement
  const brandId = target.value
  if (brandId) {
    store.selectBrand(brandId)
  }
}

const handleModelChange = (event: Event) => {
  const target = event.target as HTMLSelectElement
  const modelId = target.value
  if (modelId) {
    store.selectModel(modelId)
  }
}

const handleYearChange = (event: Event) => {
  const target = event.target as HTMLSelectElement
  const year = parseInt(target.value)
  if (year) {
    store.selectYear(year)
  }
}

const handleSearch = () => {
  if (store.isSelectionComplete) {
    router.push(store.buildSearchUrl())
  }
}

const handleReset = () => {
  store.reset()
}
</script>

<template>
  <div class="space-y-4">
    <!-- Марка -->
    <div>
      <label class="block text-sm font-medium text-neutral-700 mb-2">
        Марка автомобиля
      </label>
      <select
        :value="store.selectedBrandId || ''"
        class="select"
        :disabled="store.isLoadingBrands"
        @change="handleBrandChange"
      >
        <option value="">
          {{ store.isLoadingBrands ? 'Загрузка...' : 'Выберите марку' }}
        </option>
        <option
          v-for="brand in store.brands"
          :key="brand.id"
          :value="brand.id"
        >
          {{ brand.name }}
        </option>
      </select>
    </div>

    <!-- Модель -->
    <div>
      <label class="block text-sm font-medium text-neutral-700 mb-2">
        Модель
      </label>
      <select
        :value="store.selectedModelId || ''"
        class="select"
        :disabled="!store.selectedBrandId || store.isLoadingModels"
        @change="handleModelChange"
      >
        <option value="">
          <template v-if="!store.selectedBrandId">
            Сначала выберите марку
          </template>
          <template v-else-if="store.isLoadingModels">
            Загрузка...
          </template>
          <template v-else>
            Выберите модель
          </template>
        </option>
        <option
          v-for="model in store.models"
          :key="model.id"
          :value="model.id"
        >
          {{ model.name }}
          <template v-if="model.generation">
            ({{ model.generation }})
          </template>
        </option>
      </select>
    </div>

    <!-- Год -->
    <div>
      <label class="block text-sm font-medium text-neutral-700 mb-2">
        Год выпуска
      </label>
      <select
        :value="store.selectedYear || ''"
        class="select"
        :disabled="!store.selectedModelId || store.isLoadingYears"
        @change="handleYearChange"
      >
        <option value="">
          <template v-if="!store.selectedModelId">
            Сначала выберите модель
          </template>
          <template v-else-if="store.isLoadingYears">
            Загрузка...
          </template>
          <template v-else>
            Выберите год
          </template>
        </option>
        <option
          v-for="year in store.years"
          :key="year"
          :value="year"
        >
          {{ year }}
        </option>
      </select>
    </div>

    <!-- Actions -->
    <div class="flex gap-3 pt-2">
      <button
        class="btn-primary flex-1"
        :disabled="!store.isSelectionComplete"
        @click="handleSearch"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        Найти стёкла
      </button>
      
      <button
        v-if="store.selectedBrandId"
        class="btn-ghost"
        @click="handleReset"
        aria-label="Сбросить"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      </button>
    </div>

    <!-- Selected summary -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 translate-y-1"
      enter-to-class="opacity-100 translate-y-0"
    >
      <div
        v-if="store.isSelectionComplete"
        class="bg-primary-50 text-primary-700 rounded-xl p-3 text-sm flex items-center gap-2"
      >
        <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>{{ store.selectionSummary }}</span>
      </div>
    </Transition>
  </div>
</template>


