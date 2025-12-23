<script setup lang="ts">
import { useDebounceFn } from '@vueuse/core'

interface SearchSuggestion {
  id: string
  title: string
  sku: string
  thumbnail?: string
}

const config = useRuntimeConfig()
const router = useRouter()

const isOpen = ref(false)
const searchQuery = ref('')
const suggestions = ref<SearchSuggestion[]>([])
const isLoading = ref(false)
const selectedIndex = ref(-1)

// Дебаунс для instant search
const debouncedSearch = useDebounceFn(async (query: string) => {
  if (query.trim().length < 2) {
    suggestions.value = []
    return
  }

  isLoading.value = true

  try {
    const response = await $fetch<{ suggestions: SearchSuggestion[] }>(
      `${config.public.apiBase}/store/search/instant`,
      {
        params: { q: query, limit: 6 },
      }
    )
    suggestions.value = response.suggestions
  } catch (error) {
    console.error('Search error:', error)
    suggestions.value = []
  } finally {
    isLoading.value = false
  }
}, 300)

// Watch query changes
watch(searchQuery, (newValue) => {
  selectedIndex.value = -1
  debouncedSearch(newValue)
})

// Keyboard navigation
const handleKeydown = (event: KeyboardEvent) => {
  if (!isOpen.value) return

  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      selectedIndex.value = Math.min(
        selectedIndex.value + 1,
        suggestions.value.length - 1
      )
      break
    case 'ArrowUp':
      event.preventDefault()
      selectedIndex.value = Math.max(selectedIndex.value - 1, -1)
      break
    case 'Enter':
      event.preventDefault()
      if (selectedIndex.value >= 0) {
        goToProduct(suggestions.value[selectedIndex.value])
      } else if (searchQuery.value.trim()) {
        goToSearchResults()
      }
      break
    case 'Escape':
      closeSearch()
      break
  }
}

const openSearch = () => {
  isOpen.value = true
  nextTick(() => {
    document.getElementById('search-input')?.focus()
  })
}

const closeSearch = () => {
  isOpen.value = false
  searchQuery.value = ''
  suggestions.value = []
  selectedIndex.value = -1
}

const goToProduct = (product: SearchSuggestion) => {
  closeSearch()
  router.push(`/catalog/${product.id}`)
}

const goToSearchResults = () => {
  if (!searchQuery.value.trim()) return
  closeSearch()
  router.push(`/catalog?q=${encodeURIComponent(searchQuery.value)}`)
}

// Close on click outside
const searchRef = ref<HTMLElement | null>(null)

onMounted(() => {
  document.addEventListener('keydown', (e) => {
    // Ctrl+K or Cmd+K to open search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault()
      openSearch()
    }
  })
})
</script>

<template>
  <div>
    <!-- Search trigger button -->
    <button
      class="p-2 rounded-xl hover:bg-neutral-100 transition flex items-center gap-2"
      @click="openSearch"
      aria-label="Поиск"
    >
      <svg class="w-6 h-6 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      <span class="hidden md:inline text-sm text-neutral-500">
        Поиск
        <kbd class="ml-2 px-1.5 py-0.5 text-xs bg-neutral-200 rounded">⌘K</kbd>
      </span>
    </button>

    <!-- Search Modal -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="isOpen"
          class="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm"
          @click="closeSearch"
        >
          <!-- Search container -->
          <div
            ref="searchRef"
            class="max-w-2xl mx-auto mt-20 px-4"
            @click.stop
          >
            <div class="bg-white rounded-2xl shadow-2xl overflow-hidden">
              <!-- Search input -->
              <div class="relative">
                <svg class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                
                <input
                  id="search-input"
                  v-model="searchQuery"
                  type="text"
                  class="w-full py-4 pl-12 pr-12 text-lg border-b border-neutral-200 focus:outline-none"
                  placeholder="Поиск по артикулу, названию или OEM коду..."
                  autocomplete="off"
                  @keydown="handleKeydown"
                >
                
                <!-- Loading indicator -->
                <div v-if="isLoading" class="absolute right-4 top-1/2 -translate-y-1/2">
                  <svg class="w-5 h-5 text-primary-500 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                </div>

                <!-- Close button -->
                <button
                  v-if="!isLoading"
                  class="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-neutral-600"
                  @click="closeSearch"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <!-- Suggestions -->
              <div v-if="suggestions.length > 0" class="max-h-96 overflow-y-auto">
                <div class="p-2">
                  <button
                    v-for="(item, index) in suggestions"
                    :key="item.id"
                    class="w-full flex items-center gap-4 p-3 rounded-xl text-left transition"
                    :class="[
                      index === selectedIndex
                        ? 'bg-primary-50 text-primary-700'
                        : 'hover:bg-neutral-50'
                    ]"
                    @click="goToProduct(item)"
                    @mouseenter="selectedIndex = index"
                  >
                    <!-- Thumbnail -->
                    <div class="w-12 h-12 bg-neutral-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <svg class="w-6 h-6 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    
                    <div class="flex-1 min-w-0">
                      <div class="font-medium truncate">{{ item.title }}</div>
                      <div class="text-sm text-neutral-500">{{ item.sku }}</div>
                    </div>

                    <svg class="w-5 h-5 text-neutral-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>

                <!-- View all results -->
                <button
                  class="w-full p-3 text-center text-primary-600 hover:bg-primary-50 border-t border-neutral-100 font-medium"
                  @click="goToSearchResults"
                >
                  Показать все результаты →
                </button>
              </div>

              <!-- No results -->
              <div
                v-else-if="searchQuery.length >= 2 && !isLoading"
                class="p-8 text-center text-neutral-500"
              >
                <svg class="w-12 h-12 mx-auto mb-3 text-neutral-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p>Ничего не найдено</p>
                <p class="text-sm mt-1">Попробуйте изменить запрос</p>
              </div>

              <!-- Search tips -->
              <div
                v-else-if="searchQuery.length < 2"
                class="p-6"
              >
                <p class="text-sm text-neutral-500 mb-3">Подсказки:</p>
                <div class="flex flex-wrap gap-2">
                  <button
                    v-for="tip in ['Toyota Camry', 'Hyundai Sonata', 'FG-TOYOTA', 'лобовое']"
                    :key="tip"
                    class="px-3 py-1.5 bg-neutral-100 text-neutral-700 rounded-full text-sm hover:bg-neutral-200 transition"
                    @click="searchQuery = tip"
                  >
                    {{ tip }}
                  </button>
                </div>
              </div>

              <!-- Footer -->
              <div class="flex items-center justify-between px-4 py-2 bg-neutral-50 text-xs text-neutral-500 border-t border-neutral-100">
                <div class="flex items-center gap-4">
                  <span class="flex items-center gap-1">
                    <kbd class="px-1.5 py-0.5 bg-white border rounded">↑</kbd>
                    <kbd class="px-1.5 py-0.5 bg-white border rounded">↓</kbd>
                    для навигации
                  </span>
                  <span class="flex items-center gap-1">
                    <kbd class="px-1.5 py-0.5 bg-white border rounded">Enter</kbd>
                    для выбора
                  </span>
                </div>
                <span class="flex items-center gap-1">
                  <kbd class="px-1.5 py-0.5 bg-white border rounded">Esc</kbd>
                  закрыть
                </span>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>


