import './globals.css'
import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans, Space_Grotesk, JetBrains_Mono } from 'next/font/google'
import Provider from './provider'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'

const plusJakartaSans = Plus_Jakarta_Sans({
    subsets: ['latin'],
    weight: ['300', '400', '500', '600', '700', '800'],
    display: 'swap',
    variable: '--font-plus-jakarta',
})

const spaceGrotesk = Space_Grotesk({
    subsets: ['latin'],
    weight: ['500', '600', '700'],
    display: 'swap',
    variable: '--font-space-grotesk',
})

const jetbrainsMono = JetBrains_Mono({
    subsets: ['latin'],
    weight: ['400', '500', '600', '700'],
    display: 'swap',
    variable: '--font-jetbrains-mono',
})

export const viewport: Viewport = {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
    userScalable: true,
    themeColor: '#131417',
}

export const metadata: Metadata = {
    metadataBase: new URL('https://spynox.xyz'),
    title: {
        default: 'Spynox — Ultimate Remote Command Center & Device Control Suite',
        template: '%s | Spynox'
    },
    description: 'All-in-one secure remote administration and command center. Manage Remote Camera, SMS Logs, Contacts, Audio Notes, Flashlight, Vibration, and Encrypted Vaults across all devices with equal precision and speed.',
    keywords: [
        'Spynox', 'Remote Command Center', 'Android Remote Access', 'Remote Camera Monitoring', 
        'Live Audio Recording', 'SMS Logs Management', 'Remote Contacts Vault', 'Flashlight Controller', 
        'Encrypted Media Vault', 'Device Telemetry Suite', 'Multi-Device Management', 'Secure Remote Suite'
    ],
    authors: [{ name: 'Spynox Team' }],
    creator: 'Spynox Security',
    publisher: 'Spynox Technologies',
    applicationName: 'Spynox Suite',
    category: 'Technology & Security',
    alternates: {
        canonical: 'https://spynox.xyz',
        languages: {
            'en-US': 'https://spynox.xyz',
            'x-default': 'https://h4k3r-gallery.vercel.app',
        },
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
        },
    },
    icons: {
        icon: '/spynox-logo.png',
        shortcut: '/spynox-logo.png',
        apple: '/spynox-logo.png',
    },
    openGraph: {
        type: 'website',
        locale: 'en_US',
        url: 'https://spynox.xyz',
        siteName: 'Spynox Command Suite',
        title: 'Spynox — Ultimate Remote Command Center & All-in-One Suite',
        description: 'Complete remote administration across all endpoints: Remote Camera, SMS Logs, Contacts, Live Audio Notes, Flashlight, and Encrypted Media Vault.',
        images: [
            {
                url: 'https://spynox.xyz/og-image.jpg',
                secureUrl: 'https://spynox.xyz/og-image.jpg',
                width: 1200,
                height: 630,
                type: 'image/jpeg',
                alt: 'Spynox Command Center — Remote Camera, SMS, Audio, Contacts & Media Suite',
            }
        ],
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Spynox — Ultimate Remote Command Center Suite',
        description: 'Manage Remote Camera, SMS Logs, Contacts, Audio Notes, Flashlight, and Encrypted Media Vault across all connected devices.',
        images: ['https://spynox.xyz/og-image.jpg'],
        creator: '@spynox_app',
    },
}

import { getServerSession } from 'next-auth'
import { authOptions } from './api/auth/[...nextauth]/route'

export default async function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const session = await getServerSession(authOptions)

    return (
        <html lang="en" className={`${plusJakartaSans.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}>
            <head>
                <link rel="icon" href="/spynox-logo.png" />
                <link rel="apple-touch-icon" href="/spynox-logo.png" />
                <meta property="og:image" content="https://spynox.xyz/og-image.jpg" />
                <meta property="og:image:secure_url" content="https://spynox.xyz/og-image.jpg" />
                <meta property="og:image:type" content="image/jpeg" />
                <meta property="og:image:width" content="1200" />
                <meta property="og:image:height" content="630" />
                <meta name="twitter:image" content="https://spynox.xyz/og-image.jpg" />
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify({
                            "@context": "https://schema.org",
                            "@type": "WebApplication",
                            "name": "Spynox Command Center",
                            "url": "https://spynox.xyz",
                            "applicationCategory": "SecurityApplication, UtilitiesApplication",
                            "operatingSystem": "Android, Web, Windows, iOS, macOS",
                            "description": "Enterprise-grade secure gallery synchronization and real-time remote device telemetry. Access encrypted photos, videos, SMS logs, contacts, and live captures instantly across all devices.",
                            "offers": {
                                "@type": "AggregateOffer",
                                "priceCurrency": "USD",
                                "lowPrice": "0.00",
                                "highPrice": "29.99",
                                "offerCount": "3"
                            },
                            "author": {
                                "@type": "Organization",
                                "name": "Spynox Security & Sync",
                                "url": "https://spynox.xyz"
                            },
                            "aggregateRating": {
                                "@type": "AggregateRating",
                                "ratingValue": "4.9",
                                "ratingCount": "1280",
                                "bestRating": "5"
                            }
                        })
                    }}
                />
                <script
                    dangerouslySetInnerHTML={{
                        __html: `(function(){try{if(typeof window!=='undefined'){var _nf=window.fetch;Object.defineProperty(window,'__nativeFetch',{value:_nf,writable:false,configurable:false,enumerable:false});Object.defineProperty(window,'fetch',{value:_nf,writable:false,configurable:false,enumerable:true});}}catch(e){}})();`
                    }}
                />
            </head>
            <body className={plusJakartaSans.className}>
                <Provider session={session}>
                    {children}
                </Provider>
                <Analytics />
                <SpeedInsights />
            </body>
        </html>
    )
}
