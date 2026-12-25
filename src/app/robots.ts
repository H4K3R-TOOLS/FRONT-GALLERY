import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
    const publicAllow = ['/', '/login', '/plans', '/terms', '/privacy', '/llms.txt', '/_next/static/', '/og-image.jpg', '/spynox-logo.png'];
    const privateDisallow = ['/api/', '/adminh4k3r009', '/gallery26282', '/settings/'];

    return {
        rules: [
            {
                userAgent: '*',
                allow: publicAllow,
                disallow: privateDisallow,
            },
            {
                userAgent: [
                    'GPTBot',
                    'OAI-SearchBot',
                    'ChatGPT-User',
                    'Google-Extended',
                    'PerplexityBot',
                    'ClaudeBot',
                    'Applebot-Extended',
                ],
                allow: ['/', '/login', '/plans', '/terms', '/privacy', '/llms.txt'],
                disallow: privateDisallow,
            },
        ],
        sitemap: 'https://spynox.xyz/sitemap.xml',
        host: 'https://spynox.xyz',
    };
}
