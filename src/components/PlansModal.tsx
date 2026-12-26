"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, X, ArrowRight, Globe, ExternalLink } from 'lucide-react';
import { AnimatedModal, ClayIconArt } from '@/components/ui/MotionPrimitives';
import {
    CurrencyInfo,
    PLAN_PRICES_USD,
    SUPPORTED_CURRENCIES,
    detectCurrencyFromBrowserTimezone,
    formatUsdToLocal,
    getCurrencyByCode,
} from '@/lib/currency';

interface PlansModalProps {
    isOpen: boolean;
    onClose: () => void;
    currentPlan: 'basic' | 'standard' | 'premium' | 'enterprise';
    userEmail: string;
    userUuid: string;
}

export default function PlansModal({ isOpen, onClose, currentPlan, userEmail, userUuid }: PlansModalProps) {
    const [mobileTab, setMobileTab] = useState<'basic' | 'premium' | 'enterprise'>(
        currentPlan === 'enterprise' ? 'enterprise' : 'premium'
    );
    const [currency, setCurrency] = useState<CurrencyInfo>(() => SUPPORTED_CURRENCIES[0]);

    useEffect(() => {
        if (!isOpen) return;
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
    }, [isOpen]);

    const handleCurrencyChange = (code: string) => {
        const next = getCurrencyByCode(code);
        setCurrency(next);
        try { localStorage.setItem('spynox_currency', next.code); } catch {}
    };

    const getWhatsAppLink = (planName: string, usd: number) => {
        const localStr = currency.code !== 'USD' ? ` (~${formatUsdToLocal(usd, currency)} ${currency.code})` : '';
        const maxDev = planName.toLowerCase().includes('enterprise') ? '40' : '10';
        const msg = [
            `*SPYNOX PLAN UPGRADE REQUEST* 🚀`,
            ``,
            `Hello team, I want to upgrade my account:`,
            ``,
            `• *Selected Plan:* *${planName.toUpperCase()}*`,
            `• *Price:* *$${usd} USD / 3 months*${localStr}`,
            `• *Duration:* *3 Months (90 Days)*`,
            `• *Device Limit:* Up to *${maxDev} devices*`,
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

    const plans = [
        {
            id: 'basic' as const,
            shortName: 'Free',
            name: 'Starter',
            tagline: 'Essential utilities',
            usd: PLAN_PRICES_USD.basic,
            subtext: '1 device · 600 photos',
            iconSrc: '/icons/icon-plan-free.webp',
            tag: null as string | null,
            tagStyle: '',
            isHero: false,
            isEnterprise: false,
            features: [
                { text: '1 Connected Device', included: true },
                { text: '600 Photos Sync Limit', included: true },
                { text: 'Flashlight, Vibration & Wallpaper', included: true },
                { text: 'Camera, Mic, Files & BYOC', included: false },
                { text: 'Screen, Alerts, SMS & WA Voices', included: false },
            ],
        },
        {
            id: 'premium' as const,
            shortName: 'Premium',
            name: 'Premium',
            tagline: 'Hardware + BYOC',
            usd: PLAN_PRICES_USD.premium,
            subtext: '10 devices · Unlimited media',
            iconSrc: '/icons/icon-plan-premium.webp',
            tag: 'Popular',
            tagStyle: 'bg-amber-500/15 text-amber-300 border border-amber-400/35',
            isHero: true,
            isEnterprise: false,
            features: [
                { text: 'Up to 10 Connected Devices', included: true },
                { text: 'Unlimited Photos & Videos', included: true },
                { text: 'Camera, Mic, GPS & Files', included: true },
                { text: 'Custom Cloud Storage (BYOC)', included: true },
                { text: 'Screen, Alerts, SMS & WA Voices', included: false },
            ],
        },
        {
            id: 'enterprise' as const,
            shortName: 'Enterprise',
            name: 'Enterprise',
            tagline: 'Full 40-device suite',
            usd: PLAN_PRICES_USD.enterprise,
            subtext: '40 devices · All tools unlocked',
            iconSrc: '/icons/icon-plan-enterprise.webp',
            tag: 'Full Suite',
            tagStyle: 'bg-purple-500/15 text-purple-300 border border-purple-400/35',
            isHero: false,
            isEnterprise: true,
            features: [
                { text: 'Up to 40 Connected Devices', included: true },
                { text: 'Everything in Premium + BYOC', included: true },
                { text: 'Screen Mirror & Capture', included: true },
                { text: 'Alerts & SMS Interceptor', included: true },
                { text: 'WA Voices Grabber', included: true },
            ],
        },
    ];

    const renderPlanCard = (plan: typeof plans[number]) => {
        const isActive = currentPlan === plan.id;
        const canUpgrade = !isActive && (
            (plan.id === 'premium' && (currentPlan === 'basic' || currentPlan === 'standard')) ||
            (plan.id === 'enterprise' && currentPlan !== 'enterprise')
        );
        const localStr = formatUsdToLocal(plan.usd, currency);

        return (
            <div
                key={plan.id}
                className={`relative rounded-2xl p-4 sm:p-5 flex flex-col justify-between transition-all duration-200 overflow-hidden ${
                    isActive
                        ? 'bg-[#141720] border-2 border-orange-500/75'
                        : plan.isHero
                            ? 'bg-[#13110d] border border-amber-500/40 hover:border-amber-400/65'
                            : plan.isEnterprise
                                ? 'bg-[#120f19] border border-purple-500/40 hover:border-purple-400/65'
                                : 'bg-[#101217] border border-white/[0.08] hover:border-white/[0.16]'
                }`}
            >
                <div>
                    {/* Header with badge cleanly INSIDE card */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="w-11 h-11 rounded-xl overflow-hidden border border-white/10 shrink-0 bg-[#131417]">
                                <img src={plan.iconSrc} alt={plan.name} className="w-full h-full object-cover" />
                            </div>
                            <div className="min-w-0">
                                <h3 className="font-display text-base font-bold text-white truncate">{plan.name}</h3>
                                <p className="text-[11px] text-zinc-400 truncate">{plan.tagline}</p>
                            </div>
                        </div>
                        {isActive ? (
                            <span className="px-2 py-0.5 rounded-md text-[9px] font-mono font-bold uppercase tracking-wider bg-orange-500/15 text-orange-300 border border-orange-500/35 shrink-0">
                                Active
                            </span>
                        ) : plan.tag ? (
                            <span className={`px-2 py-0.5 rounded-md text-[9px] font-mono font-bold uppercase tracking-wider shrink-0 ${plan.tagStyle}`}>
                                {plan.tag}
                            </span>
                        ) : null}
                    </div>

                    <div className="my-3.5 pb-3.5 border-b border-white/[0.07]">
                        <div className="flex items-baseline gap-1.5 flex-wrap">
                            <span className="text-3xl font-black text-white font-mono tracking-tight tabular-nums">
                                {plan.usd === 0 ? 'Free' : (currency.code === 'USD' ? `$${plan.usd}` : `~${localStr}`)}
                            </span>
                            {plan.usd > 0 && (
                                <span className="text-xs font-mono font-semibold text-zinc-400">/ 3 mo</span>
                            )}
                        </div>
                        <div className="text-[11px] font-mono text-zinc-400 mt-1">
                            {plan.usd > 0 && currency.code !== 'USD' ? `$${plan.usd} USD · ` : ''}{plan.subtext}
                        </div>
                    </div>

                    <div className="space-y-2 mb-5">
                        {plan.features.map((f, i) => (
                            <div key={i} className="flex items-center gap-2">
                                <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                                    f.included
                                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                                        : 'bg-white/[0.04] text-white/20 border border-white/5'
                                }`}>
                                    {f.included ? <Check size={9} strokeWidth={3} /> : <X size={8} strokeWidth={2} />}
                                </div>
                                <span className={`text-xs leading-snug ${f.included ? 'text-zinc-200' : 'text-zinc-500 line-through'}`}>
                                    {f.text}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="pt-1">
                    {canUpgrade ? (
                        <a
                            href={getWhatsAppLink(plan.name, plan.usd)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`w-full py-2.5 rounded-xl font-mono font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95 ${
                                plan.isHero
                                    ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-black'
                                    : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white'
                            }`}
                        >
                            <span>Upgrade</span>
                            <ArrowRight size={13} />
                        </a>
                    ) : isActive ? (
                        <div className="py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-center text-[10px] font-mono font-bold uppercase tracking-wider text-white/45">
                            Current Plan
                        </div>
                    ) : (
                        <div className="py-2.5 rounded-xl bg-white/[0.02] border border-white/[0.06] text-center text-[10px] font-mono font-bold uppercase tracking-wider text-white/25">
                            Included
                        </div>
                    )}
                </div>
            </div>
        );
    };

    const activeMobilePlan = plans.find(p => p.id === mobileTab) || plans[1];

    return (
        <AnimatedModal
            isOpen={isOpen}
            onClose={onClose}
            zIndex="z-[600]"
            backdropClassName="bg-black/80"
            className="relative w-full max-w-5xl bg-[#0b0d12] p-4 sm:p-6 rounded-3xl border border-white/10 shadow-[0_30px_100px_rgba(0,0,0,0.98)] max-h-[92vh] flex flex-col overflow-hidden"
        >
            <div className="flex items-center justify-between gap-3 pb-3.5 mb-4 border-b border-white/[0.07] pr-10">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="clay-icon-pod w-9 h-9 rounded-xl overflow-hidden border border-white/10 shrink-0 hidden sm:block">
                        <ClayIconArt src="/icons/icon-tier.webp" alt="Plans" />
                    </div>
                    <h2 className="font-display text-base sm:text-lg font-bold text-white tracking-tight truncate">
                        Subscription Plans
                    </h2>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                    <div className="flex items-center gap-1.5 bg-[#151821] border border-white/10 rounded-xl px-2 py-1.5">
                        <Globe size={12} className="text-orange-400 shrink-0" />
                        <select
                            aria-label="Currency"
                            value={currency.code}
                            onChange={(e) => handleCurrencyChange(e.target.value)}
                            className="bg-transparent text-[11px] font-mono font-bold text-white outline-none cursor-pointer"
                        >
                            {SUPPORTED_CURRENCIES.map(c => (
                                <option key={c.code} value={c.code} className="bg-[#151821] text-white">{c.code}</option>
                            ))}
                        </select>
                    </div>
                    <Link
                        href="/plans"
                        onClick={onClose}
                        className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-[11px] font-mono font-bold text-white/75 hover:text-white transition-all"
                    >
                        <span>Compare</span>
                        <ExternalLink size={11} />
                    </Link>
                </div>

                <button
                    type="button"
                    onClick={onClose}
                    className="clay-button-sm absolute top-3.5 right-3.5 sm:top-5 sm:right-5 w-8 h-8 rounded-xl flex items-center justify-center text-white/70 hover:text-white transition-all cursor-pointer z-20"
                    title="Close"
                >
                    <X size={15} />
                </button>
            </div>

            {/* Mobile Tabs */}
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-black/50 border border-white/10 mb-3.5 sm:hidden shrink-0">
                {plans.map((p) => (
                    <button
                        key={p.id}
                        type="button"
                        onClick={() => setMobileTab(p.id)}
                        className={`py-2 px-1 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer truncate ${
                            mobileTab === p.id
                                ? 'bg-white/15 text-white border border-white/20'
                                : 'text-white/45 hover:text-white/75'
                        }`}
                    >
                        {p.shortName}
                    </button>
                ))}
            </div>

            <div className="sm:hidden overflow-y-auto pb-1 space-y-3">
                {renderPlanCard(activeMobilePlan)}
                <Link
                    href="/plans"
                    onClick={onClose}
                    className="w-full py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-center text-[11px] font-mono font-bold text-white/70 flex items-center justify-center gap-1.5"
                >
                    <span>Full Comparison</span>
                    <ExternalLink size={12} />
                </Link>
            </div>

            <div className="hidden sm:grid sm:grid-cols-3 gap-4 overflow-y-auto pb-1 custom-scrollbar">
                {plans.map(renderPlanCard)}
            </div>
        </AnimatedModal>
    );
}
