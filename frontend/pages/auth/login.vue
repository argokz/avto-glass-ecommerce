<script setup lang="ts">
definePageMeta({
  layout: 'default',
})

useHead({
  title: 'Вход в аккаунт',
})

const authStore = useAuthStore()
const router = useRouter()

const form = reactive({
  email: '',
  password: '',
})

const error = ref('')
const isSubmitting = ref(false)

const handleSubmit = async () => {
  error.value = ''
  isSubmitting.value = true

  const result = await authStore.login(form.email, form.password)

  if (result.success) {
    router.push('/account')
  } else {
    error.value = result.error || 'Ошибка авторизации'
  }

  isSubmitting.value = false
}
</script>

<template>
  <div class="section">
    <div class="container-custom">
      <div class="max-w-md mx-auto">
        <div class="card p-8">
          <div class="text-center mb-8">
            <h1 class="text-2xl font-bold mb-2">Вход в аккаунт</h1>
            <p class="text-neutral-600">
              Войдите, чтобы отслеживать заказы и получать персональные скидки
            </p>
          </div>

          <form @submit.prevent="handleSubmit" class="space-y-4">
            <!-- Error -->
            <div
              v-if="error"
              class="p-4 bg-red-50 text-red-600 rounded-xl text-sm"
            >
              {{ error }}
            </div>

            <!-- Email -->
            <div>
              <label class="block text-sm font-medium mb-2">Email</label>
              <input
                v-model="form.email"
                type="email"
                class="input"
                placeholder="your@email.com"
                required
              >
            </div>

            <!-- Password -->
            <div>
              <label class="block text-sm font-medium mb-2">Пароль</label>
              <input
                v-model="form.password"
                type="password"
                class="input"
                placeholder="••••••••"
                required
              >
            </div>

            <!-- Forgot password -->
            <div class="text-right">
              <NuxtLink
                to="/auth/forgot-password"
                class="text-sm text-primary-500 hover:underline"
              >
                Забыли пароль?
              </NuxtLink>
            </div>

            <!-- Submit -->
            <button
              type="submit"
              class="btn-primary w-full"
              :disabled="isSubmitting"
            >
              <template v-if="isSubmitting">
                Вход...
              </template>
              <template v-else>
                Войти
              </template>
            </button>
          </form>

          <div class="mt-6 text-center text-sm text-neutral-600">
            Нет аккаунта?
            <NuxtLink
              to="/auth/register"
              class="text-primary-500 hover:underline font-medium"
            >
              Зарегистрироваться
            </NuxtLink>
          </div>

          <!-- Wholesale hint -->
          <div class="mt-6 p-4 bg-accent-50 rounded-xl text-sm text-center">
            <span class="font-medium text-accent-700">Оптовый клиент?</span>
            <NuxtLink to="/wholesale" class="text-accent-600 hover:underline ml-1">
              Узнайте о специальных условиях →
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>


