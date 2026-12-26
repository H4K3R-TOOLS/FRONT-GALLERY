"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, X, ArrowRight, ExternalLink } from 'lucide-react';
import { AnimatedModal } from '@/components/ui/MotionPrimitives';
import {
    CurrencyInfo,
    PLAN_PRICES_USD,
    SUPPORTED_CURRENCIES,
    detectCurrencyFromBrowserTimezone,
    formatUsdToLocal,
    getCurrencyByCode,
} from '@/lib/currency';

interface UpgradeModalProps {
    isOpen: boolean;
    onClose: () => void;
    feature: string;
    requiredPlan: 'premium' | 'enterprise';
    onViewPlans?: () => void;
}

const planConfig = {
    premium: {
        name: 'Premium',
        usd: PLAN_PRICES_USD.premium,
        accent: '#f59e0b',
        themeBorder: 'border-amber-500/45',
        iconSrc: '/icons/icon-plan-premium.webp',
        btnClass: 'bg-gradient-to-r from-amber-400 to-orange-500 text-black shadow-[0_0_22px_rgba(245,158,11,0.4)]',
        features: [
            'Up to 10 Connected Devices',
            'Unlimited Photos & Videos Sync',
            'Live Camera, Mic & GPS Location',
            'File Manager, Contacts & Call Logs',
            'Custom Cloud Storage (BYOC)',
            'Stealth App Hide & ZIP Export',
        ],
    },
    enterprise: {
        name: 'Enterprise',
        usd: PLAN_PRICES_USD.enterprise,
        accent: '#a855f7',
        themeBorder: 'border-purple-500/45',
        iconSrc: '/icons/icon-plan-enterprise.webp',
        btnClass: 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-[0_0_22px_rgba(168,85,247,0.4)]',
        features: [
            'Up to 40 Connected Devices',
            'Everything in Premium + BYOC',
            'Screen Mirror & Live Capture',
            'Alerts (Live Notification Listener)',
            'SMS & Texts Interceptor',
            'WA Voices Grabber Included',
        ],
    },
};

export default function UpgradeModal({ isOpen, onClose, feature, requiredPlan, onViewPlans }: UpgradeModalProps) {
    const plan = planConfig[requiredPlan] || planConfig.premium;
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

    const localStr = formatUsdToLocal(plan.usd, currency);

    return (
        <AnimatedModal
            isOpen={isOpen}
            onClose={onClose}
            zIndex="z-[700]"
            backdropClassName="bg-black/80"
            className={`relative w-full max-w-sm bg-[#0f1115] border ${plan.themeBorder} rounded-3xl p-6 sm:p-7 shadow-[0_25px_80px_rgba(0,0,0,0.98)] overflow-hidden`}
        >
            <button
                type="button"
                onClick={onClose}
                className="clay-button-sm absolute top-4 right-4 w-8 h-8 rounded-xl flex items-center justify-center text-white/50 hover:text-white transition-all cursor-pointer z-10"
            >
                <X size={15} />
            </button>

            <div className="text-center pb-2">
                <div className="w-16 h-16 rounded-2xl mx-auto mb-3.5 border border-white/10 overflow-hidden bg-[#131417] shadow-lg">
                    <img src={plan.iconSrc} alt={plan.name} className="w-full h-full object-cover" />
                </div>
                <span
                    className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-black tracking-widest uppercase mb-1.5 inline-block"
                    style={{ color: plan.accent, background: `${plan.accent}18`, border: `1px solid ${plan.accent}40` }}
                >
                    {plan.name} Tier Required
                </span>
                <h2 className="font-display text-[16px] sm:text-lg font-bold text-white tracking-tight">{feature}</h2>
                <p className="text-xs text-white/45 font-mono mt-0.5">Upgrade subscription to unlock this tool</p>
            </div>

            <div className="bg-[#16181d] border border-white/10 rounded-2xl p-4 my-4">
                <p className="text-[9px] font-mono font-bold tracking-widest uppercase text-white/40 mb-2.5">
                    {plan.name} Includes:
                </p>
                <div className="space-y-2">
                    {plan.features.map((f, i) => (
                        <div key={i} className="flex items-center gap-2">
                            <Check size={12} className="shrink-0" style={{ color: plan.accent }} strokeWidth={3} />
                            <span className="text-[11px] font-medium text-zinc-200">{f}</span>
                        </div>
                    ))}
                </div>
                <div className="mt-3 pt-2.5 border-t border-white/10 flex items-baseline justify-between gap-2">
                    <span className="text-xs font-mono text-white/50">3-Month Price:</span>
                    <div className="text-right">
                        <span className="text-[16px] font-black text-white font-mono tabular-nums">
                            {currency.code === 'USD' ? `$${plan.usd}` : `~${localStr}`}
                        </span>
                        <span className="text-[10px] text-white/45 font-mono"> / 3 mo</span>
                        {currency.code !== 'USD' && (
                            <span className="block text-[9px] text-white/35 font-mono">Exact: ${plan.usd} USD</span>
                        )}
                    </div>
                </div>
            </div>

            <div className="flex flex-col gap-2">
                <button
                    type="button"
                    onClick={onViewPlans || onClose}
                    className={`w-full py-2.5 rounded-xl font-mono font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95 ${plan.btnClass}`}
                >
                    <span>View Plans &amp; Upgrade</span>
                    <ArrowRight size={13} />
                </button>
                <Link
                    href="/plans"
                    onClick={onClose}
                    className="w-full py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-[11px] font-mono font-bold text-white/65 hover:text-white transition-colors flex items-center justify-center gap-1.5"
                >
                    <span>Compare All Plans</span>
                    <ExternalLink size={11} />
                </Link>
            </div>
        </AnimatedModal>
    );
}
