"use client";

import React from 'react';
import { Shield, Zap, Crown, Building2 } from 'lucide-react';

interface PlanBadgeProps {
    plan?: 'basic' | 'standard' | 'premium' | 'enterprise';
    onClick?: () => void;
}

const config = {
    basic: {
        label: 'Free Starter',
        icon: Shield,
        className: 'px-3.5 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] text-zinc-200 font-mono font-bold text-[11px] tracking-wider uppercase border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_4px_12px_rgba(0,0,0,0.4)] flex items-center justify-center gap-1.5 transition-all hover:scale-105 active:scale-95',
        iconColor: 'text-zinc-400',
    },
    standard: {
        label: 'Standard',
        icon: Zap,
        className: 'px-3.5 py-1.5 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 font-mono font-bold text-[11px] tracking-wider uppercase border border-emerald-500/35 shadow-[inset_0_1px_0_rgba(16,185,129,0.25),0_0_16px_rgba(16,185,129,0.25)] flex items-center justify-center gap-1.5 transition-all hover:scale-105 active:scale-95',
        iconColor: 'text-emerald-400',
    },
    premium: {
        label: 'Premium',
        icon: Crown,
        className: 'px-3.5 py-1.5 rounded-full bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 font-mono font-bold text-[11px] tracking-wider uppercase border border-amber-400/45 shadow-[inset_0_1px_0_rgba(251,191,36,0.3),0_0_20px_rgba(245,158,11,0.35)] flex items-center justify-center gap-1.5 transition-all hover:scale-105 active:scale-95',
        iconColor: 'text-amber-400',
    },
    enterprise: {
        label: 'Enterprise',
        icon: Building2,
        className: 'px-3.5 py-1.5 rounded-full bg-gradient-to-r from-purple-500/20 to-indigo-500/20 hover:from-purple-500/30 hover:to-indigo-500/30 text-purple-200 font-mono font-bold text-[11px] tracking-wider uppercase border border-purple-400/45 shadow-[inset_0_1px_0_rgba(192,132,252,0.3),0_0_22px_rgba(147,51,234,0.35)] flex items-center justify-center gap-1.5 transition-all hover:scale-105 active:scale-95',
        iconColor: 'text-purple-400',
    },
};

export default function PlanBadge({ plan = 'basic', onClick }: PlanBadgeProps) {
    const { label, className, icon: Icon, iconColor } = config[plan] || config.basic;
    return (
        <button
            type="button"
            className={className}
            aria-label={`${plan} plan — click to manage`}
            onClick={onClick}
            style={{ cursor: onClick ? 'pointer' : 'default' }}
        >
            <Icon size={13} className={iconColor} />
            <span>{label}</span>
        </button>
    );
}
