'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { Plus, Edit, Trash2 } from 'lucide-react'

export default function PostsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [posts, setPosts] = useState<any[]>([])
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  })

  useEffect(() => {
    loadPosts()
  }, [pagination.page])

  async function loadPosts() {
    try {
      setLoading(true)
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session?.access_token) {
        return
      }

      const response = await fetch(`/api/admin/posts?page=${pagination.page}&limit=20`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      })

      if (!response.ok) {
        throw new Error('Не удалось загрузить посты')
      }

      const data = await response.json()
      setPosts(data.posts || [])
      setPagination(data.pagination || pagination)
    } catch (error: any) {
      console.error('Error loading posts:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(postId: string) {
    if (!confirm('Вы уверены, что хотите удалить этот пост?')) {
      return
    }

    try {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session?.access_token) {
        return
      }

      const response = await fetch(`/api/admin/posts/${postId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      })

      if (!response.ok) {
        throw new Error('Не удалось удалить пост')
      }

      loadPosts()
    } catch (error: any) {
      alert(error.message || 'Ошибка удаления поста')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0F172A] flex items-center justify-center">
        <div className="text-slate-300">Загрузка...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0F172A] p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold gradient-text">Посты</h1>
          <Button
            onClick={() => router.push('/admin/posts/new')}
            className="bg-[#00F5D4] hover:bg-[#38bdf8] text-dark-900"
          >
            <Plus className="h-4 w-4 mr-2" />
            Новый пост
          </Button>
        </div>

        {posts.length === 0 ? (
          <div className="glass-card rounded-lg p-12 text-center">
            <p className="text-slate-300 mb-4">Нет постов</p>
            <Button
              onClick={() => router.push('/admin/posts/new')}
              className="bg-[#00F5D4] hover:bg-[#38bdf8] text-dark-900"
            >
              Создать первый пост
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => {
              const translation = post.blog_post_translations?.[0]
              const title = translation?.title || 'Без названия'
              const status = post.status || 'draft'

              return (
                <div
                  key={post.id}
                  className="glass-card rounded-lg p-4 flex items-center justify-between hover:border-[#00F5D4] transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-slate-100">{title}</h3>
                      <span
                        className={`px-2 py-1 text-xs rounded ${
                          status === 'published'
                            ? 'bg-green-600/20 text-green-400'
                            : 'bg-yellow-600/20 text-yellow-400'
                        }`}
                      >
                        {status === 'published' ? 'Опубликован' : 'Черновик'}
                      </span>
                    </div>
                    <p className="text-sm text-slate-400">{post.slug}</p>
                    {translation?.excerpt && (
                      <p className="text-sm text-slate-300 mt-2 line-clamp-2">
                        {translation.excerpt}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => router.push(`/admin/posts/${post.id}`)}
                      className="text-[#00F5D4] hover:text-[#38bdf8]"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(post.id)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="mt-6 flex justify-center gap-2">
            <Button
              variant="outline"
              onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
              disabled={pagination.page === 1}
            >
              Назад
            </Button>
            <span className="px-4 py-2 text-slate-300">
              Страница {pagination.page} из {pagination.totalPages}
            </span>
            <Button
              variant="outline"
              onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
              disabled={pagination.page >= pagination.totalPages}
            >
              Вперед
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
