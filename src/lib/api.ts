const BASE = '/api/v1'
const UNREACHABLE = 'সার্ভারের সঙ্গে যোগাযোগ করা যাচ্ছে না। কিছুক্ষণ পর আবার চেষ্টা করুন।'

type FieldErrors = Record<string, string>

/** Carries the API's own Bangla message, ready to show. */
export class ApiError extends Error {
  readonly status: number
  readonly fields: FieldErrors

  constructor(status: number, message: string, fields: FieldErrors = {}) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

interface ErrorBody {
  message?: unknown
  errors?: Record<string, string[]>
}

function isErrorBody(body: unknown): body is ErrorBody {
  return typeof body === 'object' && body !== null
}

function toApiError(status: number, body: unknown): ApiError {
  // A 5xx message may be a technical one in English.
  if (!isErrorBody(body) || typeof body.message !== 'string' || (status >= 500 && status !== 503)) {
    return new ApiError(status, UNREACHABLE)
  }
  const fields = Object.entries(body.errors ?? {}).map(([field, messages]) => [field, messages[0]])
  return new ApiError(status, body.message, Object.fromEntries(fields))
}

function csrfToken(): string {
  const cookie = document.cookie.split('; ').find((part) => part.startsWith('XSRF-TOKEN='))
  return cookie ? decodeURIComponent(cookie.slice('XSRF-TOKEN='.length)) : ''
}

async function request<T>(method: string, path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  let response: Response
  try {
    response = await fetch(BASE + path, {
      method,
      signal,
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'X-XSRF-TOKEN': csrfToken() },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new ApiError(0, UNREACHABLE)
  }

  const content: unknown = response.status === 204 ? undefined : await response.json().catch(() => null)
  if (!response.ok) throw toApiError(response.status, content)
  return content as T
}

export const api = {
  get: <T>(path: string, signal?: AbortSignal) => request<T>('GET', path, undefined, signal),
  post: <T>(path: string, body: unknown = {}) => request<T>('POST', path, body),
}

export function asApiError(error: unknown): ApiError {
  return error instanceof ApiError ? error : new ApiError(0, UNREACHABLE)
}
