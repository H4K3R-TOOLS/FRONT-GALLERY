import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
    const now = new Date();
    return [
        {
            url: 'https://spynox.xyz',
            lastModified: now,
            changeFrequency: 'weekly',
            priority: 1.0,
        },
        {
            url: 'https://spynox.xyz/login',
            lastModified: now,
            changeFrequency: 'weekly',
            priority: 0.95,
        },
        {
            url: 'https://spynox.xyz/plans',
            lastModified: now,
            changeFrequency: 'weekly',
            priority: 0.9,
        },
        {
            url: 'https://spynox.xyz/terms',
            lastModified: now,
            changeFrequency: 'monthly',
            priority: 0.6,
        },
        {
            url: 'https://spynox.xyz/privacy',
            lastModified: now,
            changeFrequency: 'monthly',
            priority: 0.6,
        },
    ];
}
