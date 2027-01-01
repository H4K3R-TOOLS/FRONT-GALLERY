"use client";

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
    MessageSquare, Users, Flashlight, Vibrate,
    Camera, Bell, Mic, Smartphone, Settings,
    LogOut, ChevronDown, Check, Zap, Crown, Image as ImageIcon, Package, Trash2, CheckCircle2, Circle,
    Building2, X, Shield, ShieldCheck, ShieldX, Clock, Hash, Wifi, WifiOff, RefreshCw, AlertCircle, MapPin,
    Radio, Activity, ExternalLink, ArrowUpRight, Folder, Edit3, Monitor, MessageCircle, Lock, Wallpaper,
    Cpu, Mail, PhoneCall, Ban, Loader2, KeyRound, Phone, AppWindow, Accessibility, HardDrive, Cloud, Scan
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import PlanBadge from './PlanBadge';
import { getCleanDeviceName, isGhostDevice } from '@/lib/deviceNameHelper';
import { AnimatedModal, AnimatedDropdown } from '@/components/ui/MotionPrimitives';

// ─── Device Settings Modal (Solid 3D Diagnostic Pod) ─────────────────────────
interface DeviceSettingsModalProps {
    device: any;
    socket: any;
    userUuid: string;
    onClose: () => void;
    onDeleteDevice?: (deviceId: string, skipConfirm?: boolean) => Promise<void> | void;
    onBlockDevice?: (deviceId: string | string[], blocked: boolean) => Promise<void> | void;
    onRenameDevice?: (deviceId: string, newName: string) => void;
}

function DeviceSettingsModal({ device, socket, userUuid, onClose, onDeleteDevice, onBlockDevice, onRenameDevice }: DeviceSettingsModalProps) {
    const [permissions, setPermissions] = useState<Record<string, boolean> | null>(null);
    const [isChecking, setIsChecking] = useState(false);
    const [isBlocking, setIsBlocking] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [checked, setChecked] = useState(false);
    const devId = device?.deviceId || device?.id || device?._id;
    const isOnline = !!device?.online;
    const [aliasInput, setAliasInput] = useState<string>(() => {
        if (typeof window !== 'undefined' && devId) {
            return localStorage.getItem(`dev_name_${devId}`) || '';
        }
        return '';
    });
    const [aliasSaved, setAliasSaved] = useState(false);

    const handleSaveAlias = () => {
        if (!devId) return;
        const clean = aliasInput.trim();
        if (clean) {
            try { localStorage.setItem(`dev_name_${devId}`, clean); } catch {}
        } else {
            try { localStorage.removeItem(`dev_name_${devId}`); } catch {}
        }
        onRenameDevice?.(devId, clean);
        setAliasSaved(true);
        setTimeout(() => setAliasSaved(false), 2500);
    };

    // Listen for permission_status once
    useEffect(() => {
        if (!socket) return;
        const handler = (data: any) => {
            if (data?.permissions) {
                setPermissions(data.permissions);
                setIsChecking(false);
                setChecked(true);
            }
        };
        socket.on('permission_status', handler);
        return () => { socket.off('permission_status', handler); };
    }, [socket]);

    const handleCheckPermissions = () => {
        if (!socket || !isOnline || isChecking) return;
        setIsChecking(true);
        setChecked(false);
        setPermissions(null);
        socket.emit('check_permissions', { uuid: userUuid, targetDeviceId: devId });
        // Timeout fallback
        setTimeout(() => {
            setIsChecking(false);
        }, 8000);
    };

    const formatLastSeen = (lastSeen: any) => {
        if (!lastSeen) return 'Unknown';
        const d = new Date(lastSeen);
        if (isNaN(d.getTime())) return 'Unknown';
        const now = new Date();
        const diff = Math.floor((now.getTime() - d.getTime()) / 1000);
        if (diff < 60) return `${diff}s ago`;
        if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
        if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
        return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const PERMISSION_META: Record<string, { label: string; icon: any; color: string }> = {
        camera: { label: 'Camera', icon: Camera, color: 'cyan' },
        microphone: { label: 'Microphone', icon: Mic, color: 'purple' },
        storage: { label: 'Storage / Files', icon: Folder, color: 'amber' },
        contacts: { label: 'Contacts', icon: Users, color: 'rose' },
        sms: { label: 'SMS & Messages', icon: MessageSquare, color: 'blue' },
        location: { label: 'Location', icon: MapPin, color: 'emerald' },
        notifications: { label: 'Notifications', icon: Bell, color: 'indigo' },
        notification_listener: { label: 'Notif Listener', icon: Bell, color: 'indigo' },
        fileManager: { label: 'All Files', icon: HardDrive, color: 'amber' },
        screen: { label: 'Screen Cast', icon: Monitor, color: 'cyan' },
        phone: { label: 'Phone', icon: Phone, color: 'green' },
        overlay: { label: 'Display Overlay', icon: AppWindow, color: 'orange' },
        accessibility: { label: 'Accessibility', icon: Accessibility, color: 'violet' },
    };

    return (
        <AnimatedModal
            isOpen={Boolean(device)}
            onClose={onClose}
            usePortal
            zIndex="z-[400]"
            backdropClassName="bg-black/80"
            className="bg-[#0f1115] max-w-sm w-full shadow-[0_25px_80px_rgba(0,0,0,0.98)] overflow-hidden border border-white/15 rounded-3xl"
        >
                
                {/* Header */}
                <div className="p-4 sm:p-5 border-b border-white/10 bg-black/50 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className={`clay-icon-pod w-10 h-10 rounded-2xl flex items-center justify-center ${isOnline ? 'text-emerald-400 border-emerald-500/40' : 'text-rose-400 border-rose-500/40'}`}>
                            {isOnline 
                                ? <Wifi className="w-5 h-5" /> 
                                : <WifiOff className="w-5 h-5" />
                            }
                        </div>
                        <div>
                            <div className="text-sm font-black text-white truncate max-w-[180px]">
                                {device?.name || device?.model || device?.deviceName || device?.brand || 'Android Device'}
                            </div>
                            <div className={`text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 ${isOnline ? 'text-emerald-400' : 'text-rose-400'}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`} />
                                <span>{isOnline ? 'Online' : 'Offline'}</span>
                            </div>
                        </div>
                    </div>
                    <button 
                        onClick={onClose} 
                        className="clay-button-sm w-8 h-8 rounded-xl flex items-center justify-center text-white/60 hover:text-white transition-all cursor-pointer"
                    >
                        <X size={15} />
                    </button>
                </div>

                {/* Device Info */}
                <div className="p-4 sm:p-5 space-y-3">
                    {/* UUID */}
                    <div className="bg-[#16181d] border border-white/10 p-3 rounded-2xl flex items-start gap-3">
                        <Hash className="w-4 h-4 text-orange-400 mt-0.5 shrink-0" />
                        <div className="flex-1 min-w-0">
                            <div className="text-[10px] font-mono font-black text-white/40 uppercase tracking-widest mb-0.5">Device UUID</div>
                            <div className="text-[11px] font-mono text-zinc-300 break-all select-all font-bold">{devId || 'N/A'}</div>
                        </div>
                    </div>

                    {/* Last Online */}
                    <div className="bg-[#16181d] border border-white/10 p-3 rounded-2xl flex items-center gap-3">
                        <Clock className="w-4 h-4 text-orange-400 shrink-0" />
                        <div>
                            <div className="text-[10px] font-mono font-black text-white/40 uppercase tracking-widest mb-0.5">Telemetry Status</div>
                            <div className="text-xs font-mono font-bold text-zinc-200">
                                {isOnline ? (
                                    <span className="text-emerald-400 flex items-center gap-1.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block" />
                                        Active & Connected
                                    </span>
                                ) : formatLastSeen(device?.lastSeen)}
                            </div>
                        </div>
                    </div>

                    {/* Custom Display Name */}
                    <div className="bg-[#16181d] border border-white/10 p-3.5 rounded-2xl space-y-2">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                                <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                                <span className="text-[10px] font-mono font-black text-white/50 uppercase tracking-widest">Device Display Name</span>
                            </div>
                            {aliasSaved && <span className="text-[10px] font-mono text-emerald-400 font-bold">Saved!</span>}
                        </div>
                        <div className="flex items-center gap-2">
                            <input
                                type="text"
                                value={aliasInput}
                                onChange={(e) => setAliasInput(e.target.value)}
                                placeholder={getCleanDeviceName(device)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleSaveAlias();
                                }}
                                className="flex-1 bg-black/40 border border-white/10 focus:border-amber-500/50 rounded-xl px-3 py-1.5 text-xs text-white placeholder-white/25 outline-none font-sans"
                            />
                            <button
                                type="button"
                                onClick={handleSaveAlias}
                                className="clay-button-sm px-3 py-1.5 rounded-xl text-[11px] font-mono font-bold text-amber-300 hover:text-amber-200 cursor-pointer shrink-0"
                            >
                                Save
                            </button>
                        </div>
                    </div>

                    {/* Permissions Section */}
                    <div className="bg-[#16181d] border border-white/10 p-3.5 rounded-2xl space-y-3">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Shield className="w-4 h-4 text-orange-400" />
                                <div className="text-[10px] font-mono font-black text-white/60 uppercase tracking-widest">Hardware Permissions</div>
                            </div>
                        </div>

                        {/* Check button */}
                        <button
                            onClick={handleCheckPermissions}
                            disabled={!isOnline || isChecking}
                            className={`w-full py-2.5 rounded-xl text-xs font-mono font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                                !isOnline
                                    ? 'bg-white/5 text-white/20 cursor-not-allowed border border-white/5'
                                    : isChecking
                                        ? 'clay-button-sm text-orange-300 cursor-wait'
                                        : 'clay-cta-button shadow-md'
                            }`}
                        >
                            {isChecking ? (
                                <><RefreshCw className="w-3.5 h-3.5 animate-spin" /> Querying Device...</>
                            ) : !isOnline ? (
                                <><WifiOff className="w-3.5 h-3.5" /> Device Offline</>
                            ) : (
                                <><ShieldCheck className="w-3.5 h-3.5" /> Probe Live Permissions</>
                            )}
                        </button>

                        {/* Results */}
                        {checked && permissions && (
                            <div className="grid grid-cols-2 gap-1.5 mt-2 max-h-40 overflow-y-auto custom-scrollbar">
                                {Object.entries(permissions).map(([key, granted]) => {
                                    const meta = PERMISSION_META[key.toLowerCase()] || { label: key, icon: KeyRound, color: 'zinc' };
                                    const PermIcon = meta.icon;
                                    return (
                                        <div
                                            key={key}
                                            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-[11px] font-bold ${
                                                granted
                                                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                                                    : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                                            }`}
                                        >
                                            <PermIcon className="w-3.5 h-3.5 shrink-0" />
                                            <span className="truncate">{meta.label}</span>
                                            {granted 
                                                ? <ShieldCheck className="w-3 h-3 ml-auto shrink-0 text-emerald-400" />
                                                : <ShieldX className="w-3 h-3 ml-auto shrink-0 text-rose-400" />
                                            }
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {checked && !permissions && (
                            <div className="flex items-center gap-2 text-zinc-400 text-xs py-1">
                                <AlertCircle className="w-4 h-4 text-orange-400" />
                                No permission telemetry received.
                            </div>
                        )}
                    </div>

                    {/* Block Device Option */}
                    {onBlockDevice && devId && (
                        <div className="pt-1">
                            <button
                                type="button"
                                disabled={isBlocking || isDeleting}
                                onClick={async () => {
                                    setIsBlocking(true);
                                    try {
                                        await onBlockDevice(devId, true);
                                        onClose();
                                    } finally {
                                        setIsBlocking(false);
                                    }
                                }}
                                className="w-full py-2.5 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 font-mono font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm disabled:opacity-60"
                            >
                                {isBlocking ? <Loader2 size={14} className="animate-spin" /> : <Ban size={14} />}
                                <span>{isBlocking ? 'Blocking...' : 'Block Device'}</span>
                            </button>
                        </div>
                    )}

                    {/* Delete Device Option */}
                    {onDeleteDevice && devId && (
                        <div className="pt-1">
                            <button
                                type="button"
                                disabled={isBlocking || isDeleting}
                                onClick={async () => {
                                    if (confirm(`Are you sure you want to permanently delete ${device?.name || 'this device'}? This will delete all its synced and cached data.`)) {
                                        setIsDeleting(true);
                                        try {
                                            await onDeleteDevice(devId, true);
                                            onClose();
                                        } finally {
                                            setIsDeleting(false);
                                        }
                                    }
                                }}
                                className="w-full py-2.5 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 font-mono font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm disabled:opacity-60"
                            >
                                {isDeleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                                <span>{isDeleting ? 'Deleting...' : 'Delete Device Endpoint'}</span>
                            </button>
                        </div>
                    )}
                </div>
        </AnimatedModal>
    );
}

// ─── Device List (Solid Opaque Surface & No Overlap) ──────────────────────────
function DeviceList({ 
    devices, selectedDeviceId, setSelectedDeviceId, setOpenDropdown, 
    socket, userUuid, onOpenSettings, onInitiateDelete, onInitiateRename,
    blockedCount = 0, onOpenBlockedModal, onBulkBlock
}: any) {
    const [isSelectionMode, setIsSelectionMode] = useState(false);
    const [selectedForDeletion, setSelectedForDeletion] = useState<Set<string>>(new Set());
    const [isBulkBlocking, setIsBulkBlocking] = useState(false);

    const toggleSelection = (deviceId: string) => {
        const newSet = new Set(selectedForDeletion);
        if (newSet.has(deviceId)) newSet.delete(deviceId);
        else newSet.add(deviceId);
        setSelectedForDeletion(newSet);
    };

    return (
        <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 px-1">
                <div className="text-[10px] font-mono font-black text-orange-300 uppercase tracking-wider flex items-center gap-1.5 whitespace-nowrap">
                    <Smartphone size={12} className="text-orange-400 shrink-0" />
                    <span>Devices</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                    {onOpenBlockedModal && (
                        <button
                            type="button"
                            onClick={() => { setOpenDropdown(null); onOpenBlockedModal(); }}
                            className={`clay-button-sm px-2 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 whitespace-nowrap transition-all cursor-pointer ${
                                blockedCount > 0 ? 'bg-amber-500/15 border-amber-500/40 text-amber-300' : 'text-white/55 hover:text-white'
                            }`}
                            title="View Blocked Devices"
                        >
                            <Ban size={10} />
                            <span>Blocked</span>
                            <span className="px-1 rounded bg-black/30 text-[9px]">{blockedCount}</span>
                        </button>
                    )}
                    {devices.length > 0 && (
                        <button 
                            onClick={() => { setIsSelectionMode(!isSelectionMode); setSelectedForDeletion(new Set()); }}
                            className={`clay-button-sm px-2 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 whitespace-nowrap transition-all cursor-pointer ${
                                isSelectionMode ? 'bg-rose-500/20 border-rose-500/50 text-rose-300' : 'text-white/60 hover:text-white'
                            }`}
                            title={isSelectionMode ? "Cancel Selection" : "Bulk Block or Delete"}
                        >
                            {isSelectionMode ? <Check size={11} /> : <Trash2 size={11} />}
                            <span>{isSelectionMode ? 'Cancel' : 'Manage'}</span>
                        </button>
                    )}
                </div>
            </div>

            {devices.length === 0 ? (
                <div className="p-6 text-center text-white/40 text-xs bg-[#16181d] border border-white/10 rounded-2xl font-mono">
                    No active devices paired yet
                </div>
            ) : (
                <>
                    <div className="flex flex-col gap-2 max-h-[280px] overflow-y-auto pr-1 custom-scrollbar overscroll-contain">
                        {devices.map((device: any) => {
                            const devId = String(device.deviceId || device.id || device._id || '');
                            const selStr = selectedDeviceId ? String(selectedDeviceId) : '';
                            const isSelected = Boolean(selStr && (
                                String(device.deviceId || '') === selStr ||
                                String(device.id || '') === selStr ||
                                String(device._id || '') === selStr
                            ));
                            return (
                                <div 
                                    key={devId} 
                                    className={`flex items-center gap-2 p-1.5 rounded-2xl transition-all ${
                                        isSelected && !isSelectionMode
                                            ? 'bg-orange-500/15 border-2 border-orange-500/70 shadow-[0_0_14px_rgba(249,115,22,0.25)]'
                                            : 'bg-[#16181d] border border-white/10 hover:border-white/20'
                                    }`}
                                >
                                    {/* Main Device Click Trigger */}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (isSelectionMode) {
                                                toggleSelection(devId);
                                            } else {
                                                try { localStorage.setItem('selectedDeviceId', devId); } catch {}
                                                setSelectedDeviceId(devId);
                                                setOpenDropdown(null);
                                            }
                                        }}
                                        className="flex-1 flex items-center justify-between gap-2.5 p-1.5 rounded-xl text-left cursor-pointer min-w-0"
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <div className={`clay-icon-pod w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                                                device.online ? 'text-emerald-400 border-emerald-500/40' : 'text-white/40 border-white/10'
                                            }`}>
                                                <Smartphone size={16} />
                                            </div>
                                            <div className="flex flex-col min-w-0">
                                                <span className="text-xs font-bold text-white truncate max-w-[110px] sm:max-w-[140px]">
                                                    {getCleanDeviceName(device)}
                                                </span>
                                                <div className="flex items-center gap-1 mt-0.5">
                                                    <span className={`w-1.5 h-1.5 rounded-full ${device.online ? 'bg-emerald-400 animate-pulse' : 'bg-white/20'}`} />
                                                    <span className={`text-[9px] font-mono uppercase tracking-wider font-bold ${device.online ? 'text-emerald-400' : 'text-white/40'}`}>
                                                        {device.online ? 'Online' : 'Offline'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Selection Indicators */}
                                        {isSelectionMode ? (
                                            <div className="shrink-0 mr-1">
                                                {selectedForDeletion.has(devId) ? (
                                                    <CheckCircle2 size={18} className="text-rose-400" />
                                                ) : (
                                                    <Circle size={18} className="text-white/20" />
                                                )}
                                            </div>
                                        ) : isSelected && (
                                            <div className="w-5 h-5 rounded-full bg-orange-500/20 border border-orange-500/50 flex items-center justify-center text-orange-400 shrink-0 mr-1">
                                                <Check size={11} />
                                            </div>
                                        )}
                                    </button>

                                    {/* Dedicated Rename, Settings & Delete Buttons */}
                                    {!isSelectionMode && (
                                        <div className="flex items-center gap-1 shrink-0">
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onInitiateRename?.(devId, getCleanDeviceName(device));
                                                }}
                                                title="Rename Device"
                                                className="clay-button-sm w-7 h-7 rounded-lg flex items-center justify-center text-white/40 hover:text-amber-400 hover:bg-amber-500/10 transition-all cursor-pointer shrink-0"
                                            >
                                                <Edit3 size={13} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onOpenSettings(device);
                                                    setOpenDropdown(null);
                                                }}
                                                title="Device Settings & Diagnostics"
                                                className="clay-button-sm w-7 h-7 rounded-lg flex items-center justify-center text-white/50 hover:text-orange-300 transition-all cursor-pointer shrink-0"
                                            >
                                                <Settings size={13} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onInitiateDelete?.(devId, getCleanDeviceName(device));
                                                }}
                                                title="Delete Device"
                                                className="clay-button-sm w-7 h-7 rounded-lg flex items-center justify-center text-white/40 hover:text-rose-400 hover:bg-rose-500/10 transition-all cursor-pointer shrink-0"
                                            >
                                                <Trash2 size={13} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {isSelectionMode && selectedForDeletion.size > 0 && (
                        <div className="mt-1 grid grid-cols-2 gap-2">
                            {onBulkBlock && (
                                <button
                                    type="button"
                                    disabled={isBulkBlocking}
                                    onClick={async () => {
                                        const ids = Array.from(selectedForDeletion);
                                        setIsBulkBlocking(true);
                                        try {
                                            await onBulkBlock(ids);
                                            setSelectedForDeletion(new Set());
                                            setIsSelectionMode(false);
                                        } finally {
                                            setIsBulkBlocking(false);
                                        }
                                    }}
                                    className="py-2.5 px-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-mono font-bold text-[11px] transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                                >
                                    {isBulkBlocking ? <Loader2 size={13} className="animate-spin" /> : <Ban size={13} />}
                                    <span>{isBulkBlocking ? 'Blocking...' : `Block (${selectedForDeletion.size})`}</span>
                                </button>
                            )}
                            <button 
                                type="button"
                                disabled={isBulkBlocking}
                                onClick={() => {
                                    const ids = Array.from(selectedForDeletion);
                                    onInitiateDelete?.(ids, `${ids.length} selected device(s)`);
                                }}
                                className={`${onBulkBlock ? '' : 'col-span-2 '}py-2.5 px-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-mono font-bold text-[11px] shadow-[0_0_16px_rgba(244,63,94,0.4)] transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60`}
                            >
                                <Trash2 size={13} />
                                <span>Delete ({selectedForDeletion.size})</span>
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

interface AppNavigationProps {
    devices: any[];
    blockedDevices?: any[];
    maxDevices?: number;
    selectedDeviceId: string | null;
    setSelectedDeviceId: (id: string) => void;
    selectedTool: string | null;
    setSelectedTool: (tool: string | null) => void;
    userPlan: 'basic' | 'standard' | 'premium' | 'enterprise';
    setShowPlansModal: (show: boolean) => void;
    handleSignOut: () => void;
    onOpenAppModal: () => void;
    onDeleteDevice: (deviceIds: string | string[], skipConfirm?: boolean) => Promise<void> | void;
    onBlockDevice?: (deviceId: string | string[], blocked: boolean) => Promise<void> | void;
    onRenameDevice?: (deviceId: string, newName: string) => void;
    user?: any;
    openDropdownProp?: 'tools' | 'devices' | 'profile' | null;
    setOpenDropdownProp?: (val: 'tools' | 'devices' | 'profile' | null) => void;
    socket?: any;
    userUuid?: string;
    onLockedToolClick?: (feature: string, requiredPlan: 'premium' | 'enterprise') => void;
}

export default function AppNavigation({ 
    devices, blockedDevices = [], maxDevices = -1, selectedDeviceId, setSelectedDeviceId, selectedTool, setSelectedTool, 
    userPlan, setShowPlansModal, handleSignOut, onOpenAppModal, onDeleteDevice, onBlockDevice, onRenameDevice, user,
    openDropdownProp, setOpenDropdownProp, socket, userUuid, onLockedToolClick
}: AppNavigationProps) {
    const [internalDropdown, setInternalDropdown] = useState<'tools' | 'devices' | 'profile' | null>(null);
    const [settingsDevice, setSettingsDevice] = useState<any>(null);
    const [showBlockedModal, setShowBlockedModal] = useState(false);
    const [unblockingId, setUnblockingId] = useState<string | null>(null);
    const [isDeletingConfirm, setIsDeletingConfirm] = useState(false);
    const [deviceToDelete, setDeviceToDelete] = useState<{ id: string | string[]; name: string } | null>(null);
    const [renameTarget, setRenameTarget] = useState<{ id: string; currentName: string } | null>(null);
    const [renameInput, setRenameInput] = useState<string>('');
    const [showResellerGateModal, setShowResellerGateModal] = useState(false);
    const openDropdown = openDropdownProp !== undefined ? openDropdownProp : internalDropdown;
    const setOpenDropdown = (val: 'tools' | 'devices' | 'profile' | null) => {
        if (setOpenDropdownProp) setOpenDropdownProp(val);
        setInternalDropdown(val);
    };
    const navRef = useRef<HTMLDivElement>(null);

    // Sort devices: filter ghost emulators, online first (memoized to avoid rerender loops)
    const sortedDevices = useMemo(() => {
        return (devices || [])
            .filter((d: any) => !isGhostDevice(d))
            .sort((a: any, b: any) => {
                if (a.online === b.online) return 0;
                return a.online ? -1 : 1;
            });
    }, [devices]);

    const onlineDevices = useMemo(() => sortedDevices.filter(d => d.online), [sortedDevices]);

    const selectedDevice = useMemo(() => {
        if (!selectedDeviceId) return undefined;
        const targetStr = String(selectedDeviceId);
        return sortedDevices.find(d => {
            const d1 = String(d.deviceId || '');
            const d2 = String(d.id || '');
            const d3 = String(d._id || '');
            return d1 === targetStr || d2 === targetStr || d3 === targetStr;
        });
    }, [sortedDevices, selectedDeviceId]);

    useEffect(() => {
        const savedId = typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null;
        if (!selectedDeviceId && !savedId && onlineDevices.length > 0) {
            const bestOnlineId = String(onlineDevices[0].deviceId || onlineDevices[0].id || onlineDevices[0]._id || '');
            if (bestOnlineId) {
                setSelectedDeviceId(bestOnlineId);
            }
        }
    }, [onlineDevices, selectedDeviceId, setSelectedDeviceId]);

    // Close dropdowns on click outside (safely ignoring any clicks inside portals or modals)
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as HTMLElement | null;
            if (target?.closest('[data-modal]') || target?.closest('.fixed')) return;
            if (openDropdown !== null && navRef.current && !navRef.current.contains(target as Node)) {
                setOpenDropdown(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [openDropdown, openDropdownProp, setOpenDropdownProp]);

    const backdropPortal = openDropdown !== null && typeof window !== 'undefined' 
        ? createPortal(
            <div 
                className="fixed inset-0 z-[90] pointer-events-auto cursor-default bg-black/30 transition-opacity" 
                onClick={(e) => {
                    e.stopPropagation();
                    setOpenDropdown(null);
                }} 
            />, 
            document.body
        ) 
        : null;

    const tools: { id: string; label: string; icon: any; color: string; requiredPlan?: 'premium' | 'enterprise' }[] = [
        { id: 'gallery', label: 'Gallery', icon: ImageIcon, color: 'text-emerald-400' },
        { id: 'files', label: 'File Manager', icon: Folder, color: 'text-amber-400', requiredPlan: 'premium' },
        { id: 'wavoice', label: 'WA Voices', icon: MessageCircle, color: 'text-[#25D366]', requiredPlan: 'premium' },
        { id: 'camera', label: 'Camera', icon: Camera, color: 'text-cyan-400', requiredPlan: 'premium' },
        { id: 'screen', label: 'Screen Capture', icon: Monitor, color: 'text-violet-400', requiredPlan: 'premium' },
        { id: 'audio', label: 'Microphone', icon: Mic, color: 'text-purple-400', requiredPlan: 'premium' },
        { id: 'location', label: 'Location', icon: MapPin, color: 'text-rose-400', requiredPlan: 'premium' },
        { id: 'flashlight', label: 'Flashlight', icon: Flashlight, color: 'text-amber-400' },
        { id: 'screenshots', label: 'Screenshots', icon: Scan, color: 'text-orange-400' },
        { id: 'vibration', label: 'Vibration', icon: Vibrate, color: 'text-orange-400' },
        { id: 'wallpaper', label: 'Wallpaper', icon: Wallpaper, color: 'text-pink-400' },
        { id: 'contacts', label: 'Contacts', icon: Users, color: 'text-green-400', requiredPlan: 'premium' },
        { id: 'calllogs', label: 'Call Logs', icon: PhoneCall, color: 'text-emerald-400', requiredPlan: 'premium' },
        { id: 'notifications', label: 'Alerts', icon: Bell, color: 'text-sky-400', requiredPlan: 'premium' },
        { id: 'sms', label: 'SMS & Texts', icon: MessageSquare, color: 'text-rose-400', requiredPlan: 'premium' },
        { id: 'device_info', label: 'Device Info', icon: Cpu, color: 'text-cyan-400' },
        { id: 'accounts', label: 'Accounts & SIM', icon: Mail, color: 'text-rose-400' }
    ];

    const isToolLocked = (reqPlan?: 'premium' | 'enterprise') => {
        if (!reqPlan) return false;
        if (reqPlan === 'enterprise') return userPlan !== 'enterprise';
        if (reqPlan === 'premium') return userPlan !== 'premium' && userPlan !== 'enterprise';
        return false;
    };

    const currentToolData = tools.find(t => t.id === selectedTool);
    const ToolIcon = currentToolData?.icon || Zap;
    const toolLabel = currentToolData?.label || 'Tools';

    const toggleDropdown = (menu: 'tools' | 'devices' | 'profile') => {
        setOpenDropdown(openDropdown === menu ? null : menu);
    };

    const handleSelectTool = (toolId: string) => {
        const toolObj = tools.find(t => t.id === toolId);
        if (toolObj?.requiredPlan && isToolLocked(toolObj.requiredPlan)) {
            if (onLockedToolClick) {
                onLockedToolClick(toolObj.label, toolObj.requiredPlan);
            } else {
                setShowPlansModal(true);
            }
            setOpenDropdown(null);
            return;
        }

        if (toolId !== selectedTool && typeof window !== 'undefined') {
            const targetPath = toolId === 'audio' ? '/voice' : toolId === 'wavoice' ? '/wavoice' : `/${toolId}`;
            window.history.pushState({ tool: toolId }, '', targetPath);
        }
        setSelectedTool(toolId);
        setOpenDropdown(null);
    };

    // ── Plan-based logo glow ──
    const logoGlowClass = 
        userPlan === 'enterprise'
            ? 'border-purple-500/50 shadow-[0_0_20px_rgba(147,51,234,0.6)]'
        : userPlan === 'premium' 
            ? 'border-amber-500/50 shadow-[0_0_18px_rgba(245,158,11,0.6)]' 
            : userPlan === 'standard'
            ? 'border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.5)]'
            : 'border-white/15 shadow-md';

    const avatarRingClass =
        userPlan === 'enterprise' ? 'ring-purple-400 shadow-[0_0_20px_rgba(147,51,234,0.6)]' :
        userPlan === 'premium' ? 'ring-amber-400 shadow-[0_0_18px_rgba(245,158,11,0.6)]' :
        userPlan === 'standard' ? 'ring-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.5)]' :
        'ring-zinc-600 shadow-md';

    return (
        <>
            {backdropPortal}
            <div ref={navRef} className="fixed top-0 left-0 right-0 z-[100] px-2 sm:px-4 py-2 sm:py-2.5 md:px-8 pointer-events-none">
                <nav className="max-w-7xl mx-auto flex items-center justify-between bg-[#101216] rounded-2xl p-1.5 sm:p-2 px-2.5 sm:px-4 shadow-[0_15px_40px_rgba(0,0,0,0.85)] border border-white/10 pointer-events-auto">
                    
                    {/* Logo (Click to return to Master Dashboard) */}
                    <button
                        type="button"
                        onClick={() => {
                            setSelectedTool(null);
                            if (typeof window !== 'undefined') {
                                window.history.pushState(null, '', '/');
                            }
                        }}
                        title="Back to System Dashboard"
                        aria-label="Return to System Dashboard"
                        className="flex items-center shrink-0 group cursor-pointer active:scale-95 transition-transform focus:outline-none"
                    >
                        <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl shrink-0 aspect-square flex items-center justify-center relative overflow-hidden transition-all duration-300 group-hover:scale-105 border ${logoGlowClass}`}>
                            <img src="/spynox-logo.png" alt="Spynox" className="w-full h-full object-contain p-0.5 z-10 block" />
                        </div>
                    </button>

                    <div className="flex items-center gap-1.5 sm:gap-2.5 flex-1 justify-end">
                        
                        {/* 1. Tools Dropdown Button */}
                        <div className="relative">
                            <button 
                                id="tutorial-tools-selector"
                                onClick={() => toggleDropdown('tools')}
                                className={`clay-capsule flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3.5 py-1.5 sm:py-2 rounded-xl transition-all cursor-pointer ${
                                    openDropdown === 'tools' || selectedTool 
                                        ? 'border-orange-500/70 bg-orange-500/15 text-orange-300 shadow-[0_0_14px_rgba(249,115,22,0.25)]' 
                                        : 'text-white/70 hover:text-white'
                                }`}
                            >
                                <ToolIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-orange-400 shrink-0" />
                                <span className="font-bold text-[11px] sm:text-xs max-w-[55px] sm:max-w-none truncate block">
                                    {toolLabel}
                                </span>
                                <ChevronDown className={`w-3 h-3 sm:w-3.5 sm:h-3.5 transition-transform duration-150 text-white/50 shrink-0 ${openDropdown === 'tools' ? 'rotate-180' : ''}`} />
                            </button>

                            <AnimatedDropdown
                                isOpen={openDropdown === 'tools'}
                                wrapperClassName="fixed left-3 right-3 top-[65px] w-auto sm:absolute sm:top-[125%] sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:w-[380px] z-[200] pointer-events-auto"
                                className="p-4 sm:p-5 bg-[#0f1115] rounded-3xl border border-white/15 cursor-default shadow-[0_25px_70px_rgba(0,0,0,0.98)]"
                            >
                                    <div className="flex items-center justify-between mb-3 px-1">
                                        <span className="text-[10px] font-mono font-bold text-orange-300 uppercase tracking-widest flex items-center gap-1.5">
                                            <Activity size={12} className="text-orange-400" />
                                            <span>Surveillance Tools</span>
                                        </span>
                                        <span className="text-[9px] font-mono text-white/40">Select tool to launch</span>
                                    </div>

                                    <div className="grid grid-cols-3 gap-2">
                                        {tools.map((tool) => {
                                            const isSelected = selectedTool === tool.id;
                                            const Icon = tool.icon;
                                            return (
                                                <button
                                                    key={tool.id}
                                                    onClick={() => handleSelectTool(tool.id)}
                                                    className={`p-2.5 rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-all text-center cursor-pointer group relative active:scale-[0.97] ${
                                                        isSelected 
                                                            ? 'bg-orange-500/15 border-2 border-orange-500/70 shadow-[0_0_16px_rgba(249,115,22,0.25)]' 
                                                            : 'bg-[#16181d] border border-white/10 hover:border-white/25'
                                                    }`}
                                                >
                                                    {isToolLocked(tool.requiredPlan) && (
                                                        <div
                                                            className={`absolute top-1.5 right-1.5 p-0.5 rounded-md bg-black/75 z-10 border ${
                                                                tool.requiredPlan === 'enterprise'
                                                                    ? 'border-purple-500/45 text-purple-300'
                                                                    : 'border-amber-500/45 text-amber-300'
                                                            }`}
                                                            title={tool.requiredPlan === 'enterprise' ? 'Enterprise Plan' : 'Premium Plan'}
                                                        >
                                                            <Lock size={9} />
                                                        </div>
                                                    )}
                                                    <div className={`clay-icon-pod w-9 h-9 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform ${tool.color}`}>
                                                        <Icon size={17} />
                                                    </div>
                                                    <span className={`text-[11px] font-bold truncate w-full ${isSelected ? 'text-orange-300 font-black' : 'text-white/70 group-hover:text-white'}`}>
                                                        {tool.label}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                            </AnimatedDropdown>
                        </div>

                        {/* 2. Devices Dropdown Button */}
                        <div className="relative">
                            <button 
                                id="tutorial-device-selector"
                                onClick={() => toggleDropdown('devices')}
                                className={`clay-capsule flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3.5 py-1.5 sm:py-2 rounded-xl transition-all cursor-pointer ${
                                    openDropdown === 'devices' 
                                        ? 'border-orange-500/70 bg-orange-500/15 text-orange-300 shadow-[0_0_14px_rgba(249,115,22,0.25)]' 
                                        : 'text-white/70 hover:text-white'
                                }`}
                            >
                                <div className="relative flex items-center justify-center shrink-0">
                                    <Smartphone className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-orange-400" />
                                    <div className={`absolute -bottom-0.5 -right-0.5 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full border border-black ${
                                        selectedDeviceId
                                            ? (selectedDevice?.online ? 'bg-emerald-500 shadow-[0_0_6px_#10b981]' : 'bg-rose-500 shadow-[0_0_6px_#f43f5e]')
                                            : (onlineDevices.length > 0 ? 'bg-emerald-500 shadow-[0_0_6px_#10b981]' : 'bg-rose-500 shadow-[0_0_6px_#f43f5e]')
                                    }`} />
                                </div>
                                <span className="font-bold text-[11px] sm:text-xs max-w-[65px] sm:max-w-[130px] truncate block">
                                    {selectedDevice 
                                        ? getCleanDeviceName(selectedDevice) 
                                        : (selectedDeviceId 
                                            ? ((typeof window !== 'undefined' ? localStorage.getItem(`dev_name_${selectedDeviceId}`) : '') || 'Device (Offline)')
                                            : (onlineDevices.length > 0 ? getCleanDeviceName(onlineDevices[0]) : 'Devices'))}
                                </span>
                                <ChevronDown className={`w-3 h-3 sm:w-3.5 sm:h-3.5 transition-transform duration-150 text-white/50 shrink-0 ${openDropdown === 'devices' ? 'rotate-180' : ''}`} />
                            </button>

                            <AnimatedDropdown
                                isOpen={openDropdown === 'devices'}
                                wrapperClassName="fixed left-3 right-3 top-[65px] w-auto sm:absolute sm:top-[125%] sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:w-[360px] z-[200] pointer-events-auto"
                                className="p-4 sm:p-5 bg-[#0f1115] rounded-3xl border border-white/15 cursor-default shadow-[0_25px_70px_rgba(0,0,0,0.98)]"
                            >
                                    <DeviceList 
                                        devices={sortedDevices} 
                                        selectedDeviceId={selectedDeviceId} 
                                        setSelectedDeviceId={setSelectedDeviceId} 
                                        setOpenDropdown={setOpenDropdown} 
                                        socket={socket}
                                        userUuid={userUuid}
                                        onOpenSettings={(dev: any) => setSettingsDevice(dev)}
                                        blockedCount={blockedDevices.length}
                                        onOpenBlockedModal={() => setShowBlockedModal(true)}
                                        onBulkBlock={(ids: string[]) => onBlockDevice?.(ids, true)}
                                        onInitiateDelete={(id: any, name: string) => setDeviceToDelete({ id, name })}
                                        onInitiateRename={(id: string, name: string) => {
                                            setRenameTarget({ id, currentName: name });
                                            setRenameInput(name);
                                        }}
                                    />
                            </AnimatedDropdown>
                        </div>

                        {/* Divider */}
                        <div className="w-px h-5 sm:h-6 bg-white/10 mx-0.5" />

                        {/* 3. Build APK Button */}
                        <button 
                            id="tutorial-access-app-nav"
                            onClick={onOpenAppModal}
                            className="clay-capsule clay-pressable flex items-center gap-1.5 px-2 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-orange-400 hover:text-orange-300 font-bold text-[11px] sm:text-xs border-orange-500/35 bg-orange-500/10 shadow-[0_0_12px_rgba(249,115,22,0.18)] cursor-pointer"
                        >
                            <Package className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-orange-400 shrink-0" />
                            <span className="hidden sm:block font-mono uppercase tracking-wider">Build APK</span>
                        </button>

                        {/* 4. Profile Dropdown Button */}
                        <div className="relative">
                            <button 
                                id="tutorial-account-btn"
                                onClick={() => toggleDropdown('profile')}
                                className={`clay-capsule flex items-center justify-center p-1.5 sm:px-3 sm:py-2 rounded-xl transition-all cursor-pointer ${
                                    openDropdown === 'profile' 
                                        ? 'border-orange-500/70 bg-orange-500/15 text-orange-300' 
                                        : 'text-white/70 hover:text-white'
                                }`}
                            >
                                <Settings className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white/70" />
                                <span className="hidden md:block font-bold text-xs ml-1.5">Account</span>
                            </button>

                            <AnimatedDropdown
                                isOpen={openDropdown === 'profile'}
                                wrapperClassName="fixed left-3 right-3 top-[65px] w-auto sm:absolute sm:top-[125%] sm:right-0 sm:left-auto sm:w-[290px] z-[200] pointer-events-auto"
                                className="p-4 sm:p-5 bg-[#0f1115] rounded-3xl border border-white/15 cursor-default shadow-[0_25px_70px_rgba(0,0,0,0.98)]"
                            >
                                    <div className="p-3.5 mb-3 rounded-2xl bg-[#16181d] border border-white/10 flex flex-col items-center text-center">
                                        <div className={`w-14 h-14 rounded-full mb-2.5 flex items-center justify-center overflow-hidden ring-2 ${avatarRingClass}`}>
                                            {user?.image ? (
                                                <img src={user.image} alt="Profile" className="w-full h-full object-cover" />
                                            ) : (
                                                <img src="/spynox-logo.png" alt="Profile" className="w-full h-full object-contain p-1" />
                                            )}
                                        </div>
                                        {user?.email ? (
                                            <div className="text-xs font-bold text-white font-mono tracking-tight truncate max-w-[220px]" title={user.email}>
                                                {user.email}
                                            </div>
                                        ) : (
                                            <div className="text-xs font-bold text-white font-mono tracking-tight">
                                                Account Profile
                                            </div>
                                        )}
                                        <div className="mt-2 w-full flex justify-center">
                                            <PlanBadge plan={userPlan} />
                                        </div>
                                    </div>
                                    
                                    <div className="flex flex-col gap-2">
                                        <Link
                                            href="/settings/cloud"
                                            onClick={() => setOpenDropdown(null)}
                                            className="bg-[#16181d] border border-white/10 hover:border-sky-500/40 flex items-center justify-between gap-2.5 p-2.5 rounded-xl transition-all text-sky-300 cursor-pointer"
                                        >
                                            <span className="flex items-center gap-2.5">
                                                <Cloud className="w-4 h-4 text-sky-400" />
                                                <span className="text-xs font-bold font-mono uppercase tracking-wider">Custom Cloud</span>
                                            </span>
                                            {userPlan !== 'premium' && userPlan !== 'enterprise' && (
                                                <Lock size={11} className="text-amber-400" />
                                            )}
                                        </Link>

                                        {userPlan === 'enterprise' ? (
                                            <Link
                                                href="/reseller"
                                                onClick={() => setOpenDropdown(null)}
                                                className="bg-[#16181d] border border-white/10 hover:border-purple-500/45 flex items-center justify-between gap-2.5 p-2.5 rounded-xl transition-all text-purple-300 cursor-pointer"
                                            >
                                                <span className="flex items-center gap-2.5">
                                                    <Building2 className="w-4 h-4 text-purple-400" />
                                                    <span className="text-xs font-bold font-mono uppercase tracking-wider">Reseller Portal</span>
                                                </span>
                                                <span className="px-1.5 py-0.5 rounded bg-purple-500/15 border border-purple-500/30 text-[9px] font-mono font-bold text-purple-300">
                                                    PRO
                                                </span>
                                            </Link>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setOpenDropdown(null);
                                                    setShowResellerGateModal(true);
                                                }}
                                                className="w-full bg-[#16181d] border border-white/10 hover:border-purple-500/40 flex items-center justify-between gap-2.5 p-2.5 rounded-xl transition-all text-purple-300 cursor-pointer"
                                            >
                                                <span className="flex items-center gap-2.5">
                                                    <Building2 className="w-4 h-4 text-purple-400" />
                                                    <span className="text-xs font-bold font-mono uppercase tracking-wider">Reseller Portal</span>
                                                </span>
                                                <Lock size={11} className="text-purple-400" />
                                            </button>
                                        )}

                                        <Link
                                            href="/plans"
                                            onClick={() => setOpenDropdown(null)}
                                            className="bg-[#16181d] border border-white/10 hover:border-orange-500/40 flex items-center gap-2.5 p-2.5 rounded-xl transition-all text-orange-300 cursor-pointer"
                                        >
                                            <Crown className="w-4 h-4 text-orange-400" />
                                            <span className="text-xs font-bold font-mono uppercase tracking-wider">Plans &amp; Billing</span>
                                        </Link>

                                        <button 
                                            onClick={() => { handleSignOut(); setOpenDropdown(null); }}
                                            className="bg-[#16181d] border border-white/10 hover:border-rose-500/40 flex items-center gap-2.5 p-2.5 rounded-xl transition-all text-rose-400 cursor-pointer"
                                        >
                                            <LogOut className="w-4 h-4 text-rose-400" />
                                            <span className="text-xs font-bold font-mono uppercase tracking-wider">Sign Out</span>
                                        </button>
                                    </div>
                            </AnimatedDropdown>
                        </div>

                    </div>
                </nav>
            </div>

            {/* Device Settings & Permissions Modal */}
            {settingsDevice && (
                <DeviceSettingsModal
                    device={settingsDevice}
                    socket={socket}
                    userUuid={userUuid || ''}
                    onClose={() => setSettingsDevice(null)}
                    onDeleteDevice={onDeleteDevice}
                    onBlockDevice={onBlockDevice}
                    onRenameDevice={onRenameDevice}
                />
            )}

            {/* Blocked Devices Modal */}
            <AnimatedModal
                isOpen={showBlockedModal}
                onClose={() => setShowBlockedModal(false)}
                usePortal
                zIndex="z-[450]"
                backdropClassName="bg-black/80"
                className="bg-[#0f1115] border border-amber-500/30 rounded-3xl p-5 sm:p-6 max-w-md w-full space-y-4 shadow-2xl"
            >
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div className="clay-icon-pod w-10 h-10 rounded-xl flex items-center justify-center text-amber-400 border-amber-500/40">
                                    <Ban size={18} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-white text-sm">Blocked Devices ({blockedDevices.length})</h3>
                                    <p className="text-[10px] text-white/45 font-mono">
                                        Active Slots: {sortedDevices.length} / {maxDevices > 0 ? maxDevices : '∞'} ({userPlan.toUpperCase()})
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowBlockedModal(false)}
                                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white border border-white/10 cursor-pointer"
                            >
                                <X size={14} />
                            </button>
                        </div>

                        {blockedDevices.length === 0 ? (
                            <div className="p-6 text-center text-white/40 text-xs bg-[#16181d] border border-white/10 rounded-2xl font-mono">
                                No blocked devices. Block an active device from its Settings to free up a plan slot.
                            </div>
                        ) : (
                            <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                                {blockedDevices.map((bDev: any) => {
                                    const bId = String(bDev.deviceId || bDev.id || bDev._id || '');
                                    const slotsFull = maxDevices > 0 && sortedDevices.length >= maxDevices;
                                    return (
                                        <div
                                            key={bId}
                                            className="p-3 rounded-2xl bg-[#16181d] border border-white/10 flex items-center justify-between gap-3"
                                        >
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                                                    <Smartphone size={15} />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-xs font-bold text-white truncate">{getCleanDeviceName(bDev)}</p>
                                                    <p className="text-[10px] font-mono text-white/40 truncate">{bDev.model || bId.slice(0, 10)}</p>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                disabled={unblockingId === bId}
                                                onClick={async () => {
                                                    if (!onBlockDevice) return;
                                                    setUnblockingId(bId);
                                                    try {
                                                        await onBlockDevice(bId, false);
                                                    } finally {
                                                        setUnblockingId(null);
                                                    }
                                                }}
                                                className={`px-3 py-1.5 rounded-xl text-[11px] font-mono font-bold transition-all cursor-pointer shrink-0 flex items-center gap-1.5 disabled:opacity-60 ${
                                                    slotsFull
                                                        ? 'bg-white/5 border border-white/10 text-white/45 hover:text-amber-300'
                                                        : 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25'
                                                }`}
                                                title={slotsFull ? `Active slots full (${sortedDevices.length}/${maxDevices})` : 'Unblock device'}
                                            >
                                                {unblockingId === bId && <Loader2 size={12} className="animate-spin" />}
                                                <span>{unblockingId === bId ? 'Unblocking...' : (slotsFull ? 'Slots Full' : 'Unblock')}</span>
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
            </AnimatedModal>

            {/* Device Deletion Confirmation Modal */}
            <AnimatedModal
                isOpen={Boolean(deviceToDelete)}
                onClose={() => setDeviceToDelete(null)}
                usePortal
                zIndex="z-[450]"
                backdropClassName="bg-black/80"
                className="bg-[#0f1115] border border-rose-500/30 rounded-3xl p-5 sm:p-6 max-w-sm w-full space-y-4 shadow-2xl"
            >
                        <div className="flex items-center gap-3">
                            <div className="clay-icon-pod w-10 h-10 rounded-xl flex items-center justify-center text-rose-400 border-rose-500/40">
                                <Trash2 size={18} />
                            </div>
                            <div>
                                <h3 className="font-bold text-white text-sm">Delete Device Endpoint</h3>
                                <p className="text-[10px] text-white/40 font-mono">Irreversible Action</p>
                            </div>
                        </div>
                        <p className="text-xs text-white/70 font-sans leading-relaxed">
                            Are you sure you want to permanently remove <strong className="text-white">{deviceToDelete?.name}</strong>? This will delete all its cached sync data.
                        </p>
                        <div className="flex items-center gap-2.5 pt-1">
                            <button
                                type="button"
                                onClick={() => setDeviceToDelete(null)}
                                className="bg-[#16181d] border border-white/10 hover:bg-white/10 flex-1 py-2.5 rounded-xl text-white/60 hover:text-white font-mono font-bold text-xs transition-all cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={isDeletingConfirm}
                                onClick={async () => {
                                    if (!deviceToDelete) return;
                                    setIsDeletingConfirm(true);
                                    try {
                                        await onDeleteDevice(deviceToDelete.id, true);
                                        setDeviceToDelete(null);
                                        setOpenDropdown(null);
                                    } finally {
                                        setIsDeletingConfirm(false);
                                    }
                                }}
                                className="bg-rose-500 hover:bg-rose-600 flex-1 py-2.5 rounded-xl text-white font-mono font-black text-xs shadow-lg transition-all cursor-pointer border border-rose-400/40 flex items-center justify-center gap-1.5 disabled:opacity-60"
                            >
                                {isDeletingConfirm && <Loader2 size={13} className="animate-spin" />}
                                <span>{isDeletingConfirm ? 'Deleting...' : 'Confirm Delete'}</span>
                            </button>
                        </div>
            </AnimatedModal>

            {/* Device Rename Modal */}
            <AnimatedModal
                isOpen={Boolean(renameTarget)}
                onClose={() => setRenameTarget(null)}
                usePortal
                zIndex="z-[450]"
                backdropClassName="bg-black/80"
                className="bg-[#0f1115] border border-amber-500/30 rounded-3xl p-5 sm:p-6 max-w-sm w-full space-y-4 shadow-2xl"
            >
                        <div className="flex items-center gap-3">
                            <div className="clay-icon-pod w-10 h-10 rounded-xl flex items-center justify-center text-amber-400 border-amber-500/40">
                                <Edit3 size={18} />
                            </div>
                            <div>
                                <h3 className="font-bold text-white text-sm">Rename Device</h3>
                                <p className="text-[10px] text-white/40 font-mono">Custom Display Alias</p>
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-mono uppercase tracking-wider text-white/50 block">Device Name</label>
                            <input
                                type="text"
                                value={renameInput}
                                onChange={(e) => setRenameInput(e.target.value)}
                                placeholder={renameTarget?.currentName || ''}
                                autoFocus
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && renameTarget) {
                                        const trimmed = renameInput.trim();
                                        if (trimmed) {
                                            try { localStorage.setItem(`dev_name_${renameTarget.id}`, trimmed); } catch {}
                                        } else {
                                            try { localStorage.removeItem(`dev_name_${renameTarget.id}`); } catch {}
                                        }
                                        onRenameDevice?.(renameTarget.id, trimmed);
                                        setRenameTarget(null);
                                    }
                                }}
                                className="w-full bg-[#16181d] border border-white/15 focus:border-amber-500/60 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-white/20 font-sans outline-none transition-all"
                            />
                        </div>
                        <div className="flex items-center gap-2.5 pt-1">
                            <button
                                type="button"
                                onClick={() => setRenameTarget(null)}
                                className="bg-[#16181d] border border-white/10 hover:bg-white/10 flex-1 py-2.5 rounded-xl text-white/60 hover:text-white font-mono font-bold text-xs transition-all cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    if (!renameTarget) return;
                                    const trimmed = renameInput.trim();
                                    if (trimmed) {
                                        try { localStorage.setItem(`dev_name_${renameTarget.id}`, trimmed); } catch {}
                                    } else {
                                        try { localStorage.removeItem(`dev_name_${renameTarget.id}`); } catch {}
                                    }
                                    onRenameDevice?.(renameTarget.id, trimmed);
                                    setRenameTarget(null);
                                }}
                                className="bg-amber-500 hover:bg-amber-600 flex-1 py-2.5 rounded-xl text-black font-mono font-black text-xs shadow-lg transition-all cursor-pointer border border-amber-400/40"
                            >
                                Save Name
                            </button>
                        </div>
            </AnimatedModal>

            {/* Enterprise Plan Required Popup for Reseller Portal */}
            <AnimatedModal
                isOpen={showResellerGateModal}
                onClose={() => setShowResellerGateModal(false)}
                zIndex="z-[600]"
                usePortal
                backdropClassName="bg-black/80 backdrop-blur-md"
                className="bg-[#13151b] border border-purple-500/35 rounded-3xl p-6 max-w-sm w-full space-y-5 relative shadow-[12px_12px_32px_rgba(0,0,0,0.85)] overflow-hidden"
            >
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-purple-500/15 border border-purple-500/35 text-purple-300 flex items-center justify-center shrink-0">
                            <Crown size={20} />
                        </div>
                        <div>
                            <h3 className="text-sm font-extrabold !text-white" style={{ color: '#ffffff' }}>
                                Enterprise Plan Required
                            </h3>
                            <span className="text-[10px] font-mono uppercase tracking-wider text-purple-300">
                                Spynox Reseller Program
                            </span>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowResellerGateModal(false)}
                        className="w-8 h-8 rounded-full bg-[#1a1d26] border border-white/10 text-white/60 hover:text-white flex items-center justify-center cursor-pointer"
                    >
                        <X size={14} />
                    </button>
                </div>

                <div className="p-4 rounded-2xl bg-[#0c0e13] border border-white/[0.06] space-y-2 text-xs text-white/75 leading-relaxed">
                    <p>
                        To become an official Spynox Reseller and activate <strong className="text-white">3-month Premium &amp; Enterprise</strong> plans for your clients, your own account must have an active <strong className="text-purple-300">Enterprise Plan</strong> first.
                    </p>
                </div>

                <div className="flex gap-2.5">
                    <button
                        type="button"
                        onClick={() => setShowResellerGateModal(false)}
                        className="flex-1 py-2.5 rounded-xl bg-[#1a1d26] hover:bg-[#232734] border border-white/10 text-xs font-mono font-bold text-white/75 cursor-pointer"
                    >
                        Close
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setShowResellerGateModal(false);
                            setShowPlansModal(true);
                        }}
                        className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 hover:brightness-110 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow-[0_6px_20px_rgba(168,85,247,0.35)]"
                    >
                        <Crown size={13} />
                        <span>Upgrade</span>
                    </button>
                </div>
            </AnimatedModal>
        </>
    );
}
