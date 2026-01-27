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
      return { isAdmin: false }
    }

    if (user.email !== 'autoro.tech@gmail.com') {
      return { isAdmin: false }
    }

    return { isAdmin: true, userId: user.id }
  } catch (error) {
    console.error('Error checking admin:', error)
    return { isAdmin: false }
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders
  })
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const adminCheck = await isAdmin(request)
    if (!adminCheck.isAdmin) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401, headers: corsHeaders }
      )
    }

    const supabase = createClientWithToken(
      request.headers.get('authorization')!.substring(7).trim()
    )

    const { id } = await params
    const { data: post, error } = await supabase
      .from('blog_posts')
      .select(`
        *,
        blog_post_translations (
          id,
          language,
          title,
          content,
          excerpt,
          meta_title,
          meta_description
        )
      `)
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching post:', error)
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404, headers: corsHeaders }
      )
    }

    // Преобразуем locale в language для совместимости с фронтендом
    if (post.blog_post_translations) {
      post.blog_post_translations = post.blog_post_translations.map((trans: any) => ({
        ...trans,
        language: trans.language,
      }))
    }

    return NextResponse.json(
      { post },
      { headers: corsHeaders }
    )
  } catch (error: any) {
    console.error('Error in GET /api/admin/posts/[id]:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500, headers: corsHeaders }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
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
      status,
      featured_image_url,
      audio_url,
      seo_keywords = [],
      translations = [],
    } = body

    const supabase = createClientWithToken(
      request.headers.get('authorization')!.substring(7).trim()
    )

    // Обновляем пост
    const updateData: any = {}
    if (slug !== undefined) updateData.slug = slug
    if (status !== undefined) {
      updateData.status = status
      if (status === 'published' && !body.published_at) {
        updateData.published_at = new Date().toISOString()
      }
    }
    if (featured_image_url !== undefined) updateData.featured_image_url = featured_image_url
    if (audio_url !== undefined) updateData.audio_url = audio_url
    if (seo_keywords !== undefined) updateData.seo_keywords = seo_keywords

    const { data: post, error: postError } = await supabase
      .from('blog_posts')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (postError) {
      console.error('Error updating post:', postError)
      return NextResponse.json(
        { error: 'Failed to update post' },
        { status: 500, headers: corsHeaders }
      )
    }

    // Обновляем переводы
    if (translations && translations.length > 0) {
      for (const trans of translations) {
        const { error: transError } = await supabase
          .from('blog_post_translations')
          .upsert({
            post_id: id,
            language: trans.locale || trans.language, // Поддержка обоих полей
            title: trans.title || '',
            content: trans.content || '',
            excerpt: trans.excerpt || '',
            meta_title: trans.meta_title || '',
            meta_description: trans.meta_description || '',
          }, {
            onConflict: 'post_id,language'
          })

        if (transError) {
          console.error('Error updating translation:', transError)
        }
      }
    }

    // Получаем обновленный пост
    const { data: fullPost, error: fetchError } = await supabase
      .from('blog_posts')
      .select(`
        *,
        blog_post_translations (
          id,
          language,
          title,
          content,
          excerpt,
          meta_title,
          meta_description
        )
      `)
      .eq('id', id)
      .single()

    if (fetchError) {
      console.error('Error fetching updated post:', fetchError)
    }

    // Преобразуем locale в language
    if (fullPost?.blog_post_translations) {
      fullPost.blog_post_translations = fullPost.blog_post_translations.map((trans: any) => ({
        ...trans,
        language: trans.language,
      }))
    }

    return NextResponse.json(
      { post: fullPost || post },
      { headers: corsHeaders }
    )
  } catch (error: any) {
    console.error('Error in PUT /api/admin/posts/[id]:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500, headers: corsHeaders }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const adminCheck = await isAdmin(request)
    if (!adminCheck.isAdmin) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401, headers: corsHeaders }
      )
    }

    const supabase = createClientWithToken(
      request.headers.get('authorization')!.substring(7).trim()
    )

    // Удаляем переводы сначала (из-за foreign key)
    await supabase
      .from('blog_post_translations')
      .delete()
      .eq('post_id', id)

    // Удаляем пост
    const { error } = await supabase
      .from('blog_posts')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting post:', error)
      return NextResponse.json(
        { error: 'Failed to delete post' },
        { status: 500, headers: corsHeaders }
      )
    }

    return NextResponse.json(
      { success: true },
      { headers: corsHeaders }
    )
  } catch (error: any) {
    console.error('Error in DELETE /api/admin/posts/[id]:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500, headers: corsHeaders }
    )
  }
}

