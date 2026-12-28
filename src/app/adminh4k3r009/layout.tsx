import type { Metadata, Viewport } from 'next';

export const viewport: Viewport = {
    themeColor: '#09090b',
    width: 'device-width',
    initialScale: 1,
};

export const metadata: Metadata = {
    title: 'Spynox Admin Console',
    manifest: '/admin-manifest.webmanifest',
    robots: {
        index: false,
        follow: false,
    },
    appleWebApp: {
        capable: true,
        statusBarStyle: 'black-translucent',
        title: 'Spynox Admin',
    },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
