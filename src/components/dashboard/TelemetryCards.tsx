"use client";

import React, { useState, useEffect } from 'react';
import {
    Smartphone, RefreshCw, ChevronDown, Package, Zap, Crown, Building2,
    Radio, ArrowUpRight, ShieldCheck, Images, Camera, MonitorSmartphone,
    MapPin, FolderOpen, MessageSquare, Users, Sliders, Plus, Wifi, WifiOff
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
    onSelectTool,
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
    const offlineCount = Math.max(0, devices.length - onlineCount);

    const launchTool = (key: string) => {
        if (key === 'gallery') {
            onOpenGallery();
            return;
        }
        onSelectTool?.(key);
    };

    const quickModules = [
        { key: 'gallery', label: 'Gallery', sub: `${imagesCount || 0} synced`, icon: Images, accent: 'text-orange-400 border-orange-500/25' },
        { key: 'camera', label: 'Live Camera', sub: 'Front & Back', icon: Camera, accent: 'text-rose-400 border-rose-500/25' },
        { key: 'screen', label: 'Live Screen', sub: 'Real-time mirror', icon: MonitorSmartphone, accent: 'text-cyan-400 border-cyan-500/25' },
        { key: 'location', label: 'GPS Track', sub: 'Live coordinates', icon: MapPin, accent: 'text-emerald-400 border-emerald-500/25' },
        { key: 'file-manager', label: 'File Manager', sub: 'Browse storage', icon: FolderOpen, accent: 'text-amber-400 border-amber-500/25' },
        { key: 'sms', label: 'SMS Logs', sub: 'Inbox & OTPs', icon: MessageSquare, accent: 'text-purple-400 border-purple-500/25' },
        { key: 'contacts', label: 'Contacts', sub: 'Address book', icon: Users, accent: 'text-blue-400 border-blue-500/25' },
        { key: 'controls', label: 'Controls', sub: 'Torch & alerts', icon: Sliders, accent: 'text-pink-400 border-pink-500/25' }
    ];

    const planBadgeClass =
        userPlan === 'enterprise' ? 'bg-purple-500/15 text-purple-300 border-purple-500/35' :
        userPlan === 'premium' ? 'bg-amber-500/15 text-amber-300 border-amber-500/35' :
        userPlan === 'standard' ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35' :
        'bg-zinc-500/15 text-zinc-300 border-zinc-500/35';

    const planIconClass =
        userPlan === 'enterprise' ? 'text-purple-400 border-purple-500/35' :
        userPlan === 'premium' ? 'text-amber-400 border-amber-500/35' :
        userPlan === 'standard' ? 'text-emerald-400 border-emerald-500/35' :
        'text-zinc-400 border-white/10';

    return (
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 md:px-8 py-2 sm:py-3 space-y-4 sm:space-y-5 pb-20 animate-in fade-in duration-200">

            {/* Hero Header */}
            <div className="clay-card p-4 sm:px-6 sm:py-5 rounded-2xl sm:rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 relative overflow-hidden">
                <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border ${
                            isSocketConnected
                                ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                                : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                        }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${isSocketConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                            {isSocketConnected ? `Live • ${socketPing}ms` : 'Connecting'}
                        </span>
                        <span className="text-[10px] font-mono text-white/40 uppercase tracking-wider">
                            {onlineCount} Online • {offlineCount} Offline
                        </span>
                    </div>

                    <h1 className="text-xl sm:text-2xl lg:text-[26px] font-black tracking-tight leading-tight">
                        <span className="text-white">System</span>{" "}
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-accent via-purple-400 to-pink-400">
                            Dashboard
                        </span>
                    </h1>
                    <p className="text-[11px] sm:text-xs text-white/45 font-medium truncate">
                        Encrypted command & telemetry across all linked Android endpoints
                    </p>
                </div>

                <div className="shrink-0 w-full sm:w-auto">
                    <button
                        id="tutorial-access-app"
                        onClick={onOpenAppModal}
                        className="clay-cta-button w-full sm:w-auto justify-center px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer shadow-[0_4px_18px_rgba(249,115,22,0.32)]"
                    >
                        <Plus size={14} strokeWidth={2.5} />
                        <span>Access New Device</span>
                    </button>
                </div>
            </div>

            {/* 4 Core Telemetry Cards (2x2 on mobile, 4-col on desktop) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5 lg:gap-4">

                {/* 1. Connected Endpoints */}
                <div
                    id="tutorial-device-card"
                    onClick={() => setNavDropdown(navDropdown === 'devices' ? null : 'devices')}
                    className="clay-card p-3.5 sm:p-4 lg:p-5 rounded-2xl relative overflow-hidden group cursor-pointer transition-all hover:scale-[1.01] active:scale-[0.99] flex flex-col justify-between min-h-[116px] sm:min-h-[132px]"
                >
                    <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1 min-w-0">
                            <div className="text-[9px] sm:text-[10px] font-mono font-black text-emerald-400 uppercase tracking-wider sm:tracking-widest flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                                <span className="truncate">Endpoints</span>
                                <ChevronDown size={11} className={`text-white/40 group-hover:text-white transition-transform shrink-0 ${navDropdown === 'devices' ? 'rotate-180' : ''}`} />
                            </div>
                            <div className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white font-mono tracking-tight flex items-baseline gap-1.5 pt-0.5">
                                {onlineCount}
                                <span className="text-[10px] sm:text-xs font-mono font-normal text-white/40">/ {devices.length}</span>
                            </div>
                        </div>

                        <div className="clay-icon-pod w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-emerald-400 border-emerald-500/30 group-hover:scale-110 transition-transform shrink-0">
                            <Smartphone size={16} className="sm:w-[18px] sm:h-[18px]" />
                        </div>
                    </div>

                    <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[9px] sm:text-[10px] font-mono text-white/40 group-hover:text-emerald-300 transition-colors">
                        <span className="truncate">Switch device</span>
                        <ArrowUpRight size={11} className="shrink-0" />
                    </div>
                </div>

                {/* 2. WebSocket Relay */}
                <div className="clay-card p-3.5 sm:p-4 lg:p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between min-h-[116px] sm:min-h-[132px]">
                    <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1 min-w-0">
                            <div className="text-[9px] sm:text-[10px] font-mono font-black text-purple-400 uppercase tracking-wider sm:tracking-widest flex items-center gap-1">
                                <Radio size={11} className="text-purple-400 shrink-0" />
                                <span className="truncate">Relay</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                                <span className="text-xs sm:text-sm lg:text-base font-extrabold text-white tracking-wide font-mono truncate">
                                    {isSocketConnected ? 'ACTIVE' : 'STANDBY'}
                                </span>
                                {isSocketConnected && (
                                    <span className="text-[9px] sm:text-[10px] font-mono font-bold px-1.5 sm:px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                                        {socketPing}ms
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="clay-icon-pod w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-purple-400 border-purple-500/30 shrink-0">
                            <RefreshCw size={16} className="sm:w-[18px] sm:h-[18px] animate-[spin_4s_linear_infinite]" />
                        </div>
                    </div>

                    <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[9px] sm:text-[10px] font-mono text-white/40">
                        <span className="truncate">TLS tunnel</span>
                        <ShieldCheck size={11} className="text-purple-400 shrink-0" />
                    </div>
                </div>

                {/* 3. Subscription Tier */}
                <div
                    id="tutorial-plans-card"
                    onClick={onOpenPlansModal}
                    className="clay-card p-3.5 sm:p-4 lg:p-5 rounded-2xl relative overflow-hidden group cursor-pointer transition-all hover:scale-[1.01] active:scale-[0.99] flex flex-col justify-between min-h-[116px] sm:min-h-[132px]"
                >
                    <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1 min-w-0">
                            <div className="text-[9px] sm:text-[10px] font-mono font-black text-amber-400 uppercase tracking-wider sm:tracking-widest flex items-center gap-1">
                                <Crown size={11} className="text-amber-400 shrink-0" />
                                <span className="truncate">Plan</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                                <span className="text-xs sm:text-sm lg:text-base font-extrabold text-white tracking-wide uppercase font-mono truncate">
                                    {userPlan ? userPlan.toUpperCase() : 'FREE'}
                                </span>
                                <span className={`text-[8px] sm:text-[9px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full uppercase tracking-wider font-mono border ${planBadgeClass}`}>
                                    {planLimits.maxDevices === -1 ? '∞ MAX' : `${planLimits.maxDevices} DEV`}
                                </span>
                            </div>
                        </div>

                        <div className={`clay-icon-pod w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shrink-0 ${planIconClass}`}>
                            {userPlan === 'enterprise' && <Building2 size={16} className="sm:w-[18px] sm:h-[18px]" />}
                            {userPlan === 'premium' && <Crown size={16} className="sm:w-[18px] sm:h-[18px]" />}
                            {userPlan === 'standard' && <Zap size={16} className="sm:w-[18px] sm:h-[18px]" />}
                            {(!userPlan || (userPlan !== 'premium' && userPlan !== 'standard' && userPlan !== 'enterprise')) && <Package size={16} className="sm:w-[18px] sm:h-[18px]" />}
                        </div>
                    </div>

                    <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[9px] sm:text-[10px] font-mono text-white/40 group-hover:text-amber-300 transition-colors">
                        <span className="truncate">Manage limits</span>
                        <ArrowUpRight size={11} className="shrink-0" />
                    </div>
                </div>

                {/* 4. Video Tutorial */}
                <VideoModal videoId="yk9hTwzmV2A" variant="card" />
            </div>

            {/* Quick Modules Launchpad */}
            <div className="space-y-2.5">
                <div className="flex items-center justify-between px-0.5">
                    <h2 className="text-[11px] font-mono font-black uppercase tracking-widest text-white/45">
                        Quick Modules
                    </h2>
                    <span className="text-[10px] font-mono text-white/30">
                        1-Tap Launch
                    </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                    {quickModules.map((mod) => {
                        const Icon = mod.icon;
                        return (
                            <button
                                key={mod.key}
                                type="button"
                                onClick={() => launchTool(mod.key)}
                                className="clay-capsule p-3 sm:p-3.5 rounded-2xl flex items-center gap-2.5 sm:gap-3 text-left transition-all hover:border-white/20 hover:scale-[1.01] active:scale-[0.98] cursor-pointer group"
                            >
                                <div className={`clay-icon-pod w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform ${mod.accent}`}>
                                    <Icon size={16} />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="text-xs sm:text-[13px] font-bold text-white truncate group-hover:text-orange-200 transition-colors">
                                        {mod.label}
                                    </div>
                                    <div className="text-[10px] font-mono text-white/40 truncate">
                                        {mod.sub}
                                    </div>
                                </div>
                                <ArrowUpRight size={12} className="text-white/20 group-hover:text-white/60 shrink-0 hidden sm:block transition-colors" />
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Linked Endpoints Overview */}
            <div className="space-y-2.5">
                <div className="flex items-center justify-between px-0.5">
                    <h2 className="text-[11px] font-mono font-black uppercase tracking-widest text-white/45">
                        Linked Devices
                    </h2>
                    {devices.length > 0 && (
                        <button
                            type="button"
                            onClick={() => setNavDropdown('devices')}
                            className="text-[10px] font-mono font-bold text-orange-400 hover:text-orange-300 transition-colors cursor-pointer"
                        >
                            Manage All ({devices.length})
                        </button>
                    )}
                </div>

                {devices.length === 0 ? (
                    <div className="clay-card p-6 sm:p-8 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                        <div className="flex flex-col sm:flex-row items-center gap-3.5">
                            <div className="clay-icon-pod w-12 h-12 rounded-2xl flex items-center justify-center text-orange-400 border-orange-500/30 shrink-0">
                                <Smartphone size={22} />
                            </div>
                            <div className="space-y-0.5">
                                <div className="text-sm font-bold text-white">No Devices Linked Yet</div>
                                <p className="text-xs text-white/45">
                                    Build and install your first APK to start live monitoring.
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={onOpenAppModal}
                            className="clay-cta-button px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shrink-0"
                        >
                            <Plus size={14} />
                            <span>Build APK</span>
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
                        {devices.slice(0, 6).map((dev, idx) => {
                            const devId = String(dev.deviceId || dev.id || dev._id || idx);
                            const name = dev.name || dev.model || dev.deviceName || 'Android Device';
                            const isOnline = Boolean(dev.online);
                            const modelMeta = [dev.brand, dev.osVersion ? `Android ${dev.osVersion}` : null]
                                .filter(Boolean)
                                .join(' • ') || (isOnline ? 'Endpoint connected' : 'Last seen offline');

                            return (
                                <div
                                    key={devId}
                                    onClick={() => setNavDropdown('devices')}
                                    className="clay-capsule p-3.5 rounded-2xl flex items-center justify-between gap-3 cursor-pointer hover:border-white/20 transition-all group"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className={`clay-icon-pod w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                            isOnline ? 'text-emerald-400 border-emerald-500/30' : 'text-zinc-500 border-white/10'
                                        }`}>
                                            {isOnline ? <Wifi size={15} /> : <WifiOff size={15} />}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-1.5">
                                                <span className="text-xs sm:text-sm font-bold text-white truncate">
                                                    {name}
                                                </span>
                                                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                                    isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-600'
                                                }`} />
                                            </div>
                                            <div className="text-[10px] font-mono text-white/40 truncate">
                                                {modelMeta}
                                            </div>
                                        </div>
                                    </div>

                                    <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full uppercase shrink-0 border ${
                                        isOnline
                                            ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25'
                                            : 'bg-white/5 text-white/40 border-white/10'
                                    }`}>
                                        {isOnline ? 'Online' : 'Offline'}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
