import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'

/**
 * Create a Supabase client for server-side operations using cookies
 * Used in API routes where session comes from cookies
 */
export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          try {
            cookieStore.set(name, value, options)
          } catch {
            // The `set` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
        remove(name: string, options: CookieOptions) {
          try {
            cookieStore.set(name, '', { ...options, maxAge: 0 })
          } catch {
            // The `remove` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  )
}

/**
 * Direct REST API client for self-hosted Supabase through Kong
 * Uses apikey header instead of JWT (works with service_role_key)
 * This is the recommended approach for self-hosted Supabase
 */
export async function supabaseRest(path: string, options: {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  query?: Record<string, string>
  body?: any
  headers?: Record<string, string>
} = {}) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY

  if (!supabaseUrl || !anonKey) {
    throw new Error('Missing Supabase environment variables (URL or ANON_KEY)')
  }

  const { method = 'GET', query, body, headers = {} } = options
  
  const url = new URL(`${supabaseUrl.replace(/\/$/, '')}/rest/v1/${path}`)
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      url.searchParams.set(k, String(v))
    }
  }

  const fetchHeaders = {
    apikey: anonKey,
    'Content-Type': 'application/json',
    'Prefer': 'return=representation',
    ...headers,
  }

  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/3e7ab34f-4472-4c4f-892b-356eb591696f',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'server.ts:69',message:'supabaseRest request',data:{url:url.toString(),method,hasQuery:!!query},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
  // #endregion

  // Debug: log headers (without sensitive key)
  console.log('[supabaseRest] Request:', method, url.pathname, 'Headers keys:', Object.keys(fetchHeaders))
  
  const res = await fetch(url, {
    method,
    headers: fetchHeaders,
    body: body ? JSON.stringify(body) : undefined,
  })
  
  console.log('[supabaseRest] Response status:', res.status, res.statusText)

  const text = await res.text()
  
  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/3e7ab34f-4472-4c4f-892b-356eb591696f',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'server.ts:76',message:'supabaseRest response',data:{status:res.status,statusText:res.statusText,textLength:text.length,textPreview:text.substring(0,200)},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
  // #endregion
  
  if (!res.ok) {
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/3e7ab34f-4472-4c4f-892b-356eb591696f',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'server.ts:79',message:'supabaseRest error',data:{status:res.status,text},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
    // #endregion
    throw new Error(`Supabase ${method} ${url.pathname} failed: ${res.status} ${text}`)
  }

  const result = text ? JSON.parse(text) : null
  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/3e7ab34f-4472-4c4f-892b-356eb591696f',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'server.ts:87',message:'supabaseRest success',data:{resultType:Array.isArray(result)?'array':'object',resultLength:Array.isArray(result)?result.length:0},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
  // #endregion
  return result
}

/**
 * Create a Supabase client with service role key (bypasses RLS)
 * For self-hosted Supabase, we use REST API directly
 * This wrapper provides backwards compatibility
 * @deprecated Use supabaseRest() directly for better control
 */
export function createServiceRoleClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY

  if (!supabaseUrl || !anonKey) {
    throw new Error('Missing Supabase environment variables (URL or ANON_KEY)')
  }

  // Return a mock client that uses supabaseRest internally
  // This maintains API compatibility while using REST directly
  return {
    from: (table: string) => ({
      select: (columns?: string) => ({
        eq: (column: string, value: any) => ({
          single: async () => {
            const query: Record<string, string> = {}
            query[`${column}`] = `eq.${value}`
            if (columns) query.select = columns
            try {
              const data = await supabaseRest(table, { query })
              return { data: Array.isArray(data) ? data[0] : data, error: null }
            } catch (error: any) {
              return { data: null, error }
            }
          },
          maybeSingle: async () => {
            const query: Record<string, string> = {}
            query[`${column}`] = `eq.${value}`
            if (columns) query.select = columns
            try {
              const data = await supabaseRest(table, { query })
              if (!data || (Array.isArray(data) && data.length === 0)) {
                return { data: null, error: null }
              }
              return { data: Array.isArray(data) ? data[0] : data, error: null }
            } catch (error: any) {
              if (error.message.includes('404') || error.message.includes('failed: 406')) {
                return { data: null, error: null }
              }
              return { data: null, error }
            }
          },
          range: async (from: number, to: number) => {
            const query: Record<string, string> = {}
            query[`${column}`] = `eq.${value}`
            if (columns) query.select = columns
            query.limit = String(to - from + 1)
            query.offset = String(from)
            try {
              const data = await supabaseRest(table, { query })
              return { data: Array.isArray(data) ? data : [data], error: null }
            } catch (error: any) {
              return { data: null, error }
            }
          },
        }),
        order: (column: string, options?: { ascending?: boolean }) => ({
          range: async (from: number, to: number) => {
            const query: Record<string, string> = {}
            if (columns) query.select = columns
            query.order = `${column}.${options?.ascending === false ? 'desc' : 'asc'}`
            query.limit = String(to - from + 1)
            query.offset = String(from)
            try {
              const data = await supabaseRest(table, { query })
              return { data: Array.isArray(data) ? data : [data], error: null }
            } catch (error: any) {
              return { data: null, error }
            }
          },
        }),
        range: async (from: number, to: number) => {
          const query: Record<string, string> = {}
          if (columns) query.select = columns
          query.limit = String(to - from + 1)
          query.offset = String(from)
          try {
            const data = await supabaseRest(table, { query })
            return { data: Array.isArray(data) ? data : [data], error: null }
          } catch (error: any) {
            return { data: null, error }
          }
        },
      }),
    }),
  } as any
}

