import { NextRequest, NextResponse } from 'next/server'
import { createClientWithToken } from '@/lib/supabase/api-client'
import { corsHeaders } from '@/lib/cors'

async function isAdmin(request: NextRequest): Promise<{ isAdmin: boolean; userId?: string }> {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return { isAdmin: false }
    }

    const token = authHeader.substring(7).trim()
    if (!token || token.split('.').length !== 3) {
      return { isAdmin: false }
    }

    const supabase = createClientWithToken(token)
    const { data: { user }, error } = await supabase.auth.getUser()

    if (error || !user) {
      console.error('[isAdmin] Error getting user:', error?.message || 'No user found')
      return { isAdmin: false }
    }

    if (user.email !== 'autoro.tech@gmail.com') {
      console.error('[isAdmin] Email mismatch:', user.email)
      return { isAdmin: false }
    }

    return { isAdmin: true, userId: user.id }
  } catch (error: any) {
    console.error('[isAdmin] Exception:', error?.message || error)
    return { isAdmin: false }
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders
  })
}

export async function GET(request: NextRequest) {
  try {
    const adminCheck = await isAdmin(request)
    if (!adminCheck.isAdmin) {
      console.error('[GET /api/admin/posts] Unauthorized - adminCheck:', { isAdmin: adminCheck.isAdmin })
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401, headers: corsHeaders }
      )
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = parseInt(searchParams.get('limit') || '20', 10)
    const status = searchParams.get('status') // 'draft', 'published', или null (все)
    
    console.log('[GET /api/admin/posts] Request params:', { page, limit, status })

    const supabase = createClientWithToken(
      request.headers.get('authorization')!.substring(7).trim()
    )

    // Базовый запрос для подсчета
    let countQuery = supabase
      .from('blog_posts')
      .select('*', { count: 'exact', head: true })

    // Базовый запрос для данных
    let dataQuery = supabase
      .from('blog_posts')
      .select(`
        *,
        blog_post_translations (
          id,
          language,
          title,
          excerpt,
          meta_title,
          meta_description
        )
      `)
      .order('created_at', { ascending: false })
      .range((page - 1) * limit, page * limit - 1)

    // Применяем фильтр по статусу только если указан и не 'all'
    if (status && status !== 'all' && (status === 'draft' || status === 'published')) {
      countQuery = countQuery.eq('status', status)
      dataQuery = dataQuery.eq('status', status)
    }

    // Выполняем запросы
    const [countResult, dataResult] = await Promise.all([
      countQuery,
      dataQuery,
    ])

    if (countResult.error) {
      console.error('Error counting posts:', countResult.error)
      return NextResponse.json(
        { error: 'Failed to count posts' },
        { status: 500, headers: corsHeaders }
      )
    }

    if (dataResult.error) {
      console.error('Error fetching posts:', dataResult.error)
      return NextResponse.json(
        { error: 'Failed to fetch posts' },
        { status: 500, headers: corsHeaders }
      )
    }

    const total = countResult.count || 0
    const totalPages = Math.ceil(total / limit)
    const postsData = dataResult.data || []
    
    console.log('[GET /api/admin/posts] Query results:', { 
      total, 
      totalPages, 
      postsCount: postsData.length,
      statusFilter: status,
      firstPostId: postsData[0]?.id || null
    })

    // Преобразуем locale в language для совместимости с фронтендом
    const posts = (dataResult.data || []).map((post: any) => ({
      ...post,
      blog_post_translations: (post.blog_post_translations || []).map((trans: any) => ({
        ...trans,
        language: trans.language, // Correct column is language
      })),
    }))

    return NextResponse.json(
      {
        posts,
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
      },
      { headers: corsHeaders }
    )
  } catch (error: any) {
    console.error('Error in GET /api/admin/posts:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500, headers: corsHeaders }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const adminCheck = await isAdmin(request)
    if (!adminCheck.isAdmin || !adminCheck.userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401, headers: corsHeaders }
      )
    }

    const body = await request.json()
    const {
      slug,
      status = 'draft',
      featured_image_url,
      audio_url,
      seo_keywords = [],
      translations = [],
    } = body

    if (!slug) {
      return NextResponse.json(
        { error: 'Slug is required' },
        { status: 400, headers: corsHeaders }
      )
    }

    const supabase = createClientWithToken(
      request.headers.get('authorization')!.substring(7).trim()
    )

    // Проверяем уникальность slug
    const { data: existing } = await supabase
      .from('blog_posts')
      .select('id')
      .eq('slug', slug)
      .single()

    if (existing) {
      return NextResponse.json(
        { error: 'Post with this slug already exists' },
        { status: 400, headers: corsHeaders }
      )
    }

    // Создаем пост
    const { data: post, error: postError } = await supabase
      .from('blog_posts')
      .insert({
        slug,
        status,
        featured_image_url,
        audio_url,
        seo_keywords,
        author_id: adminCheck.userId,
        published_at: status === 'published' ? new Date().toISOString() : null,
      })
      .select()
      .single()

    if (postError) {
      console.error('Error creating post:', postError)
      return NextResponse.json(
        { error: 'Failed to create post' },
        { status: 500, headers: corsHeaders }
      )
    }

    // Создаем переводы
    if (translations && translations.length > 0) {
      const translationInserts = translations.map((t: any) => ({
        post_id: post.id,
        language: t.locale || t.language,
        title: t.title || '',
        content: t.content || '',
        excerpt: t.excerpt || '',
        meta_title: t.meta_title || '',
        meta_description: t.meta_description || '',
      }))

      const { error: translationError } = await supabase
        .from('blog_post_translations')
        .insert(translationInserts)

      if (translationError) {
        console.error('Error creating translations:', translationError)
        // Не прерываем выполнение, пост уже создан
      }
    }

    // Получаем полный пост с переводами
    const { data: fullPost, error: fetchError } = await supabase
      .from('blog_posts')
      .select(`
        *,
        blog_post_translations (
          id,
          language,
          title,
          excerpt,
          meta_title,
          meta_description
        )
      `)
      .eq('id', post.id)
      .single()

    if (fetchError) {
      console.error('Error fetching created post:', fetchError)
    }

    return NextResponse.json(
      { post: fullPost || post },
      { status: 201, headers: corsHeaders }
    )
  } catch (error: any) {
    console.error('Error in POST /api/admin/posts:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500, headers: corsHeaders }
    )
  }
}

