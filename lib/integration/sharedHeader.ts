type SharedHeaderParams = {
  locale: string
  blogPath: string
}

const DEFAULT_FRAGMENT_ENDPOINT = 'https://autoro.tech/shared/header-fragment.html'

const LOCALES = [
  { code: 'en', short: 'EN', label: 'English', path: '/en/blog' },
  { code: 'ru', short: 'RU', label: 'Русский', path: '/ru/blog' },
  { code: 'es', short: 'ES', label: 'Español', path: '/es/blog' },
  { code: 'it', short: 'IT', label: 'Italiano', path: '/it/blog' },
  { code: 'fr', short: 'FR', label: 'Français', path: '/fr/blog' },
  { code: 'vi', short: 'VI', label: 'Tiếng Việt', path: '/vi/blog' },
  { code: 'kz', short: 'KZ', label: 'Қазақша', path: '/kz/blog' },
] as const

function buildFallbackFragment({ locale, blogPath }: SharedHeaderParams): string {
  const current = LOCALES.find((l) => l.code === locale)
  const currentLabel = current?.short ?? 'EN'
  const langLinks = LOCALES.map(
    (l) => `<a href="https://autoro.tech${l.path}" class="block px-4 py-2 text-sm text-slate-300 hover:text-[var(--blog-color-accent)] hover:bg-white/5 transition-colors rounded-lg">${l.label}</a>`
  ).join('')
  return `
<nav class="blog-nav fixed top-0 left-0 right-0 z-50 backdrop-blur-[12px]">
  <div class="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
    <div class="flex items-center justify-between gap-4 min-h-16 py-2">
      <a href="https://autoro.tech" class="blog-accent hover:text-sky-300 transition-colors font-semibold">Autoro Tech</a>
      <div class="flex items-center gap-4 text-sm">
        <a href="https://autoro.tech" class="blog-text-muted hover:text-[var(--blog-color-accent)] transition-colors">Home</a>
        <a href="https://autoro.tech/#services" class="blog-text-muted hover:text-[var(--blog-color-accent)] transition-colors">Services</a>
        <a href="https://autoro.tech/#cases" class="blog-text-muted hover:text-[var(--blog-color-accent)] transition-colors">Cases</a>
        <a href="${blogPath.startsWith('/') ? 'https://autoro.tech' + blogPath : blogPath}" class="text-[var(--blog-color-accent)]">Blog</a>
        <div class="relative group">
          <button type="button" class="flex items-center gap-1.5 px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors" aria-haspopup="true" aria-expanded="false" id="blog-lang-btn">
            <span>${currentLabel}</span>
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
          </button>
          <div class="absolute top-full right-0 mt-1 py-1 min-w-[140px] bg-slate-900/95 border border-white/10 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50" role="menu">
            ${langLinks}
          </div>
        </div>
      </div>
      <a href="https://autoro.tech/#contact" class="blog-cta rounded-full px-4 py-2 text-sm font-semibold transition-colors">Contact</a>
    </div>
  </div>
</nav>`
}

function applyPlaceholders(
  fragment: string,
  { locale, blogPath }: SharedHeaderParams
): string {
  return fragment
    .replaceAll('{{LOCALE}}', locale)
    .replaceAll('{{BLOG_PATH}}', blogPath)
}

export async function getSharedHeaderFragment(params: SharedHeaderParams): Promise<string> {
  // Use built-in header with language switcher so it's always available
  return buildFallbackFragment(params)

  // Optional: fetch from CDN when SHARED_HEADER_ENDPOINT is set and you need a different fragment
  // const endpoint = process.env.SHARED_HEADER_ENDPOINT || process.env.NEXT_PUBLIC_SHARED_HEADER_ENDPOINT || DEFAULT_FRAGMENT_ENDPOINT
  // const url = new URL(endpoint); url.searchParams.set('locale', params.locale); url.searchParams.set('blogPath', params.blogPath)
  // try { const res = await fetch(url.toString(), { headers: { Accept: 'text/html' }, next: { revalidate: 300 } })
  //   if (!res.ok) return buildFallbackFragment(params)
  //   const fragment = (await res.text()).trim()
  //   if (!fragment) return buildFallbackFragment(params)
  //   return applyPlaceholders(fragment, params)
  // } catch { return buildFallbackFragment(params) }
}

