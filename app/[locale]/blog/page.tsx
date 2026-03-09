import { supabaseRest } from '@/lib/supabase/server'
import Link from 'next/link'
import * as PostCardModule from '@/components/blog/PostCard'
import { BlogHeader } from '@/components/blog/BlogHeader'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { routing } from '@/i18n/routing'
import type { Locale } from '@/lib/i18n/config'

type Props = {
  params: Promise<{ locale: Locale }>
}

export default async function BlogIndex({ params }: Props) {
  const { locale } = await params
  if (!routing.locales.includes(locale as 'en' | 'ru')) {
    notFound()
  }
  const t = await getTranslations('blog')
  const BlogCard =
    (PostCardModule as any).BlogPostCard || (PostCardModule as any).PostCard

  let posts: any[] = []
  let error = null
  
  try {
    const queryParams: Record<string, string> = {
      'status': 'eq.published',
      'select': '*,blog_post_translations(id,title,excerpt,language)',
      'order': 'published_at.desc',
      'limit': '50'
    }
    
    const postsData = await supabaseRest('blog_posts', { query: queryParams })
    posts = Array.isArray(postsData) ? postsData : []

    // Filter posts with translations for current locale
    if (posts && posts.length > 0) {
      posts = posts.map((post: any) => {
        const filteredTranslations = post.blog_post_translations?.filter(
          (t: any) => t.language?.toLowerCase() === locale.toLowerCase()
        ) || []
        return {
          ...post,
          blog_post_translations: filteredTranslations
        }
      }).filter((post: any) => post.blog_post_translations && post.blog_post_translations.length > 0)
    }
  } catch (err: any) {
    error = err
    console.error('Error fetching posts:', err)
    posts = []
  }

  const displayPosts = posts?.map(post => {
    const t = post.blog_post_translations?.[0] || {}
    return {
      ...post,
      title: t?.title || 'Untitled',
      excerpt: t?.excerpt || '',
    }
  }) || []

  const blogPath = `/${locale}/blog`
  const [featuredPost, ...otherPosts] = displayPosts

  return (
    <div className="blog-page blog-mesh-bg min-h-screen">
      <BlogHeader />
      <main className="blog-layout pt-28 pb-16 md:pt-32 md:pb-20">
        <header className="blog-section relative text-center">
          <p className="blog-accent text-sm font-medium uppercase tracking-widest mb-4 opacity-80">
            {t('eyebrow')}
          </p>
          <h1 className="blog-title gradient-text mb-5 md:mb-6">
            {t('title')}
          </h1>
          <p className="blog-subtitle max-w-2xl mx-auto">
            {t('subtitle')}
          </p>
          <div className="mt-8 flex justify-center gap-2">
            <span className="h-1 w-8 rounded-full bg-[var(--blog-color-accent)]" />
            <span className="h-1 w-4 rounded-full bg-[var(--blog-color-accent)] opacity-50" />
            <span className="h-1 w-2 rounded-full bg-[var(--blog-color-accent)] opacity-30" />
          </div>
        </header>

        {error && (
          <div className="text-center py-10 text-red-600">
            <p>Error loading posts: {error.message}</p>
          </div>
        )}

        {displayPosts.length === 0 && (
          <div className="text-center py-20">
            <div className="max-w-md mx-auto">
              <svg className="mx-auto h-24 w-24 blog-text-muted mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path>
              </svg>
              <h2 className="text-2xl font-semibold text-slate-200 mb-2">{t('noPosts')}</h2>
              <p className="blog-text-muted">{t('checkBack')}</p>
            </div>
          </div>
        )}

        {displayPosts.length > 0 && (
          <section className="blog-section space-y-16">
            {featuredPost && (
              <article className="glass-card blog-featured relative overflow-hidden rounded-2xl">
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/5 via-transparent to-violet-500/10" />
                <div className="relative grid grid-cols-1 lg:grid-cols-5 gap-0">
                  <div className="lg:col-span-3 p-8 md:p-10 lg:p-12 flex flex-col justify-between">
                    <div>
                      <span className="blog-accent-chip inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase">
                        {t('featuredLabel')}
                      </span>
                      <h2 className="blog-title mt-5 text-white text-[clamp(1.75rem,4vw,2.5rem)]">
                        {featuredPost.title || 'Untitled'}
                      </h2>
                      {featuredPost.excerpt && (
                        <p className="blog-subtitle mt-4 text-base md:text-lg text-slate-300 line-clamp-3">
                          {featuredPost.excerpt}
                        </p>
                      )}
                    </div>

                    <div className="mt-8 flex items-center justify-between flex-wrap gap-4">
                      <time className="text-sm blog-text-muted">
                        {new Date(featuredPost.published_at || featuredPost.created_at).toLocaleDateString(
                          locale === 'en' ? 'en-US' : undefined,
                          { year: 'numeric', month: 'long', day: 'numeric' }
                        )}
                      </time>
                      <Link
                        href={`${blogPath}/${featuredPost.slug}`}
                        className="blog-cta inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors"
                      >
                        {t('readMoreLabel')}
                        <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </div>

                  <Link
                    href={`${blogPath}/${featuredPost.slug}`}
                    className="lg:col-span-2 relative h-52 md:h-64 lg:h-full lg:min-h-[280px] block overflow-hidden"
                  >
                    <img
                      src={
                        featuredPost.featured_image_url ||
                        'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=1965&auto=format&fit=crop'
                      }
                      alt={featuredPost.title || 'Featured article image'}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 to-transparent lg:bg-gradient-to-l lg:from-slate-950/60 lg:to-transparent" />
                  </Link>
                </div>
              </article>
            )}

            {otherPosts.length > 0 && (
              <div className="space-y-8">
                <div className="flex items-center gap-4">
                  <h2 className="blog-title text-slate-100 text-xl md:text-2xl font-semibold shrink-0">
                    {t('latestLabel')}
                  </h2>
                  <div className="h-px flex-1 bg-gradient-to-r from-[color:var(--blog-color-accent)]/30 to-transparent rounded-full" />
                </div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-8 list-none p-0 m-0">
                  {otherPosts.map((post) => (
                    <li key={post.id}>
                      <BlogCard
                        post={post as any}
                        translation={{
                          title: post.title || 'Untitled',
                          excerpt: post.excerpt || '',
                          readMore: t('readMoreLabel'),
                        } as any}
                        locale={locale as any}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            )}

          </section>
        )}

        {displayPosts.length > 0 && (
          <footer className="mt-20 pt-12 border-t border-[color:var(--blog-color-border)] text-center">
            <Link 
              href="https://autoro.tech" 
              className="inline-flex items-center gap-2 text-sm blog-text-muted hover:text-[var(--blog-color-accent)] transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              {t('backHomeLabel')}
            </Link>
          </footer>
        )}
      </main>
    </div>
  )
}

