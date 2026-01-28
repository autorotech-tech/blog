import { supabaseRest } from '@/lib/supabase/server'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { Metadata, ResolvingMetadata } from 'next'
import Image from 'next/image'
import { SUPPORTED_LOCALES, type Locale } from '@/lib/i18n/config'
import { BlogNavigation } from '@/components/blog/BlogNavigation'

type Props = {
  params: Promise<{ locale: Locale; slug: string }>
}

async function getPost(slug: string, locale: Locale) {
  try {
    const queryParams: Record<string, string> = {
      'slug': `eq.${slug}`,
      'status': 'eq.published',
      'select': '*,blog_post_translations(*)'
    }
    
    const posts = await supabaseRest('blog_posts', { query: queryParams })
    const postData = Array.isArray(posts) && posts.length > 0 ? posts[0] : null

    if (postData && postData.blog_post_translations) {
      postData.blog_post_translations = postData.blog_post_translations.filter(
        (t: any) => t.language?.toLowerCase() === locale.toLowerCase()
      )
    }

    return postData
  } catch (err: any) {
    console.error('Error fetching post:', err)
    return null
  }
}

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { locale, slug } = await params
  const post = await getPost(slug, locale)
  if (!post) return { title: 'Post Not Found' }

  const t = post.blog_post_translations?.[0] || {}

  // Generate hreflang alternates for all supported locales
  const alternates: Record<string, string> = {}
  SUPPORTED_LOCALES.forEach(loc => {
    alternates[loc] = `https://autoro.tech/${loc}/blog/${slug}`
  })

  return {
    title: t?.meta_title || t?.title || 'Autoro Blog',
    description: t?.meta_description || t?.excerpt || '',
    alternates: {
      languages: alternates,
      canonical: `https://autoro.tech/${locale}/blog/${slug}`,
    },
    openGraph: {
      title: t?.meta_title || t?.title,
      description: t?.meta_description || t?.excerpt,
      images: post.featured_image_url ? [post.featured_image_url] : [],
      url: `https://autoro.tech/${locale}/blog/${slug}`,
      type: 'article',
    },
  }
}

export default async function BlogPost({ params }: Props) {
  const { locale, slug } = await params
  const post = await getPost(slug, locale)

  if (!post || !post.blog_post_translations || post.blog_post_translations.length === 0) {
    notFound()
  }

  const t = post.blog_post_translations[0]

  // UI translations
  const uiTextMap: Record<string, { back: string; readMore: string }> = {
    en: { back: 'Back to Blog', readMore: 'Read more →' },
    ru: { back: '← Вернуться в блог', readMore: 'Читать далее →' },
    es: { back: '← Volver al blog', readMore: 'Leer más →' },
    it: { back: '← Torna al blog', readMore: 'Leggi di più →' },
    fr: { back: '← Retour au blog', readMore: 'Lire la suite →' },
    vi: { back: '← Quay lại blog', readMore: 'Đọc tiếp →' },
    kz: { back: '← Блогқа оралу', readMore: 'Оқуға жалғастыру →' }
  }
  const uiText = uiTextMap[locale] || uiTextMap.en

  return (
    <div className="min-h-screen bg-[#0F172A]">
      <BlogNavigation />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-8 md:pt-32 md:pb-12 lg:pt-36 lg:pb-16">
        <nav className="mb-8">
          <Link 
            href={`/${locale}/blog`} 
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-[#00F5D4] transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            {uiText.back}
          </Link>
        </nav>

        <article className="glass-card rounded-2xl shadow-lg border border-[rgba(0,245,212,0.1)] overflow-hidden">
          <header className="px-6 sm:px-8 lg:px-10 pt-8 sm:pt-10 lg:pt-12 pb-6 border-b border-[rgba(0,245,212,0.1)]">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold gradient-text mb-4 leading-tight tracking-tight">
              {t?.title}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-sm text-slate-400">
              <time className="font-medium">
                {post.published_at 
                  ? new Date(post.published_at).toLocaleDateString(locale === 'en' ? 'en-US' : locale, { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })
                  : new Date(post.created_at).toLocaleDateString(locale === 'en' ? 'en-US' : locale, { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })
                }
              </time>
              <span className="text-slate-500">·</span>
              <span className="font-medium text-[#00F5D4]">Autoro Tech</span>
            </div>
          </header>

          {post.featured_image_url && (
            <div className="relative w-full bg-dark-700 border-b border-[rgba(0,245,212,0.1)]">
              <div className="relative aspect-video w-full max-h-[600px]">
                <Image
                  src={post.featured_image_url}
                  alt={t?.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 1200px"
                  className="object-contain rounded-lg"
                  priority
                />
              </div>
            </div>
          )}

          <div className="px-6 sm:px-8 lg:px-10 py-8 sm:py-10 lg:py-12">
            <div className="prose prose-lg prose-invert max-w-none
              prose-headings:text-slate-100 prose-headings:font-bold prose-headings:tracking-tight
              prose-headings:mt-8 prose-headings:mb-4
              prose-h1:text-3xl prose-h1:font-bold prose-h1:mt-10 prose-h1:mb-5 prose-h1:gradient-text
              prose-h2:text-2xl prose-h2:mt-8 prose-h2:mb-4
              prose-h3:text-xl prose-h3:mt-6 prose-h3:mb-3
              prose-p:text-slate-300 prose-p:leading-7 prose-p:mb-5
              prose-a:text-[#00F5D4] prose-a:no-underline hover:prose-a:underline prose-a:font-medium
              prose-strong:text-slate-100 prose-strong:font-semibold
              prose-code:text-[#00F5D4] prose-code:bg-dark-700 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm prose-code:font-mono prose-code:border prose-code:border-[rgba(0,245,212,0.2)]
              prose-pre:bg-dark-800 prose-pre:text-slate-100 prose-pre:border prose-pre:border-[rgba(0,245,212,0.1)] prose-pre:rounded-lg
              prose-blockquote:border-l-4 prose-blockquote:border-[#00F5D4] prose-blockquote:text-slate-300 prose-blockquote:pl-4 prose-blockquote:py-2 prose-blockquote:italic prose-blockquote:bg-dark-700 prose-blockquote:rounded-r
              prose-ul:text-slate-300 prose-ul:my-5
              prose-ol:text-slate-300 prose-ol:my-5
              prose-li:text-slate-300 prose-li:my-2
              prose-img:rounded-lg prose-img:shadow-lg prose-img:border prose-img:border-[rgba(0,245,212,0.1)] prose-img:my-6 prose-img:max-w-full prose-img:h-auto
              prose-hr:border-[rgba(0,245,212,0.1)] prose-hr:my-8">
              <ReactMarkdown 
                remarkPlugins={[remarkGfm]}
                components={{
                  img: ({ src, alt }) => {
                    const imageSrc = typeof src === 'string' ? src : ''
                    if (!imageSrc) return null
                    return (
                      <div className="relative w-full aspect-video max-h-[600px] my-6">
                        <Image 
                          src={imageSrc} 
                          alt={alt || ''} 
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 800px"
                          className="object-contain rounded-lg border border-[rgba(0,245,212,0.1)]"
                          loading="lazy"
                        />
                      </div>
                    )
                  },
                  h1: ({ children }) => (
                    <h1 className="text-3xl font-bold gradient-text mt-10 mb-5 first:mt-0 tracking-tight">{children}</h1>
                  ),
                  h2: ({ children }) => (
                    <h2 className="text-2xl font-bold text-slate-100 mt-8 mb-4 tracking-tight">{children}</h2>
                  ),
                  h3: ({ children }) => (
                    <h3 className="text-xl font-bold text-slate-100 mt-6 mb-3 tracking-tight">{children}</h3>
                  ),
                  p: ({ children }) => (
                    <p className="text-slate-300 leading-7 mb-5">{children}</p>
                  ),
                  a: ({ href, children }) => (
                    <a href={href} className="text-[#00F5D4] hover:text-[#38bdf8] no-underline hover:underline font-medium">{children}</a>
                  ),
                  ul: ({ children }) => (
                    <ul className="list-disc list-inside my-5 space-y-2">{children}</ul>
                  ),
                  ol: ({ children }) => (
                    <ol className="list-decimal list-inside my-5 space-y-2">{children}</ol>
                  ),
                  blockquote: ({ children }) => (
                    <blockquote className="border-l-4 border-[#00F5D4] pl-4 py-2 italic text-slate-300 bg-dark-700 rounded-r my-5">{children}</blockquote>
                  ),
                }}
              >
                {t?.content || ''}
              </ReactMarkdown>
            </div>
          </div>
        </article>
      </div>
    </div>
  )
}

