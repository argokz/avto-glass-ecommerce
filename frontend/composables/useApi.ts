/**
 * Composable для работы с API
 */
export const useApi = () => {
  const config = useRuntimeConfig()
  const authStore = useAuthStore()

  const $api = $fetch.create({
    baseURL: config.public.apiBase,
    
    onRequest({ options }) {
      // Добавляем заголовки
      options.headers = {
        ...options.headers,
        'Content-Type': 'application/json',
      }

      // Добавляем токен авторизации
      if (authStore.token) {
        (options.headers as Record<string, string>)['Authorization'] = `Bearer ${authStore.token}`
      }
    },

    onResponseError({ response }) {
      // Обработка ошибок авторизации
      if (response.status === 401) {
        authStore.logout()
      }
    },
  })

  /**
   * GET запрос
   */
  const get = <T>(url: string, params?: Record<string, any>) => {
    return $api<T>(url, {
      method: 'GET',
      params,
    })
  }

  /**
   * POST запрос
   */
  const post = <T>(url: string, body?: any) => {
    return $api<T>(url, {
      method: 'POST',
      body,
    })
  }

  /**
   * PUT запрос
   */
  const put = <T>(url: string, body?: any) => {
    return $api<T>(url, {
      method: 'PUT',
      body,
    })
  }

  /**
   * DELETE запрос
   */
  const del = <T>(url: string) => {
    return $api<T>(url, {
      method: 'DELETE',
    })
  }

  return {
    $api,
    get,
    post,
    put,
    del,
  }
}


