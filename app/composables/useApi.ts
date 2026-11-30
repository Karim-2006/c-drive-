import type { ApiError, ApiResponse } from '~/types'

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
  body?: unknown
  query?: Record<string, string | number | boolean | undefined>
  headers?: Record<string, string>
}

/**
 * Centralised API client for the future Rally Coach backend.
 * When `NUXT_PUBLIC_API_BASE_URL` is empty the client never performs a request and
 * callers fall back to fixtures, keeping demo data clearly separated from live data.
 */
export function useApiClient() {
  const config = useRuntimeConfig()
  const baseURL = (config.public.apiBaseUrl as string) || ''
  const isConfigured = Boolean(baseURL)
  const isDemo = !isConfigured

  function endpoint(path: string) {
    const clean = path.startsWith('/') ? path : `/${path}`
    return `${baseURL}${clean}`
  }

  async function request<T>(path: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
    if (!isConfigured) {
      return {
        data: null,
        isDemo: true,
        error: {
          code: 'api_not_configured',
          message: 'The Rally Coach API is not connected in this build.',
          status: 0
        }
      }
    }

    try {
      const data = await $fetch<T>(endpoint(path), {
        method: options.method ?? 'GET',
        body: options.body as Record<string, unknown> | undefined,
        query: options.query,
        headers: options.headers
      })
      return { data, error: null, isDemo: false }
    } catch (err: unknown) {
      const error = err as { statusCode?: number; data?: { message?: string; code?: string } }
      const apiError: ApiError = {
        code: error.data?.code ?? 'request_failed',
        message: error.data?.message ?? 'Something went wrong. Please try again.',
        status: error.statusCode ?? 500
      }
      return { data: null, error: apiError, isDemo: false }
    }
  }

  /** Returns a fixture in demo mode, or performs the real request when configured. */
  async function withFallback<T>(path: string, fixture: T, options: RequestOptions = {}): Promise<ApiResponse<T>> {
    if (!isConfigured) {
      return { data: fixture, error: null, isDemo: true }
    }
    return request<T>(path, options)
  }

  return {
    isConfigured,
    isDemo,
    baseURL,
    endpoint,
    request,
    withFallback,
    get: <T>(path: string, options?: RequestOptions) => request<T>(path, { ...options, method: 'GET' }),
    post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
      request<T>(path, { ...options, method: 'POST', body }),
    patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
      request<T>(path, { ...options, method: 'PATCH', body }),
    del: <T>(path: string, options?: RequestOptions) => request<T>(path, { ...options, method: 'DELETE' })
  }
}
