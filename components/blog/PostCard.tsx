import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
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
}

export function PostCard({ post, locale = 'en' }: PostCardProps) {
  const t = post.blog_post_translations?.[0]
  const title = t?.title || post.title || 'Untitled'
  const excerpt = t?.excerpt || post.excerpt || ''
  const date = post.published_at || post.created_at
  const blogPath = locale === 'en' ? '/blog' : `/${locale}/blog`

  return (
    <Card className="group glass-card hover:shadow-[0_8px_30px_rgba(0,245,212,0.12)] transition-all duration-300 flex flex-col h-full border-[rgba(0,245,212,0.1)]">
      {post.featured_image_url && (
        <div className="relative w-full h-48 overflow-hidden rounded-t-lg bg-dark-700">
          <Image
            src={post.featured_image_url}
            alt={title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        </div>
      )}
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-xl line-clamp-2 group-hover:text-[#00F5D4] transition-colors text-foreground">
            {title}
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="flex-grow">
        {excerpt && (
          <p className="text-muted-foreground line-clamp-3 mb-4">
            {excerpt}
          </p>
        )}
        <time className="text-sm text-slate-400">
          {new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}
        </time>
      </CardContent>
      <CardFooter>
        <Button variant="outline" asChild className="w-full border-[rgba(0,245,212,0.3)] hover:border-[#00F5D4] hover:text-[#00F5D4]">
          <Link href={`${blogPath}/${post.slug}`}>
            Read more →
          </Link>
        </Button>
      </CardFooter>
    </Card>
  )
}

