'use client'

import { useRouter, usePathname } from '@/i18n/navigation'
import { useLocale } from 'next-intl'
import { cn } from '@/lib/utils'

const LOCALES = [
  { code: 'en' as const, label: 'EN' },
  { code: 'ru' as const, label: 'RU' },
] as const

export function LanguageSwitcher({ className }: { className?: string }) {
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    router.replace(pathname, { locale: e.target.value })
  }

  return (
    <select
      value={locale}
      onChange={handleChange}
      className={cn(
        'cursor-pointer rounded-md border border-white/10 bg-slate-900/50 px-2 py-1 text-sm text-slate-300 transition-colors hover:border-[var(--blog-color-accent)] hover:text-white focus:outline-none focus:ring-1 focus:ring-[var(--blog-color-accent)]',
        className
      )}
    >
      {LOCALES.map(({ code, label }) => (
        <option key={code} value={code} className="bg-slate-900 text-slate-300">
          {label}
        </option>
      ))}
    </select>
  )
}
