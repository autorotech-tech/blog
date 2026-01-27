'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { BlogEditor } from '@/components/editor/BlogEditor'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { generateImageWithGemini } from '@/lib/gemini'
// Toast notifications - simple implementation
function toast(message: string, type: 'success' | 'error' = 'success') {
  const el = document.createElement('div')
  el.className = `fixed top-4 right-4 z-50 px-4 py-2 rounded-md text-sm font-medium ${
    type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
  }`
  el.textContent = message
  document.body.appendChild(el)
  setTimeout(() => el.remove(), 3000)
}

export default function EditPostPage() {
  const params = useParams()
  const router = useRouter()
  const postId = params.id as string
  const isNew = postId === 'new'

  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [post, setPost] = useState<any>(null)

  // Form state
  const [slug, setSlug] = useState('')
  const [status, setStatus] = useState<'draft' | 'published'>('draft')
  const [featuredImageUrl, setFeaturedImageUrl] = useState('')
  const [translations, setTranslations] = useState({
    en: {
      title: '',
      excerpt: '',
      content: '',
      meta_title: '',
      meta_description: '',
    },
  })

  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null)
  const lastSavedContentRef = useRef<string>('')

  // Load post if editing
  useEffect(() => {
    if (!isNew && postId) {
      loadPost()
    }
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current)
      }
    }
  }, [postId, isNew])

  // Auto-save draft every 30 seconds
  useEffect(() => {
    if (isNew) return // Don't auto-save new posts

    const currentContent = JSON.stringify({
      slug,
      status,
      featuredImageUrl,
      translations,
    })

    if (currentContent === lastSavedContentRef.current) {
      return // No changes
    }

    // Clear existing timer
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current)
    }

    // Set new timer
    autoSaveTimerRef.current = setTimeout(() => {
      handleAutoSave()
    }, 30000) // 30 seconds

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current)
      }
    }
  }, [slug, status, featuredImageUrl, translations, isNew])

  async function loadPost() {
    try {
      setLoading(true)
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session?.access_token) {
        toast('Необходима авторизация', 'error')
        return
      }

      const response = await fetch(`/api/admin/posts/${postId}`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      })

      if (!response.ok) {
        throw new Error('Не удалось загрузить пост')
      }

      const { post: loadedPost } = await response.json()
      setPost(loadedPost)
      setSlug(loadedPost.slug || '')
      setStatus(loadedPost.status || 'draft')
      setFeaturedImageUrl(loadedPost.featured_image_url || '')

      // Load translations
      if (loadedPost.blog_post_translations && loadedPost.blog_post_translations.length > 0) {
        const enTranslation = loadedPost.blog_post_translations.find((t: any) => t.language === 'en') || loadedPost.blog_post_translations[0]
        setTranslations({
          en: {
            title: enTranslation.title || '',
            excerpt: enTranslation.excerpt || '',
            content: enTranslation.content || '',
            meta_title: enTranslation.meta_title || '',
            meta_description: enTranslation.meta_description || '',
          },
        })
      }
    } catch (error: any) {
      toast(error.message || 'Ошибка загрузки поста', 'error')
    } finally {
      setLoading(false)
    }
  }

  async function handleAutoSave() {
    if (isNew || !postId) return
    
    try {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session?.access_token) return

      const translationsArray = [
        {
          language: 'en',
          title: translations.en.title,
          excerpt: translations.en.excerpt,
          content: translations.en.content,
          meta_title: translations.en.meta_title || translations.en.title,
          meta_description: translations.en.meta_description || translations.en.excerpt,
        },
      ]

      await fetch(`/api/admin/posts/${postId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          slug,
          status, // Keep current status
          featured_image_url: featuredImageUrl || null,
          translations: translationsArray,
        }),
      })

      lastSavedContentRef.current = JSON.stringify({
        slug,
        status,
        featuredImageUrl,
        translations,
      })

      // Show subtle auto-save indicator (optional)
      const indicator = document.getElementById('auto-save-indicator')
      if (indicator) {
        indicator.textContent = 'Автосохранено'
        indicator.className = 'text-xs text-green-400'
        setTimeout(() => {
          indicator.textContent = ''
        }, 2000)
      }
    } catch (error) {
      // Silent fail for auto-save
      console.error('Auto-save failed:', error)
    }
  }

  async function generateImage(prompt: string): Promise<string | null> {
    try {
      const imageUrl = await generateImageWithGemini(prompt)
      
      // If image is data URL, upload to Supabase Storage
      if (imageUrl && imageUrl.startsWith('data:')) {
        // Convert data URL to blob and upload
        const response = await fetch(imageUrl)
        const blob = await response.blob()
        
        const supabase = createClient()
        const { data: { session } } = await supabase.auth.getSession()
        
        if (!session?.access_token) {
          throw new Error('Необходима авторизация')
        }

        const formData = new FormData()
        const fileName = `generated-${Date.now()}.png`
        formData.append('file', blob, fileName)

        const uploadResponse = await fetch('/api/admin/upload', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: formData,
        })

        if (!uploadResponse.ok) {
          throw new Error('Ошибка загрузки сгенерированного изображения')
        }

        const { url } = await uploadResponse.json()
        return url
      }

      return imageUrl
    } catch (error: any) {
      throw new Error(error.message || 'Ошибка генерации изображения')
    }
  }

  async function handleSave() {
    try {
      setSaving(true)
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session?.access_token) {
        toast('Необходима авторизация', 'error')
        return
      }

      if (!slug.trim()) {
        toast('Slug обязателен', 'error')
        return
      }

      const translationsArray = [
        {
          language: 'en',
          title: translations.en.title,
          excerpt: translations.en.excerpt,
          content: translations.en.content,
          meta_title: translations.en.meta_title || translations.en.title,
          meta_description: translations.en.meta_description || translations.en.excerpt,
        },
      ]

      const url = isNew ? '/api/admin/posts' : `/api/admin/posts/${postId}`
      const method = isNew ? 'POST' : 'PUT'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          slug,
          status,
          featured_image_url: featuredImageUrl || null,
          translations: translationsArray,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Ошибка сохранения')
      }

      const { post: savedPost } = await response.json()
      
      if (isNew) {
        router.push(`/admin/posts/${savedPost.id}`)
      }

      lastSavedContentRef.current = JSON.stringify({
        slug,
        status,
        featuredImageUrl,
        translations,
      })

      toast('Пост сохранен', 'success')
    } catch (error: any) {
      toast(error.message || 'Ошибка сохранения', 'error')
    } finally {
      setSaving(false)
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
      <div className="max-w-5xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold gradient-text">
              {isNew ? 'Новый пост' : 'Редактирование поста'}
            </h1>
            {!isNew && (
              <div id="auto-save-indicator" className="text-xs text-slate-400 mt-1"></div>
            )}
          </div>
          <Button
            onClick={() => router.back()}
            variant="outline"
            className="border-[rgba(0,245,212,0.3)] hover:border-[#00F5D4]"
          >
            Назад
          </Button>
        </div>

        <div className="space-y-6">
          {/* Basic info */}
          <div className="glass-card rounded-lg p-6 space-y-4">
            <h2 className="text-xl font-semibold text-slate-100">Основная информация</h2>
            
            <div>
              <Label htmlFor="slug">Slug *</Label>
              <Input
                id="slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="my-article"
                className="mt-1 bg-dark-800 border-[rgba(0,245,212,0.1)]"
              />
            </div>

            <div>
              <Label htmlFor="status">Статус</Label>
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value as 'draft' | 'published')}
                className="mt-1 w-full px-3 py-2 bg-dark-800 border border-[rgba(0,245,212,0.1)] rounded-md text-slate-100"
              >
                <option value="draft">Черновик</option>
                <option value="published">Опубликован</option>
              </select>
            </div>

            <div>
              <Label htmlFor="featured_image">Изображение</Label>
              <Input
                id="featured_image"
                value={featuredImageUrl}
                onChange={(e) => setFeaturedImageUrl(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="mt-1 bg-dark-800 border-[rgba(0,245,212,0.1)]"
              />
            </div>
          </div>

          {/* English translation */}
          <div className="glass-card rounded-lg p-6 space-y-4">
            <h2 className="text-xl font-semibold text-slate-100">Контент (English)</h2>
            
            <div>
              <Label htmlFor="title">Заголовок *</Label>
              <Input
                id="title"
                value={translations.en.title}
                onChange={(e) => setTranslations({
                  ...translations,
                  en: { ...translations.en, title: e.target.value },
                })}
                placeholder="Название статьи"
                className="mt-1 bg-dark-800 border-[rgba(0,245,212,0.1)]"
              />
            </div>

            <div>
              <Label htmlFor="excerpt">Краткое описание</Label>
              <textarea
                id="excerpt"
                value={translations.en.excerpt}
                onChange={(e) => setTranslations({
                  ...translations,
                  en: { ...translations.en, excerpt: e.target.value },
                })}
                placeholder="Краткое описание статьи"
                rows={3}
                className="mt-1 w-full px-3 py-2 bg-dark-800 border border-[rgba(0,245,212,0.1)] rounded-md text-slate-100"
              />
            </div>

            <div>
              <Label htmlFor="content">Содержание *</Label>
              <BlogEditor
                content={translations.en.content}
                onChange={(content) => setTranslations({
                  ...translations,
                  en: { ...translations.en, content },
                })}
                placeholder="Начните писать..."
                onGenerateImage={generateImage}
              />
            </div>

            <div>
              <Label htmlFor="meta_title">Meta Title</Label>
              <Input
                id="meta_title"
                value={translations.en.meta_title}
                onChange={(e) => setTranslations({
                  ...translations,
                  en: { ...translations.en, meta_title: e.target.value },
                })}
                placeholder="SEO заголовок"
                className="mt-1 bg-dark-800 border-[rgba(0,245,212,0.1)]"
              />
            </div>

            <div>
              <Label htmlFor="meta_description">Meta Description</Label>
              <textarea
                id="meta_description"
                value={translations.en.meta_description}
                onChange={(e) => setTranslations({
                  ...translations,
                  en: { ...translations.en, meta_description: e.target.value },
                })}
                placeholder="SEO описание"
                rows={2}
                className="mt-1 w-full px-3 py-2 bg-dark-800 border border-[rgba(0,245,212,0.1)] rounded-md text-slate-100"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-4">
            <Button
              onClick={() => router.back()}
              variant="outline"
              className="border-[rgba(0,245,212,0.3)]"
            >
              Отмена
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-[#00F5D4] hover:bg-[#38bdf8] text-dark-900"
            >
              {saving ? 'Сохранение...' : 'Сохранить'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
