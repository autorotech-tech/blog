'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

export function ChatbotScript() {
  const pathname = usePathname()

  useEffect(() => {
    // Detect language from pathname
    const lang = pathname?.includes('/ru/') ? 'ru' :
                 pathname?.includes('/es/') ? 'es' :
                 pathname?.includes('/it/') ? 'it' :
                 pathname?.includes('/fr/') ? 'fr' :
                 pathname?.includes('/vi/') ? 'vi' :
                 pathname?.includes('/kz/') ? 'kz' : 'en'

    // Set language on html element for chatbot detection
    document.documentElement.setAttribute('lang', lang)

    // Load chatbot CSS if not already loaded
    if (!document.querySelector('link[data-chatbot-css]')) {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = 'https://autoro.tech/chatbot.css?v=2'
      link.setAttribute('data-chatbot-css', '1')
      document.head.appendChild(link)
    }

    // Only load script once
    if (document.querySelector('script[data-chatbot-js]')) {
      return
    }

    // Load chatbot script
    const script = document.createElement('script')
    script.src = 'https://autoro.tech/chatbot.js'
    script.setAttribute('data-chatbot-js', '1')
    script.async = true
    script.onload = () => {
      // Script loaded, chatbot will initialize automatically
      console.log('Chatbot script loaded')
    }
    document.body.appendChild(script)

    return () => {
      // Cleanup if needed
    }
  }, [pathname])

  return null
}

