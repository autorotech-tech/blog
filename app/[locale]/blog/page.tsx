import { supabaseRest } from '@/lib/supabase/server'
import Link from 'next/link'
import { PostCard } from '@/components/blog/PostCard'
import { BlogNavigation } from '@/components/blog/BlogNavigation'
import { notFound } from 'next/navigation'
import { SUPPORTED_LOCALES, type Locale } from '@/lib/i18n/config'

type Props = {
  params: Promise<{ locale: Locale }>
}

export default async function BlogIndex({ params }: Props) {
  const { locale } = await params

  // Validate locale
  if (!SUPPORTED_LOCALES.includes(locale)) {
    notFound()
  }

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

  // Translations for UI
  const uiTextMap: Record<string, { title: string; subtitle: string; noPosts: string; checkBack: string }> = {
    en: {
      title: 'Blog',
      subtitle: 'Discover the latest articles, insights, and updates from Autoro Tech',
      noPosts: 'No posts yet',
      checkBack: 'Check back soon for the latest articles and insights.'
    },
    ru: {
      title: 'Блог',
      subtitle: 'Откройте для себя последние статьи, идеи и обновления от Autoro Tech',
      noPosts: 'Пока нет постов',
      checkBack: 'Скоро появятся новые статьи и материалы.'
    },
    es: {
      title: 'Blog',
      subtitle: 'Descubre los últimos artículos, ideas y actualizaciones de Autoro Tech',
      noPosts: 'Aún no hay publicaciones',
      checkBack: 'Vuelve pronto para ver los últimos artículos y actualizaciones.'
    },
    it: {
      title: 'Blog',
      subtitle: 'Scopri gli ultimi articoli, approfondimenti e aggiornamenti da Autoro Tech',
      noPosts: 'Nessun post ancora',
      checkBack: 'Torna presto per gli ultimi articoli e approfondimenti.'
    },
    fr: {
      title: 'Blog',
      subtitle: 'Découvrez les derniers articles, idées et mises à jour d\'Autoro Tech',
      noPosts: 'Aucun article pour le moment',
      checkBack: 'Revenez bientôt pour les derniers articles et idées.'
    },
    vi: {
      title: 'Blog',
      subtitle: 'Khám phá các bài viết, thông tin chi tiết và cập nhật mới nhất từ Autoro Tech',
      noPosts: 'Chưa có bài viết nào',
      checkBack: 'Hãy quay lại sau để xem các bài viết và thông tin mới nhất.'
    },
    kz: {
      title: 'Блог',
      subtitle: 'Autoro Tech-тен ең соңғы мақалалар, ойлар және жаңартуларды табыңыз',
      noPosts: 'Әлі пост жоқ',
      checkBack: 'Жақында ең соңғы мақалалар мен материалдар пайда болады.'
    }
  }
  const uiText = uiTextMap[locale] || uiTextMap.en

  return (
    <div className="min-h-screen bg-[#0F172A]">
      <BlogNavigation />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 md:pt-32 md:pb-16 lg:pt-36 lg:pb-20 max-w-7xl">
        <header className="text-center mb-12 md:mb-16">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 md:mb-6 gradient-text tracking-tight">
            {uiText.title}
          </h1>
          <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            {uiText.subtitle}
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
              <h2 className="text-2xl font-semibold text-slate-200 mb-2">{uiText.noPosts}</h2>
              <p className="text-slate-400">{uiText.checkBack}</p>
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

