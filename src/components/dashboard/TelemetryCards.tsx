"use client";

import React, { useState, useEffect, useMemo } from 'react';
import {
    Smartphone, Package, Zap, Crown, Building2,
    Image as ImageIcon, Folder, MessageCircle,
    Camera, Monitor, Mic, MapPin, Flashlight, Vibrate, Wallpaper, Users,
    Bell, MessageSquare, Cpu, Mail, Lock, ChevronRight, Plus, Check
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

interface ToolItem {
    id: string;
    label: string;
    desc: string;
    icon: any;
    requiredPlan?: 'standard' | 'premium';
}

const TOOL_GROUPS: { title: string; items: ToolItem[] }[] = [
    {
        title: 'Media & files',
        items: [
            { id: 'gallery', label: 'Gallery', desc: 'Synced photos & videos', icon: ImageIcon },
            { id: 'files', label: 'File Manager', desc: 'Browse device storage', icon: Folder, requiredPlan: 'premium' },
            { id: 'wavoice', label: 'WA Voice', desc: 'WhatsApp audio notes', icon: MessageCircle, requiredPlan: 'premium' },
        ]
    },
    {
        title: 'Live capture',
        items: [
            { id: 'camera', label: 'Camera', desc: 'Front & rear snapshot or stream', icon: Camera, requiredPlan: 'premium' },
            { id: 'screen', label: 'Screen', desc: 'Live display & recordings', icon: Monitor, requiredPlan: 'premium' },
            { id: 'audio', label: 'Microphone', desc: 'Live listen & recording', icon: Mic, requiredPlan: 'premium' },
            { id: 'location', label: 'Location', desc: 'GPS fix & route history', icon: MapPin, requiredPlan: 'premium' },
        ]
    },
    {
        title: 'Messages & logs',
        items: [
            { id: 'sms', label: 'SMS', desc: 'Inbox & sent messages', icon: MessageSquare, requiredPlan: 'standard' },
            { id: 'contacts', label: 'Contacts', desc: 'Saved phone numbers', icon: Users, requiredPlan: 'standard' },
            { id: 'notifications', label: 'Alerts', desc: 'App notification feed', icon: Bell, requiredPlan: 'standard' },
            { id: 'accounts', label: 'Accounts & SIM', desc: 'Linked accounts & carrier', icon: Mail },
        ]
    },
    {
        title: 'Device controls',
        items: [
            { id: 'flashlight', label: 'Flashlight', desc: 'Toggle rear torch LED', icon: Flashlight },
            { id: 'vibration', label: 'Vibration', desc: 'Trigger haptic pulse', icon: Vibrate },
            { id: 'wallpaper', label: 'Wallpaper', desc: 'Update home screen', icon: Wallpaper },
            { id: 'device_info', label: 'Device Info', desc: 'Hardware, battery & OS', icon: Cpu },
        ]
    }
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

    const handleToolClick = (tool: ToolItem) => {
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

    const planLabel = (userPlan || 'basic').charAt(0).toUpperCase() + (userPlan || 'basic').slice(1);

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-6 pb-20">

            {/* ── Page Header ── */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-white/[0.08]">
                <div className="space-y-1 min-w-0">
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-100">
                        System Dashboard
                    </h1>
                    <p className="text-xs sm:text-sm text-zinc-400">
                        Select a paired device and open any module directly
                    </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                    <VideoModal videoId="yk9hTwzmV2A" variant="card" />
                    <button
                        id="tutorial-access-app"
                        type="button"
                        onClick={onOpenAppModal}
                        className="h-9 px-3.5 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-medium text-xs flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                    >
                        <Plus size={14} strokeWidth={2} />
                        <span>New device</span>
                    </button>
                </div>
            </div>

            {/* ── Segmented Telemetry Bar (1px hairline unified strip) ── */}
            <div className="grid grid-cols-2 lg:grid-cols-4 bg-[#17181d] border border-white/[0.08] rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-white/[0.08] overflow-hidden">

                {/* 1. Active Target */}
                <button
                    type="button"
                    id="tutorial-device-card"
                    onClick={() => setNavDropdown(navDropdown === 'devices' ? null : 'devices')}
                    className="p-4 text-left hover:bg-white/[0.025] transition-colors cursor-pointer border-r border-white/[0.08] lg:border-r-0"
                >
                    <div className="text-xs text-zinc-400">Active device</div>
                    <div className="mt-1.5 flex items-center gap-2 min-w-0">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${
                            activeDevice?.online ? 'bg-emerald-400' : 'bg-zinc-600'
                        }`} />
                        <span className="text-sm font-medium text-zinc-100 truncate">
                            {activeDevice ? getCleanDeviceName(activeDevice) : 'None selected'}
                        </span>
                    </div>
                </button>

                {/* 2. Online Count */}
                <div className="p-4">
                    <div className="text-xs text-zinc-400">Connected</div>
                    <div className="mt-1.5 flex items-baseline gap-1.5 tabular-nums">
                        <span className="text-lg font-semibold text-zinc-100">{onlineCount}</span>
                        <span className="text-xs text-zinc-500">of {cleanDevices.length} online</span>
                    </div>
                </div>

                {/* 3. Relay Status */}
                <div className="p-4 border-r border-white/[0.08] lg:border-r-0">
                    <div className="text-xs text-zinc-400">Relay</div>
                    <div className="mt-1.5 flex items-center gap-2 tabular-nums">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${isSocketConnected ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                        <span className="text-sm font-medium text-zinc-100">
                            {isSocketConnected ? `${socketPing} ms` : 'Standby'}
                        </span>
                    </div>
                </div>

                {/* 4. Plan Quota */}
                <button
                    type="button"
                    id="tutorial-plans-card"
                    onClick={onOpenPlansModal}
                    className="p-4 text-left hover:bg-white/[0.025] transition-colors cursor-pointer flex items-center justify-between gap-2"
                >
                    <div className="min-w-0">
                        <div className="text-xs text-zinc-400">Plan</div>
                        <div className="mt-1.5 flex items-baseline gap-1.5 tabular-nums">
                            <span className="text-sm font-medium text-zinc-100">{planLabel}</span>
                            <span className="text-xs text-zinc-500">
                                {planLimits.maxDevices === -1 ? '· Unlimited' : `· ${planLimits.maxDevices} max`}
                            </span>
                        </div>
                    </div>
                    <div className="text-zinc-500 shrink-0">
                        {userPlan === 'enterprise' && <Building2 size={16} strokeWidth={1.5} />}
                        {userPlan === 'premium' && <Crown size={16} strokeWidth={1.5} />}
                        {userPlan === 'standard' && <Zap size={16} strokeWidth={1.5} />}
                        {(!userPlan || (userPlan !== 'premium' && userPlan !== 'standard' && userPlan !== 'enterprise')) && <Package size={16} strokeWidth={1.5} />}
                    </div>
                </button>
            </div>

            {/* ── Main Content: Devices (Left 4 cols) + Categorized Tools (Right 8 cols) ── */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

                {/* Left Column: Devices List */}
                <section className="lg:col-span-4 bg-[#17181d] border border-white/[0.08] rounded-xl overflow-hidden">
                    <div className="px-4 py-3.5 border-b border-white/[0.08] flex items-center justify-between">
                        <h2 className="text-xs font-medium text-zinc-200">
                            Devices
                        </h2>
                        {cleanDevices.length > 0 && (
                            <button
                                type="button"
                                onClick={() => setNavDropdown(navDropdown === 'devices' ? null : 'devices')}
                                className="text-xs text-zinc-400 hover:text-zinc-200 cursor-pointer transition-colors"
                            >
                                Manage
                            </button>
                        )}
                    </div>

                    {cleanDevices.length === 0 ? (
                        <div className="p-6 text-center space-y-3">
                            <Smartphone size={20} strokeWidth={1.5} className="mx-auto text-zinc-500" />
                            <div className="space-y-1">
                                <p className="text-xs font-medium text-zinc-200">No devices linked</p>
                                <p className="text-xs text-zinc-500">Build and install an app to connect your first device.</p>
                            </div>
                            <button
                                type="button"
                                onClick={onOpenAppModal}
                                className="h-8 px-3 rounded-lg border border-white/[0.12] hover:bg-white/[0.05] text-xs font-medium text-zinc-200 cursor-pointer transition-colors"
                            >
                                Create app
                            </button>
                        </div>
                    ) : (
                        <div className="divide-y divide-white/[0.06] max-h-[380px] overflow-y-auto">
                            {cleanDevices.slice(0, 8).map((dev: any) => {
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
                                        className={`w-full px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                                            isSelected
                                                ? 'bg-orange-500/[0.08]'
                                                : 'hover:bg-white/[0.025]'
                                        }`}
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <span className={`w-2 h-2 rounded-full shrink-0 ${
                                                isOnline ? 'bg-emerald-400' : 'bg-zinc-600'
                                            }`} />
                                            <div className="min-w-0">
                                                <div className={`text-xs font-medium truncate ${isSelected ? 'text-white' : 'text-zinc-200'}`}>
                                                    {getCleanDeviceName(dev)}
                                                </div>
                                                <div className="text-[11px] text-zinc-500 truncate">
                                                    {isOnline ? 'Online' : formatLastSeen(dev.lastSeen)}
                                                    {dev.androidVersion ? ` · Android ${dev.androidVersion}` : ''}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="shrink-0">
                                            {isSelected ? (
                                                <Check size={14} strokeWidth={2} className="text-orange-400" />
                                            ) : (
                                                <ChevronRight size={14} strokeWidth={1.5} className="text-zinc-600" />
                                            )}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* Right Column: Grouped Tool Modules */}
                <section className="lg:col-span-8 space-y-5">
                    {TOOL_GROUPS.map((group) => (
                        <div key={group.title} className="space-y-2">
                            <h2 className="text-xs font-medium text-zinc-400 px-0.5">
                                {group.title}
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {group.items.map((tool) => {
                                    const Icon = tool.icon;
                                    const locked = Boolean(tool.requiredPlan && isToolLocked(tool.requiredPlan));
                                    return (
                                        <button
                                            key={tool.id}
                                            type="button"
                                            onClick={() => handleToolClick(tool)}
                                            className="px-3.5 py-3 rounded-xl bg-[#17181d] border border-white/[0.08] hover:border-white/[0.16] hover:bg-[#1c1d24] active:scale-[0.99] transition-colors flex items-center justify-between gap-3 text-left cursor-pointer group"
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                <Icon
                                                    size={16}
                                                    strokeWidth={1.5}
                                                    className="text-zinc-400 group-hover:text-orange-400 transition-colors shrink-0"
                                                />
                                                <div className="min-w-0">
                                                    <div className="text-xs font-medium text-zinc-100 truncate">
                                                        {tool.label}
                                                    </div>
                                                    <div className="text-[11px] text-zinc-500 truncate">
                                                        {tool.desc}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="shrink-0 text-zinc-600 group-hover:text-zinc-400 transition-colors">
                                                {locked ? (
                                                    <Lock size={13} strokeWidth={1.5} className="text-zinc-500" />
                                                ) : (
                                                    <ChevronRight size={14} strokeWidth={1.5} />
                                                )}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </section>
            </div>
        </div>
    );
}
