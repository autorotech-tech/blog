'use client'

export type ApiKeyType = 'gemini' | 'glm'

export interface ApiKey {
  id: string
  type: ApiKeyType
  key: string
  name?: string
  isActive: boolean
  lastUsed?: string
  createdAt: string
}

const STORAGE_KEY = 'autoro_api_keys'

export function getApiKeys(type?: ApiKeyType): ApiKey[] {
  if (typeof window === 'undefined') return []
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return []
    
    const keys: ApiKey[] = JSON.parse(stored)
    return type ? keys.filter(k => k.type === type && k.isActive) : keys
  } catch {
    return []
  }
}

export function saveApiKey(apiKey: Omit<ApiKey, 'id' | 'createdAt'>): ApiKey {
  const keys = getApiKeys()
  const newKey: ApiKey = {
    ...apiKey,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  }
  
  const updated = [...keys, newKey]
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  
  return newKey
}

export function updateApiKey(id: string, updates: Partial<ApiKey>): void {
  const keys = getApiKeys()
  const updated = keys.map(k => k.id === id ? { ...k, ...updates } : k)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
}

export function deleteApiKey(id: string): void {
  const keys = getApiKeys()
  const updated = keys.filter(k => k.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
}

export async function getApiKeyWithFallback(
  type: ApiKeyType,
  onError?: (error: Error) => void
): Promise<string | null> {
  const keys = getApiKeys(type)
  
  if (keys.length === 0) {
    return null
  }

  // Try each key in order
  for (const apiKey of keys) {
    try {
      // Test the key (you can customize this based on your needs)
      return apiKey.key
    } catch (error: any) {
      if (onError) {
        onError(error)
      }
      // Continue to next key
      continue
    }
  }

  return null
}

export async function useApiKey<T>(
  type: ApiKeyType,
  fn: (key: string) => Promise<T>
): Promise<T> {
  const keys = getApiKeys(type)
  
  if (keys.length === 0) {
    throw new Error(`Нет доступных ключей для ${type}`)
  }

  const errors: Error[] = []

  // Try each key in order
  for (const apiKey of keys) {
    try {
      const result = await fn(apiKey.key)
      
      // Update last used
      updateApiKey(apiKey.id, { lastUsed: new Date().toISOString() })
      
      return result
    } catch (error: any) {
      errors.push(error)
      
      // If this is not a key-related error, throw immediately
      if (error.message && !error.message.includes('API key') && !error.message.includes('401') && !error.message.includes('403')) {
        throw error
      }
      
      // Continue to next key
      continue
    }
  }

  // All keys failed
  throw new Error(`Все ключи ${type} недоступны: ${errors.map(e => e.message).join(', ')}`)
}
