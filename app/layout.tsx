import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import { ChatbotScript } from '@/components/blog/ChatbotScript'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
    title: 'Autoro Blog',
    description: 'Insights on Automation, AI, and Tech.',
}

export default async function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const messages = await getMessages() ?? {}
    return (
        <html lang="en" className="dark">
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
            </head>
            <body className={`${inter.className} antialiased`}>
                <NextIntlClientProvider messages={messages}>
                    {children}
                    <ChatbotScript />
                </NextIntlClientProvider>
            </body>
        </html>
    )
}
