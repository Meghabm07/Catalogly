import { z } from 'zod'

const DEFAULT_API_BASE_URL = '/api'

export class ApiError extends Error {
  readonly status: number | undefined

  constructor(
    message: string,
    status: number | undefined,
    options?: ErrorOptions,
  ) {
    super(message, options)
    this.name = 'ApiError'
    this.status = status
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function getErrorMessage(payload: unknown): string | undefined {
  if (!isRecord(payload) || !isRecord(payload.error)) {
    return undefined
  }

  return typeof payload.error.message === 'string'
    ? payload.error.message
    : undefined
}

export function createApiClient(
  baseUrl = import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL,
  fetcher: typeof fetch = fetch,
) {
  let base: URL
  try {
    const origin =
      typeof window === 'undefined'
        ? 'http://localhost'
        : window.location.origin
    base = new URL(`${baseUrl.replace(/\/+$/, '')}/`, origin)
  } catch (error) {
    throw new ApiError('VITE_API_BASE_URL must be a valid URL', undefined, {
      cause: error,
    })
  }

  if (base.protocol !== 'http:' && base.protocol !== 'https:') {
    throw new ApiError('VITE_API_BASE_URL must use HTTP or HTTPS', undefined)
  }

  async function request<T>(
    path: string,
    schema: z.ZodType<T>,
    init?: RequestInit,
  ): Promise<T> {
    const url = new URL(path, base)
    const headers = new Headers(init?.headers)
    headers.set('Accept', 'application/json')
    let response: Response

    try {
      response = await fetcher(url, { ...init, headers })
    } catch (error) {
      const details =
        error instanceof Error
          ? `: ${error.message}`
          : ' due to a network error'
      throw new ApiError(
        `Could not reach the catalogue API${details}`,
        undefined,
        { cause: error },
      )
    }

    let payload: unknown
    try {
      payload = await response.json()
    } catch {
      const message = response.ok
        ? 'The catalogue API returned invalid JSON'
        : `The catalogue API request failed with status ${response.status}`
      throw new ApiError(message, response.status)
    }

    if (!response.ok) {
      throw new ApiError(
        getErrorMessage(payload) ??
          `The catalogue API request failed with status ${response.status}`,
        response.status,
      )
    }

    const result = schema.safeParse(payload)
    if (!result.success) {
      throw new ApiError(
        'The catalogue API returned data in an unexpected format',
        response.status,
      )
    }

    return result.data
  }

  return {
    get<T>(path: string, schema: z.ZodType<T>): Promise<T> {
      return request(path, schema)
    },
    post<T>(path: string, body: unknown, schema: z.ZodType<T>): Promise<T> {
      return request(path, schema, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
    },
  }
}

export const apiClient = createApiClient()
