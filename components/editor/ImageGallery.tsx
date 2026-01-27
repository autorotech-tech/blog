'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ImageIcon, X, Check, Upload, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import Image from 'next/image'

interface ImageGalleryProps {
  onImageSelect: (url: string) => void
  onClose: () => void
  onGenerate?: (prompt: string) => Promise<string | null>
}

export function ImageGallery({ onImageSelect, onClose, onGenerate }: ImageGalleryProps) {
  const [uploading, setUploading] = useState(false)
  const [uploadedImages, setUploadedImages] = useState<string[]>([])
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [showGenerateDialog, setShowGenerateDialog] = useState(false)
  const [generatePrompt, setGeneratePrompt] = useState('')
  const [generating, setGenerating] = useState(false)

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files || files.length === 0) return

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
    const maxSize = 50 * 1024 * 1024 // 50MB

    const validFiles = Array.from(files).filter(file => {
      if (!allowedTypes.includes(file.type)) {
        alert(`Файл ${file.name} имеет неверный тип. Разрешены: JPG, PNG, WebP, GIF`)
        return false
      }
      if (file.size > maxSize) {
        alert(`Файл ${file.name} слишком большой. Максимум 50MB`)
        return false
      }
      return true
    })

    if (validFiles.length === 0) return

    try {
      setUploading(true)
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session?.access_token) {
        alert('Необходима авторизация')
        return
      }

      const uploadPromises = validFiles.map(async (file) => {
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
          throw new Error(`Ошибка загрузки ${file.name}`)
        }

        const { url } = await response.json()
        return url
      })

      const urls = await Promise.all(uploadPromises)
      setUploadedImages([...uploadedImages, ...urls])
    } catch (error: any) {
      alert(error.message || 'Ошибка загрузки изображений')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  async function handleGenerate() {
    if (!generatePrompt.trim() || !onGenerate) return

    try {
      setGenerating(true)
      const imageUrl = await onGenerate(generatePrompt)
      if (imageUrl) {
        setUploadedImages([...uploadedImages, imageUrl])
        setShowGenerateDialog(false)
        setGeneratePrompt('')
      }
    } catch (error: any) {
      alert(error.message || 'Ошибка генерации изображения')
    } finally {
      setGenerating(false)
    }
  }

  function handleInsert() {
    if (selectedImage) {
      onImageSelect(selectedImage)
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-dark-900 border border-[rgba(0,245,212,0.1)] rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-slate-100">Изображения</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-100"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Actions */}
        <div className="flex gap-2 mb-4">
          <div className="relative">
            <input
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
              multiple
              onChange={handleFileSelect}
              className="hidden"
              id="image-upload-multiple"
              disabled={uploading}
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => document.getElementById('image-upload-multiple')?.click()}
              disabled={uploading}
              className="border-[rgba(0,245,212,0.3)] hover:border-[#00F5D4]"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Загрузка...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Загрузить изображения
                </>
              )}
            </Button>
          </div>

          {onGenerate && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowGenerateDialog(true)}
              className="border-[rgba(0,245,212,0.3)] hover:border-[#00F5D4]"
            >
              <ImageIcon className="h-4 w-4 mr-2" />
              Сгенерировать
            </Button>
          )}
        </div>

        {/* Generate Dialog */}
        {showGenerateDialog && onGenerate && (
          <div className="mb-4 p-4 bg-dark-800 rounded-lg border border-[rgba(0,245,212,0.1)]">
            <h3 className="text-sm font-semibold text-slate-100 mb-2">Генерация изображения</h3>
            <textarea
              value={generatePrompt}
              onChange={(e) => setGeneratePrompt(e.target.value)}
              placeholder="Опишите изображение для генерации..."
              rows={3}
              className="w-full px-3 py-2 bg-dark-700 border border-[rgba(0,245,212,0.1)] rounded-md text-slate-100 mb-2"
            />
            <div className="flex gap-2">
              <Button
                onClick={handleGenerate}
                disabled={!generatePrompt.trim() || generating}
                className="bg-[#00F5D4] hover:bg-[#38bdf8] text-dark-900"
              >
                {generating ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Генерация...
                  </>
                ) : (
                  'Сгенерировать'
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowGenerateDialog(false)
                  setGeneratePrompt('')
                }}
                className="border-[rgba(0,245,212,0.3)]"
              >
                Отмена
              </Button>
            </div>
          </div>
        )}

        {/* Image Grid */}
        {uploadedImages.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <ImageIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Нет загруженных изображений</p>
            <p className="text-sm mt-2">Загрузите изображения или сгенерируйте новое</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-4">
            {uploadedImages.map((url, index) => (
              <div
                key={index}
                onClick={() => setSelectedImage(url)}
                className={`relative aspect-square rounded-lg overflow-hidden cursor-pointer border-2 transition-all ${
                  selectedImage === url
                    ? 'border-[#00F5D4] ring-2 ring-[#00F5D4]'
                    : 'border-transparent hover:border-[rgba(0,245,212,0.3)]'
                }`}
              >
                <Image
                  src={url}
                  alt={`Image ${index + 1}`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                />
                {selectedImage === url && (
                  <div className="absolute inset-0 bg-[#00F5D4]/20 flex items-center justify-center">
                    <Check className="h-8 w-8 text-[#00F5D4]" />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            className="border-[rgba(0,245,212,0.3)]"
          >
            Отмена
          </Button>
          <Button
            onClick={handleInsert}
            disabled={!selectedImage}
            className="bg-[#00F5D4] hover:bg-[#38bdf8] text-dark-900 disabled:opacity-50"
          >
            Вставить
          </Button>
        </div>
      </div>
    </div>
  )
}
