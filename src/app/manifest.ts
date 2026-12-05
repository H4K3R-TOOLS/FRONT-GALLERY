import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: 'Spynox — Remote Android Command Console',
        short_name: 'Spynox',
        description:
            'Browser-based remote Android administration, custom APK studio, encrypted media sync, and ethical security education console.',
        start_url: '/login',
        display: 'standalone',
        background_color: '#131417',
        theme_color: '#131417',
        icons: [
            {
                src: '/spynox-logo.png',
                sizes: '512x512',
                type: 'image/png',
            },
        ],
    };
}
