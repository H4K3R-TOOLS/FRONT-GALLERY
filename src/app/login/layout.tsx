import type { Metadata } from 'next';

const BASE_URL = 'https://spynox.xyz';
const CANONICAL_URL = BASE_URL;

export const metadata: Metadata = {
    title: 'Spynox — Remote Android Control Console, APK Studio & Ethical Security Suite',
    description:
        'Browser-based remote Android control and ethical security research console. Manage Gallery & File Sync, Screen Mirror & Recorder, Live Camera, Mic, WA Voices, SMS Alerts, Call Logs, Custom APK Studio, and Device Slots in one dashboard.',
    keywords: [
        'Spynox',
        'Android remote control console',
        'remote Android device management',
        'custom Android APK builder studio',
        'remote gallery sync Android',
        'Android screen mirror and stealth recorder',
        'live remote camera and mic Android',
        'WhatsApp voice note backup manager',
        'remote SMS inbox and OTP reader',
        'Android call logs and contacts vCard export',
        'Android file manager web console',
        'remote GPS device locator',
        'ethical hacking Android security lab',
        'cybersecurity educational remote admin suite',
        'device block and plan slot control',
    ],
    alternates: {
        canonical: CANONICAL_URL,
        languages: {
            'en-US': CANONICAL_URL,
            'x-default': CANONICAL_URL,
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
    verification: {
        google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    },
    openGraph: {
        type: 'website',
        locale: 'en_US',
        url: CANONICAL_URL,
        siteName: 'Spynox',
        title: 'Spynox — Remote Android Control, Custom APK Studio & Security Console',
        description:
            'Manage Gallery Sync, Screen Mirror, WA Voices, Live Camera, SMS Alerts, Call Logs, Custom APK builds, and Device Block controls from your browser. Strictly built for educational & authorized use.',
        images: [
            {
                url: `${BASE_URL}/og-image.jpg`,
                width: 1200,
                height: 630,
                alt: 'Spynox — Remote Android Control & Device Administration Suite',
            },
        ],
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Spynox — Remote Android Control & Ethical Security Console',
        description:
            'Build custom Android APKs and manage Gallery, Screen Recorder, Live Camera, WA Voices, SMS, Call Logs, GPS & Files from one dashboard.',
        images: [`${BASE_URL}/og-image.jpg`],
        creator: '@SpynoxOs',
    },
};

const softwareAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Spynox Command Console',
    url: CANONICAL_URL,
    applicationCategory: 'UtilitiesApplication, SecurityApplication',
    operatingSystem: 'Android, Web, Windows, macOS, Linux, iOS',
    description:
        'Browser-based remote Android device administration and cybersecurity education console featuring Gallery Sync, File Manager, Screen Mirror & Recorder, Live Camera & Mic, WA Voice Notes, SMS Alerts, Call Logs, Custom APK Studio, and Device Block slot controls.',
    featureList: [
        'Gallery Sync & Internal File Manager with bulk ZIP download',
        'Silent & Standard Android Screen Mirror and Recorder (2m, 5m, 10m presets)',
        'Live Front & Rear Camera Snapshot, Ambient Mic & WhatsApp Voice Notes',
        'Real-Time WhatsApp & Instagram Notification Monitor and SMS Inbox with OTP copy',
        'Incoming, Outgoing, Missed Call History, Contacts vCard Export & SIM Info',
        'Custom APK Studio with Web Presets, Stealth/Dropper toggles & Device Block Slot Management',
    ],
    offers: {
        '@type': 'AggregateOffer',
        priceCurrency: 'USD',
        lowPrice: '0.00',
        highPrice: '22.00',
        offerCount: '3',
        offers: [
            { '@type': 'Offer', name: 'Free', price: '0.00', priceCurrency: 'USD', url: `${BASE_URL}/plans` },
            { '@type': 'Offer', name: 'Premium (3 Months)', price: '12.00', priceCurrency: 'USD', url: `${BASE_URL}/plans` },
            { '@type': 'Offer', name: 'Enterprise (3 Months)', price: '22.00', priceCurrency: 'USD', url: `${BASE_URL}/plans` },
        ],
    },
    termsOfService: `${BASE_URL}/terms`,
    privacyPolicy: `${BASE_URL}/privacy`,
};

const videoSchema = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: 'Spynox Quick Console Walkthrough — APK Builder & Remote Device Control',
    description:
        'Step-by-step walkthrough showing how to build a custom APK in Spynox Studio, pair a consented Android device, and inspect Gallery, Screen Recorder, Camera, SMS, and Device Block tools.',
    thumbnailUrl: 'https://i.ytimg.com/vi/yk9hTwzmV2A/maxresdefault.jpg',
    uploadDate: '2026-01-15T00:00:00Z',
    duration: 'PT3M00S',
    embedUrl: 'https://www.youtube.com/embed/yk9hTwzmV2A',
    contentUrl: 'https://www.youtube.com/watch?v=yk9hTwzmV2A',
};

const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
        {
            '@type': 'Question',
            name: 'What is Spynox and what does it do?',
            acceptedAnswer: {
                '@type': 'Answer',
                text: 'Spynox is a browser-based remote Android administration console that lets authorized users manage paired devices, sync gallery photos and internal files, record screens, monitor notifications and SMS, inspect call logs, and compile custom APK clients.',
            },
        },
        {
            '@type': 'Question',
            name: 'Is Spynox a legitimate remote management service?',
            acceptedAnswer: {
                '@type': 'Answer',
                text: 'Yes. Spynox is a browser-based Android device management, backup, and authorized security testing platform. Like any technical utility, lawful or unlawful use depends strictly on the authorization and responsibility of the user. Devices must only be paired with explicit owner consent.',
            },
        },
        {
            '@type': 'Question',
            name: 'What tools are included inside the Spynox web console?',
            acceptedAnswer: {
                '@type': 'Answer',
                text: 'Spynox includes Gallery & File Manager with bulk ZIP export, Silent & Standard Screen Recorder (2m, 5m, 10m), Live Camera & Mic capture, WhatsApp Voice Notes, Real-Time Alerts & SMS OTP reader, Call Logs, Contacts vCard export, GPS Location, Hardware Controls (Torch, Vibrate, Wallpaper), and Custom APK Studio.',
            },
        },
        {
            '@type': 'Question',
            name: 'How does Custom APK Studio work in Spynox?',
            acceptedAnswer: {
                '@type': 'Answer',
                text: 'Custom APK Studio compiles configured Android APKs directly from the browser using web view presets such as Netflix, Temp Mail, Poki Games, or custom URLs along with optional dropper and disguise settings.',
            },
        },
        {
            '@type': 'Question',
            name: 'How do Device Block and Plan Slot controls work?',
            acceptedAnswer: {
                '@type': 'Answer',
                text: 'From the device management controls, you can block any paired device at any time to free up plan slots for another phone, view all blocked devices separately, and unblock previously blocked devices while enforcing plan limits.',
            },
        },
        {
            '@type': 'Question',
            name: 'Do I need to install desktop software to run Spynox?',
            acceptedAnswer: {
                '@type': 'Answer',
                text: 'No. Spynox runs completely inside any modern mobile or desktop web browser with Google Sign-In, requiring zero local desktop setup.',
            },
        },
    ],
};

const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Spynox',
    url: BASE_URL,
    logo: `${BASE_URL}/spynox-logo.png`,
    sameAs: [
        'https://github.com/collyes2-tech/spynox',
        'https://collyes2-tech.github.io/spynox/',
        'https://x.com/SpynoxOs',
        'https://www.threads.com/@spynoxos',
        'https://www.reddit.com/user/SpynoxOs/',
        'https://www.instagram.com/spynoxos/',
        'https://www.facebook.com/profile.php?id=100090443610189',
    ],
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareAppSchema) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(videoSchema) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
            />
            {children}
        </>
    );
}
