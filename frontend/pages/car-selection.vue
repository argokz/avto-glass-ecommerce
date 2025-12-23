<script setup lang="ts">
definePageMeta({
  layout: 'default',
})

useHead({
  title: 'Подбор стекла по автомобилю',
})

const store = useCarSelectionStore()

onMounted(() => {
  store.fetchBrands()
})

// Популярные марки для быстрого выбора
const quickBrands = computed(() => store.popularBrands.slice(0, 8))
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
          <li class="text-neutral-800">Подбор по авто</li>
        </ol>
      </nav>

      <div class="max-w-4xl mx-auto">
        <div class="text-center mb-12">
          <h1 class="text-3xl md:text-4xl font-bold mb-4">
            Подбор стекла по автомобилю
          </h1>
          <p class="text-xl text-neutral-600">
            Выберите марку, модель и год выпуска — мы покажем все подходящие стёкла
          </p>
        </div>

        <!-- Main Selector Card -->
        <div class="card p-8 mb-12">
          <div class="grid md:grid-cols-3 gap-6">
            <!-- Марка -->
            <div>
              <label class="block text-sm font-medium text-neutral-700 mb-2">
                1. Марка автомобиля
              </label>
              <select
                :value="store.selectedBrandId || ''"
                class="select"
                :disabled="store.isLoadingBrands"
                @change="(e) => store.selectBrand((e.target as HTMLSelectElement).value)"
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
                2. Модель
              </label>
              <select
                :value="store.selectedModelId || ''"
                class="select"
                :disabled="!store.selectedBrandId || store.isLoadingModels"
                @change="(e) => store.selectModel((e.target as HTMLSelectElement).value)"
              >
                <option value="">
                  <template v-if="!store.selectedBrandId">Сначала выберите марку</template>
                  <template v-else-if="store.isLoadingModels">Загрузка...</template>
                  <template v-else>Выберите модель</template>
                </option>
                <option
                  v-for="model in store.models"
                  :key="model.id"
                  :value="model.id"
                >
                  {{ model.name }}
                  <template v-if="model.generation">({{ model.generation }})</template>
                </option>
              </select>
            </div>

            <!-- Год -->
            <div>
              <label class="block text-sm font-medium text-neutral-700 mb-2">
                3. Год выпуска
              </label>
              <select
                :value="store.selectedYear || ''"
                class="select"
                :disabled="!store.selectedModelId || store.isLoadingYears"
                @change="(e) => store.selectYear(Number((e.target as HTMLSelectElement).value))"
              >
                <option value="">
                  <template v-if="!store.selectedModelId">Сначала выберите модель</template>
                  <template v-else-if="store.isLoadingYears">Загрузка...</template>
                  <template v-else>Выберите год</template>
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
          </div>

          <!-- Selection Summary & Action -->
          <div class="mt-8 pt-6 border-t border-neutral-200">
            <div class="flex flex-col md:flex-row items-center justify-between gap-4">
              <div v-if="store.isSelectionComplete" class="flex items-center gap-3 text-primary-600">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span class="font-medium">{{ store.selectionSummary }}</span>
              </div>
              <div v-else class="text-neutral-500">
                Выберите марку, модель и год для поиска
              </div>

              <div class="flex gap-3">
                <button
                  v-if="store.selectedBrandId"
                  class="btn-ghost"
                  @click="store.reset()"
                >
                  Сбросить
                </button>
                <NuxtLink
                  :to="store.buildSearchUrl()"
                  class="btn-primary btn-lg"
                  :class="{ 'opacity-50 pointer-events-none': !store.isSelectionComplete }"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  Найти стёкла
                </NuxtLink>
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Select Brands -->
        <div v-if="quickBrands.length > 0 && !store.selectedBrandId">
          <h2 class="text-xl font-semibold text-center mb-6">
            Или выберите популярную марку
          </h2>
          <div class="grid grid-cols-4 md:grid-cols-8 gap-4">
            <button
              v-for="brand in quickBrands"
              :key="brand.id"
              class="card-hover p-4 flex flex-col items-center gap-2 group"
              @click="store.selectBrand(brand.id)"
            >
              <div class="w-12 h-12 bg-neutral-100 rounded-xl flex items-center justify-center group-hover:bg-primary-50 transition">
                <span class="text-lg font-bold text-neutral-400 group-hover:text-primary-500">
                  {{ brand.name.charAt(0) }}
                </span>
              </div>
              <span class="text-xs font-medium text-neutral-600 group-hover:text-primary-600 text-center">
                {{ brand.name }}
              </span>
            </button>
          </div>
        </div>

        <!-- How it works -->
        <div class="mt-16">
          <h2 class="text-2xl font-bold text-center mb-8">Как это работает</h2>
          <div class="grid md:grid-cols-3 gap-8">
            <div class="text-center">
              <div class="w-16 h-16 bg-primary-100 text-primary-600 rounded-2xl flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                1
              </div>
              <h3 class="font-semibold text-lg mb-2">Выберите авто</h3>
              <p class="text-neutral-600">
                Укажите марку, модель и год выпуска вашего автомобиля
              </p>
            </div>
            <div class="text-center">
              <div class="w-16 h-16 bg-primary-100 text-primary-600 rounded-2xl flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                2
              </div>
              <h3 class="font-semibold text-lg mb-2">Смотрите результаты</h3>
              <p class="text-neutral-600">
                Мы покажем все стёкла, которые подходят для вашего авто
              </p>
            </div>
            <div class="text-center">
              <div class="w-16 h-16 bg-primary-100 text-primary-600 rounded-2xl flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                3
              </div>
              <h3 class="font-semibold text-lg mb-2">Оформляйте заказ</h3>
              <p class="text-neutral-600">
                Добавьте в корзину и оформите заказ с доставкой
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>


