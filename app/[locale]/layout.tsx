/**
 * Locale Layout
 * Provides locale context and SEO metadata
 * NOTE: Does NOT include html/body tags as they are in root layout.tsx
 */

import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { hasLocale } from 'next-intl'
import { routing } from '@/i18n/routing'

export async function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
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
        routing.locales.map((loc) => [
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

  if (!hasLocale(routing.locales, locale)) {
    notFound()
  }

  // Just return children - html/body are in root layout.tsx
  return <>{children}</>
}
