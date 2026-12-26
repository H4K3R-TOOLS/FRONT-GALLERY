import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Shield, ArrowLeft, CheckCircle2, AlertTriangle, Scale, Lock } from 'lucide-react';

export const metadata: Metadata = {
    title: 'Terms & Conditions',
    description:
        'Terms of Service and Authorized Use Policy for Spynox — a browser-based remote Android device management, backup, and authorized security testing platform.',
    alternates: {
        canonical: 'https://spynox.xyz/terms',
    },
    robots: {
        index: true,
        follow: true,
    },
};

const sections = [
    {
        icon: Scale,
        title: '1. Nature of Service',
        body: 'Spynox ("the Service") provides a browser-based remote Android device administration, media synchronization, file management, and diagnostic toolkit. Like standard system administration or developer utilities, Spynox is a neutral technical tool: whether it is used lawfully or unlawfully depends entirely on the intent, authorization, and actions of the user.',
    },
    {
        icon: CheckCircle2,
        title: '2. Authorized & Lawful Use Only',
        body: 'You may install and operate Spynox client software ONLY on Android devices that you personally own or for which you have obtained explicit, verifiable, and informed consent from the device owner (for example: personal backup and recovery, parental oversight of minor children where legally permitted, corporate/enterprise fleet management, or authorized cybersecurity labs and ethical hacking research).',
    },
    {
        icon: AlertTriangle,
        title: '3. Prohibited Conduct & User Responsibility',
        body: 'Unauthorized access, covert surveillance of non-consenting adults, stalking, harassment, credential theft, or any violation of local, national, or international cybercrime and privacy laws is strictly prohibited. You are solely and legally responsible for how you deploy, configure, and use Spynox. Spynox and its developers accept zero liability for misuse by third parties and reserve the right to suspend or terminate accounts involved in abuse.',
    },
    {
        icon: Shield,
        title: '4. Plans, Pricing & Fair Usage',
        body: 'Spynox offers Free ($0), Premium ($12 / 3 months), and Enterprise ($22 / 3 months) plans with clearly defined device limits (1, 10, and 40 default paired devices respectively, with custom Enterprise limits assignable by admin) and feature access. Features, pricing, and cloud storage quotas may be updated with notice. Subscriptions are non-transferable and must not be shared to bypass device limits.',
    },
    {
        icon: Lock,
        title: '5. Account Security & Custom Cloud (BYOC)',
        body: 'Accounts are authenticated via Google OAuth. You are responsible for safeguarding access to your Google account and any third-party cloud credentials you connect through Bring Your Own Cloud (BYOC) settings. You may delete synced data or block/remove paired devices at any time from the dashboard.',
    },
    {
        icon: Scale,
        title: '6. Disclaimers & Limitation of Liability',
        body: 'The Service is provided "as is" and "as available" without warranties of uninterrupted availability, fitness for a particular purpose, or compatibility with every Android version or manufacturer restriction. To the maximum extent permitted by law, Spynox shall not be liable for indirect, incidental, or consequential damages arising from use or inability to use the Service.',
    },
];

export default function TermsPage() {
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
                    <Link href="/plans" className="text-xs font-mono text-orange-400 hover:text-orange-300 transition-colors">
                        View Pricing →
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
                                Terms &amp; Conditions
                            </h1>
                            <p className="text-xs font-mono text-orange-400">
                                Effective Date: December 2026 • spynox.xyz
                            </p>
                        </div>
                    </div>
                    <p className="text-sm text-[#9ca3af] leading-relaxed">
                        By accessing or using Spynox, signing in with Google, generating a client APK, or pairing an Android device, you confirm that you have read, understood, and agree to comply with these Terms &amp; Conditions and our{' '}
                        <Link href="/privacy" className="text-orange-400 hover:underline font-semibold">
                            Privacy Policy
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
                        <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
                        <Link href="/plans" className="hover:text-white transition-colors">Pricing</Link>
                        <Link href="/login" className="hover:text-white transition-colors">Home</Link>
                    </div>
                </div>
            </div>
        </main>
    );
}
