import { supabaseRest } from '@/lib/supabase/server'
import Link from 'next/link'
import * as PostCardModule from '@/components/blog/PostCard'
import { SharedHeader } from '@/components/blog/SharedHeader'

export default async function BlogIndex() {
  const locale = 'en' // Default locale, will be dynamic later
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

    // Filter posts with English translations
    if (posts && posts.length > 0) {
      posts = posts.map((post: any) => {
        const filteredTranslations = post.blog_post_translations?.filter(
          (t: any) => t.language?.toLowerCase() === 'en'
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
  const [featuredPost, ...otherPosts] = displayPosts

  return (
    <div className="blog-page blog-mesh-bg min-h-screen">
      <SharedHeader locale={locale} blogPath="/blog" />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 md:pt-32 md:pb-16 lg:pt-36 lg:pb-20 max-w-7xl">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute top-24 left-[-120px] h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="absolute right-[-80px] top-80 h-80 w-80 rounded-full bg-violet-500/10 blur-3xl" />
        </div>

        <header className="blog-section relative text-center">
          <p className="blog-accent text-sm font-medium uppercase tracking-widest mb-4 opacity-80">
            Insights & Updates
          </p>
          <h1 className="blog-title gradient-text mb-4 md:mb-6">
            Blog
          </h1>
          <p className="blog-subtitle max-w-2xl mx-auto">
            Discover the latest articles, insights, and updates from Autoro Tech
          </p>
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
              <h2 className="text-2xl font-semibold text-slate-200 mb-2">No posts yet</h2>
              <p className="blog-text-muted">Check back soon for the latest articles and insights.</p>
            </div>
          </div>
        )}

        {displayPosts.length > 0 && (
          <section className="blog-section space-y-10">
            {featuredPost && (
              <article className="glass-card blog-featured relative overflow-hidden rounded-2xl">
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/5 via-transparent to-violet-500/10" />
                <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-0">
                  <div className="p-8 md:p-10 lg:p-12 flex flex-col justify-between">
                    <div>
                      <span className="blog-accent-chip inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase">
                        Featured article
                      </span>
                      <h2 className="blog-title mt-5 text-white text-[clamp(1.75rem,4vw,2.5rem)]">
                        {featuredPost.title || 'Untitled'}
                      </h2>
                      {featuredPost.excerpt && (
                        <p className="blog-subtitle mt-4 text-base md:text-lg text-slate-300">
                          {featuredPost.excerpt}
                        </p>
                      )}
                    </div>
                    <div className="mt-8 flex items-center justify-between">
                      <time className="text-sm blog-text-muted">
                        {new Date(featuredPost.published_at || featuredPost.created_at).toLocaleDateString(
                          'en-US',
                          { year: 'numeric', month: 'long', day: 'numeric' }
                        )}
                      </time>
                      <Link
                        href={`/blog/${featuredPost.slug}`}
                        className="blog-cta inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors"
                      >
                        Read article
                        <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </div>
                  <Link
                    href={`/blog/${featuredPost.slug}`}
                    className="relative h-52 md:h-64 lg:h-auto lg:max-h-[320px] block overflow-hidden"
                  >
                    <img
                      src={
                        featuredPost.featured_image_url ||
                        'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=1965&auto=format&fit=crop'
                      }
                      alt={featuredPost.title || 'Featured article image'}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 to-transparent" />
                  </Link>
                </div>
              </article>
            )}

            {otherPosts.length > 0 && (
              <>
                <div className="flex items-center justify-between">
                  <h3 className="blog-title text-slate-100 text-[clamp(1.25rem,3vw,1.75rem)] font-semibold">
                    Latest articles
                  </h3>
                  <div className="h-px flex-1 ml-4 bg-gradient-to-r from-[color:var(--blog-color-accent)]/20 to-transparent" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
                  {otherPosts.map((post, i) => (
                    <BlogCard
                      key={post.id}
                      post={post as any}
                      translation={{
                        title: post.title || 'Untitled',
                        excerpt: post.excerpt || '',
                      } as any}
                      locale={locale as any}
                    />
                  ))}
                </div>
              </>
            )}
          </section>
        )}
      </main>
    </div>
  )
}