import { Node, mergeAttributes } from '@tiptap/core'

export interface VideoEmbedOptions {
  HTMLAttributes: Record<string, any>
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    videoEmbed: {
      /**
       * Insert a video embed
       */
      setVideoEmbed: (options: { src: string; provider?: string }) => ReturnType
    }
  }
}

export const VideoEmbed = Node.create<VideoEmbedOptions>({
  name: 'videoEmbed',

  addOptions() {
    return {
      HTMLAttributes: {},
    }
  },

  group: 'block',

  atom: true,

  addAttributes() {
    return {
      src: {
        default: null,
      },
      provider: {
        default: 'youtube',
      },
      width: {
        default: '100%',
      },
      height: {
        default: '315',
      },
    }
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-video-embed]',
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    const { src, provider, width, height } = HTMLAttributes
    
    if (!src) return ['div', { 'data-video-embed': true }]

    let embedUrl = src

    // Преобразуем URL в embed формат
    if (provider === 'youtube' || src.includes('youtube.com') || src.includes('youtu.be')) {
      const youtubeId = extractYouTubeId(src)
      if (youtubeId) {
        embedUrl = `https://www.youtube.com/embed/${youtubeId}`
      }
    } else if (provider === 'vimeo' || src.includes('vimeo.com')) {
      const vimeoId = extractVimeoId(src)
      if (vimeoId) {
        embedUrl = `https://player.vimeo.com/video/${vimeoId}`
      }
    }

    return [
      'div',
      mergeAttributes(this.options.HTMLAttributes, {
        'data-video-embed': true,
        class: 'video-embed-wrapper my-4',
      }),
      [
        'iframe',
        {
          src: embedUrl,
          width,
          height,
          frameborder: '0',
          allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture',
          allowfullscreen: true,
          class: 'w-full rounded-lg',
        },
      ],
    ]
  },

  addCommands() {
    return {
      setVideoEmbed:
        (options: { src: string; provider?: string }) =>
        ({ commands }) => {
          const provider = options.provider || detectProvider(options.src)
          return commands.insertContent({
            type: this.name,
            attrs: {
              src: options.src,
              provider,
            },
          })
        },
    }
  },
})

function extractYouTubeId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/watch\?.*v=([^&\n?#]+)/,
  ]

  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match && match[1]) {
      return match[1]
    }
  }

  return null
}

function extractVimeoId(url: string): string | null {
  const patterns = [
    /vimeo\.com\/(\d+)/,
    /vimeo\.com\/video\/(\d+)/,
  ]

  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match && match[1]) {
      return match[1]
    }
  }

  return null
}

function detectProvider(url: string): 'youtube' | 'vimeo' {
  if (url.includes('youtube.com') || url.includes('youtu.be')) {
    return 'youtube'
  }
  if (url.includes('vimeo.com')) {
    return 'vimeo'
  }
  return 'youtube' // по умолчанию
}
