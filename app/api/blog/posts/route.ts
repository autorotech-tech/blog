/**
 * Public API: List published blog posts (no auth required)
 * Used by static blog.html and other consumers
 */
import { supabaseRest } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const locale = searchParams.get('locale') || 'en'

    const queryParams: Record<string, string> = {
      status: 'eq.published',
      select: '*,blog_post_translations(id,title,excerpt,language)',
      order: 'published_at.desc',
      limit: '50',
    }

    const postsData = await supabaseRest('blog_posts', { query: queryParams })
    const posts = Array.isArray(postsData) ? postsData : []

    const normalized = posts
      .filter((p: any) => {
        const translations = p.blog_post_translations || []
        return translations.some((t: any) => t.language?.toLowerCase() === locale.toLowerCase())
      })
      .map((post: any) => {
        const t = (post.blog_post_translations || []).find(
          (x: any) => x.language?.toLowerCase() === locale.toLowerCase()
        ) || post.blog_post_translations?.[0] || {}
        return {
          id: post.id,
          slug: post.slug,
          title: t.title || 'Untitled',
          excerpt: t.excerpt || '',
          meta_description: t.meta_description,
          featured_image_url: post.featured_image_url,
          published_at: post.published_at,
          created_at: post.created_at,
        }
      })

    return NextResponse.json(normalized)
  } catch (error: any) {
    console.error('[GET /api/blog/posts]', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch posts' },
      { status: 500 }
    )
  }
}
