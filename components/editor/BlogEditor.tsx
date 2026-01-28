'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import { Table } from '@tiptap/extension-table'
import { TableRow } from '@tiptap/extension-table-row'
import { TableCell } from '@tiptap/extension-table-cell'
import { TableHeader } from '@tiptap/extension-table-header'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight'
import { common, createLowlight } from 'lowlight'
import { Button } from '@/components/ui/button'
import { ImageGallery } from './ImageGallery'
import { AudioUploadButton } from './AudioUploadButton'
import { VideoEmbed } from '@/lib/editor/video-embed'
import { AudioEmbed } from '@/lib/editor/audio-embed'
import { 
  Bold, 
  Italic, 
  List, 
  ListOrdered, 
  Heading1, 
  Heading2, 
  Heading3,
  Link as LinkIcon,
  Image as ImageIcon,
  Table as TableIcon,
  CheckSquare,
  Code,
  Video,
  Music
} from 'lucide-react'
import { useState } from 'react'

const lowlight = createLowlight(common)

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
        codeBlock: false, // Отключаем стандартный codeBlock, используем с подсветкой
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
      Table.configure({
        resizable: true,
        HTMLAttributes: {
          class: 'border-collapse table-auto w-full my-4',
        },
      }),
      TableRow.configure({
        HTMLAttributes: {
          class: 'border border-[rgba(0,245,212,0.2)]',
        },
      }),
      TableHeader.configure({
        HTMLAttributes: {
          class: 'border border-[rgba(0,245,212,0.2)] bg-dark-700 px-4 py-2 font-semibold',
        },
      }),
      TableCell.configure({
        HTMLAttributes: {
          class: 'border border-[rgba(0,245,212,0.2)] px-4 py-2',
        },
      }),
      TaskList.configure({
        HTMLAttributes: {
          class: 'list-none pl-0 my-4',
        },
      }),
      TaskItem.configure({
        nested: true,
        HTMLAttributes: {
          class: 'flex items-start gap-2 my-1',
        },
      }),
      CodeBlockLowlight.configure({
        lowlight,
        HTMLAttributes: {
          class: 'bg-dark-900 rounded-lg p-4 my-4 overflow-x-auto',
        },
      }),
      VideoEmbed.configure({
        HTMLAttributes: {
          class: 'my-4',
        },
      }),
      AudioEmbed.configure({
        HTMLAttributes: {
          class: 'my-4',
        },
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

        <div className="w-px h-6 bg-[rgba(0,245,212,0.1)] mx-1" />

        {/* Таблица */}
        <Button
          type="button"
          variant={editor.isActive('table') ? 'default' : 'ghost'}
          size="sm"
          onClick={() => {
            editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
          }}
          className="h-8 px-2"
          title="Вставить таблицу"
        >
          <TableIcon className="h-4 w-4" />
        </Button>

        {/* Task List */}
        <Button
          type="button"
          variant={editor.isActive('taskList') ? 'default' : 'ghost'}
          size="sm"
          onClick={() => editor.chain().focus().toggleTaskList().run()}
          className="h-8 px-2"
          title="Список задач"
        >
          <CheckSquare className="h-4 w-4" />
        </Button>

        {/* Code Block */}
        <Button
          type="button"
          variant={editor.isActive('codeBlock') ? 'default' : 'ghost'}
          size="sm"
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          className="h-8 px-2"
          title="Блок кода"
        >
          <Code className="h-4 w-4" />
        </Button>

        {/* Видео */}
        <Button
          type="button"
          variant={editor.isActive('videoEmbed') ? 'default' : 'ghost'}
          size="sm"
          onClick={() => {
            const url = window.prompt('Введите URL видео (YouTube или Vimeo):')
            if (url) {
              editor.chain().focus().setVideoEmbed({ src: url }).run()
            }
          }}
          className="h-8 px-2"
          title="Вставить видео"
        >
          <Video className="h-4 w-4" />
        </Button>

        {/* Аудио */}
        <AudioUploadButton
          onAudioUploaded={(url) => {
            const title = window.prompt('Название аудио (опционально):') || undefined
            editor.chain().focus().setAudioEmbed({ src: url, title }).run()
          }}
        />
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
