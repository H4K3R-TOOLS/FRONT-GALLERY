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
        default: 'Spynox — Remote Android Device Management & Authorized Security Console',
        template: '%s | Spynox'
    },
    description: 'Browser-based remote Android device management, encrypted gallery synchronization, custom APK studio, and authorized security testing platform. Manage consented devices with Gallery Sync, File Manager, Screen Mirror, Camera, Mic, SMS, Call Logs, and BYOC cloud storage.',
    keywords: [
        'Spynox', 'Remote Android Device Management', 'Android Remote Administration', 'Authorized Security Lab',
        'Custom APK Builder Studio', 'Encrypted Media Sync', 'Android File Manager Web', 'Live Camera Monitoring',
        'Screen Mirror Recorder', 'SMS Logs Management', 'Multi-Device Fleet Console', 'BYOC Cloud Storage'
    ],
    authors: [{ name: 'Spynox Team', url: 'https://spynox.xyz' }],
    creator: 'Spynox',
    publisher: 'Spynox',
    applicationName: 'Spynox Console',
    category: 'Technology, Productivity & Device Management',
    alternates: {
        canonical: 'https://spynox.xyz',
        languages: {
            'en-US': 'https://spynox.xyz',
            'x-default': 'https://spynox.xyz',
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
        siteName: 'Spynox',
        title: 'Spynox — Remote Android Device Management & Security Console',
        description: 'Manage authorized Android devices from your browser: Gallery Sync, File Manager, Screen Mirror, Camera, Audio, SMS, Call Logs, APK Studio & BYOC Custom Cloud. Free, $12 Premium, and $22 Enterprise (3-month) plans.',
        images: [
            {
                url: 'https://spynox.xyz/og-image.jpg',
                secureUrl: 'https://spynox.xyz/og-image.jpg',
                width: 1200,
                height: 630,
                type: 'image/jpeg',
                alt: 'Spynox — Remote Android Device Management Console',
            }
        ],
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Spynox — Remote Android Device Management Console',
        description: 'Manage consented Android devices, Gallery Sync, Files, Camera, Audio, Screen Mirror, SMS & Custom APK builds from any browser.',
        images: ['https://spynox.xyz/og-image.jpg'],
        creator: '@SpynoxOs',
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
                <link rel="alternate" type="text/plain" href="https://spynox.xyz/llms.txt" title="Spynox AI & LLM Overview" />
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
                            "name": "Spynox",
                            "alternateName": "Spynox Remote Android Management Console",
                            "url": "https://spynox.xyz",
                            "applicationCategory": "UtilitiesApplication, SecurityApplication",
                            "operatingSystem": "Android, Web, Windows, iOS, macOS, Linux",
                            "description": "Browser-based remote Android device administration, encrypted gallery sync, custom APK studio, and authorized security testing console. Strictly intended for consented devices, personal backup, parental oversight, enterprise fleets, and cybersecurity education.",
                            "termsOfService": "https://spynox.xyz/terms",
                            "privacyPolicy": "https://spynox.xyz/privacy",
                            "offers": {
                                "@type": "AggregateOffer",
                                "priceCurrency": "USD",
                                "lowPrice": "0.00",
                                "highPrice": "22.00",
                                "offerCount": "3",
                                "offers": [
                                    { "@type": "Offer", "name": "Free", "price": "0.00", "priceCurrency": "USD", "url": "https://spynox.xyz/plans" },
                                    { "@type": "Offer", "name": "Premium (3 Months)", "price": "12.00", "priceCurrency": "USD", "url": "https://spynox.xyz/plans" },
                                    { "@type": "Offer", "name": "Enterprise (3 Months)", "price": "22.00", "priceCurrency": "USD", "url": "https://spynox.xyz/plans" }
                                ]
                            },
                            "publisher": {
                                "@type": "Organization",
                                "name": "Spynox",
                                "url": "https://spynox.xyz",
                                "logo": "https://spynox.xyz/spynox-logo.png",
                                "sameAs": [
                                    "https://x.com/SpynoxOs",
                                    "https://www.threads.com/@spynoxos",
                                    "https://www.reddit.com/user/SpynoxOs/",
                                    "https://www.instagram.com/spynoxos/",
                                    "https://www.facebook.com/profile.php?id=100090443610189"
                                ]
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
