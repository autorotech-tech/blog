'use client'

import { useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { SUPPORTED_LOCALES, localeNames, type Locale } from '@/lib/i18n/config'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface LanguageSwitcherProps {
  currentLocale: string
}

export function LanguageSwitcher({ currentLocale }: LanguageSwitcherProps) {
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const pathname = usePathname()

  const handleLanguageChange = (locale: Locale) => {
    setOpen(false)
    // Replace locale in pathname
    const pathWithoutLocale = pathname?.replace(/^\/[^/]+/, '') || ''
    const newPath = `/${locale}${pathWithoutLocale}` || `/${locale}/blog`
    router.push(newPath)
  }

  const currentLangName = localeNames[currentLocale as Locale] || localeNames.en

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          className="border-[rgba(0,245,212,0.3)] hover:border-[#00F5D4] hover:text-[#00F5D4] text-slate-300"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
          </svg>
          {currentLangName}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent 
        align="end" 
        className="bg-[#0F172A] border-[rgba(0,245,212,0.2)] min-w-[150px]"
      >
        {SUPPORTED_LOCALES.map((locale) => (
          <DropdownMenuItem
            key={locale}
            onClick={() => handleLanguageChange(locale)}
            className={`cursor-pointer text-slate-300 hover:text-[#00F5D4] hover:bg-[rgba(0,245,212,0.1)] ${
              currentLocale === locale ? 'text-[#00F5D4] font-medium' : ''
            }`}
          >
            {localeNames[locale]}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

