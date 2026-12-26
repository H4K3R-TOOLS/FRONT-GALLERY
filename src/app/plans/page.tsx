"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { signIn, useSession } from 'next-auth/react';
import { SpynoxSpinner } from '@/components/ui/MotionPrimitives';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ArrowLeft, Check, X, ArrowRight, Globe, Cloud, Smartphone
} from 'lucide-react';
import {
    CurrencyInfo,
    PLAN_PRICES_USD,
    SUPPORTED_CURRENCIES,
    detectCurrencyFromBrowserTimezone,
    formatUsdToLocal,
    getCurrencyByCode,
} from '@/lib/currency';

type PlanId = 'basic' | 'premium' | 'enterprise';

interface FeatureRow {
    label: string;
    category: 'Core' | 'Hardware & Cloud' | 'Enterprise';
    basic: string | boolean;
    premium: string | boolean;
    enterprise: string | boolean;
}

const COMPARISON_ROWS: FeatureRow[] = [
    { label: 'Connected Devices', category: 'Core', basic: '1', premium: '10', enterprise: '40' },
    { label: 'Media Sync Quota', category: 'Core', basic: '600 photos', premium: 'Unlimited', enterprise: 'Unlimited' },
    { label: 'Flashlight, Vibration & Wallpaper', category: 'Core', basic: true, premium: true, enterprise: true },
    { label: 'Device Info, Accounts & SIM', category: 'Core', basic: true, premium: true, enterprise: true },
    { label: 'Live Dual Camera & Video Record', category: 'Hardware & Cloud', basic: false, premium: true, enterprise: true },
    { label: 'Live Microphone & Voice Record', category: 'Hardware & Cloud', basic: false, premium: true, enterprise: true },
    { label: 'File Manager & ZIP Bulk Export', category: 'Hardware & Cloud', basic: false, premium: true, enterprise: true },
    { label: 'GPS Location, Contacts & Call Logs', category: 'Hardware & Cloud', basic: false, premium: true, enterprise: true },
    { label: 'Stealth App Hide', category: 'Hardware & Cloud', basic: false, premium: true, enterprise: true },
    { label: 'Custom Cloud Storage (BYOC)', category: 'Hardware & Cloud', basic: false, premium: true, enterprise: true },
    { label: 'Screen Mirror & Capture', category: 'Enterprise', basic: false, premium: false, enterprise: true },
    { label: 'Alerts (Notification Listener)', category: 'Enterprise', basic: false, premium: false, enterprise: true },
    { label: 'SMS & Texts Interceptor', category: 'Enterprise', basic: false, premium: false, enterprise: true },
    { label: 'WA Voices Grabber', category: 'Enterprise', basic: false, premium: false, enterprise: true },
];

export default function PlansPage() {
    const { data: session, status: sessionStatus } = useSession();
    const isAuthenticated = sessionStatus === 'authenticated' && Boolean(session?.user);
    const currentPlan = String((session?.user as any)?.plan || 'basic').toLowerCase() as PlanId | 'standard';
    const userEmail = session?.user?.email || '';
    const userUuid = String((session?.user as any)?.uuid || (session?.user as any)?.id || '');
    const [googleLoadingId, setGoogleLoadingId] = useState<string | null>(null);

    const handleGoogleLogin = (id: string) => {
        setGoogleLoadingId(id);
        signIn('google', { callbackUrl: '/plans' });
    };

    const [currency, setCurrency] = useState<CurrencyInfo>(() => SUPPORTED_CURRENCIES[0]);
    const [mobileTier, setMobileTier] = useState<PlanId>(
        currentPlan === 'enterprise' ? 'enterprise' : 'premium'
    );

    useEffect(() => {
        const savedCode = typeof window !== 'undefined' ? localStorage.getItem('spynox_currency') : null;
        if (savedCode) {
            setCurrency(getCurrencyByCode(savedCode));
            return;
        }
        fetch('/api/geo-currency', { cache: 'no-store' })
            .then(r => r.json())
            .then(data => {
                if (data?.code && data.code !== 'USD') setCurrency(getCurrencyByCode(data.code));
                else setCurrency(detectCurrencyFromBrowserTimezone());
            })
            .catch(() => setCurrency(detectCurrencyFromBrowserTimezone()));
    }, []);

    const handleCurrencyChange = (code: string) => {
        const next = getCurrencyByCode(code);
        setCurrency(next);
        try { localStorage.setItem('spynox_currency', next.code); } catch {}
    };

    const getWhatsAppLink = (planName: string, usdPrice: number, maxDevices?: number) => {
        const localStr = currency.code !== 'USD' ? ` (~${formatUsdToLocal(usdPrice, currency)} ${currency.code})` : '';
        const msg = [
            `*SPYNOX PLAN UPGRADE REQUEST* 🚀`,
            ``,
            `Hello team, I want to upgrade my account:`,
            ``,
            `• *Selected Plan:* *${planName.toUpperCase()}*`,
            `• *Price:* *$${usdPrice} USD / 3 months*${localStr}`,
            `• *Duration:* *3 Months (90 Days)*`,
            ...(maxDevices ? [`• *Device Limit:* Up to *${maxDevices} devices*`] : []),
            `• *Current Plan:* ${(currentPlan || 'basic').toUpperCase()}`,
            ``,
            `*Account Details:*`,
            `• *Email:* \`${userEmail || 'N/A'}\``,
            `• *User ID:* \`${userUuid || 'N/A'}\``,
            ``,
            `Please send payment details for instant activation. Thank you! ✅`,
        ].join('\n');
        return `https://wa.me/923460257488?text=${encodeURIComponent(msg)}`;
    };

    const tiers: Array<{
        id: PlanId;
        short: string;
        name: string;
        tagline: string;
        usd: number;
        maxDevices: number;
        iconSrc: string;
        tag?: string;
        tagClass?: string;
        accentText: string;
        cardClass: string;
        topGlow: string;
        barClass: string;
        ctaClass: string;
        highlights: string[];
    }> = [
        {
            id: 'basic',
            short: 'Free',
            name: 'Starter',
            tagline: 'Essential sync & device tools',
            usd: PLAN_PRICES_USD.basic,
            maxDevices: 1,
            iconSrc: '/icons/icon-plan-free.webp',
            accentText: 'text-zinc-300',
            cardClass: 'bg-[#0e1015] border border-white/[0.08] hover:border-white/[0.16]',
            topGlow: 'from-white/[0.06] via-transparent to-transparent',
            barClass: 'bg-zinc-400',
            ctaClass: '',
            highlights: [
                '1 connected device',
                '600 photos sync quota',
                'Flashlight, vibration & wallpaper',
                'Device info, accounts & SIM',
            ],
        },
        {
            id: 'premium',
            short: 'Premium',
            name: 'Premium',
            tagline: 'Hardware suite + Custom Cloud',
            usd: PLAN_PRICES_USD.premium,
            maxDevices: 10,
            iconSrc: '/icons/icon-plan-premium.webp',
            tag: 'Popular',
            tagClass: 'bg-amber-500/15 text-amber-300 border border-amber-400/35',
            accentText: 'text-amber-300',
            cardClass: 'bg-[#12100d] border border-amber-500/35 hover:border-amber-400/60 shadow-[0_20px_60px_rgba(245,158,11,0.10)]',
            topGlow: 'from-amber-500/[0.12] via-transparent to-transparent',
            barClass: 'bg-gradient-to-r from-amber-400 to-orange-500',
            ctaClass: 'bg-gradient-to-r from-amber-400 to-orange-500 text-black shadow-[0_8px_28px_rgba(245,158,11,0.32)] hover:brightness-110',
            highlights: [
                'Up to 10 connected devices',
                'Unlimited photos & videos',
                'Live camera, mic & GPS',
                'File manager, contacts & call logs',
                'Stealth hide & ZIP bulk export',
                'Custom Cloud Storage (BYOC)',
            ],
        },
        {
            id: 'enterprise',
            short: 'Enterprise',
            name: 'Enterprise',
            tagline: 'Complete command suite for fleets',
            usd: PLAN_PRICES_USD.enterprise,
            maxDevices: 40,
            iconSrc: '/icons/icon-plan-enterprise.webp',
            tag: 'Full Suite',
            tagClass: 'bg-purple-500/15 text-purple-300 border border-purple-400/35',
            accentText: 'text-purple-300',
            cardClass: 'bg-[#110e17] border border-purple-500/35 hover:border-purple-400/60 shadow-[0_20px_60px_rgba(168,85,247,0.10)]',
            topGlow: 'from-purple-500/[0.14] via-transparent to-transparent',
            barClass: 'bg-gradient-to-r from-purple-500 to-indigo-400',
            ctaClass: 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-[0_8px_28px_rgba(168,85,247,0.34)] hover:brightness-110',
            highlights: [
                'Up to 40 connected devices',
                'Everything in Premium + BYOC',
                'Screen Mirror & Capture',
                'Alerts (Notification Listener)',
                'SMS & Texts Interceptor',
                'WA Voices Grabber',
            ],
        },
    ];

    const renderTierCard = (tier: typeof tiers[number]) => {
        const isActive = currentPlan === tier.id;
        const canUpgrade = !isActive && (
            (tier.id === 'premium' && (currentPlan === 'basic' || currentPlan === 'standard')) ||
            (tier.id === 'enterprise' && currentPlan !== 'enterprise')
        );
        const localPrice = formatUsdToLocal(tier.usd, currency);
        const capacityPct = Math.round((tier.maxDevices / 40) * 100);

        return (
            <div
                key={tier.id}
                className={`relative rounded-3xl overflow-hidden transition-all duration-200 flex flex-col justify-between ${tier.cardClass}`}
            >
                {/* Soft top rim light (inside card, never overflows border) */}
                <div className={`pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b ${tier.topGlow}`} />

                <div className="relative p-5 sm:p-6 space-y-5">
                    {/* Header Row — Badge cleanly INSIDE card */}
                    <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="w-12 h-12 rounded-2xl bg-[#131417] border border-white/10 overflow-hidden shrink-0">
                                <img src={tier.iconSrc} alt={tier.name} className="w-full h-full object-cover" />
                            </div>
                            <div className="min-w-0">
                                <h3 className="font-display text-lg font-bold text-white leading-tight">{tier.name}</h3>
                                <p className="text-xs text-white/45 truncate mt-0.5">{tier.tagline}</p>
                            </div>
                        </div>

                        {isActive ? (
                            <span className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider bg-orange-500/15 text-orange-300 border border-orange-500/35 shrink-0">
                                Active
                            </span>
                        ) : tier.tag ? (
                            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider shrink-0 ${tier.tagClass}`}>
                                {tier.tag}
                            </span>
                        ) : null}
                    </div>

                    {/* Price Block */}
                    <div className="pb-4 border-b border-white/[0.07]">
                        <div className="flex items-baseline gap-1.5 flex-wrap">
                            <span className="font-mono text-3xl sm:text-4xl font-black text-white tracking-tight tabular-nums">
                                {tier.usd === 0 ? 'Free' : (currency.code === 'USD' ? `$${tier.usd}` : `~${localPrice}`)}
                            </span>
                            {tier.usd > 0 && (
                                <span className="text-xs font-mono text-white/45">/ 3 mo</span>
                            )}
                        </div>
                        <p className="text-[11px] font-mono text-white/40 mt-1">
                            {tier.usd === 0
                                ? 'No card required'
                                : currency.code === 'USD'
                                    ? '3-month access · USD'
                                    : `$${tier.usd} USD / 3 months`}
                        </p>
                    </div>

                    {/* Device Limit Meter */}
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-mono">
                            <span className="text-white/50 flex items-center gap-1.5">
                                <Smartphone size={12} className="text-white/35" />
                                Device Limit
                            </span>
                            <span className={`font-bold tabular-nums ${tier.accentText}`}>
                                {tier.maxDevices} {tier.maxDevices === 1 ? 'device' : 'devices'}
                            </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                            <div className={`h-full rounded-full ${tier.barClass}`} style={{ width: `${Math.max(8, capacityPct)}%` }} />
                        </div>
                    </div>

                    {/* Highlights */}
                    <ul className="space-y-2.5">
                        {tier.highlights.map((item) => (
                            <li key={item} className="flex items-center gap-2.5 text-xs text-zinc-200">
                                <span className="w-4 h-4 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
                                    <Check size={10} strokeWidth={3} />
                                </span>
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* CTA Footer */}
                <div className="relative p-5 sm:p-6 pt-0">
                    {!isAuthenticated ? (
                        <button
                            type="button"
                            disabled={googleLoadingId !== null}
                            onClick={() => handleGoogleLogin(tier.id)}
                            className={`w-full py-3 rounded-xl font-mono font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer disabled:opacity-75 disabled:cursor-wait ${
                                tier.id === 'basic'
                                    ? 'bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-white'
                                    : tier.ctaClass
                            }`}
                        >
                            {googleLoadingId === tier.id ? (
                                <>
                                    <SpynoxSpinner size="xs" tone={tier.id === 'basic' ? 'white' : 'orange'} />
                                    <span>Connecting Google...</span>
                                </>
                            ) : (
                                <>
                                    <span className="w-4 h-4 rounded-full bg-white flex items-center justify-center shrink-0">
                                        <svg width="10" height="10" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                                    </span>
                                    <span>Continue with Google</span>
                                </>
                            )}
                        </button>
                    ) : isActive ? (
                        <div className="w-full py-3 rounded-xl bg-white/[0.04] border border-white/10 text-center text-xs font-mono font-bold uppercase tracking-wider text-white/50">
                            Current Plan
                        </div>
                    ) : canUpgrade ? (
                        <a
                            href={getWhatsAppLink(tier.name, tier.usd, tier.maxDevices)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`w-full py-3 rounded-xl font-mono font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${tier.ctaClass}`}
                        >
                            <span>Upgrade to {tier.name}</span>
                            <ArrowRight size={14} />
                        </a>
                    ) : (
                        <div className="w-full py-3 rounded-xl bg-white/[0.02] border border-white/[0.06] text-center text-xs font-mono font-bold uppercase tracking-wider text-white/30">
                            Included
                        </div>
                    )}
                </div>
            </div>
        );
    };

    const renderCell = (val: string | boolean, cls?: string) => {
        if (typeof val === 'boolean') {
            return val ? (
                <span className="inline-flex w-5 h-5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 items-center justify-center">
                    <Check size={11} strokeWidth={3} />
                </span>
            ) : (
                <span className="inline-flex w-5 h-5 rounded-full bg-white/[0.03] border border-white/[0.07] text-white/20 items-center justify-center">
                    <X size={10} strokeWidth={2} />
                </span>
            );
        }
        return <span className={`font-mono text-xs font-bold ${cls || 'text-white'}`}>{val}</span>;
    };

    const activeMobileTier = tiers.find(t => t.id === mobileTier) || tiers[1];

    return (
        <div className="min-h-screen bg-[#08090c] text-white font-sans pb-20">
            {/* Top Bar */}
            <header className="sticky top-0 z-40 bg-[#08090c]/95 backdrop-blur-md border-b border-white/[0.06]">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 h-15 py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <Link
                            href="/"
                            className="w-9 h-9 rounded-xl bg-[#12141a] border border-white/10 hover:border-white/25 flex items-center justify-center text-white/70 hover:text-white transition-colors shrink-0"
                            title="Back to Dashboard"
                        >
                            <ArrowLeft size={16} />
                        </Link>
                        <h1 className="font-display text-base font-bold tracking-tight truncate">Plans</h1>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        {isAuthenticated ? (
                            <Link
                                href="/settings/cloud"
                                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#12141a] hover:bg-[#171a22] border border-white/10 text-xs font-mono font-bold text-white/75 hover:text-white transition-colors"
                            >
                                <Cloud size={13} className="text-sky-400" />
                                <span>Custom Cloud</span>
                            </Link>
                        ) : (
                            <button
                                type="button"
                                disabled={googleLoadingId !== null}
                                onClick={() => handleGoogleLogin('topbar')}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-xs font-mono font-black transition-colors cursor-pointer disabled:opacity-75"
                            >
                                {googleLoadingId === 'topbar' ? (
                                    <SpynoxSpinner size="xs" tone="white" />
                                ) : (
                                    <span className="w-4 h-4 rounded-full bg-white flex items-center justify-center shrink-0">
                                        <svg width="10" height="10" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                                    </span>
                                )}
                                <span className="hidden sm:inline">Sign in</span>
                            </button>
                        )}
                        <div className="flex items-center gap-1.5 bg-[#12141a] border border-white/10 rounded-xl px-2.5 py-1.5">
                            <Globe size={13} className="text-orange-400 shrink-0" />
                            <select
                                aria-label="Currency"
                                value={currency.code}
                                onChange={(e) => handleCurrencyChange(e.target.value)}
                                className="bg-transparent text-xs font-mono font-bold text-white outline-none cursor-pointer"
                            >
                                {SUPPORTED_CURRENCIES.map(c => (
                                    <option key={c.code} value={c.code} className="bg-[#12141a] text-white">
                                        {c.code} ({c.symbol.trim()})
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-7 sm:pt-12 space-y-8 sm:space-y-14">
                {/* Clean Title — zero hype badge */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div>
                        <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
                            Choose Your <span className="text-orange-500">Plan</span>
                        </h2>
                        <p className="text-xs sm:text-sm text-white/50 mt-1">
                            Simple 3-month tiers in {currency.code}. Upgrade anytime.
                        </p>
                    </div>
                </div>

                {/* ── MOBILE LAYOUT (< md): Segmented Tier Selector + Focused Card + Clean Checklist ── */}
                <div className="md:hidden space-y-5">
                    <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#0f1116] border border-white/10">
                        {tiers.map((t) => {
                            const selected = mobileTier === t.id;
                            return (
                                <button
                                    key={t.id}
                                    type="button"
                                    onClick={() => setMobileTier(t.id)}
                                    className={`py-2.5 px-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                                        selected
                                            ? t.id === 'enterprise'
                                                ? 'bg-purple-500/20 text-purple-200 border border-purple-500/45'
                                                : t.id === 'premium'
                                                    ? 'bg-amber-500/20 text-amber-200 border border-amber-500/45'
                                                    : 'bg-white/10 text-white border border-white/20'
                                            : 'text-white/45 hover:text-white/75 border border-transparent'
                                    }`}
                                >
                                    <span>{t.short}</span>
                                    <span className="text-[10px] opacity-75">
                                        {t.usd === 0 ? 'Free' : (currency.code === 'USD' ? `$${t.usd}` : formatUsdToLocal(t.usd, currency))}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeMobileTier.id}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.16 }}
                            className="space-y-4"
                        >
                            {renderTierCard(activeMobileTier)}

                            {/* Mobile-Native Feature Breakdown (Zero horizontal scrolling!) */}
                            <div className="rounded-3xl bg-[#0e1015] border border-white/[0.08] p-4 space-y-3">
                                <div className="flex items-center justify-between pb-2 border-b border-white/[0.07]">
                                    <span className="text-xs font-display font-bold text-white">
                                        {activeMobileTier.name} Breakdown
                                    </span>
                                    <span className="text-[10px] font-mono text-white/45">All 14 features</span>
                                </div>
                                <div className="divide-y divide-white/[0.05]">
                                    {COMPARISON_ROWS.map((row) => {
                                        const val = row[activeMobileTier.id];
                                        return (
                                            <div key={row.label} className="py-2.5 flex items-center justify-between gap-3">
                                                <span className={`text-xs ${val === false ? 'text-white/35' : 'text-zinc-200'}`}>
                                                    {row.label}
                                                </span>
                                                <div className="shrink-0">{renderCell(val, activeMobileTier.accentText)}</div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* ── DESKTOP LAYOUT (md+): 3-Column Bento Pricing + Full Comparison Matrix ── */}
                <div className="hidden md:block space-y-12">
                    <div className="grid grid-cols-3 gap-5 items-stretch">
                        {tiers.map(renderTierCard)}
                    </div>

                    <section className="rounded-3xl bg-[#0e1015] border border-white/[0.08] overflow-hidden">
                        <div className="px-6 py-4 border-b border-white/[0.07] flex items-center justify-between">
                            <h3 className="font-display text-base font-bold text-white">Feature Comparison</h3>
                            <span className="text-xs font-mono text-white/40">Side-by-side limits</span>
                        </div>
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-white/[0.07] bg-white/[0.02]">
                                    <th className="py-3.5 px-6 text-[11px] font-mono font-bold uppercase tracking-wider text-white/45">
                                        Capability
                                    </th>
                                    <th className="py-3.5 px-4 text-center text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-300 w-36">
                                        Starter
                                    </th>
                                    <th className="py-3.5 px-4 text-center text-[11px] font-mono font-bold uppercase tracking-wider text-amber-300 w-36">
                                        Premium
                                    </th>
                                    <th className="py-3.5 px-4 text-center text-[11px] font-mono font-bold uppercase tracking-wider text-purple-300 w-36">
                                        Enterprise
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {COMPARISON_ROWS.map((row, idx) => (
                                    <tr
                                        key={row.label}
                                        className={`border-b border-white/[0.04] last:border-b-0 ${idx % 2 === 1 ? 'bg-white/[0.012]' : ''}`}
                                    >
                                        <td className="py-3 px-6 text-xs text-zinc-200 font-medium">{row.label}</td>
                                        <td className="py-3 px-4 text-center">{renderCell(row.basic, 'text-zinc-300')}</td>
                                        <td className="py-3 px-4 text-center">{renderCell(row.premium, 'text-amber-300')}</td>
                                        <td className="py-3 px-4 text-center">{renderCell(row.enterprise, 'text-purple-300')}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </section>
                </div>
            </main>
        </div>
    );
}
