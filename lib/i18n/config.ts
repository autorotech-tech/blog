/**
 * i18n Configuration
 * Supported locales and default settings
 * Matching autoro.tech landing page languages
 */

export type Locale = 'en' | 'ru' | 'es' | 'it' | 'fr' | 'vi' | 'kz'

export const SUPPORTED_LOCALES: Locale[] = ['en', 'ru', 'es', 'it', 'fr', 'vi', 'kz']
export const DEFAULT_LOCALE: Locale = 'en'

export const localeNames: Record<Locale, string> = {
  en: 'English',
  ru: 'Русский',
  es: 'Español',
  it: 'Italiano',
  fr: 'Français',
  vi: 'Tiếng Việt',
  kz: 'Қазақша',
}

