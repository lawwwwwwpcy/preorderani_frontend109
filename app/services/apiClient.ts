import { getAuthToken } from "./authToken"

type ApiOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE"
  body?: Record<string, unknown>
  authenticated?: boolean
}

export class ApiError extends Error {
  constructor(message: string, readonly statusCode?: number) {
    super(message)
    this.name = "ApiError"
  }
}

function errorMessage(value: unknown): string | undefined {
  if (!isRecord(value)) return undefined
  const data = value.data
  if (isRecord(data)) {
    const message = data.message
    if (typeof message === "string") return message
    if (Array.isArray(message)) return message.filter((item): item is string => typeof item === "string").join(" ")
  }
  return typeof value.message === "string" ? value.message : undefined
}

function errorStatus(value: unknown): number | undefined {
  if (!isRecord(value)) return undefined
  const status = value.statusCode ?? value.status
  return typeof status === "number" ? status : undefined
}

export async function apiRequest<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const config = useRuntimeConfig()
  const headers: Record<string, string> = {}
  const token = options.authenticated === false ? null : getAuthToken()
  if (token) headers.Authorization = `Bearer ${token}`

  try {
    return await $fetch<T>(path, {
      baseURL: config.public.apiBase,
      method: options.method ?? "GET",
      headers,
      body: options.body,
    })
  } catch (error) {
    throw new ApiError(errorMessage(error) ?? "The backend request failed. Please try again.", errorStatus(error))
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}
