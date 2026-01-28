import { Node, mergeAttributes } from '@tiptap/core'

export interface AudioEmbedOptions {
  HTMLAttributes: Record<string, any>
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    audioEmbed: {
      /**
       * Insert an audio embed
       */
      setAudioEmbed: (options: { src: string; title?: string }) => ReturnType
    }
  }
}

export const AudioEmbed = Node.create<AudioEmbedOptions>({
  name: 'audioEmbed',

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
      title: {
        default: null,
      },
    }
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-audio-embed]',
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    const { src, title } = HTMLAttributes
    
    if (!src) return ['div', { 'data-audio-embed': true }]

    return [
      'div',
      mergeAttributes(this.options.HTMLAttributes, {
        'data-audio-embed': true,
        class: 'audio-embed-wrapper my-4',
      }),
      [
        'audio',
        {
          src,
          controls: true,
          preload: 'metadata',
          class: 'w-full rounded-lg',
        },
        title ? ['p', { class: 'text-sm text-muted-foreground mt-2' }, title] : null,
      ],
    ]
  },

  addCommands() {
    return {
      setAudioEmbed:
        (options: { src: string; title?: string }) =>
        ({ commands }) => {
          return commands.insertContent({
            type: this.name,
            attrs: {
              src: options.src,
              title: options.title || null,
            },
          })
        },
    }
  },
})
