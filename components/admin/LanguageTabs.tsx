'use client'

import { Button } from '@/components/ui/button'
import { SUPPORTED_LOCALES, localeNames, type Locale } from '@/lib/i18n/config'

interface LanguageTabsProps {
  activeLocale: Locale
  onLocaleChange: (locale: Locale) => void
  translations: Record<Locale, { title: string; content: string }>
}

export function LanguageTabs({ activeLocale, onLocaleChange, translations }: LanguageTabsProps) {
  return (
    <div className="flex gap-2 mb-4 border-b border-[rgba(0,245,212,0.1)]">
      {SUPPORTED_LOCALES.map((locale) => {
        const hasContent = translations[locale]?.title || translations[locale]?.content
        return (
          <Button
            key={locale}
            type="button"
            variant={activeLocale === locale ? 'default' : 'ghost'}
            onClick={() => onLocaleChange(locale)}
            className="rounded-b-none border-b-2 border-transparent data-[state=active]:border-[#00F5D4]"
            title={hasContent ? 'Есть контент' : 'Пусто'}
          >
            {localeNames[locale]}
            {hasContent && (
              <span className="ml-2 w-2 h-2 bg-green-500 rounded-full" />
            )}
          </Button>
        )
      })}
    </div>
  )
}
