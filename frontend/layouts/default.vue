<script setup lang="ts">
const cartStore = useCartStore()
const authStore = useAuthStore()

const isMobileMenuOpen = ref(false)

const navLinks = [
  { name: 'Каталог', to: '/catalog' },
  { name: 'Подбор по авто', to: '/car-selection' },
  { name: 'Оптовикам', to: '/wholesale' },
  { name: 'Доставка', to: '/delivery' },
  { name: 'Контакты', to: '/contacts' },
]
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <!-- Header -->
    <header class="sticky top-0 z-50 bg-white border-b border-neutral-200">
      <!-- Top bar -->
      <div class="bg-neutral-800 text-white text-sm py-2">
        <div class="container-custom flex justify-between items-center">
          <div class="flex items-center gap-4">
            <a href="tel:+77001234567" class="hover:text-accent-400">
              +7 (700) 123-45-67
            </a>
            <span class="hidden sm:inline text-neutral-400">|</span>
            <span class="hidden sm:inline text-neutral-400">
              Работаем: Пн-Сб 9:00-19:00
            </span>
          </div>
          <div class="flex items-center gap-4">
            <NuxtLink to="/wholesale" class="hover:text-accent-400">
              Оптовым клиентам
            </NuxtLink>
          </div>
        </div>
      </div>

      <!-- Main header -->
      <div class="container-custom py-4">
        <div class="flex items-center justify-between gap-4">
          <!-- Logo -->
          <NuxtLink to="/" class="flex items-center gap-2">
            <div class="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center">
              <span class="text-white font-bold text-xl">A</span>
            </div>
            <div class="hidden sm:block">
              <div class="font-heading font-bold text-xl text-primary-600">
                АвтоСтекло
              </div>
              <div class="text-xs text-neutral-500">
                Интернет-магазин
              </div>
            </div>
          </NuxtLink>

          <!-- Navigation (Desktop) -->
          <nav class="hidden lg:flex items-center gap-6">
            <NuxtLink
              v-for="link in navLinks"
              :key="link.to"
              :to="link.to"
              class="text-neutral-700 hover:text-primary-500 font-medium"
              active-class="text-primary-500"
            >
              {{ link.name }}
            </NuxtLink>
          </nav>

          <!-- Actions -->
          <div class="flex items-center gap-3">
            <!-- Search -->
            <SearchBar />

            <!-- Account -->
            <NuxtLink
              :to="authStore.isAuthenticated ? '/account' : '/auth/login'"
              class="p-2 rounded-xl hover:bg-neutral-100 transition"
              aria-label="Аккаунт"
            >
              <svg class="w-6 h-6 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </NuxtLink>

            <!-- Cart -->
            <NuxtLink
              to="/cart"
              class="relative p-2 rounded-xl hover:bg-neutral-100 transition"
              aria-label="Корзина"
            >
              <svg class="w-6 h-6 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span
                v-if="cartStore.totalItems > 0"
                class="absolute -top-1 -right-1 w-5 h-5 bg-accent-500 text-white text-xs font-bold rounded-full flex items-center justify-center"
              >
                {{ cartStore.totalItems }}
              </span>
            </NuxtLink>

            <!-- Mobile menu toggle -->
            <button
              class="lg:hidden p-2 rounded-xl hover:bg-neutral-100 transition"
              @click="isMobileMenuOpen = !isMobileMenuOpen"
              aria-label="Меню"
            >
              <svg class="w-6 h-6 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  v-if="!isMobileMenuOpen"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M4 6h16M4 12h16M4 18h16"
                />
                <path
                  v-else
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Mobile menu -->
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 -translate-y-2"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 -translate-y-2"
      >
        <nav
          v-if="isMobileMenuOpen"
          class="lg:hidden border-t border-neutral-200 bg-white"
        >
          <div class="container-custom py-4 space-y-2">
            <NuxtLink
              v-for="link in navLinks"
              :key="link.to"
              :to="link.to"
              class="block py-2 px-4 rounded-xl text-neutral-700 hover:bg-neutral-100"
              active-class="bg-primary-50 text-primary-600"
              @click="isMobileMenuOpen = false"
            >
              {{ link.name }}
            </NuxtLink>
          </div>
        </nav>
      </Transition>
    </header>

    <!-- Main content -->
    <main class="flex-grow">
      <slot />
    </main>

    <!-- Footer -->
    <footer class="bg-neutral-800 text-white">
      <div class="container-custom py-12">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <!-- Company -->
          <div>
            <div class="flex items-center gap-2 mb-4">
              <div class="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center">
                <span class="text-white font-bold text-xl">A</span>
              </div>
              <span class="font-heading font-bold text-xl">АвтоСтекло</span>
            </div>
            <p class="text-neutral-400 text-sm mb-4">
              Продажа автомобильных стекол оптом и в розницу. Работаем с 2010 года.
            </p>
            <div class="flex gap-3">
              <a href="#" class="w-10 h-10 bg-neutral-700 rounded-lg flex items-center justify-center hover:bg-primary-500 transition">
                <span class="sr-only">Instagram</span>
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073z"/>
                </svg>
              </a>
              <a href="#" class="w-10 h-10 bg-neutral-700 rounded-lg flex items-center justify-center hover:bg-primary-500 transition">
                <span class="sr-only">WhatsApp</span>
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                </svg>
              </a>
            </div>
          </div>

          <!-- Catalog -->
          <div>
            <h3 class="font-heading font-semibold text-lg mb-4">Каталог</h3>
            <ul class="space-y-2 text-neutral-400">
              <li><NuxtLink to="/catalog?type=front" class="hover:text-white transition">Лобовые стекла</NuxtLink></li>
              <li><NuxtLink to="/catalog?type=rear" class="hover:text-white transition">Задние стекла</NuxtLink></li>
              <li><NuxtLink to="/catalog?type=side" class="hover:text-white transition">Боковые стекла</NuxtLink></li>
              <li><NuxtLink to="/car-selection" class="hover:text-white transition">Подбор по авто</NuxtLink></li>
            </ul>
          </div>

          <!-- Info -->
          <div>
            <h3 class="font-heading font-semibold text-lg mb-4">Информация</h3>
            <ul class="space-y-2 text-neutral-400">
              <li><NuxtLink to="/about" class="hover:text-white transition">О компании</NuxtLink></li>
              <li><NuxtLink to="/delivery" class="hover:text-white transition">Доставка и оплата</NuxtLink></li>
              <li><NuxtLink to="/wholesale" class="hover:text-white transition">Оптовикам</NuxtLink></li>
              <li><NuxtLink to="/warranty" class="hover:text-white transition">Гарантия</NuxtLink></li>
            </ul>
          </div>

          <!-- Contacts -->
          <div>
            <h3 class="font-heading font-semibold text-lg mb-4">Контакты</h3>
            <ul class="space-y-3 text-neutral-400">
              <li class="flex items-start gap-3">
                <svg class="w-5 h-5 mt-0.5 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <div>
                  <a href="tel:+77001234567" class="hover:text-white">+7 (700) 123-45-67</a>
                  <div class="text-xs">Пн-Сб 9:00-19:00</div>
                </div>
              </li>
              <li class="flex items-start gap-3">
                <svg class="w-5 h-5 mt-0.5 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <div>
                  г. Алматы, ул. Примерная, 123
                </div>
              </li>
            </ul>
          </div>
        </div>

        <!-- Copyright -->
        <div class="border-t border-neutral-700 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-neutral-400 text-sm">
          <div>© {{ new Date().getFullYear() }} АвтоСтекло. Все права защищены.</div>
          <div class="flex gap-4">
            <NuxtLink to="/privacy" class="hover:text-white">Политика конфиденциальности</NuxtLink>
            <NuxtLink to="/terms" class="hover:text-white">Публичная оферта</NuxtLink>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

