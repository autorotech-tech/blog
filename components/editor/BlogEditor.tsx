'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import { useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { ImageGallery } from './ImageGallery'
import { 
  Bold, 
  Italic, 
  List, 
  ListOrdered, 
  Heading1, 
  Heading2, 
  Heading3,
  Link as LinkIcon,
  Image as ImageIcon
} from 'lucide-react'
import { useState } from 'react'

interface BlogEditorProps {
  content: string
  onChange: (content: string) => void
  placeholder?: string
  onGenerateImage?: (prompt: string) => Promise<string | null>
}

export function BlogEditor({ content, onChange, placeholder = 'Начните писать...', onGenerateImage }: BlogEditorProps) {
  const [showImageGallery, setShowImageGallery] = useState(false)
  
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Image.configure({
        inline: true,
        allowBase64: false,
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-[#00F5D4] hover:text-[#38bdf8] underline',
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    },
    editorProps: {
      attributes: {
        class: 'prose prose-invert max-w-none focus:outline-none min-h-[300px] px-4 py-3',
      },
    },
  })

  if (!editor) {
    return null
  }

  return (
    <div className="border border-[rgba(0,245,212,0.1)] rounded-lg bg-dark-800 overflow-hidden">
      {/* Toolbar */}
      <div className="border-b border-[rgba(0,245,212,0.1)] p-2 flex flex-wrap gap-2 bg-dark-900">
        {/* Заголовки */}
        <Button
          type="button"
          variant={editor.isActive('heading', { level: 1 }) ? 'default' : 'ghost'}
          size="sm"
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          className="h-8 px-2"
        >
          <Heading1 className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive('heading', { level: 2 }) ? 'default' : 'ghost'}
          size="sm"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className="h-8 px-2"
        >
          <Heading2 className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive('heading', { level: 3 }) ? 'default' : 'ghost'}
          size="sm"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className="h-8 px-2"
        >
          <Heading3 className="h-4 w-4" />
        </Button>

        <div className="w-px h-6 bg-[rgba(0,245,212,0.1)] mx-1" />

        {/* Форматирование */}
        <Button
          type="button"
          variant={editor.isActive('bold') ? 'default' : 'ghost'}
          size="sm"
          onClick={(e) => {
            e.preventDefault()
            editor.chain().focus().toggleBold().run()
          }}
          className="h-8 px-2"
          title="Жирный (Ctrl+B)"
        >
          <Bold className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive('italic') ? 'default' : 'ghost'}
          size="sm"
          onClick={(e) => {
            e.preventDefault()
            editor.chain().focus().toggleItalic().run()
          }}
          className="h-8 px-2"
          title="Курсив (Ctrl+I)"
        >
          <Italic className="h-4 w-4" />
        </Button>

        <div className="w-px h-6 bg-[rgba(0,245,212,0.1)] mx-1" />

        {/* Списки */}
        <Button
          type="button"
          variant={editor.isActive('bulletList') ? 'default' : 'ghost'}
          size="sm"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className="h-8 px-2"
        >
          <List className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive('orderedList') ? 'default' : 'ghost'}
          size="sm"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className="h-8 px-2"
        >
          <ListOrdered className="h-4 w-4" />
        </Button>

        <div className="w-px h-6 bg-[rgba(0,245,212,0.1)] mx-1" />

        {/* Ссылка */}
        <Button
          type="button"
          variant={editor.isActive('link') ? 'default' : 'ghost'}
          size="sm"
          onClick={() => {
            const url = window.prompt('Введите URL:')
            if (url) {
              editor.chain().focus().setLink({ href: url }).run()
            }
          }}
          className="h-8 px-2"
        >
          <LinkIcon className="h-4 w-4" />
        </Button>

        {/* Изображение */}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setShowImageGallery(true)}
          className="h-8 px-2"
          title="Вставить изображение"
        >
          <ImageIcon className="h-4 w-4" />
        </Button>
      </div>

      {/* Editor */}
      <EditorContent editor={editor} className="min-h-[300px] max-h-[600px] overflow-y-auto" />

      {/* Image Gallery Modal */}
      {showImageGallery && (
        <ImageGallery
          onImageSelect={(url) => {
            editor.chain().focus().setImage({ src: url }).run()
          }}
          onClose={() => setShowImageGallery(false)}
          onGenerate={onGenerateImage}
        />
      )}
    </div>
  )
}
