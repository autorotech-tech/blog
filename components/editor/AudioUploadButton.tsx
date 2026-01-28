'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Music, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface AudioUploadButtonProps {
  onAudioUploaded: (url: string) => void
}

export function AudioUploadButton({ onAudioUploaded }: AudioUploadButtonProps) {
  const [uploading, setUploading] = useState(false)

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    const allowedTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/aac', 'audio/m4a', 'audio/mp4']
    if (!allowedTypes.includes(file.type)) {
      alert('Неверный тип файла. Разрешены: MP3, WAV, OGG, AAC, M4A')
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
      onAudioUploaded(url)
    } catch (error: any) {
      alert(error.message || 'Ошибка загрузки аудио')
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
        accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/aac,audio/m4a,audio/mp4"
        onChange={handleFileSelect}
        className="hidden"
        id="audio-upload"
        disabled={uploading}
      />
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => document.getElementById('audio-upload')?.click()}
        disabled={uploading}
        className="h-8 px-2"
        title="Загрузить аудио"
      >
        {uploading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Music className="h-4 w-4" />
        )}
      </Button>
    </div>
  )
}
