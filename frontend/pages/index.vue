<script setup lang="ts">
definePageMeta({
  layout: 'default',
})

const carSelectionStore = useCarSelectionStore()

// Загружаем популярные марки при монтировании
onMounted(() => {
  carSelectionStore.fetchBrands()
})

// Примеры популярных марок (для демо)
const featuredBrands = [
  { name: 'Toyota', logo: '/images/brands/toyota.svg' },
  { name: 'Hyundai', logo: '/images/brands/hyundai.svg' },
  { name: 'Kia', logo: '/images/brands/kia.svg' },
  { name: 'Chevrolet', logo: '/images/brands/chevrolet.svg' },
  { name: 'BMW', logo: '/images/brands/bmw.svg' },
  { name: 'Mercedes', logo: '/images/brands/mercedes.svg' },
]

const features = [
  {
    icon: '🔍',
    title: 'Точный подбор',
    description: 'Подберём стекло именно для вашего автомобиля по марке, модели и году выпуска',
  },
  {
    icon: '💰',
    title: 'Оптовые цены',
    description: 'Специальные условия для СТО и оптовых покупателей',
  },
  {
    icon: '🚚',
    title: 'Быстрая доставка',
    description: 'Доставка по всему Казахстану. В Алматы — в день заказа',
  },
  {
    icon: '✅',
    title: 'Гарантия качества',
    description: 'Работаем только с проверенными производителями',
  },
]
</script>

<template>
  <div>
    <!-- Hero Section -->
    <section class="relative gradient-hero text-white overflow-hidden">
      <!-- Background pattern -->
      <div class="absolute inset-0 opacity-10">
        <div class="absolute inset-0" style="background-image: url('data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.4\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E');"></div>
      </div>

      <div class="container-custom relative py-16 md:py-24">
        <div class="grid lg:grid-cols-2 gap-12 items-center">
          <!-- Text content -->
          <div class="text-center lg:text-left">
            <h1 class="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              Автостёкла для
              <span class="text-accent-400">любого</span>
              автомобиля
            </h1>
            <p class="text-xl text-blue-100 mb-8 max-w-xl mx-auto lg:mx-0">
              Более 10 000 позиций в наличии. Оптовые и розничные продажи. 
              Доставка по всему Казахстану.
            </p>
            <div class="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <NuxtLink to="/car-selection" class="btn-accent btn-lg">
                Подобрать по авто
              </NuxtLink>
              <NuxtLink to="/catalog" class="btn btn-lg border-2 border-white text-white hover:bg-white hover:text-primary-700">
                Каталог
              </NuxtLink>
            </div>
          </div>

          <!-- Car Selection Widget -->
          <div class="bg-white rounded-3xl p-6 md:p-8 shadow-2xl text-neutral-800">
            <h2 class="font-heading text-2xl font-bold mb-6 text-center">
              Быстрый подбор стекла
            </h2>
            <CarSelector />
          </div>
        </div>
      </div>
    </section>

    <!-- Features -->
    <section class="section bg-white">
      <div class="container-custom">
        <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div
            v-for="feature in features"
            :key="feature.title"
            class="text-center p-6"
          >
            <div class="text-4xl mb-4">{{ feature.icon }}</div>
            <h3 class="font-heading font-semibold text-lg mb-2">
              {{ feature.title }}
            </h3>
            <p class="text-neutral-600">
              {{ feature.description }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Popular Brands -->
    <section class="section bg-neutral-50">
      <div class="container-custom">
        <div class="text-center mb-12">
          <h2 class="text-3xl font-bold mb-4">Популярные марки</h2>
          <p class="text-neutral-600 max-w-2xl mx-auto">
            Быстрый доступ к стёклам для самых популярных автомобилей
          </p>
        </div>

        <div class="grid grid-cols-3 md:grid-cols-6 gap-4 md:gap-6">
          <NuxtLink
            v-for="brand in featuredBrands"
            :key="brand.name"
            :to="`/catalog?brand=${brand.name.toLowerCase()}`"
            class="card-hover p-4 md:p-6 flex flex-col items-center gap-3 group"
          >
            <div class="w-16 h-16 md:w-20 md:h-20 bg-neutral-100 rounded-2xl flex items-center justify-center group-hover:bg-primary-50 transition">
              <span class="text-2xl font-bold text-neutral-400 group-hover:text-primary-500">
                {{ brand.name.charAt(0) }}
              </span>
            </div>
            <span class="font-medium text-sm text-neutral-700 group-hover:text-primary-600">
              {{ brand.name }}
            </span>
          </NuxtLink>
        </div>

        <div class="text-center mt-8">
          <NuxtLink to="/catalog" class="btn-outline">
            Все марки →
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Categories -->
    <section class="section bg-white">
      <div class="container-custom">
        <div class="text-center mb-12">
          <h2 class="text-3xl font-bold mb-4">Каталог стёкол</h2>
          <p class="text-neutral-600">
            Выберите тип стекла
          </p>
        </div>

        <div class="grid md:grid-cols-3 gap-6">
          <!-- Лобовые -->
          <NuxtLink
            to="/catalog?type=front"
            class="card-hover group relative overflow-hidden"
          >
            <div class="aspect-[4/3] bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
              <svg class="w-24 h-24 text-white/80 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
              </svg>
            </div>
            <div class="p-6">
              <h3 class="font-heading text-xl font-semibold mb-2 group-hover:text-primary-600">
                Лобовые стёкла
              </h3>
              <p class="text-neutral-600 text-sm">
                С подогревом, датчиком дождя, антенной
              </p>
            </div>
          </NuxtLink>

          <!-- Боковые -->
          <NuxtLink
            to="/catalog?type=side"
            class="card-hover group relative overflow-hidden"
          >
            <div class="aspect-[4/3] bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center">
              <svg class="w-24 h-24 text-white/80 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
              </svg>
            </div>
            <div class="p-6">
              <h3 class="font-heading text-xl font-semibold mb-2 group-hover:text-primary-600">
                Боковые стёкла
              </h3>
              <p class="text-neutral-600 text-sm">
                Передние, задние, опускные, форточки
              </p>
            </div>
          </NuxtLink>

          <!-- Задние -->
          <NuxtLink
            to="/catalog?type=rear"
            class="card-hover group relative overflow-hidden"
          >
            <div class="aspect-[4/3] bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center">
              <svg class="w-24 h-24 text-white/80 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div class="p-6">
              <h3 class="font-heading text-xl font-semibold mb-2 group-hover:text-primary-600">
                Задние стёкла
              </h3>
              <p class="text-neutral-600 text-sm">
                С обогревом, антенной, тонировкой
              </p>
            </div>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="section bg-neutral-800 text-white">
      <div class="container-custom">
        <div class="max-w-3xl mx-auto text-center">
          <h2 class="text-3xl md:text-4xl font-bold mb-6">
            Оптовым клиентам — специальные условия
          </h2>
          <p class="text-xl text-neutral-300 mb-8">
            Станьте нашим партнёром и получите доступ к оптовым ценам, 
            персональному менеджеру и приоритетной доставке
          </p>
          <NuxtLink to="/wholesale" class="btn-accent btn-lg">
            Стать партнёром
          </NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>


