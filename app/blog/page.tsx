import { supabaseRest } from '@/lib/supabase/server'
import Link from 'next/link'
import { PostCard } from '@/components/blog/PostCard'
import { BlogNavigation } from '@/components/blog/BlogNavigation'

export default async function BlogIndex() {
  const locale = 'en' // Default locale, will be dynamic later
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

  return (
    <div className="min-h-screen bg-[#0F172A]">
      <BlogNavigation />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 md:pt-32 md:pb-16 lg:pt-36 lg:pb-20 max-w-7xl">
        <header className="text-center mb-12 md:mb-16">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 md:mb-6 gradient-text tracking-tight">
            Blog
          </h1>
          <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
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
              <svg className="mx-auto h-24 w-24 text-slate-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path>
              </svg>
              <h2 className="text-2xl font-semibold text-slate-200 mb-2">No posts yet</h2>
              <p className="text-slate-400">Check back soon for the latest articles and insights.</p>
            </div>
          </div>
        )}

        {displayPosts.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-4xl mx-auto">
            {displayPosts.map(post => (
              <PostCard 
                key={post.id} 
                post={{
                  ...post,
                  blog_post_translations: post.blog_post_translations || []
                }}
                locale={locale}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}