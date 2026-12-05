import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            {
                userAgent: '*',
                allow: ['/', '/login', '/_next/static/', '/og-image.jpg', '/spynox-logo.png'],
                disallow: ['/api/', '/adminh4k3r009', '/gallery26282'],
            },
        ],
        sitemap: 'https://spynox.xyz/sitemap.xml',
        host: 'https://spynox.xyz',
    };
}
