/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    swcMinify: true,
    compress: true,
    poweredByHeader: false,
    images: {
        formats: ['image/avif', 'image/webp'],
        domains: [
            'spynox-media-vault-2026.s3.us-east-1.amazonaws.com',
            'spynox-media-vault-2026.s3.amazonaws.com',
            'pub-5b4a6b6f87d24e218dc9dcd6a47ec39b.r2.dev',
            'upload.wikimedia.org',
            'images.unsplash.com'
        ],
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'images.unsplash.com',
            },
            {
                protocol: 'https',
                hostname: '**.amazonaws.com',
            },
            {
                protocol: 'https',
                hostname: '**.cloudfront.net',
            },
            {
                protocol: 'https',
                hostname: '**.r2.dev',
            }
        ],
        unoptimized: false,
    },
    modularizeImports: {
        'lucide-react': {
            transform: 'lucide-react/dist/esm/icons/{{kebabCase member}}',
        },
    },
    async headers() {
        return [
            {
                source: '/login',
                headers: [
                    { key: 'X-Robots-Tag', value: 'index, follow, max-image-preview:large, max-snippet:-1' },
                    { key: 'X-Content-Type-Options', value: 'nosniff' },
                    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
                ],
            },
            {
                source: '/(adminh4k3r009|gallery26282)/:path*',
                headers: [
                    { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
                ],
            },
        ];
    },
};

module.exports = nextConfig;
