import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { LanguageSwitcher } from './LanguageSwitcher'

export async function BlogHeader() {
  const t = await getTranslations('header')

  return (
    <nav
      className="blog-nav fixed top-0 left-0 right-0 z-50 backdrop-blur-[12px]"
      aria-label="Main navigation"
    >
      <div className="blog-layout">
        <div className="flex items-center justify-between gap-4 min-h-16 py-2">
          <a
            href="https://autoro.tech"
            className="blog-accent hover:text-sky-300 transition-colors font-semibold text-lg"
          >
            {t('brand')}
          </a>
          <div className="flex items-center gap-6 text-sm">
            <a
              href="https://autoro.tech"
              className="blog-text-muted hover:text-[var(--blog-color-accent)] transition-colors"
            >
              {t('home')}
            </a>
            <a
              href="https://autoro.tech/#services"
              className="blog-text-muted hover:text-[var(--blog-color-accent)] transition-colors"
            >
              {t('services')}
            </a>
            <a
              href="https://autoro.tech/#cases"
              className="blog-text-muted hover:text-[var(--blog-color-accent)] transition-colors"
            >
              {t('cases')}
            </a>
            <Link href="/" className="active-nav text-[var(--blog-color-accent)]">
              {t('blog')}
            </Link>
            <LanguageSwitcher />
          </div>
          <a
            href="https://autoro.tech/#contact"
            className="blog-cta rounded-full px-4 py-2 text-sm font-semibold transition-colors"
          >
            {t('contact')}
          </a>
        </div>
      </div>
    </nav>
  )
}
