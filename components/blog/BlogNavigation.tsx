'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LanguageSwitcher } from './LanguageSwitcher'

export function BlogNavigation() {
  const pathname = usePathname()
  const locale = pathname?.split('/')[1] || 'en'
  const blogBase = locale === 'en' ? '/blog' : `/${locale}/blog`
  const isOnBlogList = pathname === '/blog' || pathname === `/${locale}/blog`

  return (
    <nav className="glass-card fixed top-0 left-0 right-0 z-50 border-b border-[rgba(0,245,212,0.08)]">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link 
              href="https://autoro.tech" 
              className="flex items-center gap-2 text-[#00F5D4] hover:text-[#38bdf8] transition-colors font-medium"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              <span className="hidden sm:inline">Autoro Tech</span>
            </Link>
            <Link 
              href={blogBase}
              className={`text-sm font-medium transition-colors ${
                isOnBlogList 
                  ? 'text-[#00F5D4]' 
                  : 'text-slate-400 hover:text-[#00F5D4]'
              }`}
            >
              Blog
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <LanguageSwitcher />
          </div>
        </div>
      </div>
    </nav>
  )
}

