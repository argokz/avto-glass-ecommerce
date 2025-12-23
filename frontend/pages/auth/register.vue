<script setup lang="ts">
definePageMeta({
  layout: 'default',
})

useHead({
  title: 'Регистрация',
})

const authStore = useAuthStore()
const router = useRouter()

const form = reactive({
  email: '',
  password: '',
  passwordConfirm: '',
  firstName: '',
  lastName: '',
  phone: '',
})

const error = ref('')
const isSubmitting = ref(false)

const handleSubmit = async () => {
  error.value = ''

  // Валидация
  if (form.password !== form.passwordConfirm) {
    error.value = 'Пароли не совпадают'
    return
  }

  if (form.password.length < 6) {
    error.value = 'Пароль должен быть не менее 6 символов'
    return
  }

  isSubmitting.value = true

  const result = await authStore.register({
    email: form.email,
    password: form.password,
    firstName: form.firstName,
    lastName: form.lastName,
    phone: form.phone,
  })

  if (result.success) {
    router.push('/account')
  } else {
    error.value = result.error || 'Ошибка регистрации'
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
            <h1 class="text-2xl font-bold mb-2">Регистрация</h1>
            <p class="text-neutral-600">
              Создайте аккаунт для отслеживания заказов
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

            <!-- Name -->
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium mb-2">Имя</label>
                <input
                  v-model="form.firstName"
                  type="text"
                  class="input"
                  placeholder="Иван"
                  required
                >
              </div>
              <div>
                <label class="block text-sm font-medium mb-2">Фамилия</label>
                <input
                  v-model="form.lastName"
                  type="text"
                  class="input"
                  placeholder="Иванов"
                  required
                >
              </div>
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

            <!-- Phone -->
            <div>
              <label class="block text-sm font-medium mb-2">Телефон</label>
              <input
                v-model="form.phone"
                type="tel"
                class="input"
                placeholder="+7 (700) 123-45-67"
              >
            </div>

            <!-- Password -->
            <div>
              <label class="block text-sm font-medium mb-2">Пароль</label>
              <input
                v-model="form.password"
                type="password"
                class="input"
                placeholder="Минимум 6 символов"
                required
              >
            </div>

            <!-- Password Confirm -->
            <div>
              <label class="block text-sm font-medium mb-2">Подтвердите пароль</label>
              <input
                v-model="form.passwordConfirm"
                type="password"
                class="input"
                placeholder="Повторите пароль"
                required
              >
            </div>

            <!-- Submit -->
            <button
              type="submit"
              class="btn-primary w-full"
              :disabled="isSubmitting"
            >
              <template v-if="isSubmitting">
                Регистрация...
              </template>
              <template v-else>
                Зарегистрироваться
              </template>
            </button>

            <!-- Terms -->
            <p class="text-xs text-neutral-500 text-center">
              Нажимая кнопку, вы соглашаетесь с
              <NuxtLink to="/terms" class="underline">условиями использования</NuxtLink>
              и
              <NuxtLink to="/privacy" class="underline">политикой конфиденциальности</NuxtLink>
            </p>
          </form>

          <div class="mt-6 text-center text-sm text-neutral-600">
            Уже есть аккаунт?
            <NuxtLink
              to="/auth/login"
              class="text-primary-500 hover:underline font-medium"
            >
              Войти
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>


