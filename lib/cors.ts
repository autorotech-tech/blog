/**
 * CORS configuration for blog API
 */

export const ALLOWED_ORIGINS = [
  'https://swoop.autoro.tech',
  'https://autoro.tech',
  'https://cdn.autoro.tech',
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:3000',
]

export function getCorsHeaders(origin?: string | null) {
  const headers: Record<string, string> = {
    // 'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    // 'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    // 'Access-Control-Max-Age': '86400',
  }

  // if (origin && ALLOWED_ORIGINS.includes(origin)) {
  //   headers['Access-Control-Allow-Origin'] = origin
  //   headers['Access-Control-Allow-Credentials'] = 'true'
  // } else {
  //   // For development flexibility, allow all origins if not in list
  //   headers['Access-Control-Allow-Origin'] = origin || '*'
  // }

  return headers
}

export const corsHeaders = getCorsHeaders()

