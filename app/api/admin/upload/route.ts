import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createClientWithToken } from '@/lib/supabase/api-client'
import { createClient as createServerClient } from '@/lib/supabase/server'
import { getCorsHeaders } from '@/lib/cors'

const ADMIN_EMAIL = 'autoro.tech@gmail.com'
const MAX_FILE_SIZE = 50 * 1024 * 1024 // 50MB
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']
const ALLOWED_AUDIO_TYPES = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/webm', 'audio/aac', 'audio/m4a', 'audio/x-m4a', 'audio/mp4', 'video/mp4']

async function isAdmin(request: NextRequest): Promise<{ isAdmin: boolean; userId?: string }> {
  try {
    const cookieHeader = request.headers.get('cookie')
    console.log('isAdmin - Cookie header present:', !!cookieHeader)
    console.log('isAdmin - Cookie header value:', cookieHeader ? cookieHeader.substring(0, 200) + '...' : 'null')

    if (cookieHeader) {
      // 1. Проверка custom cookie sb-access-token (Hybrid Auth - Primary for Multipart)
      const cookies = cookieHeader.split(';').map(c => c.trim())
      console.log('isAdmin - Parsed cookies count:', cookies.length)
      const accessTokenCookie = cookies.find(c => c.startsWith('sb-access-token='))
      console.log('isAdmin - sb-access-token cookie found:', !!accessTokenCookie)

      if (accessTokenCookie) {
        // Safe extraction of token value (handles multiple = in value)
        const token = accessTokenCookie.slice(accessTokenCookie.indexOf('=') + 1).trim()
        console.log('isAdmin - Token extracted, length:', token ? token.length : 0)
        console.log('isAdmin - Token parts count:', token ? token.split('.').length : 0)
        if (token && token.split('.').length === 3) {
          try {
            console.log('Validating via custom cookie sb-access-token...')
            const supabase = createClientWithToken(token)
            const { data: { user }, error } = await supabase.auth.getUser()

            console.log('isAdmin - getUser result:', { hasUser: !!user, userEmail: user?.email, error: error?.message })
            if (!error && user && user.email === ADMIN_EMAIL) {
              console.log('Custom cookie validation successful')
              return { isAdmin: true, userId: user.id }
            } else {
              console.log('isAdmin - Validation failed:', { error: error?.message, userEmail: user?.email, expectedEmail: ADMIN_EMAIL })
            }
          } catch (tokenError) {
            console.log('Custom cookie token validation failed:', tokenError)
          }
        } else {
          console.log('isAdmin - Token format invalid, parts:', token ? token.split('.').length : 0)
        }
      }

      // 2. Проверка Supabase SSR cookies (Existing method)
      try {
        const supabase = await createServerClient()
        const { data: { user }, error } = await supabase.auth.getUser()

        if (!error && user && user.email === ADMIN_EMAIL) {
          return { isAdmin: true, userId: user.id }
        }
      } catch (cookieError) {
        console.log('Supabase SSR cookie auth failed, trying Authorization header')
      }
    }

    // 3. Fallback на Authorization header (Existing method)
    const authHeader = request.headers.get('authorization')

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7).trim()
      if (token && token.split('.').length === 3) {
        const supabase = createClientWithToken(token)
        const { data: { user }, error } = await supabase.auth.getUser()

        if (!error && user && user.email === ADMIN_EMAIL) {
          return { isAdmin: true, userId: user.id }
        }
      }
    }

    return { isAdmin: false }
  } catch (error) {
    console.error('Error checking admin:', error)
    return { isAdmin: false }
  }
}

export async function OPTIONS(request: NextRequest) {
  const origin = request.headers.get('origin')
  const corsHeaders = getCorsHeaders(origin)
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders,
  })
}

export async function POST(request: NextRequest) {
  // Debug logging
  const authHeader = request.headers.get('authorization')
  console.log('Upload POST - Authorization header:', authHeader ? 'Present' : 'Missing')
  console.log('Upload POST - All headers:', Object.fromEntries(request.headers.entries()))

  const adminCheck = await isAdmin(request)
  if (!adminCheck.isAdmin) {
    console.log('Upload POST - Admin check failed, authHeader was:', authHeader)
    const origin = request.headers.get('origin')
    const corsHeaders = getCorsHeaders(origin)
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401, headers: corsHeaders }
    )
  }

  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      const origin = request.headers.get('origin')
      const corsHeaders = getCorsHeaders(origin)
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400, headers: corsHeaders }
      )
    }

    if (file.size > MAX_FILE_SIZE) {
      const origin = request.headers.get('origin')
      const corsHeaders = getCorsHeaders(origin)
      return NextResponse.json(
        { error: `File size exceeds maximum allowed size of ${MAX_FILE_SIZE / 1024 / 1024}MB` },
        { status: 400, headers: corsHeaders }
      )
    }

    const fileType = file.type
    let bucket = 'blog-media'
    let fileCategory = 'media'

    if (ALLOWED_IMAGE_TYPES.includes(fileType)) {
      bucket = 'blog-images'
      fileCategory = 'image'
    } else if (ALLOWED_AUDIO_TYPES.includes(fileType)) {
      bucket = 'blog-audio'
      fileCategory = 'audio'
    } else {
      const origin = request.headers.get('origin')
      const corsHeaders = getCorsHeaders(origin)
      return NextResponse.json(
        { error: `File type ${fileType} is not allowed. Allowed types: images (${ALLOWED_IMAGE_TYPES.join(', ')}) or audio (${ALLOWED_AUDIO_TYPES.join(', ')})` },
        { status: 400, headers: corsHeaders }
      )
    }

    const timestamp = Date.now()
    const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const filePath = `${fileCategory}/${timestamp}_${sanitizedFileName}`

    // Use service role client for upload to bypass RLS, but verify user is admin first
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !supabaseServiceKey) {
      const origin = request.headers.get('origin')
      const corsHeaders = getCorsHeaders(origin)
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500, headers: corsHeaders }
      )
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(filePath, file, {
        contentType: fileType,
        upsert: false,
      })

    if (uploadError) {
      console.error('Upload error:', uploadError)
      const origin = request.headers.get('origin')
      const corsHeaders = getCorsHeaders(origin)
      return NextResponse.json(
        { error: `Upload failed: ${uploadError.message}` },
        { status: 500, headers: corsHeaders }
      )
    }

    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(filePath)

    const origin = request.headers.get('origin')
    const corsHeaders = getCorsHeaders(origin)

    return NextResponse.json(
      {
        url: publicUrl,
        path: filePath,
        bucket: bucket,
        type: fileCategory,
        size: file.size,
        filename: file.name,
      },
      { status: 200, headers: corsHeaders }
    )
  } catch (error: any) {
    console.error('Upload error:', error)
    const origin = request.headers.get('origin')
    const corsHeaders = getCorsHeaders(origin)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500, headers: corsHeaders }
    )
  }
}


export async function DELETE(request: NextRequest) {
  const adminCheck = await isAdmin(request)
  if (!adminCheck.isAdmin) {
    const origin = request.headers.get('origin')
    const corsHeaders = getCorsHeaders(origin)
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401, headers: corsHeaders }
    )
  }

  try {
    const body = await request.json()
    const { path, bucket } = body

    if (!path || !bucket) {
      const origin = request.headers.get('origin')
      const corsHeaders = getCorsHeaders(origin)
      return NextResponse.json(
        { error: 'Missing path or bucket' },
        { status: 400, headers: corsHeaders }
      )
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !supabaseServiceKey) {
      const origin = request.headers.get('origin')
      const corsHeaders = getCorsHeaders(origin)
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500, headers: corsHeaders }
      )
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })

    const { error } = await supabase.storage
      .from(bucket)
      .remove([path])

    if (error) {
      console.error('Delete error:', error)
      const origin = request.headers.get('origin')
      const corsHeaders = getCorsHeaders(origin)
      return NextResponse.json(
        { error: `Delete failed: ${error.message}` },
        { status: 500, headers: corsHeaders }
      )
    }

    const origin = request.headers.get('origin')
    const corsHeaders = getCorsHeaders(origin)

    return NextResponse.json(
      { success: true },
      { status: 200, headers: corsHeaders }
    )
  } catch (error: any) {
    console.error('Delete error:', error)
    const origin = request.headers.get('origin')
    const corsHeaders = getCorsHeaders(origin)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500, headers: corsHeaders }
    )
  }
}
