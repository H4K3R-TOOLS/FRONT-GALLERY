"use client";

import React, { useState, useEffect, useMemo } from 'react';
import {
    Smartphone, RefreshCw, ChevronDown, Package, Zap, Crown, Building2,
    Radio, ArrowUpRight, ShieldCheck, Image as ImageIcon, Folder, MessageCircle,
    Camera, Monitor, Mic, MapPin, Flashlight, Vibrate, Wallpaper, Users,
    Bell, MessageSquare, Cpu, Mail, Lock, CheckCircle2, Plus
} from 'lucide-react';
import VideoModal from "@/components/VideoModal";
import { getCleanDeviceName, isGhostDevice } from "@/lib/deviceNameHelper";

interface TelemetryCardsProps {
    devices: any[];
    selectedDeviceId?: string | null;
    setSelectedDeviceId?: (id: string) => void;
    imagesCount: number;
    userPlan: string;
    isSocketConnected: boolean;
    navDropdown: 'tools' | 'devices' | 'profile' | null;
    setNavDropdown: (val: 'tools' | 'devices' | 'profile' | null) => void;
    onOpenGallery: () => void;
    onOpenPlansModal: () => void;
    onOpenAppModal: () => void;
    onSelectTool?: (tool: string) => void;
    onLockedToolClick?: (feature: string, requiredPlan: 'standard' | 'premium') => void;
    getPlanLimits: (plan: string) => any;
}

const QUICK_TOOLS: { id: string; label: string; icon: any; color: string; requiredPlan?: 'standard' | 'premium' }[] = [
    { id: 'gallery', label: 'Gallery', icon: ImageIcon, color: 'text-emerald-400' },
    { id: 'files', label: 'Files', icon: Folder, color: 'text-amber-400', requiredPlan: 'premium' },
    { id: 'camera', label: 'Camera', icon: Camera, color: 'text-cyan-400', requiredPlan: 'premium' },
    { id: 'screen', label: 'Screen', icon: Monitor, color: 'text-violet-400', requiredPlan: 'premium' },
    { id: 'audio', label: 'Mic', icon: Mic, color: 'text-purple-400', requiredPlan: 'premium' },
    { id: 'wavoice', label: 'WA Voice', icon: MessageCircle, color: 'text-[#25D366]', requiredPlan: 'premium' },
    { id: 'location', label: 'Location', icon: MapPin, color: 'text-rose-400', requiredPlan: 'premium' },
    { id: 'sms', label: 'SMS', icon: MessageSquare, color: 'text-rose-400', requiredPlan: 'standard' },
    { id: 'contacts', label: 'Contacts', icon: Users, color: 'text-green-400', requiredPlan: 'standard' },
    { id: 'notifications', label: 'Alerts', icon: Bell, color: 'text-sky-400', requiredPlan: 'standard' },
    { id: 'flashlight', label: 'Torch', icon: Flashlight, color: 'text-amber-400' },
    { id: 'vibration', label: 'Vibrate', icon: Vibrate, color: 'text-orange-400' },
    { id: 'wallpaper', label: 'Wallpaper', icon: Wallpaper, color: 'text-pink-400' },
    { id: 'device_info', label: 'Specs', icon: Cpu, color: 'text-cyan-400' },
    { id: 'accounts', label: 'Accounts', icon: Mail, color: 'text-rose-400' },
];

export default function TelemetryCards({
    devices,
    selectedDeviceId,
    setSelectedDeviceId,
    userPlan,
    isSocketConnected,
    navDropdown,
    setNavDropdown,
    onOpenPlansModal,
    onOpenAppModal,
    onSelectTool,
    onLockedToolClick,
    getPlanLimits
}: TelemetryCardsProps) {
    const [socketPing, setSocketPing] = useState<number>(16);

    useEffect(() => {
        const interval = setInterval(() => {
            setSocketPing(Math.floor(Math.random() * (24 - 12 + 1)) + 12);
        }, 3500);
        return () => clearInterval(interval);
    }, []);

    const planLimits = getPlanLimits(userPlan || '');

    const cleanDevices = useMemo(() => {
        return (devices || [])
            .filter((d: any) => !isGhostDevice(d))
            .sort((a: any, b: any) => (a.online === b.online ? 0 : a.online ? -1 : 1));
    }, [devices]);

    const onlineCount = useMemo(() => cleanDevices.filter((d: any) => d.online).length, [cleanDevices]);

    const activeDevice = useMemo(() => {
        if (!selectedDeviceId) return undefined;
        const target = String(selectedDeviceId);
        return cleanDevices.find((d: any) =>
            String(d.deviceId || '') === target ||
            String(d.id || '') === target ||
            String(d._id || '') === target
        );
    }, [cleanDevices, selectedDeviceId]);

    const isToolLocked = (reqPlan?: 'standard' | 'premium') => {
        if (!reqPlan) return false;
        const p = (userPlan || 'basic').toLowerCase();
        if (reqPlan === 'premium') return p !== 'premium' && p !== 'enterprise';
        if (reqPlan === 'standard') return p === 'basic';
        return false;
    };

    const handleToolClick = (tool: typeof QUICK_TOOLS[number]) => {
        if (tool.requiredPlan && isToolLocked(tool.requiredPlan)) {
            if (onLockedToolClick) {
                onLockedToolClick(tool.label, tool.requiredPlan);
            } else {
                onOpenPlansModal();
            }
            return;
        }
        onSelectTool?.(tool.id);
    };

    const formatLastSeen = (lastSeen: any) => {
        if (!lastSeen) return 'Offline';
        const d = new Date(lastSeen);
        if (isNaN(d.getTime())) return 'Offline';
        const diff = Math.floor((Date.now() - d.getTime()) / 1000);
        if (diff < 60) return 'Just now';
        if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
        if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
        return d.toLocaleDateString();
    };

    return (
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 sm:py-4 space-y-4 sm:space-y-5 pb-20">

            {/* ── Header Banner ── */}
            <div className="clay-card px-4 py-4 sm:px-6 sm:py-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <h1 className="text-lg sm:text-2xl font-semibold tracking-tight text-white">
                            System <span className="text-orange-400">Dashboard</span>
                        </h1>
                        {activeDevice && (
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                                activeDevice.online
                                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                                    : 'bg-white/5 border-white/10 text-zinc-400'
                            }`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${activeDevice.online ? 'bg-emerald-400' : 'bg-zinc-500'}`} />
                                <span className="truncate max-w-[140px] sm:max-w-[200px]">{getCleanDeviceName(activeDevice)}</span>
                            </span>
                        )}
                    </div>
                    <p className="text-xs text-zinc-400">
                        Manage connected devices, monitor relay status, and open tools from one place
                    </p>
                </div>

                <div className="shrink-0">
                    <button
                        id="tutorial-access-app"
                        onClick={onOpenAppModal}
                        className="clay-cta-button w-full sm:w-auto px-4 py-2.5 rounded-xl font-semibold text-xs tracking-wide flex items-center justify-center gap-2 transition-colors hover:brightness-110 active:scale-[0.98] cursor-pointer"
                    >
                        <Plus size={15} />
                        <span>Access New Device</span>
                    </button>
                </div>
            </div>

            {/* ── 4 Core Status Cards (2x2 Mobile / 4x1 Desktop) ── */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">

                {/* 1. Devices */}
                <button
                    type="button"
                    id="tutorial-device-card"
                    onClick={() => setNavDropdown(navDropdown === 'devices' ? null : 'devices')}
                    className="clay-card p-3.5 sm:p-5 rounded-2xl text-left group cursor-pointer transition-colors hover:border-emerald-500/30 flex flex-col justify-between min-h-[112px] sm:min-h-[128px]"
                >
                    <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                            <div className="text-[11px] font-medium text-emerald-400 flex items-center gap-1.5">
                                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${onlineCount > 0 ? 'bg-emerald-400' : 'bg-zinc-500'}`} />
                                <span className="truncate">Devices</span>
                                <ChevronDown size={12} className={`text-zinc-500 transition-transform ${navDropdown === 'devices' ? 'rotate-180' : ''}`} />
                            </div>
                            <div className="text-xl sm:text-3xl font-semibold text-white tabular-nums mt-1.5 flex items-baseline gap-1.5">
                                {onlineCount}
                                <span className="text-xs font-normal text-zinc-400">/ {cleanDevices.length} online</span>
                            </div>
                        </div>

                        <div className="clay-icon-pod w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-emerald-400 border-emerald-500/25 shrink-0">
                            <Smartphone size={17} />
                        </div>
                    </div>

                    <div className="pt-2.5 mt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-zinc-400 group-hover:text-zinc-200 transition-colors">
                        <span className="truncate">Switch endpoint</span>
                        <ArrowUpRight size={12} className="shrink-0" />
                    </div>
                </button>

                {/* 2. Relay */}
                <div className="clay-card p-3.5 sm:p-5 rounded-2xl flex flex-col justify-between min-h-[112px] sm:min-h-[128px]">
                    <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                            <div className="text-[11px] font-medium text-zinc-400 flex items-center gap-1.5">
                                <Radio size={12} className={isSocketConnected ? 'text-orange-400' : 'text-zinc-500'} />
                                <span className="truncate">Relay Link</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                                <span className="text-sm sm:text-base font-semibold text-white">
                                    {isSocketConnected ? 'Connected' : 'Standby'}
                                </span>
                                {isSocketConnected && (
                                    <span className="text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                                        {socketPing}ms
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="clay-icon-pod w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-orange-400 border-orange-500/25 shrink-0">
                            <RefreshCw size={16} />
                        </div>
                    </div>

                    <div className="pt-2.5 mt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-zinc-400">
                        <span className="truncate">Encrypted socket</span>
                        <ShieldCheck size={12} className="text-emerald-400 shrink-0" />
                    </div>
                </div>

                {/* 3. Plan Tier */}
                <button
                    type="button"
                    id="tutorial-plans-card"
                    onClick={onOpenPlansModal}
                    className="clay-card p-3.5 sm:p-5 rounded-2xl text-left group cursor-pointer transition-colors hover:border-amber-500/30 flex flex-col justify-between min-h-[112px] sm:min-h-[128px]"
                >
                    <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                            <div className="text-[11px] font-medium text-amber-400 flex items-center gap-1.5">
                                <Crown size={12} />
                                <span className="truncate">Plan Tier</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                                <span className="text-sm sm:text-base font-semibold text-white capitalize">
                                    {userPlan || 'Free'}
                                </span>
                                <span className="text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded-md bg-white/5 text-zinc-300 border border-white/10">
                                    {planLimits.maxDevices === -1 ? 'Unlimited' : `${planLimits.maxDevices} max`}
                                </span>
                            </div>
                        </div>

                        <div className={`clay-icon-pod w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            userPlan === 'enterprise' ? 'text-purple-400 border-purple-500/30' :
                            userPlan === 'premium' ? 'text-amber-400 border-amber-500/30' :
                            userPlan === 'standard' ? 'text-emerald-400 border-emerald-500/30' :
                            'text-zinc-400 border-white/10'
                        }`}>
                            {userPlan === 'enterprise' && <Building2 size={17} />}
                            {userPlan === 'premium' && <Crown size={17} />}
                            {userPlan === 'standard' && <Zap size={17} />}
                            {(!userPlan || (userPlan !== 'premium' && userPlan !== 'standard' && userPlan !== 'enterprise')) && <Package size={17} />}
                        </div>
                    </div>

                    <div className="pt-2.5 mt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-zinc-400 group-hover:text-zinc-200 transition-colors">
                        <span className="truncate">Manage plan</span>
                        <ArrowUpRight size={12} className="shrink-0" />
                    </div>
                </button>

                {/* 4. Setup Video Guide */}
                <VideoModal videoId="yk9hTwzmV2A" variant="card" />
            </div>

            {/* ── Main Workspace Grid: Devices (Left) + Quick Tools (Right) ── */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

                {/* Left Column: Connected Devices List */}
                <div className="lg:col-span-5 clay-card p-4 sm:p-5 rounded-2xl flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between mb-3.5">
                            <div>
                                <h2 className="text-sm font-semibold text-white">Your Devices</h2>
                                <p className="text-[11px] text-zinc-400">Tap a device to set it as active target</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setNavDropdown(navDropdown === 'devices' ? null : 'devices')}
                                className="text-[11px] font-medium text-orange-400 hover:text-orange-300 cursor-pointer transition-colors"
                            >
                                Manage all
                            </button>
                        </div>

                        {cleanDevices.length === 0 ? (
                            <div className="py-8 px-4 rounded-xl bg-black/25 border border-white/[0.06] text-center space-y-3">
                                <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-400 flex items-center justify-center mx-auto">
                                    <Smartphone size={18} />
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs font-medium text-white">No devices paired yet</p>
                                    <p className="text-[11px] text-zinc-400">Generate and install an app to link your first device</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={onOpenAppModal}
                                    className="clay-button-sm px-3.5 py-1.5 rounded-lg text-xs font-medium text-orange-300 cursor-pointer hover:brightness-110 transition-colors"
                                >
                                    Build App Now
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-2 max-h-[280px] overflow-y-auto pr-0.5">
                                {cleanDevices.slice(0, 6).map((dev: any) => {
                                    const devId = String(dev.deviceId || dev.id || dev._id || '');
                                    const isSelected = Boolean(selectedDeviceId && (
                                        String(dev.deviceId || '') === String(selectedDeviceId) ||
                                        String(dev.id || '') === String(selectedDeviceId) ||
                                        String(dev._id || '') === String(selectedDeviceId)
                                    ));
                                    const isOnline = Boolean(dev.online);

                                    return (
                                        <button
                                            key={devId}
                                            type="button"
                                            onClick={() => setSelectedDeviceId?.(devId)}
                                            className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                                                isSelected
                                                    ? 'bg-orange-500/10 border-orange-500/40'
                                                    : 'bg-[#14161b] border-white/[0.06] hover:border-white/15'
                                            }`}
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className="relative shrink-0 w-9 h-9 rounded-lg bg-black/40 border border-white/[0.06] flex items-center justify-center text-zinc-300">
                                                    <Smartphone size={16} />
                                                    <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#14161b] ${
                                                        isOnline ? 'bg-emerald-400' : 'bg-zinc-500'
                                                    }`} />
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="text-xs font-medium text-white truncate">
                                                        {getCleanDeviceName(dev)}
                                                    </div>
                                                    <div className="text-[11px] text-zinc-400 flex items-center gap-1.5">
                                                        <span className={isOnline ? 'text-emerald-400' : 'text-zinc-500'}>
                                                            {isOnline ? 'Online' : formatLastSeen(dev.lastSeen)}
                                                        </span>
                                                        {dev.androidVersion && (
                                                            <>
                                                                <span className="text-zinc-600">•</span>
                                                                <span>Android {dev.androidVersion}</span>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="shrink-0">
                                                {isSelected ? (
                                                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-orange-300 bg-orange-500/15 px-2 py-0.5 rounded-md">
                                                        <CheckCircle2 size={12} />
                                                        <span>Active</span>
                                                    </span>
                                                ) : (
                                                    <span className="text-[11px] text-zinc-500">Select</span>
                                                )}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column: Quick Tools Grid */}
                <div className="lg:col-span-7 clay-card p-4 sm:p-5 rounded-2xl">
                    <div className="flex items-center justify-between mb-3.5">
                        <div>
                            <h2 className="text-sm font-semibold text-white">Quick Launch</h2>
                            <p className="text-[11px] text-zinc-400">Open any module directly for the selected device</p>
                        </div>
                        <span className="text-[11px] font-mono text-zinc-500 tabular-nums">
                            {QUICK_TOOLS.length} tools
                        </span>
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 sm:gap-2.5">
                        {QUICK_TOOLS.map((tool) => {
                            const Icon = tool.icon;
                            const locked = Boolean(tool.requiredPlan && isToolLocked(tool.requiredPlan));
                            return (
                                <button
                                    key={tool.id}
                                    type="button"
                                    onClick={() => handleToolClick(tool)}
                                    className="relative p-2.5 sm:p-3 rounded-xl bg-[#14161b] border border-white/[0.06] hover:border-orange-500/35 hover:bg-[#181b22] active:scale-[0.98] transition-colors flex flex-col items-center justify-center gap-2 text-center cursor-pointer group"
                                >
                                    {locked && (
                                        <span className="absolute top-1.5 right-1.5 p-0.5 rounded bg-black/60 text-orange-400 border border-orange-500/25">
                                            <Lock size={9} />
                                        </span>
                                    )}
                                    <div className={`w-9 h-9 rounded-lg bg-black/40 border border-white/[0.06] flex items-center justify-center ${tool.color} group-hover:border-white/15 transition-colors`}>
                                        <Icon size={17} />
                                    </div>
                                    <span className="text-[11px] font-medium text-zinc-300 group-hover:text-white truncate w-full">
                                        {tool.label}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
