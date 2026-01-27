'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ImageIcon, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface ImageUploadButtonProps {
  onImageUploaded: (url: string) => void
}

export function ImageUploadButton({ onImageUploaded }: ImageUploadButtonProps) {
  const [uploading, setUploading] = useState(false)

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
    if (!allowedTypes.includes(file.type)) {
      alert('Неверный тип файла. Разрешены: JPG, PNG, WebP, GIF')
      return
    }

    // Validate file size (50MB max)
    const maxSize = 50 * 1024 * 1024
    if (file.size > maxSize) {
      alert('Файл слишком большой. Максимум 50MB')
      return
    }

    try {
      setUploading(true)
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session?.access_token) {
        alert('Необходима авторизация')
        return
      }

      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: formData,
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Ошибка загрузки')
      }

      const { url } = await response.json()
      onImageUploaded(url)
    } catch (error: any) {
      alert(error.message || 'Ошибка загрузки изображения')
    } finally {
      setUploading(false)
      // Reset input
      e.target.value = ''
    }
  }

  return (
    <div className="relative">
      <input
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
        onChange={handleFileSelect}
        className="hidden"
        id="image-upload"
        disabled={uploading}
      />
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => document.getElementById('image-upload')?.click()}
        disabled={uploading}
        className="h-8 px-2"
      >
        {uploading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <ImageIcon className="h-4 w-4" />
        )}
      </Button>
    </div>
  )
}
