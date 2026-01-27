import { supabaseRest } from '@/lib/supabase/server'

export default async function sitemap() {

    let posts: any[] = []
    try {
        const postsData = await supabaseRest('blog_posts', {
            query: {
                'status': 'eq.published',
                'select': 'slug,updated_at'
            }
        })
        posts = Array.isArray(postsData) ? postsData : []
    } catch (err) {
        console.error('Error fetching posts for sitemap:', err)
        posts = []
    }

    const blogPosts = posts.map((post: any) => ({
        url: `https://autoro.tech/en/blog/${post.slug}`,
        lastModified: post.updated_at ? new Date(post.updated_at) : new Date(),
    }))

    return [
        {
            url: 'https://autoro.tech/blog',
            lastModified: new Date(),
        },
        ...blogPosts,
    ]
}
