<script setup lang="ts">
definePageMeta({
  layout: 'default',
})

useHead({
  title: 'Корзина',
})

const cartStore = useCartStore()
const authStore = useAuthStore()

// Загружаем корзину из localStorage
onMounted(() => {
  cartStore.loadFromLocalStorage()
})

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('ru-KZ', {
    style: 'currency',
    currency: 'KZT',
    minimumFractionDigits: 0,
  }).format(price)
}

const getItemPrice = (item: any) => {
  return authStore.isWholesaleCustomer && item.wholesalePrice 
    ? item.wholesalePrice 
    : item.price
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
          <li class="text-neutral-800">Корзина</li>
        </ol>
      </nav>

      <h1 class="text-3xl font-bold mb-8">Корзина</h1>

      <!-- Empty Cart -->
      <div v-if="cartStore.isEmpty" class="text-center py-16">
        <div class="text-6xl mb-4">🛒</div>
        <h2 class="text-2xl font-semibold mb-2">Корзина пуста</h2>
        <p class="text-neutral-600 mb-6">
          Добавьте товары из каталога или воспользуйтесь подбором по авто
        </p>
        <div class="flex gap-4 justify-center">
          <NuxtLink to="/catalog" class="btn-primary">
            Перейти в каталог
          </NuxtLink>
          <NuxtLink to="/car-selection" class="btn-outline">
            Подобрать по авто
          </NuxtLink>
        </div>
      </div>

      <!-- Cart with items -->
      <div v-else class="lg:flex gap-8">
        <!-- Cart Items -->
        <div class="flex-1">
          <div class="card divide-y divide-neutral-100">
            <article
              v-for="item in cartStore.items"
              :key="item.id"
              class="p-4 md:p-6 flex gap-4"
            >
              <!-- Image -->
              <div class="w-20 h-20 md:w-24 md:h-24 bg-neutral-100 rounded-xl flex-shrink-0 flex items-center justify-center">
                <svg class="w-10 h-10 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>

              <!-- Info -->
              <div class="flex-1 min-w-0">
                <div class="text-xs text-neutral-500 mb-1">{{ item.sku }}</div>
                <h3 class="font-medium text-neutral-800 mb-2 line-clamp-2">
                  {{ item.name }}
                </h3>

                <!-- Price & Quantity -->
                <div class="flex flex-wrap items-center justify-between gap-4">
                  <div class="flex items-center gap-2">
                    <button
                      class="w-8 h-8 rounded-lg bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center transition"
                      @click="cartStore.decrementQuantity(item.id)"
                    >
                      <span class="text-lg">−</span>
                    </button>
                    <span class="w-10 text-center font-medium">
                      {{ item.quantity }}
                    </span>
                    <button
                      class="w-8 h-8 rounded-lg bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center transition"
                      @click="cartStore.incrementQuantity(item.id)"
                    >
                      <span class="text-lg">+</span>
                    </button>
                  </div>

                  <div class="text-right">
                    <div class="text-lg font-bold text-neutral-800">
                      {{ formatPrice(getItemPrice(item) * item.quantity) }}
                    </div>
                    <div class="text-sm text-neutral-500">
                      {{ formatPrice(getItemPrice(item)) }} / шт
                    </div>
                  </div>
                </div>
              </div>

              <!-- Remove -->
              <button
                class="p-2 text-neutral-400 hover:text-error transition self-start"
                @click="cartStore.removeItem(item.id)"
                aria-label="Удалить"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </article>
          </div>

          <!-- Clear cart -->
          <div class="mt-4 text-right">
            <button
              class="text-neutral-500 hover:text-error text-sm"
              @click="cartStore.clear()"
            >
              Очистить корзину
            </button>
          </div>
        </div>

        <!-- Order Summary -->
        <div class="lg:w-80 mt-8 lg:mt-0">
          <div class="card p-6 sticky top-24">
            <h2 class="font-heading font-semibold text-lg mb-4">Итого</h2>

            <div class="space-y-3 mb-6">
              <div class="flex justify-between text-neutral-600">
                <span>Товаров</span>
                <span>{{ cartStore.totalItems }} шт</span>
              </div>
              <div class="flex justify-between text-neutral-600">
                <span>Сумма</span>
                <span>{{ cartStore.formattedTotal }}</span>
              </div>
              <div
                v-if="authStore.isWholesaleCustomer"
                class="flex justify-between text-success"
              >
                <span>Оптовая скидка</span>
                <span>Применена ✓</span>
              </div>
            </div>

            <div class="border-t border-neutral-200 pt-4 mb-6">
              <div class="flex justify-between items-center">
                <span class="text-lg font-semibold">К оплате</span>
                <span class="text-2xl font-bold text-primary-600">
                  {{ cartStore.formattedTotal }}
                </span>
              </div>
            </div>

            <NuxtLink
              to="/checkout"
              class="btn-primary w-full text-center"
            >
              Оформить заказ
            </NuxtLink>

            <div class="mt-4 text-center">
              <NuxtLink to="/catalog" class="text-primary-500 hover:underline text-sm">
                Продолжить покупки
              </NuxtLink>
            </div>

            <!-- Wholesale hint -->
            <div
              v-if="!authStore.isWholesaleCustomer"
              class="mt-6 p-4 bg-accent-50 rounded-xl text-sm"
            >
              <div class="font-medium text-accent-700 mb-1">
                💰 Оптовые цены
              </div>
              <p class="text-accent-600">
                <NuxtLink to="/wholesale" class="underline">Станьте оптовым клиентом</NuxtLink>
                и получите скидку до 20%
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>


