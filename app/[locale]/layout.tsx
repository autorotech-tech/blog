/**
 * Locale Layout
 * Provides locale context and SEO metadata
 * NOTE: Does NOT include html/body tags as they are in root layout.tsx
 */

import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { SUPPORTED_LOCALES, DEFAULT_LOCALE, type Locale } from '@/lib/i18n/config'

export async function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>
}): Promise<Metadata> {
  const { locale } = await params

  return {
    title: {
      template: `%s | Autoro Tech Blog`,
      default: 'Autoro Tech Blog',
    },
    description: 'AI-powered marketing insights and technology blog',
    alternates: {
      canonical: `https://autoro.tech/${locale}/blog`,
      languages: Object.fromEntries(
        SUPPORTED_LOCALES.map((loc) => [
          loc,
          `https://autoro.tech/${loc}/blog`,
        ])
      ),
    },
  }
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params

  // Validate locale - middleware should handle this, but as a fallback return null
  // We can't use notFound() in layout, so we just return empty if invalid
  if (!SUPPORTED_LOCALES.includes(locale as Locale)) {
    return null
  }

  // Just return children - html/body are in root layout.tsx
  return <>{children}</>
}
