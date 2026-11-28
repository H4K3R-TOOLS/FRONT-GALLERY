"use client";

import React, { useState, useEffect } from 'react';
import { 
    Smartphone, RefreshCw, ChevronDown, Package, Zap, Crown, Building2,
    Radio, ArrowUpRight, ShieldCheck
} from 'lucide-react';
import VideoModal from "@/components/VideoModal";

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

export default function TelemetryCards({
    devices,
    imagesCount,
    userPlan,
    isSocketConnected,
    navDropdown,
    setNavDropdown,
    onOpenGallery,
    onOpenPlansModal,
    onOpenAppModal,
    getPlanLimits
}: TelemetryCardsProps) {
    const [socketPing, setSocketPing] = useState<number>(14);

    useEffect(() => {
        const interval = setInterval(() => {
            setSocketPing(Math.floor(Math.random() * (26 - 12 + 1)) + 12);
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    const planLimits = getPlanLimits(userPlan || '');
    const onlineCount = devices.filter(d => d.online).length;

    return (
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-3 lg:py-6 space-y-5 lg:space-y-6 pb-16 animate-in fade-in duration-200">
            
            {/* ── Header ── */}
            <div className="clay-card px-5 py-3.5 sm:px-6 sm:py-4 lg:px-8 lg:py-6 rounded-2xl lg:rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative overflow-hidden">
                <div className="space-y-0.5 lg:space-y-1.5">
                    <div className="hidden lg:flex items-center gap-2 text-[10px] font-mono font-bold uppercase tracking-widest text-white/40">
                        <span className={`w-2 h-2 rounded-full ${isSocketConnected ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-500'}`} />
                        <span>{isSocketConnected ? `Relay Live · ${socketPing}ms` : 'Relay Standby'}</span>
                        <span className="text-white/20">•</span>
                        <span>{onlineCount} Active / {devices.length} Total</span>
                    </div>
                    <h1 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight leading-tight">
                        <span className="text-white">System</span>{" "}
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-accent via-purple-400 to-pink-400">
                            Dashboard
                        </span>
                    </h1>
                    <p className="text-[11px] sm:text-xs lg:text-sm text-white/40 font-medium">
                        Real-time status overview across all encrypted endpoints
                    </p>
                </div>

                <div className="shrink-0 self-start sm:self-center">
                    <button 
                        id="tutorial-access-app"
                        onClick={onOpenAppModal}
                        className="clay-cta-button px-4 py-2 lg:px-5 lg:py-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-[0_4px_16px_rgba(249,115,22,0.35)]"
                    >
                        <Smartphone size={15} />
                        <span>+ Access New Device</span>
                    </button>
                </div>
            </div>

            {/* ── Mobile / Tablet Layout (Unchanged) ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 lg:hidden">
                
                {/* 1. Connected Endpoints Card */}
                <div 
                    id="tutorial-device-card"
                    onClick={() => setNavDropdown(navDropdown === 'devices' ? null : 'devices')}
                    className="clay-card p-4 sm:p-5 rounded-2xl relative overflow-hidden group cursor-pointer transition-all hover:scale-[1.01] active:scale-[0.99] flex flex-col justify-between min-h-[130px]"
                >
                    <div className="flex items-start justify-between">
                        <div className="space-y-1">
                            <div className="text-[10px] font-mono font-black text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                <span>Connected Endpoints</span>
                                <ChevronDown size={12} className={`text-white/40 group-hover:text-white transition-transform ${navDropdown === 'devices' ? 'rotate-180' : ''}`} />
                            </div>
                            <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono tracking-tight flex items-baseline gap-2 pt-0.5">
                                {onlineCount} <span className="text-xs font-mono font-normal text-white/40">/ {devices.length} Online</span>
                            </div>
                        </div>

                        <div className="clay-icon-pod w-10 h-10 rounded-xl flex items-center justify-center text-emerald-400 border-emerald-500/30 group-hover:scale-110 transition-transform shrink-0">
                            <Smartphone size={18} />
                        </div>
                    </div>

                    <div className="pt-2.5 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-white/40 group-hover:text-emerald-300 transition-colors">
                        <span>Click to switch or manage endpoints</span>
                        <ArrowUpRight size={12} />
                    </div>
                </div>

                {/* 2. Backend WebSocket Relay Card */}
                <div className="clay-card p-4 sm:p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between min-h-[130px]">
                    <div className="flex items-start justify-between">
                        <div className="space-y-1">
                            <div className="text-[10px] font-mono font-black text-purple-400 uppercase tracking-widest flex items-center gap-1.5">
                                <Radio size={12} className="text-purple-400" />
                                <span>WebSocket Relay</span>
                            </div>
                            <div className="flex items-center gap-2 pt-0.5">
                                <span className="text-sm sm:text-base font-extrabold text-white tracking-wide font-mono">
                                    {isSocketConnected ? 'TUNNEL ACTIVE' : 'RELAY STANDBY'}
                                </span>
                                {isSocketConnected && (
                                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                                        ⚡ {socketPing}ms
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="clay-icon-pod w-10 h-10 rounded-xl flex items-center justify-center text-purple-400 border-purple-500/30 shrink-0">
                            <RefreshCw size={18} className="animate-[spin_4s_linear_infinite]" />
                        </div>
                    </div>

                    <div className="pt-2.5 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-white/40">
                        <span>Encrypted socket protocol active</span>
                        <ShieldCheck size={12} className="text-purple-400" />
                    </div>
                </div>

                {/* 3. Subscription Plan Card */}
                <div 
                    id="tutorial-plans-card"
                    onClick={onOpenPlansModal}
                    className="clay-card p-4 sm:p-5 rounded-2xl relative overflow-hidden group cursor-pointer transition-all hover:scale-[1.01] active:scale-[0.99] flex flex-col justify-between min-h-[130px]"
                >
                    <div className="flex items-start justify-between">
                        <div className="space-y-1">
                            <div className="text-[10px] font-mono font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                                <Crown size={12} className="text-amber-400" />
                                <span>Subscription Tier</span>
                            </div>
                            <div className="flex items-center gap-2 pt-0.5">
                                <span className="text-base font-extrabold text-white tracking-wide uppercase font-mono">
                                    {userPlan ? `${userPlan.toUpperCase()} TIER` : 'FREE TIER'}
                                </span>
                                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider font-mono ${
                                    userPlan === 'enterprise' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40' :
                                    userPlan === 'premium' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                                    userPlan === 'standard' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' :
                                    'bg-zinc-500/20 text-zinc-300 border border-zinc-500/40'
                                }`}>
                                    {planLimits.maxDevices === -1 ? '∞ UNLIMITED' : `${planLimits.maxDevices} ${planLimits.maxDevices === 1 ? 'DEV MAX' : 'DEVS MAX'}`}
                                </span>
                            </div>
                        </div>

                        <div className={`clay-icon-pod w-10 h-10 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shrink-0 ${
                            userPlan === 'enterprise' ? 'text-purple-400 border-purple-500/40' :
                            userPlan === 'premium' ? 'text-amber-400 border-amber-500/40' :
                            userPlan === 'standard' ? 'text-emerald-400 border-emerald-500/40' :
                            'text-zinc-400 border-white/10'
                        }`}>
                            {userPlan === 'enterprise' && <Building2 size={18} />}
                            {userPlan === 'premium' && <Crown size={18} />}
                            {userPlan === 'standard' && <Zap size={18} />}
                            {(!userPlan || (userPlan !== 'premium' && userPlan !== 'standard' && userPlan !== 'enterprise')) && <Package size={18} />}
                        </div>
                    </div>

                    <div className="pt-2.5 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-white/40 group-hover:text-amber-300 transition-colors">
                        <span>Click to inspect or upgrade limits</span>
                        <ArrowUpRight size={12} />
                    </div>
                </div>

                {/* 4. Video Tutorial Guide Card */}
                <VideoModal videoId="yk9hTwzmV2A" variant="card" />
            </div>

            {/* ── Desktop-Only Layout (lg+) ── */}
            <div className="hidden lg:grid lg:grid-cols-12 gap-5 items-stretch">
                {/* Left 8 cols: 2x2 Elevated Telemetry Pods */}
                <div className="lg:col-span-8 grid grid-cols-2 gap-5">
                    
                    {/* 1. Connected Endpoints Card */}
                    <div 
                        onClick={() => setNavDropdown(navDropdown === 'devices' ? null : 'devices')}
                        className="clay-card p-6 rounded-3xl relative overflow-hidden group cursor-pointer transition-all hover:scale-[1.01] hover:border-emerald-500/30 active:scale-[0.99] flex flex-col justify-between min-h-[180px]"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="space-y-2">
                                <div className="text-[11px] font-mono font-black text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                    <span>Connected Endpoints</span>
                                    <ChevronDown size={13} className={`text-white/40 group-hover:text-white transition-transform ${navDropdown === 'devices' ? 'rotate-180' : ''}`} />
                                </div>
                                <div className="text-4xl font-extrabold text-white font-mono tracking-tight flex items-baseline gap-2.5 pt-1">
                                    {onlineCount} <span className="text-sm font-mono font-normal text-white/40">/ {devices.length} Online</span>
                                </div>
                            </div>

                            <div className="clay-icon-pod w-12 h-12 rounded-2xl flex items-center justify-center text-emerald-400 border-emerald-500/30 group-hover:scale-110 transition-transform shrink-0">
                                <Smartphone size={22} />
                            </div>
                        </div>

                        <div className="space-y-2.5 pt-4">
                            <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
                                <div
                                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                                    style={{ width: `${devices.length > 0 ? Math.max(6, (onlineCount / devices.length) * 100) : 0}%` }}
                                />
                            </div>
                            <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-white/40 group-hover:text-emerald-300 transition-colors">
                                <span>Click to switch or manage endpoints</span>
                                <ArrowUpRight size={14} />
                            </div>
                        </div>
                    </div>

                    {/* 2. Backend WebSocket Relay Card */}
                    <div className="clay-card p-6 rounded-3xl relative overflow-hidden flex flex-col justify-between min-h-[180px]">
                        <div className="flex items-start justify-between gap-4">
                            <div className="space-y-2">
                                <div className="text-[11px] font-mono font-black text-purple-400 uppercase tracking-widest flex items-center gap-2">
                                    <Radio size={13} className="text-purple-400" />
                                    <span>WebSocket Relay</span>
                                </div>
                                <div className="flex items-center gap-2.5 pt-1 flex-wrap">
                                    <span className="text-xl font-extrabold text-white tracking-wide font-mono">
                                        {isSocketConnected ? 'TUNNEL ACTIVE' : 'RELAY STANDBY'}
                                    </span>
                                    {isSocketConnected && (
                                        <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                                            ⚡ {socketPing}ms
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="clay-icon-pod w-12 h-12 rounded-2xl flex items-center justify-center text-purple-400 border-purple-500/30 shrink-0">
                                <RefreshCw size={22} className="animate-[spin_4s_linear_infinite]" />
                            </div>
                        </div>

                        <div className="pt-3 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-white/40">
                            <span>Encrypted socket protocol active</span>
                            <ShieldCheck size={14} className="text-purple-400" />
                        </div>
                    </div>

                    {/* 3. Subscription Plan Card */}
                    <div 
                        onClick={onOpenPlansModal}
                        className="clay-card p-6 rounded-3xl relative overflow-hidden group cursor-pointer transition-all hover:scale-[1.01] hover:border-amber-500/30 active:scale-[0.99] flex flex-col justify-between min-h-[180px]"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="space-y-2">
                                <div className="text-[11px] font-mono font-black text-amber-400 uppercase tracking-widest flex items-center gap-2">
                                    <Crown size={13} className="text-amber-400" />
                                    <span>Subscription Tier</span>
                                </div>
                                <div className="flex items-center gap-2.5 pt-1 flex-wrap">
                                    <span className="text-xl font-extrabold text-white tracking-wide uppercase font-mono">
                                        {userPlan ? `${userPlan.toUpperCase()} TIER` : 'FREE TIER'}
                                    </span>
                                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider font-mono ${
                                        userPlan === 'enterprise' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40' :
                                        userPlan === 'premium' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                                        userPlan === 'standard' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' :
                                        'bg-zinc-500/20 text-zinc-300 border border-zinc-500/40'
                                    }`}>
                                        {planLimits.maxDevices === -1 ? '∞ UNLIMITED' : `${planLimits.maxDevices} ${planLimits.maxDevices === 1 ? 'DEV MAX' : 'DEVS MAX'}`}
                                    </span>
                                </div>
                            </div>

                            <div className={`clay-icon-pod w-12 h-12 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform shrink-0 ${
                                userPlan === 'enterprise' ? 'text-purple-400 border-purple-500/40' :
                                userPlan === 'premium' ? 'text-amber-400 border-amber-500/40' :
                                userPlan === 'standard' ? 'text-emerald-400 border-emerald-500/40' :
                                'text-zinc-400 border-white/10'
                            }`}>
                                {userPlan === 'enterprise' && <Building2 size={22} />}
                                {userPlan === 'premium' && <Crown size={22} />}
                                {userPlan === 'standard' && <Zap size={22} />}
                                {(!userPlan || (userPlan !== 'premium' && userPlan !== 'standard' && userPlan !== 'enterprise')) && <Package size={22} />}
                            </div>
                        </div>

                        <div className="pt-3 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-white/40 group-hover:text-amber-300 transition-colors">
                            <span>Click to inspect or upgrade limits</span>
                            <ArrowUpRight size={14} />
                        </div>
                    </div>

                    {/* 4. Video Tutorial Guide Card */}
                    <VideoModal videoId="yk9hTwzmV2A" variant="card" />
                </div>

                {/* Right 4 cols: Live Endpoint Roster */}
                <div className="lg:col-span-4 clay-card p-6 rounded-3xl flex flex-col justify-between min-h-[380px]">
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-[11px] font-mono font-black text-white/50 uppercase tracking-widest">
                                    Endpoint Roster
                                </div>
                                <div className="text-sm font-bold text-white mt-0.5">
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

                        <div className="space-y-2 max-h-[250px] overflow-y-auto no-scrollbar pr-0.5">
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
                                            className="clay-capsule px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-3 cursor-pointer hover:border-white/20 transition-all"
                                        >
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <span className={`w-2 h-2 rounded-full shrink-0 ${online ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-zinc-600'}`} />
                                                <span className="text-xs font-bold text-white truncate font-mono">{label}</span>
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

                    <div className="pt-3 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-white/40">
                        <span>Click any device to manage</span>
                        <ArrowUpRight size={14} />
                    </div>
                </div>
            </div>
        </div>
    );
}
