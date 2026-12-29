"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Smartphone, ChevronDown, Radio, Crown, ArrowUpRight, ShieldCheck, Zap
} from 'lucide-react';
import { ClayIconArt } from "@/components/ui/MotionPrimitives";
import { GuideLibraryModal } from "@/components/FeatureGuideModal";
import { TUTORIAL_GUIDES } from "@/lib/tutorialGuides";

interface TelemetryCardsProps {
    devices: any[];
    imagesCount: number;
    userPlan: string;
    isSocketConnected: boolean;
    navDropdown: 'tools' | 'devices' | 'profile' | null;
    setNavDropdown: (val: 'tools' | 'devices' | 'profile' | null) => void;
    onOpenGallery: () => void;
    onOpenPlansModal: () => void;
    onOpenAppModal: () => void;
    onSelectTool?: (tool: string) => void;
    getPlanLimits: (plan: string) => any;
}

const cardMotion = {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
};

export default function TelemetryCards({
    devices,
    imagesCount,
    userPlan,
    isSocketConnected,
    navDropdown,
    setNavDropdown,
    onOpenPlansModal,
    onOpenAppModal,
    getPlanLimits
}: TelemetryCardsProps) {
    const planLimits = getPlanLimits(userPlan || '');
    const onlineCount = devices.filter(d => d.online).length;
    const [showGuideLibrary, setShowGuideLibrary] = useState(false);

    return (
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-3 lg:py-6 space-y-5 lg:space-y-6 pb-16">

            {/* ── Header ── */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="clay-card px-5 py-3.5 sm:px-6 sm:py-4 lg:px-8 lg:py-6 rounded-2xl lg:rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative overflow-hidden"
            >
                <div className="space-y-0.5 lg:space-y-1.5">
                    <div className="hidden lg:flex items-center gap-2 text-[10px] font-mono font-bold uppercase tracking-widest text-white/45">
                        <span className={`w-2 h-2 rounded-full ${isSocketConnected ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-zinc-500'}`} />
                        <span>{isSocketConnected ? 'Relay Connected' : 'Relay Standby'}</span>
                        <span className="text-white/20">•</span>
                        <span className="tabular-nums">{onlineCount} Active / {devices.length} Total</span>
                    </div>
                    <h1 className="font-display text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight leading-tight">
                        <span className="text-white">System</span>{" "}
                        <span className="text-orange-500">Dashboard</span>
                    </h1>
                    <p className="text-[11px] sm:text-xs lg:text-sm text-white/45 font-medium">
                        Real-time status overview across all encrypted endpoints
                    </p>
                </div>

                <div className="shrink-0 self-start sm:self-center">
                    <button
                        id="tutorial-access-app"
                        onClick={onOpenAppModal}
                        className="clay-cta-button clay-pressable px-4 py-2 lg:px-5 lg:py-3 rounded-xl font-display font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-[0_4px_16px_rgba(249,115,22,0.35)]"
                    >
                        <Smartphone size={15} />
                        <span>+ Access New Device</span>
                    </button>
                </div>
            </motion.div>

            {/* ── Mobile / Tablet Layout ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 lg:hidden">

                {/* 1. Connected Endpoints Card */}
                <motion.div
                    id="tutorial-device-card"
                    {...cardMotion}
                    transition={{ duration: 0.25, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
                    onClick={() => setNavDropdown(navDropdown === 'devices' ? null : 'devices')}
                    className="clay-card p-4 sm:p-5 rounded-2xl relative overflow-hidden group cursor-pointer transition-all hover:border-emerald-500/35 active:scale-[0.985] flex flex-col justify-between min-h-[132px]"
                >
                    <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                            <div className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
                                <span className={`w-1.5 h-1.5 rounded-full ${onlineCount > 0 ? 'bg-emerald-400 shadow-[0_0_6px_#34d399]' : 'bg-zinc-500'}`} />
                                <span>Connected Endpoints</span>
                                <ChevronDown size={12} className={`text-white/40 group-hover:text-white transition-transform ${navDropdown === 'devices' ? 'rotate-180' : ''}`} />
                            </div>
                            <div className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums tracking-tight flex items-baseline gap-2 pt-0.5">
                                {onlineCount} <span className="text-xs font-mono font-normal text-white/40">/ {devices.length} Online</span>
                            </div>
                        </div>

                        <div className="clay-icon-pod w-12 h-12 rounded-2xl overflow-hidden border border-white/10 group-hover:border-emerald-500/40 transition-colors shrink-0">
                            <ClayIconArt src="/icons/icon-endpoints.webp" alt="Connected Endpoints" />
                        </div>
                    </div>

                    <div className="pt-2.5 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-white/45 group-hover:text-emerald-300 transition-colors">
                        <span>Click to switch or manage endpoints</span>
                        <ArrowUpRight size={12} />
                    </div>
                </motion.div>

                {/* 2. Backend WebSocket Relay Card */}
                <motion.div
                    {...cardMotion}
                    transition={{ duration: 0.25, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                    className="clay-card p-4 sm:p-5 rounded-2xl relative overflow-hidden group flex flex-col justify-between min-h-[132px]"
                >
                    <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                            <div className="text-[10px] font-mono font-bold text-orange-400 uppercase tracking-widest flex items-center gap-1.5">
                                <Radio size={12} className="text-orange-400" />
                                <span>WebSocket Relay</span>
                            </div>
                            <div className="flex items-center gap-2 pt-0.5 flex-wrap">
                                <span className="font-display text-[15px] sm:text-[16px] font-bold text-white tracking-tight">
                                    {isSocketConnected ? 'TUNNEL ACTIVE' : 'RELAY STANDBY'}
                                </span>
                                {isSocketConnected && (
                                    <span className="inline-flex items-center gap-1 text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-300 border border-orange-500/35">
                                        <Zap size={9} className="text-orange-400" />
                                        LIVE
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="clay-icon-pod w-12 h-12 rounded-2xl overflow-hidden border border-white/10 shrink-0">
                            <ClayIconArt src="/icons/icon-relay.webp" alt="WebSocket Relay" />
                        </div>
                    </div>

                    <div className="pt-2.5 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-white/45">
                        <span>Encrypted socket protocol active</span>
                        <ShieldCheck size={12} className={isSocketConnected ? 'text-emerald-400' : 'text-white/30'} />
                    </div>
                </motion.div>

                {/* 3. Subscription Plan Card */}
                <motion.div
                    id="tutorial-plans-card"
                    {...cardMotion}
                    transition={{ duration: 0.25, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                    onClick={onOpenPlansModal}
                    className="clay-card p-4 sm:p-5 rounded-2xl relative overflow-hidden group cursor-pointer transition-all hover:border-amber-500/35 active:scale-[0.985] flex flex-col justify-between min-h-[132px]"
                >
                    <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                            <div className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                                <Crown size={12} className="text-amber-400" />
                                <span>Subscription Tier</span>
                            </div>
                            <div className="flex items-center gap-2 pt-0.5 flex-wrap">
                                <span className="font-display text-[16px] font-bold text-white tracking-tight uppercase">
                                    {userPlan ? `${userPlan.toUpperCase()} TIER` : 'FREE TIER'}
                                </span>
                                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider font-mono tabular-nums ${
                                    userPlan === 'enterprise' ? 'bg-purple-500/15 text-purple-300 border border-purple-500/35' :
                                    userPlan === 'premium' ? 'bg-amber-500/15 text-amber-300 border border-amber-500/35' :
                                    userPlan === 'standard' ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35' :
                                    'bg-zinc-500/20 text-zinc-300 border border-zinc-500/40'
                                }`}>
                                    {planLimits.maxDevices === -1 ? '∞ UNLIMITED' : `${planLimits.maxDevices} ${planLimits.maxDevices === 1 ? 'DEV MAX' : 'DEVS MAX'}`}
                                </span>
                            </div>
                        </div>

                        <div className="clay-icon-pod w-12 h-12 rounded-2xl overflow-hidden border border-white/10 group-hover:border-amber-500/40 transition-colors shrink-0">
                            <ClayIconArt src="/icons/icon-tier.webp" alt="Subscription Tier" />
                        </div>
                    </div>

                    <div className="pt-2.5 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-white/45 group-hover:text-amber-300 transition-colors">
                        <span>Click to inspect or upgrade limits</span>
                        <ArrowUpRight size={12} />
                    </div>
                </motion.div>

                {/* 4. Video Tutorial Guide Card */}
                <motion.div
                    {...cardMotion}
                    transition={{ duration: 0.25, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                >
                    <div
                        onClick={() => setShowGuideLibrary(true)}
                        className="clay-card p-4 sm:p-5 rounded-2xl relative overflow-hidden group cursor-pointer transition-all hover:border-orange-500/35 active:scale-[0.985] flex flex-col justify-between h-full min-h-[132px]"
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1 min-w-0">
                                <div className="text-[10px] font-mono font-bold text-rose-400 uppercase tracking-widest flex items-center gap-1.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                                    <span>Step-by-Step Guide</span>
                                </div>
                                <div className="flex items-center gap-2 pt-0.5 flex-wrap">
                                    <span className="font-display text-[15px] sm:text-[16px] font-bold text-white tracking-tight">Watch Tutorial</span>
                                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/35 font-mono uppercase tracking-wider">
                                        {TUTORIAL_GUIDES.length} VIDEOS
                                    </span>
                                </div>
                            </div>
                            <div className="clay-icon-pod w-12 h-12 rounded-2xl overflow-hidden border border-white/10 group-hover:border-orange-500/40 transition-colors shrink-0">
                                <ClayIconArt src="/icons/icon-tutorial.webp" alt="Watch Tutorial" />
                            </div>
                        </div>
                        <div className="pt-2.5 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-white/45 group-hover:text-orange-300 transition-colors">
                            <span>Learn endpoint setup &amp; control</span>
                            <ArrowUpRight size={13} className="shrink-0" />
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* ── Desktop-Only Layout (lg+) ── */}
            <div className="hidden lg:grid lg:grid-cols-12 gap-5 items-stretch">
                {/* Left 8 cols: 2x2 Elevated Telemetry Pods */}
                <div className="lg:col-span-8 grid grid-cols-2 gap-5">

                    {/* 1. Connected Endpoints Card */}
                    <motion.div
                        {...cardMotion}
                        transition={{ duration: 0.28, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
                        onClick={() => setNavDropdown(navDropdown === 'devices' ? null : 'devices')}
                        className="clay-card p-6 rounded-3xl relative overflow-hidden group cursor-pointer transition-all hover:border-emerald-500/35 active:scale-[0.99] flex flex-col justify-between min-h-[188px]"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="space-y-2 min-w-0">
                                <div className="text-[11px] font-mono font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                                    <span className={`w-2 h-2 rounded-full ${onlineCount > 0 ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-zinc-500'}`} />
                                    <span>Connected Endpoints</span>
                                    <ChevronDown size={13} className={`text-white/40 group-hover:text-white transition-transform ${navDropdown === 'devices' ? 'rotate-180' : ''}`} />
                                </div>
                                <div className="font-display text-4xl font-bold text-white tabular-nums tracking-tight flex items-baseline gap-2.5 pt-1">
                                    {onlineCount} <span className="text-sm font-mono font-normal text-white/40">/ {devices.length} Online</span>
                                </div>
                            </div>

                            <div className="clay-icon-pod w-16 h-16 rounded-2xl overflow-hidden border border-white/10 group-hover:border-emerald-500/40 transition-colors shrink-0">
                                <ClayIconArt src="/icons/icon-endpoints.webp" alt="Connected Endpoints" />
                            </div>
                        </div>

                        <div className="space-y-2.5 pt-4">
                            <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
                                <div
                                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                                    style={{ width: `${devices.length > 0 ? Math.max(6, (onlineCount / devices.length) * 100) : 0}%` }}
                                />
                            </div>
                            <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-white/45 group-hover:text-emerald-300 transition-colors">
                                <span>Click to switch or manage endpoints</span>
                                <ArrowUpRight size={14} />
                            </div>
                        </div>
                    </motion.div>

                    {/* 2. Backend WebSocket Relay Card */}
                    <motion.div
                        {...cardMotion}
                        transition={{ duration: 0.28, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                        className="clay-card p-6 rounded-3xl relative overflow-hidden group flex flex-col justify-between min-h-[188px]"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="space-y-2 min-w-0">
                                <div className="text-[11px] font-mono font-bold text-orange-400 uppercase tracking-widest flex items-center gap-2">
                                    <Radio size={13} className="text-orange-400" />
                                    <span>WebSocket Relay</span>
                                </div>
                                <div className="flex items-center gap-2.5 pt-1 flex-wrap">
                                    <span className="font-display text-xl font-bold text-white tracking-tight">
                                        {isSocketConnected ? 'TUNNEL ACTIVE' : 'RELAY STANDBY'}
                                    </span>
                                    {isSocketConnected && (
                                        <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-orange-500/15 text-orange-300 border border-orange-500/35">
                                            <Zap size={10} className="text-orange-400" />
                                            LIVE
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="clay-icon-pod w-16 h-16 rounded-2xl overflow-hidden border border-white/10 shrink-0">
                                <ClayIconArt src="/icons/icon-relay.webp" alt="WebSocket Relay" />
                            </div>
                        </div>

                        <div className="pt-3 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-white/45">
                            <span>Encrypted socket protocol active</span>
                            <ShieldCheck size={14} className={isSocketConnected ? 'text-emerald-400' : 'text-white/30'} />
                        </div>
                    </motion.div>

                    {/* 3. Subscription Plan Card */}
                    <motion.div
                        {...cardMotion}
                        transition={{ duration: 0.28, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                        onClick={onOpenPlansModal}
                        className="clay-card p-6 rounded-3xl relative overflow-hidden group cursor-pointer transition-all hover:border-amber-500/35 active:scale-[0.99] flex flex-col justify-between min-h-[188px]"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="space-y-2 min-w-0">
                                <div className="text-[11px] font-mono font-bold text-amber-400 uppercase tracking-widest flex items-center gap-2">
                                    <Crown size={13} className="text-amber-400" />
                                    <span>Subscription Tier</span>
                                </div>
                                <div className="flex items-center gap-2.5 pt-1 flex-wrap">
                                    <span className="font-display text-xl font-bold text-white tracking-tight uppercase">
                                        {userPlan ? `${userPlan.toUpperCase()} TIER` : 'FREE TIER'}
                                    </span>
                                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider font-mono tabular-nums ${
                                        userPlan === 'enterprise' ? 'bg-purple-500/15 text-purple-300 border border-purple-500/35' :
                                        userPlan === 'premium' ? 'bg-amber-500/15 text-amber-300 border border-amber-500/35' :
                                        userPlan === 'standard' ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35' :
                                        'bg-zinc-500/20 text-zinc-300 border border-zinc-500/40'
                                    }`}>
                                        {planLimits.maxDevices === -1 ? '∞ UNLIMITED' : `${planLimits.maxDevices} ${planLimits.maxDevices === 1 ? 'DEV MAX' : 'DEVS MAX'}`}
                                    </span>
                                </div>
                            </div>

                            <div className="clay-icon-pod w-16 h-16 rounded-2xl overflow-hidden border border-white/10 group-hover:border-amber-500/40 transition-colors shrink-0">
                                <ClayIconArt src="/icons/icon-tier.webp" alt="Subscription Tier" />
                            </div>
                        </div>

                        <div className="pt-3 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-white/45 group-hover:text-amber-300 transition-colors">
                            <span>Click to inspect or upgrade limits</span>
                            <ArrowUpRight size={14} />
                        </div>
                    </motion.div>

                    {/* 4. Video Tutorial Guide Card */}
                    <motion.div
                        {...cardMotion}
                        transition={{ duration: 0.28, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <div
                            onClick={() => setShowGuideLibrary(true)}
                            className="clay-card p-6 rounded-3xl relative overflow-hidden group cursor-pointer transition-all hover:border-orange-500/35 active:scale-[0.99] flex flex-col justify-between h-full min-h-[188px]"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="space-y-2 min-w-0">
                                    <div className="text-[11px] font-mono font-bold text-rose-400 uppercase tracking-widest flex items-center gap-2">
                                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                                        <span>Step-by-Step Guide</span>
                                    </div>
                                    <div className="flex items-center gap-2.5 pt-1 flex-wrap">
                                        <span className="font-display text-xl font-bold text-white tracking-tight">Watch Tutorial</span>
                                        <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/35 font-mono uppercase tracking-wider">
                                            {TUTORIAL_GUIDES.length} VIDEOS
                                        </span>
                                    </div>
                                </div>
                                <div className="clay-icon-pod w-16 h-16 rounded-2xl overflow-hidden border border-white/10 group-hover:border-orange-500/40 transition-colors shrink-0">
                                    <ClayIconArt src="/icons/icon-tutorial.webp" alt="Watch Tutorial" />
                                </div>
                            </div>
                            <div className="pt-3 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-white/45 group-hover:text-orange-300 transition-colors">
                                <span>Learn endpoint setup &amp; control</span>
                                <ArrowUpRight size={14} className="shrink-0" />
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Right 4 cols: Live Endpoint Roster */}
                <motion.div
                    {...cardMotion}
                    transition={{ duration: 0.28, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                    className="lg:col-span-4 clay-card p-6 rounded-3xl flex flex-col justify-between min-h-[396px]"
                >
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-[11px] font-mono font-bold text-white/50 uppercase tracking-widest">
                                    Endpoint Roster
                                </div>
                                <div className="font-display text-sm font-bold text-white mt-0.5 tabular-nums">
                                    {devices.length === 0 ? 'No devices linked' : `${onlineCount} online · ${devices.length - onlineCount} offline`}
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setNavDropdown(navDropdown === 'devices' ? null : 'devices')}
                                className="text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors cursor-pointer"
                            >
                                Switch
                            </button>
                        </div>

                        <div className="space-y-2 max-h-[260px] overflow-y-auto no-scrollbar pr-0.5">
                            {devices.length === 0 ? (
                                <div className="py-12 text-center space-y-2 border border-dashed border-white/10 rounded-2xl">
                                    <Smartphone size={22} className="mx-auto text-white/25" />
                                    <p className="text-xs font-mono text-white/40">Generate an APK to link a device</p>
                                </div>
                            ) : (
                                devices.slice(0, 6).map((dev: any, idx: number) => {
                                    const label = dev.model || dev.deviceName || dev.name || `Device ${idx + 1}`;
                                    const online = Boolean(dev.online);
                                    return (
                                        <div
                                            key={dev.deviceId || dev.id || dev._id || idx}
                                            onClick={() => setNavDropdown('devices')}
                                            className="clay-capsule px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-3 cursor-pointer hover:border-orange-500/35 transition-all active:scale-[0.99]"
                                        >
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <span className={`w-2 h-2 rounded-full shrink-0 ${online ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-zinc-600'}`} />
                                                <span className="text-xs font-semibold text-white truncate font-mono">{label}</span>
                                            </div>
                                            <span className={`text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded-full shrink-0 ${
                                                online
                                                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                                    : 'bg-zinc-500/15 text-zinc-400 border border-zinc-500/20'
                                            }`}>
                                                {online ? 'Online' : 'Offline'}
                                            </span>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    <div className="pt-3 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-white/45">
                        <span>Click any device to manage</span>
                        <ArrowUpRight size={14} />
                    </div>
                </motion.div>
            </div>

            <GuideLibraryModal
                isOpen={showGuideLibrary}
                onClose={() => setShowGuideLibrary(false)}
            />
        </div>
    );
}
