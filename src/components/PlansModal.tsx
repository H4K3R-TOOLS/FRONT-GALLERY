"use client";

import React from 'react';
import { Check, X, Shield, Zap, Crown, Building2, ArrowRight } from 'lucide-react';

interface PlansModalProps {
    isOpen: boolean;
    onClose: () => void;
    currentPlan: 'basic' | 'standard' | 'premium' | 'enterprise';
    userEmail: string;
    userUuid: string;
}

export default function PlansModal({ isOpen, onClose, currentPlan, userEmail, userUuid }: PlansModalProps) {
    if (!isOpen) return null;

    const getWhatsAppLink = (planName: string, price: string) => {
        const msg = `SpyNox Plan Upgrade\n\nEmail: ${userEmail}\nUUID: ${userUuid}\nPlan: ${planName} (${price})\n\nPlease activate my ${planName} plan.`;
        return `https://wa.me/923460257488?text=${encodeURIComponent(msg)}`;
    };

    const plans = [
        {
            id: 'basic',
            name: 'Free Starter',
            tagline: 'Essential gallery & device utilities',
            price: '$0',
            period: 'forever',
            subtext: '1 device included',
            accent: '#94a3b8',
            icon: Shield,
            badge: null,
            features: [
                { text: '1 Connected Device', included: true },
                { text: '600 Photos Sync Limit', included: true },
                { text: 'Flashlight, Vibration & Wallpaper', included: true },
                { text: 'SMS, Contacts & Notifications', included: false },
                { text: 'Live Camera, Mic & GPS', included: false },
                { text: 'File Manager & Screen Mirror', included: false },
                { text: 'Stealth App Hide & ZIP Download', included: false },
            ],
        },
        {
            id: 'standard',
            name: 'Standard',
            tagline: 'Multi-device messaging & media',
            price: '$5',
            period: '/ year',
            subtext: 'Up to 5 devices',
            accent: '#10b981',
            icon: Zap,
            badge: 'POPULAR',
            badgeStyle: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40',
            features: [
                { text: 'Up to 5 Connected Devices', included: true },
                { text: '1,000 Photos & Videos Sync', included: true },
                { text: 'SMS Messages & Contacts Sync', included: true },
                { text: 'Live Notification Listener', included: true },
                { text: 'Flashlight, Vibration & Wallpaper', included: true },
                { text: 'Live Camera, Mic & GPS', included: false },
                { text: 'File Manager, Screen & Stealth Hide', included: false },
            ],
        },
        {
            id: 'premium',
            name: 'Premium',
            tagline: 'Full hardware & stealth control',
            price: '$10',
            period: '/ year',
            subtext: 'Up to 10 devices · All tools unlocked',
            accent: '#f59e0b',
            icon: Crown,
            badge: 'BEST VALUE',
            badgeStyle: 'bg-amber-500/20 text-amber-300 border border-amber-400/50',
            isHero: true,
            features: [
                { text: 'Up to 10 Connected Devices', included: true },
                { text: 'Unlimited Photos & Videos Sync', included: true },
                { text: 'Live Dual Camera & Video Record', included: true },
                { text: 'Live Mic Surround & Voice Record', included: true },
                { text: 'Screen Live Mirror & Recording', included: true },
                { text: 'Full File Manager & ZIP Bulk Export', included: true },
                { text: 'GPS Location, WA Voice & Stealth Hide', included: true },
            ],
        },
        {
            id: 'enterprise',
            name: 'Enterprise',
            tagline: 'Unlimited devices & priority ops',
            price: 'Custom',
            period: '',
            subtext: 'Unlimited fleet capacity',
            accent: '#a855f7',
            icon: Building2,
            badge: 'UNLIMITED',
            badgeStyle: 'bg-purple-500/20 text-purple-300 border border-purple-400/50',
            features: [
                { text: 'Unlimited Connected Devices', included: true },
                { text: 'Everything in Premium Included', included: true },
                { text: 'Unlimited Cloud Media Quota', included: true },
                { text: 'High-Concurrency Relay Priority', included: true },
                { text: 'Custom Signed APK Package Support', included: true },
                { text: 'Dedicated WhatsApp Support Desk', included: true },
                { text: 'Full Hardware & Stealth Suite', included: true },
            ],
        },
    ];

    return (
        <div
            className="fixed inset-0 z-[600] flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-xl animate-in fade-in duration-100"
            onClick={onClose}
        >
            <div
                className="relative w-full max-w-6xl bg-[#0c0e13] p-4 sm:p-7 rounded-3xl sm:rounded-[2rem] border border-white/10 shadow-[0_30px_100px_rgba(0,0,0,0.98)] max-h-[94vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-100"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between gap-4 pb-4 mb-4 border-b border-white/[0.07] pr-10">
                    <div>
                        <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
                            Subscription Plans
                        </h2>
                        <p className="text-xs text-white/45 mt-0.5">
                            Compare device limits and unlocked remote tools across tiers
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="clay-button-sm absolute top-4 right-4 sm:top-6 sm:right-6 w-9 h-9 rounded-xl flex items-center justify-center text-white/70 hover:text-white transition-all cursor-pointer z-20"
                        title="Close"
                    >
                        <X size={16} />
                    </button>
                </div>

                <div className="overflow-y-auto pr-1 custom-scrollbar pt-2 pb-1">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {plans.map((plan) => {
                            const isActive = currentPlan === plan.id;
                            const isHero = Boolean(plan.isHero);
                            const isEnterprise = plan.id === 'enterprise';
                            const isStandard = plan.id === 'standard';
                            const IconComponent = plan.icon;

                            const canUpgrade = !isActive && (
                                (plan.id === 'standard' && currentPlan === 'basic') ||
                                (plan.id === 'premium' && (currentPlan === 'basic' || currentPlan === 'standard')) ||
                                (plan.id === 'enterprise' && (currentPlan === 'basic' || currentPlan === 'standard' || currentPlan === 'premium'))
                            );

                            return (
                                <div
                                    key={plan.id}
                                    className={`relative rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 ${
                                        isActive
                                            ? 'bg-[#151821] border-2 border-orange-500/80 shadow-[0_0_30px_rgba(249,115,22,0.2)]'
                                            : isHero
                                                ? 'bg-[#15130f] border border-amber-500/45 shadow-[0_12px_36px_rgba(245,158,11,0.16)] hover:border-amber-400/70'
                                                : isEnterprise
                                                    ? 'bg-[#13111a] border border-purple-500/30 hover:border-purple-500/55'
                                                    : isStandard
                                                        ? 'bg-[#101613] border border-emerald-500/30 hover:border-emerald-500/55'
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
                                            <div
                                                className="w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 bg-black/40"
                                                style={{
                                                    borderColor: `${plan.accent}40`,
                                                    color: plan.accent,
                                                }}
                                            >
                                                <IconComponent size={18} />
                                            </div>
                                            <div className="min-w-0">
                                                <h3 className="text-base font-black text-white truncate">{plan.name}</h3>
                                                <p className="text-[11px] text-zinc-400 truncate">{plan.tagline}</p>
                                            </div>
                                        </div>

                                        <div className="my-3.5 pb-3.5 border-b border-white/[0.07]">
                                            <div className="flex items-baseline gap-1.5">
                                                <span className="text-3xl font-black text-white font-mono tracking-tight">
                                                    {plan.price}
                                                </span>
                                                {plan.period && (
                                                    <span className="text-xs font-mono font-semibold text-zinc-400">
                                                        {plan.period}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-[11px] font-mono text-zinc-400 mt-1">
                                                {plan.subtext}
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
                                                    <div
                                                        className={`w-4 h-4 mt-0.5 rounded-full flex items-center justify-center shrink-0 ${
                                                            f.included
                                                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                                                : 'bg-white/5 text-white/20 border border-white/5'
                                                        }`}
                                                    >
                                                        {f.included ? <Check size={10} strokeWidth={3} /> : <X size={9} strokeWidth={2} />}
                                                    </div>
                                                    <span className={`text-xs leading-snug ${
                                                        f.included ? 'text-zinc-200 font-medium' : 'text-zinc-500 line-through'
                                                    }`}>
                                                        {f.text}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="pt-1">
                                        {canUpgrade ? (
                                            <a
                                                href={getWhatsAppLink(plan.name, `${plan.price} ${plan.period}`.trim())}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className={`w-full py-2.5 rounded-xl font-mono font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95 ${
                                                    isHero
                                                        ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-black shadow-[0_4px_18px_rgba(245,158,11,0.4)]'
                                                        : isEnterprise
                                                            ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-[0_4px_18px_rgba(168,85,247,0.35)]'
                                                            : 'bg-gradient-to-r from-emerald-400 to-teal-500 text-black shadow-[0_4px_18px_rgba(16,185,129,0.35)]'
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
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
