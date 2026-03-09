import Link from "next/link"
import Image from "next/image"

interface PostCardProps {
  post: {
    id: string
    slug: string
    title: string
    excerpt: string
    featured_image_url?: string
    published_at?: string
    created_at: string
    blog_post_translations?: Array<{
      title: string
      excerpt: string
    }>
  }
  locale?: string
  index?: number
  translation?: {
    title?: string
    excerpt?: string
    readMore?: string
  }
}

export function PostCard({ post, locale = 'en', index = 0, translation }: PostCardProps) {
  const t = post.blog_post_translations?.[0]
  const title = translation?.title || t?.title || post.title || 'Untitled'
  const excerpt = translation?.excerpt || t?.excerpt || post.excerpt || ''
  const date = post.published_at || post.created_at
  const blogPath = `/${locale}/blog`

  return (
    <article
      className="group glass-card flex flex-col h-full overflow-hidden rounded-2xl
        hover:border-[var(--blog-color-border-strong)] hover:shadow-[0_0_40px_rgba(0,245,212,0.08)]
        transition-all duration-300 ease-out"
    >
      {post.featured_image_url && (
        <div className="relative w-full aspect-[16/10] md:aspect-[16/9] overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-transparent to-transparent z-10 opacity-60" />
          <Image
            src={post.featured_image_url}
            alt={title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            loading="lazy"
          />
          <div className="absolute bottom-3 left-4 right-4 z-20">
            <time className="text-xs font-medium blog-accent uppercase tracking-wider opacity-90">
              {new Date(date).toLocaleDateString(locale === 'en' ? 'en-US' : locale, {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              })}
            </time>
          </div>
        </div>
      )}
      <div className="p-6 pb-2">
        <h3 className="blog-title text-[clamp(1.2rem,2.2vw,1.5rem)] line-clamp-2 group-hover:text-[var(--blog-color-accent)] transition-colors duration-300 text-slate-100">
          <Link href={`${blogPath}/${post.slug}`}>{title}</Link>
        </h3>
        {!post.featured_image_url && (
          <time className="text-sm blog-text-muted">
            {new Date(date).toLocaleDateString(locale === 'en' ? 'en-US' : locale, {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </time>
        )}
      </div>
      <div className="flex-grow p-6 pt-0">
        {excerpt && (
          <p className="blog-subtitle line-clamp-3 text-[0.95rem]">
            {excerpt}
          </p>
        )}
      </div>
      <div className="p-6 pt-4">
        <Link
          href={`${blogPath}/${post.slug}`}
          className="inline-flex w-full items-center justify-between rounded-md px-3 py-2 text-slate-300 transition-colors hover:bg-[var(--blog-color-accent-soft)] hover:text-[var(--blog-color-accent)]"
        >
          <span>{translation?.readMore || 'Read more'}</span>
          <span className="transition-transform group-hover:translate-x-1">→</span>
        </Link>
      </div>
    </article>
  )
}

// Backward-compatible alias for environments where pages import BlogPostCard.
export const BlogPostCard = PostCard

