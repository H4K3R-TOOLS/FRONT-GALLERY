"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { motion } from 'framer-motion';
import {
    ArrowLeft, Check, X, ArrowRight, Globe, ShieldCheck, Cloud, Sparkles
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

const COMPARISON_ROWS: Array<{ label: string; free: string | boolean; premium: string | boolean; enterprise: string | boolean }> = [
    { label: 'Connected Devices Limit', free: '1', premium: '10', enterprise: '40' },
    { label: 'Photos & Videos Sync Quota', free: '600 photos', premium: 'Unlimited', enterprise: 'Unlimited' },
    { label: 'Flashlight, Vibration & Wallpaper', free: true, premium: true, enterprise: true },
    { label: 'Device Info, Accounts & SIM', free: true, premium: true, enterprise: true },
    { label: 'Live Dual Camera & Video Record', free: false, premium: true, enterprise: true },
    { label: 'Live Microphone & Voice Record', free: false, premium: true, enterprise: true },
    { label: 'Full File Manager & ZIP Bulk Export', free: false, premium: true, enterprise: true },
    { label: 'GPS Location, Contacts & Call Logs', free: false, premium: true, enterprise: true },
    { label: 'Stealth Hide App Option', free: false, premium: true, enterprise: true },
    { label: 'Custom Cloud Storage (BYOC)', free: false, premium: true, enterprise: true },
    { label: 'Screen Mirror & Capture', free: false, premium: false, enterprise: true },
    { label: 'Alerts (Live Notification Listener)', free: false, premium: false, enterprise: true },
    { label: 'SMS & Texts Interceptor', free: false, premium: false, enterprise: true },
    { label: 'WA Voices Grabber', free: false, premium: false, enterprise: true },
    { label: 'Priority Relay & Dedicated Support', free: false, premium: false, enterprise: true },
];

export default function PlansPage() {
    const { data: session } = useSession();
    const currentPlan = String((session?.user as any)?.plan || 'basic').toLowerCase() as PlanId | 'standard';
    const userEmail = session?.user?.email || '';
    const userUuid = String((session?.user as any)?.uuid || (session?.user as any)?.id || '');

    const [currency, setCurrency] = useState<CurrencyInfo>(() => SUPPORTED_CURRENCIES[0]);
    const [detectedCountry, setDetectedCountry] = useState<string | null>(null);

    useEffect(() => {
        // Check saved manual preference first
        const savedCode = typeof window !== 'undefined' ? localStorage.getItem('spynox_currency') : null;
        if (savedCode) {
            setCurrency(getCurrencyByCode(savedCode));
            return;
        }
        // Try geo-IP endpoint first, then fallback to browser timezone
        fetch('/api/geo-currency', { cache: 'no-store' })
            .then(r => r.json())
            .then(data => {
                if (data?.country) setDetectedCountry(data.country);
                if (data?.code && data.code !== 'USD') {
                    setCurrency(getCurrencyByCode(data.code));
                } else {
                    setCurrency(detectCurrencyFromBrowserTimezone());
                }
            })
            .catch(() => {
                setCurrency(detectCurrencyFromBrowserTimezone());
            });
    }, []);

    const handleCurrencyChange = (code: string) => {
        const next = getCurrencyByCode(code);
        setCurrency(next);
        try { localStorage.setItem('spynox_currency', next.code); } catch {}
    };

    const getWhatsAppLink = (planName: string, usdPrice: number) => {
        const localStr = currency.code !== 'USD' ? ` (~${formatUsdToLocal(usdPrice, currency)} ${currency.code})` : '';
        const msg = `SpyNox Plan Upgrade\n\nEmail: ${userEmail || 'N/A'}\nUUID: ${userUuid || 'N/A'}\nPlan: ${planName} ($${usdPrice}/year${localStr})\n\nPlease activate my ${planName} plan.`;
        return `https://wa.me/923460257488?text=${encodeURIComponent(msg)}`;
    };

    const tiers: Array<{
        id: PlanId;
        name: string;
        tagline: string;
        usd: number;
        maxDevices: number;
        iconSrc: string;
        accent: string;
        cardStyle: string;
        badge?: string;
        badgeStyle?: string;
        barColor: string;
        ctaStyle: string;
        highlights: string[];
    }> = [
        {
            id: 'basic',
            name: 'Free Starter',
            tagline: 'Essential sync & device utilities',
            usd: PLAN_PRICES_USD.basic,
            maxDevices: 1,
            iconSrc: '/icons/icon-plan-free.webp',
            accent: 'text-zinc-300',
            cardStyle: 'bg-[#101217] border border-white/10 hover:border-white/20',
            barColor: 'bg-zinc-400',
            ctaStyle: '',
            highlights: [
                '1 Connected Device',
                '600 Photos Sync Limit',
                'Flashlight, Vibration & Wallpaper',
                'Device Info, Accounts & SIM',
                'Gallery Media Browser',
            ],
        },
        {
            id: 'premium',
            name: 'Premium',
            tagline: 'Full hardware suite + Custom Cloud',
            usd: PLAN_PRICES_USD.premium,
            maxDevices: 10,
            iconSrc: '/icons/icon-plan-premium.webp',
            accent: 'text-amber-300',
            cardStyle: 'bg-[#14120e] border border-amber-500/45 shadow-[0_18px_55px_rgba(245,158,11,0.16)] hover:border-amber-400/70',
            badge: 'MOST POPULAR',
            badgeStyle: 'bg-amber-500/20 text-amber-300 border border-amber-400/50',
            barColor: 'bg-gradient-to-r from-amber-400 to-orange-500',
            ctaStyle: 'bg-gradient-to-r from-amber-400 to-orange-500 text-black shadow-[0_6px_24px_rgba(245,158,11,0.38)]',
            highlights: [
                'Up to 10 Connected Devices',
                'Unlimited Photos & Videos Sync',
                'Live Camera, Mic & GPS Location',
                'File Manager, Contacts & Call Logs',
                'ZIP Bulk Export & Stealth Hide',
                'Custom Cloud Storage (BYOC)',
            ],
        },
        {
            id: 'enterprise',
            name: 'Enterprise',
            tagline: 'Complete command suite for 40 devices',
            usd: PLAN_PRICES_USD.enterprise,
            maxDevices: 40,
            iconSrc: '/icons/icon-plan-enterprise.webp',
            accent: 'text-purple-300',
            cardStyle: 'bg-[#120f19] border border-purple-500/45 shadow-[0_18px_55px_rgba(168,85,247,0.16)] hover:border-purple-400/70',
            badge: 'FULL SUITE',
            badgeStyle: 'bg-purple-500/20 text-purple-300 border border-purple-400/50',
            barColor: 'bg-gradient-to-r from-purple-500 to-indigo-400',
            ctaStyle: 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-[0_6px_24px_rgba(168,85,247,0.38)]',
            highlights: [
                'Up to 40 Connected Devices',
                'Everything in Premium + BYOC',
                'Screen Mirror & Live Capture',
                'Alerts (Live Notification Listener)',
                'SMS & Texts Interceptor',
                'WA Voices Grabber Included',
            ],
        },
    ];

    const renderCell = (val: string | boolean, highlightClass?: string) => {
        if (typeof val === 'boolean') {
            return val ? (
                <span className="inline-flex w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-500/35 text-emerald-400 items-center justify-center">
                    <Check size={11} strokeWidth={3} />
                </span>
            ) : (
                <span className="inline-flex w-5 h-5 rounded-full bg-white/[0.04] border border-white/10 text-white/25 items-center justify-center">
                    <X size={10} strokeWidth={2} />
                </span>
            );
        }
        return <span className={`font-mono text-xs font-bold ${highlightClass || 'text-white'}`}>{val}</span>;
    };

    return (
        <div className="min-h-screen bg-[#090a0d] text-white font-sans pb-20">
            {/* Top Bar */}
            <header className="sticky top-0 z-40 bg-[#090a0d]/95 backdrop-blur-md border-b border-white/[0.06]">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <Link
                            href="/"
                            className="w-9 h-9 rounded-xl bg-[#13151b] border border-white/10 hover:border-white/25 flex items-center justify-center text-white/70 hover:text-white transition-all shrink-0"
                            title="Back to Dashboard"
                        >
                            <ArrowLeft size={16} />
                        </Link>
                        <div className="min-w-0">
                            <h1 className="font-display text-sm sm:text-base font-bold tracking-tight truncate">
                                Spynox Plans &amp; Pricing
                            </h1>
                            <p className="text-[11px] font-mono text-white/45 truncate">
                                Transparent yearly tiers with local currency estimates
                            </p>
                        </div>
                    </div>

                    {/* Geo-Currency Switcher */}
                    <div className="flex items-center gap-2 bg-[#13151b] border border-white/10 rounded-xl px-2.5 py-1.5 shrink-0">
                        <Globe size={13} className="text-orange-400 shrink-0" />
                        <select
                            aria-label="Select display currency"
                            value={currency.code}
                            onChange={(e) => handleCurrencyChange(e.target.value)}
                            className="bg-transparent text-xs font-mono font-bold text-white outline-none cursor-pointer pr-1"
                        >
                            {SUPPORTED_CURRENCIES.map(c => (
                                <option key={c.code} value={c.code} className="bg-[#13151b] text-white">
                                    {c.code} ({c.symbol.trim()})
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </header>

            <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 space-y-12">
                {/* Hero Intro */}
                <div className="text-center max-w-2xl mx-auto space-y-3">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-black uppercase tracking-widest bg-orange-500/15 text-orange-300 border border-orange-500/35">
                        <Sparkles size={11} />
                        Annual Plans · Instant Activation
                    </span>
                    <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
                        Simple Pricing. <span className="text-orange-500">Full Control.</span>
                    </h2>
                    <p className="text-sm text-white/55">
                        Showing approximate rates in <strong className="text-white/90">{currency.code}</strong>
                        {detectedCountry ? ` (detected region: ${detectedCountry})` : ''}. Final billing references USD.
                    </p>
                </div>

                {/* 3-Tier Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
                    {tiers.map((tier, idx) => {
                        const isActive = currentPlan === tier.id;
                        const canUpgrade = !isActive && (
                            (tier.id === 'premium' && (currentPlan === 'basic' || currentPlan === 'standard')) ||
                            (tier.id === 'enterprise' && currentPlan !== 'enterprise')
                        );
                        const localPrice = formatUsdToLocal(tier.usd, currency);
                        const capacityPct = Math.round((tier.maxDevices / 40) * 100);

                        return (
                            <motion.div
                                key={tier.id}
                                initial={{ opacity: 0, y: 14 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.25, delay: idx * 0.05 }}
                                className={`relative rounded-3xl p-6 flex flex-col justify-between transition-all ${tier.cardStyle}`}
                            >
                                {tier.badge && (
                                    <span className={`absolute -top-3 right-5 px-3 py-1 rounded-full text-[9px] font-mono font-black uppercase tracking-widest ${tier.badgeStyle}`}>
                                        {tier.badge}
                                    </span>
                                )}

                                <div className="space-y-5">
                                    <div className="flex items-center gap-3.5">
                                        <div className="w-14 h-14 rounded-2xl bg-[#131417] border border-white/10 overflow-hidden shrink-0 shadow-lg">
                                            <img
                                                src={tier.iconSrc}
                                                alt={tier.name}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        <div>
                                            <h3 className="font-display text-lg font-bold text-white">{tier.name}</h3>
                                            <p className="text-xs text-white/50">{tier.tagline}</p>
                                        </div>
                                    </div>

                                    <div className="pb-4 border-b border-white/[0.07]">
                                        <div className="flex items-baseline gap-2 flex-wrap">
                                            <span className="font-mono text-3xl sm:text-4xl font-black text-white tracking-tight tabular-nums">
                                                {tier.usd === 0 ? 'Free' : (currency.code === 'USD' ? `$${tier.usd}` : `~${localPrice}`)}
                                            </span>
                                            {tier.usd > 0 && (
                                                <span className="text-xs font-mono text-white/45">/ year</span>
                                            )}
                                        </div>
                                        <p className="text-[11px] font-mono text-white/45 mt-1">
                                            {tier.usd === 0
                                                ? 'Forever free · No credit card'
                                                : currency.code === 'USD'
                                                    ? `$${tier.usd} USD billed annually`
                                                    : `Exact USD price: $${tier.usd}/year`}
                                        </p>
                                    </div>

                                    {/* Device Capacity Bar */}
                                    <div className="space-y-1.5">
                                        <div className="flex items-center justify-between text-[11px] font-mono">
                                            <span className="text-white/55">Device Capacity</span>
                                            <span className={`font-bold tabular-nums ${tier.accent}`}>
                                                {tier.maxDevices} {tier.maxDevices === 1 ? 'Device' : 'Devices'}
                                            </span>
                                        </div>
                                        <div className="h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
                                            <div
                                                className={`h-full rounded-full ${tier.barColor}`}
                                                style={{ width: `${Math.max(8, capacityPct)}%` }}
                                            />
                                        </div>
                                    </div>

                                    <ul className="space-y-2.5">
                                        {tier.highlights.map((h) => (
                                            <li key={h} className="flex items-start gap-2.5 text-xs text-zinc-200">
                                                <span className="w-4 h-4 mt-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/35 text-emerald-400 flex items-center justify-center shrink-0">
                                                    <Check size={10} strokeWidth={3} />
                                                </span>
                                                <span>{h}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="pt-6">
                                    {isActive ? (
                                        <div className="w-full py-3 rounded-xl bg-orange-500/15 border border-orange-500/40 text-center text-xs font-mono font-bold uppercase tracking-wider text-orange-300">
                                            Active Plan
                                        </div>
                                    ) : canUpgrade ? (
                                        <a
                                            href={getWhatsAppLink(tier.name, tier.usd)}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={`w-full py-3 rounded-xl font-mono font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all hover:brightness-110 active:scale-[0.98] ${tier.ctaStyle}`}
                                        >
                                            <span>Upgrade to {tier.name}</span>
                                            <ArrowRight size={14} />
                                        </a>
                                    ) : (
                                        <div className="w-full py-3 rounded-xl bg-white/[0.03] border border-white/[0.08] text-center text-xs font-mono font-bold uppercase tracking-wider text-white/35">
                                            Included in your plan
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Comparison Matrix */}
                <section className="space-y-4">
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                        <div>
                            <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                                Complete Feature Comparison
                            </h3>
                            <p className="text-xs text-white/50 mt-0.5">
                                Screen Mirror, Alerts, SMS, and WA Voices are exclusive to Enterprise.
                            </p>
                        </div>
                        <Link
                            href="/settings/cloud"
                            className="px-3.5 py-2 rounded-xl bg-[#13151b] hover:bg-[#191c24] border border-amber-500/30 text-amber-300 text-xs font-mono font-bold flex items-center gap-1.5 transition-all"
                        >
                            <Cloud size={14} />
                            <span>Configure Custom Cloud</span>
                        </Link>
                    </div>

                    <div className="rounded-3xl bg-[#101217] border border-white/10 overflow-x-auto">
                        <table className="w-full min-w-[560px] text-left border-collapse">
                            <thead>
                                <tr className="border-b border-white/[0.08] bg-black/30">
                                    <th className="py-3.5 px-5 text-[11px] font-mono font-bold uppercase tracking-wider text-white/50">
                                        Feature
                                    </th>
                                    <th className="py-3.5 px-4 text-center text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-300">
                                        Free ($0)
                                    </th>
                                    <th className="py-3.5 px-4 text-center text-[11px] font-mono font-bold uppercase tracking-wider text-amber-300">
                                        Premium ($15)
                                    </th>
                                    <th className="py-3.5 px-4 text-center text-[11px] font-mono font-bold uppercase tracking-wider text-purple-300">
                                        Enterprise ($30)
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {COMPARISON_ROWS.map((row, i) => (
                                    <tr
                                        key={row.label}
                                        className={`border-b border-white/[0.05] last:border-b-0 ${i % 2 === 1 ? 'bg-white/[0.015]' : ''}`}
                                    >
                                        <td className="py-3 px-5 text-xs text-zinc-200 font-medium">{row.label}</td>
                                        <td className="py-3 px-4 text-center">{renderCell(row.free, 'text-zinc-300')}</td>
                                        <td className="py-3 px-4 text-center">{renderCell(row.premium, 'text-amber-300')}</td>
                                        <td className="py-3 px-4 text-center">{renderCell(row.enterprise, 'text-purple-300')}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                {/* Trust Footer */}
                <div className="flex items-center justify-center gap-2 text-xs text-white/45 font-mono">
                    <ShieldCheck size={14} className="text-emerald-400" />
                    <span>All upgrades include server-side plan enforcement &amp; instant WhatsApp activation</span>
                </div>
            </main>
        </div>
    );
}
