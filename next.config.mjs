import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./i18n/request.ts')

/** @type {import('next').NextConfig} */
const nextConfig = {
    output: 'standalone',
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: '**.supabase.co',
            },
            {
                protocol: 'https',
                hostname: 'autoro.tech',
            },
            {
                protocol: 'https',
                hostname: 'api.autoro.tech',
            },
            {
                protocol: 'https',
                hostname: 'swoop.autoro.tech',
            },
            {
                protocol: 'http',
                hostname: 'localhost',
            },
            {
                protocol: 'http',
                hostname: '127.0.0.1',
            }
        ],
        // Allow all image formats
        formats: ['image/avif', 'image/webp'],
    }
};

export default withNextIntl(nextConfig);
