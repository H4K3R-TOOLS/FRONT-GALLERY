import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Database, ShieldCheck, Trash2, Lock, Globe, Mail } from 'lucide-react';

export const metadata: Metadata = {
    title: 'Privacy Policy',
    description:
        'Privacy Policy explaining how Spynox handles Google OAuth authentication, paired device data, media synchronization, BYOC custom cloud storage, and user deletion rights.',
    alternates: {
        canonical: 'https://spynox.xyz/privacy',
    },
    robots: {
        index: true,
        follow: true,
    },
};

const sections = [
    {
        icon: Globe,
        title: '1. Account & Authentication Data',
        body: 'When you sign in via Google OAuth, Spynox receives only the basic profile information you authorize (name, email address, and profile avatar) plus an internal account identifier (UUID). We never see or store your Google password.',
    },
    {
        icon: Database,
        title: '2. Paired Device & Synced Data',
        body: 'When you explicitly pair an authorized Android device, the console processes data you request to sync or inspect—such as gallery photos/videos, file listings, device specifications, location coordinates, notifications, call logs, SMS, contacts, and audio clips—solely to display and manage them inside your authenticated dashboard.',
    },
    {
        icon: ShieldCheck,
        title: '3. Storage & Bring Your Own Cloud (BYOC)',
        body: 'By default, synced media is stored on encrypted, access-controlled cloud storage scoped to your account UUID. Premium and Enterprise users can connect their own supported cloud storage (BYOC) so media is written directly to their own provider instead of Spynox-managed storage.',
    },
    {
        icon: Lock,
        title: '4. Security & Data Protection',
        body: 'All web, API, and WebSocket communications run over TLS/HTTPS. Storage access keys and session tokens are protected with server-side controls, strict account isolation, and origin restrictions. We do not sell, rent, or trade your personal data or device data to advertisers or data brokers.',
    },
    {
        icon: Trash2,
        title: '5. Retention, Blocking & Deletion Rights',
        body: 'You have full control over your data: you can delete individual photos, audio clips, or folders, block or permanently remove paired devices, and request full account deletion at any time. Automated storage lifecycle rules also prune stale cached files to keep infrastructure lean and safe.',
    },
    {
        icon: Mail,
        title: '6. Policy Updates & Contact',
        body: 'We may update this Privacy Policy as Spynox introduces new features or infrastructure improvements. Material updates will be reflected by the effective date on this page. For privacy requests, data deletion, or abuse reports, reach out through the official support channels listed on spynox.xyz.',
    },
];

export default function PrivacyPage() {
    return (
        <main className="min-h-screen bg-[#131417] text-[#f1f3f5] px-4 sm:px-6 py-10 sm:py-16">
            <div className="max-w-3xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between gap-4">
                    <Link
                        href="/login"
                        className="clay-capsule inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-[#9ca3af] hover:text-white transition-colors"
                    >
                        <ArrowLeft size={14} />
                        <span>Back to Spynox</span>
                    </Link>
                    <Link href="/terms" className="text-xs font-mono text-orange-400 hover:text-orange-300 transition-colors">
                        Terms &amp; Conditions →
                    </Link>
                </div>

                {/* Title Block */}
                <div className="clay-card p-6 sm:p-8 space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="clay-icon-pod w-11 h-11 rounded-2xl p-2 flex items-center justify-center shrink-0">
                            <Image src="/spynox-logo.png" alt="Spynox" width={36} height={36} className="w-full h-full object-contain" />
                        </div>
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                                Privacy Policy
                            </h1>
                            <p className="text-xs font-mono text-orange-400">
                                Effective Date: December 2026 • spynox.xyz
                            </p>
                        </div>
                    </div>
                    <p className="text-sm text-[#9ca3af] leading-relaxed">
                        Spynox respects user privacy and processes data strictly to provide browser-based remote Android management and media sync for authorized devices. Review this policy alongside our{' '}
                        <Link href="/terms" className="text-orange-400 hover:underline font-semibold">
                            Terms &amp; Conditions
                        </Link>
                        .
                    </p>
                </div>

                {/* Sections */}
                <div className="space-y-4">
                    {sections.map((section) => {
                        const Icon = section.icon;
                        return (
                            <section key={section.title} className="clay-card p-5 sm:p-6 space-y-2.5">
                                <div className="flex items-center gap-2.5">
                                    <div className="clay-icon-pod w-8 h-8 rounded-xl flex items-center justify-center text-orange-400 shrink-0">
                                        <Icon size={15} />
                                    </div>
                                    <h2 className="text-sm sm:text-base font-bold text-[#f1f3f5]">
                                        {section.title}
                                    </h2>
                                </div>
                                <p className="text-xs sm:text-sm text-[#9ca3af] leading-relaxed">
                                    {section.body}
                                </p>
                            </section>
                        );
                    })}
                </div>

                {/* Footer Links */}
                <div className="pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-[#9ca3af]">
                    <span>© 2026 Spynox. All rights reserved.</span>
                    <div className="flex items-center gap-4">
                        <Link href="/terms" className="hover:text-white transition-colors">Terms</Link>
                        <Link href="/plans" className="hover:text-white transition-colors">Pricing</Link>
                        <Link href="/login" className="hover:text-white transition-colors">Home</Link>
                    </div>
                </div>
            </div>
        </main>
    );
}
