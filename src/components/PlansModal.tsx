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
                if (data?.code && data.code !== 'USD') {
                    setCurrency(getCurrencyByCode(data.code));
                } else {
                    setCurrency(detectCurrencyFromBrowserTimezone());
                }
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
        const msg = `SpyNox Plan Upgrade\n\nEmail: ${userEmail}\nUUID: ${userUuid}\nPlan: ${planName} ($${usd}/year${localStr})\n\nPlease activate my ${planName} plan.`;
        return `https://wa.me/923460257488?text=${encodeURIComponent(msg)}`;
    };

    const plans = [
        {
            id: 'basic' as const,
            shortName: 'Free',
            name: 'Free Starter',
            tagline: 'Essential gallery & device utilities',
            usd: PLAN_PRICES_USD.basic,
            subtext: '1 device included',
            iconSrc: '/icons/icon-plan-free.webp',
            badge: null as string | null,
            badgeStyle: '',
            isHero: false,
            isEnterprise: false,
            features: [
                { text: '1 Connected Device', included: true },
                { text: '600 Photos Sync Limit', included: true },
                { text: 'Flashlight, Vibration & Wallpaper', included: true },
                { text: 'Device Info, Accounts & SIM', included: true },
                { text: 'Camera, Mic, Files, GPS & BYOC', included: false },
                { text: 'Screen Mirror, Alerts, SMS & WA Voices', included: false },
            ],
        },
        {
            id: 'premium' as const,
            shortName: 'Premium',
            name: 'Premium',
            tagline: 'Full hardware suite + Custom Cloud',
            usd: PLAN_PRICES_USD.premium,
            subtext: 'Up to 10 devices · BYOC unlocked',
            iconSrc: '/icons/icon-plan-premium.webp',
            badge: 'MOST POPULAR',
            badgeStyle: 'bg-amber-500/20 text-amber-300 border border-amber-400/50',
            isHero: true,
            isEnterprise: false,
            features: [
                { text: 'Up to 10 Connected Devices', included: true },
                { text: 'Unlimited Photos & Videos Sync', included: true },
                { text: 'Live Camera, Mic & GPS Location', included: true },
                { text: 'File Manager, Contacts & Call Logs', included: true },
                { text: 'Custom Cloud Storage (BYOC)', included: true },
                { text: 'Screen Mirror, Alerts, SMS & WA Voices', included: false },
            ],
        },
        {
            id: 'enterprise' as const,
            shortName: 'Enterprise',
            name: 'Enterprise',
            tagline: 'Complete command suite for 40 devices',
            usd: PLAN_PRICES_USD.enterprise,
            subtext: 'Up to 40 devices · Everything unlocked',
            iconSrc: '/icons/icon-plan-enterprise.webp',
            badge: 'FULL SUITE',
            badgeStyle: 'bg-purple-500/20 text-purple-300 border border-purple-400/50',
            isHero: false,
            isEnterprise: true,
            features: [
                { text: 'Up to 40 Connected Devices', included: true },
                { text: 'Everything in Premium + BYOC', included: true },
                { text: 'Screen Mirror & Live Capture', included: true },
                { text: 'Alerts (Notification Listener)', included: true },
                { text: 'SMS & Texts Interceptor', included: true },
                { text: 'WA Voices Grabber Included', included: true },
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
                className={`relative rounded-2xl p-4 sm:p-5 flex flex-col justify-between transition-all duration-200 ${
                    isActive
                        ? 'bg-[#151821] border-2 border-orange-500/80 shadow-[0_0_28px_rgba(249,115,22,0.18)]'
                        : plan.isHero
                            ? 'bg-[#15130f] border border-amber-500/45 shadow-[0_12px_36px_rgba(245,158,11,0.16)] hover:border-amber-400/70'
                            : plan.isEnterprise
                                ? 'bg-[#13101a] border border-purple-500/40 hover:border-purple-400/65'
                                : 'bg-[#12141a] border border-white/10 hover:border-white/20'
                }`}
            >
                {plan.badge && (
                    <div className="absolute -top-2.5 right-4 z-10">
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-mono font-black uppercase tracking-wider ${plan.badgeStyle}`}>
                            {plan.badge}
                        </span>
                    </div>
                )}

                <div>
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-12 h-12 rounded-xl overflow-hidden border border-white/10 shrink-0 bg-[#131417]">
                            <img src={plan.iconSrc} alt={plan.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="min-w-0">
                            <h3 className="font-display text-[16px] font-bold text-white truncate">{plan.name}</h3>
                            <p className="text-[11px] text-zinc-400 truncate">{plan.tagline}</p>
                        </div>
                    </div>

                    <div className="my-3.5 pb-3.5 border-b border-white/[0.07]">
                        <div className="flex items-baseline gap-1.5 flex-wrap">
                            <span className="text-3xl font-black text-white font-mono tracking-tight tabular-nums">
                                {plan.usd === 0 ? 'Free' : (currency.code === 'USD' ? `$${plan.usd}` : `~${localStr}`)}
                            </span>
                            {plan.usd > 0 && (
                                <span className="text-xs font-mono font-semibold text-zinc-400">/ year</span>
                            )}
                        </div>
                        <div className="text-[11px] font-mono text-zinc-400 mt-1">
                            {plan.usd > 0 && currency.code !== 'USD' ? `$${plan.usd} USD · ` : ''}{plan.subtext}
                        </div>
                    </div>

                    {isActive && (
                        <div className="mb-3.5 py-1.5 px-3 rounded-lg text-center text-[10px] font-mono font-bold uppercase tracking-wider bg-orange-500/15 border border-orange-500/40 text-orange-300">
                            Active Plan
                        </div>
                    )}

                    <div className="space-y-2.5 mb-5">
                        {plan.features.map((f, i) => (
                            <div key={i} className="flex items-start gap-2.5">
                                <div className={`w-4 h-4 mt-0.5 rounded-full flex items-center justify-center shrink-0 ${
                                    f.included
                                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                        : 'bg-white/5 text-white/20 border border-white/5'
                                }`}>
                                    {f.included ? <Check size={10} strokeWidth={3} /> : <X size={9} strokeWidth={2} />}
                                </div>
                                <span className={`text-xs leading-snug ${f.included ? 'text-zinc-200 font-medium' : 'text-zinc-500 line-through'}`}>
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
                                    ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-black shadow-[0_4px_18px_rgba(245,158,11,0.4)]'
                                    : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-[0_4px_18px_rgba(168,85,247,0.35)]'
                            }`}
                        >
                            <span>Upgrade to {plan.name}</span>
                            <ArrowRight size={14} />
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
            className="relative w-full max-w-5xl bg-[#0c0e13] p-4 sm:p-7 rounded-3xl sm:rounded-[2rem] border border-white/10 shadow-[0_30px_100px_rgba(0,0,0,0.98)] max-h-[92vh] flex flex-col overflow-hidden"
        >
            <div className="flex items-center justify-between gap-3 pb-3 sm:pb-4 mb-3 sm:mb-4 border-b border-white/[0.07] pr-10">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="clay-icon-pod w-10 h-10 rounded-xl overflow-hidden border border-white/10 shrink-0 hidden sm:block">
                        <ClayIconArt src="/icons/icon-tier.webp" alt="Subscription Plans" />
                    </div>
                    <div className="min-w-0">
                        <h2 className="font-display text-[16px] sm:text-xl font-bold text-white tracking-tight truncate">
                            Subscription Plans
                        </h2>
                        <p className="text-[11px] sm:text-xs text-white/45 mt-0.5 truncate">
                            3 simple tiers · Instant WhatsApp activation
                        </p>
                    </div>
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
                        <span>Full Page</span>
                        <ExternalLink size={11} />
                    </Link>
                </div>

                <button
                    type="button"
                    onClick={onClose}
                    className="clay-button-sm absolute top-3.5 right-3.5 sm:top-6 sm:right-6 w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center text-white/70 hover:text-white transition-all cursor-pointer z-20"
                    title="Close"
                >
                    <X size={15} />
                </button>
            </div>

            {/* Mobile Tabs */}
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-black/50 border border-white/10 mb-4 sm:hidden shrink-0">
                {plans.map((p) => (
                    <button
                        key={p.id}
                        type="button"
                        onClick={() => setMobileTab(p.id)}
                        className={`py-2 px-1 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer truncate ${
                            mobileTab === p.id
                                ? 'bg-white/15 text-white border border-white/20 shadow-sm'
                                : 'text-white/45 hover:text-white/75'
                        }`}
                    >
                        {p.shortName}
                    </button>
                ))}
            </div>

            <div className="sm:hidden overflow-y-auto pt-3 pb-2 space-y-3">
                {renderPlanCard(activeMobilePlan)}
                <Link
                    href="/plans"
                    onClick={onClose}
                    className="w-full py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-center text-[11px] font-mono font-bold text-white/70 flex items-center justify-center gap-1.5"
                >
                    <span>Compare All Features</span>
                    <ExternalLink size={12} />
                </Link>
            </div>

            <div className="hidden sm:grid sm:grid-cols-3 gap-4 overflow-y-auto pt-3 pb-1 pr-0.5 custom-scrollbar">
                {plans.map(renderPlanCard)}
            </div>
        </AnimatedModal>
    );
}
