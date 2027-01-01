"use client";

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Scan,
    RefreshCw,
    Download,
    Trash2,
    AlertTriangle,
    Clock,
    Maximize2,
    Sparkles
} from 'lucide-react';
import { FastImage } from '@/components/FastThumbnail';
import { SpynoxSpinner, MediaGridSkeleton } from '@/components/ui/MotionPrimitives';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://spynox.collyes2.workers.dev';

export interface ScreenshotItem {
    id: string;
    url: string;
    name?: string;
    created_at?: string;
    deviceId?: string | null;
    resource_type?: string;
    isNew?: boolean;
}

interface ScreenshotsViewProps {
    socket: any;
    userUuid: string;
    selectedDeviceId: string | null;
    isOnline: boolean;
    deviceName?: string;
    initialMonitorEnabled?: boolean;
    setPreviewItem: (item: any) => void;
    onQuickDownload?: (item: any) => void;
    downloadingUrl?: string | null;
}

function formatRelativeTime(iso?: string): string {
    if (!iso) return 'Just now';
    const ts = new Date(iso).getTime();
    if (!Number.isFinite(ts)) return 'Recent';
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 10) return 'Just now';
    if (diffSec < 60) return `${diffSec}s ago`;
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default function ScreenshotsView({
    socket,
    userUuid,
    selectedDeviceId,
    isOnline,
    deviceName,
    initialMonitorEnabled = false,
    setPreviewItem,
    onQuickDownload,
    downloadingUrl
}: ScreenshotsViewProps) {
    const [monitorEnabled, setMonitorEnabled] = useState<boolean>(initialMonitorEnabled);
    const [isToggling, setIsToggling] = useState<boolean>(false);
    const [hasPermission, setHasPermission] = useState<boolean | null>(null);
    const [isSyncedWithDevice, setIsSyncedWithDevice] = useState<boolean>(isOnline);

    const [screenshots, setScreenshots] = useState<ScreenshotItem[]>([]);
    const [totalCount, setTotalCount] = useState<number>(0);
    const [page, setPage] = useState<number>(1);
    const [hasMore, setHasMore] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const selectedDeviceRef = useRef<string | null>(selectedDeviceId);
    useEffect(() => {
        selectedDeviceRef.current = selectedDeviceId;
    }, [selectedDeviceId]);

    useEffect(() => {
        setMonitorEnabled(Boolean(initialMonitorEnabled));
    }, [initialMonitorEnabled, selectedDeviceId]);

    useEffect(() => {
        setIsSyncedWithDevice(isOnline);
    }, [isOnline]);

    const fetchScreenshots = useCallback(async (pageToLoad = 1, append = false) => {
        if (!userUuid || !selectedDeviceId) {
            setScreenshots([]);
            setTotalCount(0);
            setHasMore(false);
            return;
        }
        if (append) setIsLoadingMore(true);
        else setIsLoading(true);

        const targetDev = selectedDeviceId;
        try {
            const url = `${BACKEND_URL}/images/screenshots?uuid=${encodeURIComponent(userUuid)}&deviceId=${encodeURIComponent(targetDev)}&page=${pageToLoad}&limit=30`;
            const res = await fetch(url);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            if (selectedDeviceRef.current !== targetDev) return;

            const incoming: ScreenshotItem[] = Array.isArray(data.items) ? data.items : [];
            setTotalCount(Number(data.total) || incoming.length);
            setHasMore(Boolean(data.hasMore));
            setPage(pageToLoad);

            if (append) {
                setScreenshots(prev => {
                    const seen = new Set(prev.map(i => i.id || i.url));
                    const unique = incoming.filter(i => !seen.has(i.id || i.url));
                    return [...prev, ...unique];
                });
            } else {
                setScreenshots(incoming);
            }
        } catch (err) {
            console.error('[ScreenshotsView] Fetch failed:', err);
        } finally {
            setIsLoading(false);
            setIsLoadingMore(false);
        }
    }, [userUuid, selectedDeviceId]);

    // Initial load & reset strictly scoped to active device (independent of socket flaps)
    useEffect(() => {
        setHasPermission(null);
        setScreenshots([]);
        setTotalCount(0);
        setPage(1);
        setHasMore(false);
        fetchScreenshots(1, false);
    }, [userUuid, selectedDeviceId, fetchScreenshots]);

    // Sync live monitor state from device over socket whenever socket/device changes
    useEffect(() => {
        if (socket && userUuid && selectedDeviceId) {
            socket.emit('screenshot_monitor_status_query', {
                uuid: userUuid,
                targetDeviceId: selectedDeviceId
            });
        }
    }, [socket, userUuid, selectedDeviceId]);

    // Gentle fallback refresh while Monitor is ON & tab is visible (hits 1ms Redis cache on VM-2)
    useEffect(() => {
        if (!monitorEnabled || !userUuid || !selectedDeviceId) return;
        const interval = setInterval(() => {
            if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
            const targetDev = selectedDeviceRef.current;
            if (!targetDev) return;
            const url = `${BACKEND_URL}/images/screenshots?uuid=${encodeURIComponent(userUuid)}&deviceId=${encodeURIComponent(targetDev)}&page=1&limit=30`;
            fetch(url)
                .then(r => (r.ok ? r.json() : null))
                .then(data => {
                    if (!data || !Array.isArray(data.items) || selectedDeviceRef.current !== targetDev) return;
                    setTotalCount(prev => Math.max(prev, Number(data.total) || data.items.length));
                    setScreenshots(prev => {
                        const existing = new Set(prev.map(i => i.id || i.url));
                        const fresh = (data.items as ScreenshotItem[]).filter(i => !existing.has(i.id || i.url));
                        if (fresh.length === 0) return prev;
                        return [...fresh.map(f => ({ ...f, isNew: true })), ...prev];
                    });
                })
                .catch(() => {});
        }, 10000);
        return () => clearInterval(interval);
    }, [monitorEnabled, userUuid, selectedDeviceId]);

    // Real-time socket listeners
    useEffect(() => {
        if (!socket) return;

        const handleMonitorStatus = (data: any) => {
            if (!data) return;
            const targetDev = selectedDeviceRef.current;
            if (data.deviceId && targetDev && String(data.deviceId) !== String(targetDev)) return;
            if (data.enabled !== undefined) {
                setMonitorEnabled(Boolean(data.enabled));
            }
            if (data.hasPermission !== undefined) {
                setHasPermission(Boolean(data.hasPermission));
            }
            if (data.synced !== undefined) {
                setIsSyncedWithDevice(Boolean(data.synced));
            }
            setIsToggling(false);
        };

        const handleNewScreenshot = (item: any) => {
            if (!item || !item.url) return;
            const targetDev = selectedDeviceRef.current;
            if (item.deviceId && targetDev && String(item.deviceId) !== String(targetDev)) return;

            const normalized: ScreenshotItem = {
                id: item.id || item.url,
                url: item.url,
                name: item.name || 'screenshot.jpg',
                created_at: item.created_at || new Date().toISOString(),
                deviceId: item.deviceId || targetDev || null,
                resource_type: 'image',
                isNew: true
            };

            setScreenshots(prev => {
                if (prev.some(p => (p.id && p.id === normalized.id) || p.url === normalized.url)) {
                    return prev;
                }
                setTotalCount(c => c + 1);
                return [normalized, ...prev];
            });

            // Remove NEW highlight after 6 seconds
            setTimeout(() => {
                setScreenshots(prev => prev.map(p => (p.id === normalized.id ? { ...p, isNew: false } : p)));
            }, 6000);
        };

        socket.on('screenshot_monitor_status', handleMonitorStatus);
        socket.on('new_screenshot', handleNewScreenshot);

        return () => {
            socket.off('screenshot_monitor_status', handleMonitorStatus);
            socket.off('new_screenshot', handleNewScreenshot);
        };
    }, [socket]);

    const handleToggleMonitor = async () => {
        if (!userUuid || !selectedDeviceId || isToggling) return;
        const nextState = !monitorEnabled;
        setIsToggling(true);
        setMonitorEnabled(nextState); // Optimistic UI

        try {
            // Guaranteed HTTP persistence + direct server-to-device socket forward (works even during WS reconnect)
            const res = await fetch(`${BACKEND_URL}/api/devices/screenshot-monitor`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    uuid: userUuid,
                    deviceId: selectedDeviceId,
                    enabled: nextState
                })
            });
            if (res.ok) {
                const data = await res.json();
                if (data.enabled !== undefined) setMonitorEnabled(Boolean(data.enabled));
                if (data.synced !== undefined) setIsSyncedWithDevice(Boolean(data.synced));
            } else {
                setMonitorEnabled(!nextState);
            }
        } catch (err) {
            console.error('[ScreenshotsView] Toggle HTTP failed:', err);
        }

        // Also fire socket event if connected for instant redundancy
        if (socket && socket.connected) {
            socket.emit('screenshot_monitor_set', {
                uuid: userUuid,
                targetDeviceId: selectedDeviceId,
                enabled: nextState
            });
        }

        setIsToggling(false);
    };

    const handleDelete = async (item: ScreenshotItem) => {
        if (!item.id || deletingId === item.id) return;
        setDeletingId(item.id);
        try {
            const res = await fetch(`${BACKEND_URL}/delete`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ids: [item.id], uuid: userUuid })
            });
            if (res.ok) {
                setScreenshots(prev => prev.filter(s => s.id !== item.id));
                setTotalCount(c => Math.max(0, c - 1));
            }
        } catch (err) {
            console.error('[ScreenshotsView] Delete error:', err);
        } finally {
            setDeletingId(null);
        }
    };

    const latestShot = screenshots[0] || null;
    const historyShots = screenshots.slice(1);

    if (!selectedDeviceId) {
        return (
            <div className="w-full max-w-4xl mx-auto py-12 sm:py-16 text-center">
                <div className="clay-card p-8 sm:p-10 rounded-2xl border border-white/[0.08] flex flex-col items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-orange-500/10 border border-orange-500/25 flex items-center justify-center">
                        <Scan className="w-6 h-6 text-orange-400" />
                    </div>
                    <h3 className="font-display text-base font-bold text-white tracking-tight">No Device Selected</h3>
                    <p className="font-sans text-xs sm:text-[13px] text-white/45 max-w-xs leading-relaxed">
                        Select a device from the top bar to view and control its screenshot monitor.
                    </p>
                </div>
            </div>
        );
    }

    const isLive = monitorEnabled && (isSyncedWithDevice || isOnline);

    return (
        <div className="w-full max-w-7xl mx-auto space-y-3.5 sm:space-y-4 pb-24">
            {/* ── Compact Single-Row Monitor Header ── */}
            <div className="clay-card rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 border border-orange-500/20">
                <div className="flex items-center justify-between gap-2 sm:gap-3">
                    {/* Left: Icon + Title + Inline Status */}
                    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                        <div
                            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 border transition-all duration-200 ${
                                monitorEnabled
                                    ? 'bg-orange-500/15 border-orange-500/35 text-orange-400 shadow-[0_0_16px_rgba(249,115,22,0.2)]'
                                    : 'bg-white/[0.04] border-white/10 text-white/45'
                            }`}
                        >
                            <Scan className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                        </div>

                        <div className="min-w-0">
                            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                                <h2 className="font-display text-sm sm:text-[15px] font-bold text-white leading-tight tracking-tight truncate">
                                    Screenshots
                                </h2>
                                <span
                                    className={`inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] font-sans font-semibold leading-none shrink-0 border ${
                                        monitorEnabled
                                            ? isLive
                                                ? 'bg-orange-500/15 border-orange-500/35 text-orange-300'
                                                : 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                                            : 'bg-white/[0.05] border-white/10 text-white/45'
                                    }`}
                                >
                                    <span
                                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                            monitorEnabled
                                                ? isLive
                                                    ? 'bg-emerald-400 animate-pulse'
                                                    : 'bg-amber-400'
                                                : 'bg-white/30'
                                        }`}
                                    />
                                    <span>{monitorEnabled ? (isLive ? 'Live' : 'Queued') : 'Off'}</span>
                                </span>
                            </div>
                            <p className="text-[11px] sm:text-xs font-sans text-white/45 truncate leading-tight mt-0.5 tabular-nums">
                                {deviceName || 'Active Device'} • {totalCount} saved
                            </p>
                        </div>
                    </div>

                    {/* Right: Refresh + Orange ON/OFF Switch */}
                    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={() => fetchScreenshots(1, false)}
                            disabled={isLoading}
                            className="clay-capsule w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center text-white/65 hover:text-orange-300 hover:border-orange-500/40 transition-colors cursor-pointer disabled:opacity-60"
                            title="Refresh Screenshots"
                        >
                            {isLoading ? <SpynoxSpinner size="xs" tone="orange" /> : <RefreshCw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
                        </button>

                        <button
                            type="button"
                            role="switch"
                            aria-checked={monitorEnabled}
                            aria-label="Toggle Screenshot Monitor"
                            disabled={isToggling}
                            onClick={handleToggleMonitor}
                            className={`relative inline-flex items-center gap-1.5 sm:gap-2 pl-2.5 pr-1.5 py-1 rounded-xl border transition-all duration-200 cursor-pointer select-none disabled:opacity-60 ${
                                monitorEnabled
                                    ? 'bg-orange-500/15 border-orange-500/40 shadow-[0_0_14px_rgba(249,115,22,0.22)]'
                                    : 'bg-[#0b0d12] border-white/10 hover:border-white/20'
                            }`}
                        >
                            <span
                                className={`text-[11px] font-display font-bold uppercase tracking-wide w-6 text-center ${
                                    monitorEnabled ? 'text-orange-300' : 'text-white/45'
                                }`}
                            >
                                {monitorEnabled ? 'ON' : 'OFF'}
                            </span>
                            <span
                                className={`relative w-9 h-5 rounded-full transition-colors duration-200 flex items-center p-0.5 ${
                                    monitorEnabled
                                        ? 'bg-gradient-to-r from-orange-500 to-amber-500'
                                        : 'bg-white/15'
                                }`}
                            >
                                <motion.span
                                    layout
                                    transition={{ type: 'spring', stiffness: 520, damping: 34 }}
                                    className={`w-4 h-4 rounded-full bg-white shadow-sm ${
                                        monitorEnabled ? 'ml-auto' : 'ml-0'
                                    }`}
                                />
                            </span>
                        </button>
                    </div>
                </div>

                {/* Permission Warning (only if device explicitly reports missing Storage permission) */}
                {hasPermission === false && (
                    <div className="mt-2.5 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center gap-2 text-xs font-sans text-amber-200">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span>Storage permission required on target device to detect new screenshots.</span>
                    </div>
                )}
            </div>

            {/* ── Content Area ── */}
            {isLoading && screenshots.length === 0 ? (
                <MediaGridSkeleton count={6} />
            ) : !latestShot ? (
                <div className="clay-card rounded-2xl p-7 sm:p-10 text-center border border-white/[0.08] flex flex-col items-center justify-center gap-3 min-h-[220px]">
                    <div className="w-14 h-14 rounded-2xl bg-orange-500/12 border border-orange-500/25 flex items-center justify-center text-orange-400">
                        <Scan className="w-7 h-7" />
                    </div>
                    <div className="space-y-1">
                        <h3 className="font-display text-sm sm:text-base font-bold text-white tracking-tight">
                            {monitorEnabled ? 'Waiting for New Screenshots' : 'Screenshot Monitor is Off'}
                        </h3>
                        <p className="font-sans text-xs sm:text-[13px] text-white/50 max-w-xs sm:max-w-sm leading-relaxed mx-auto">
                            {monitorEnabled
                                ? 'New screenshots captured on this device will appear here automatically.'
                                : 'Turn on the monitor to automatically capture and display the latest screenshots.'}
                        </p>
                    </div>
                    {!monitorEnabled && (
                        <button
                            type="button"
                            disabled={isToggling}
                            onClick={handleToggleMonitor}
                            className="clay-cta-button mt-1 px-5 py-2.5 rounded-xl text-xs font-display font-bold tracking-wide flex items-center gap-2 cursor-pointer disabled:opacity-60"
                        >
                            {isToggling ? <SpynoxSpinner size="xs" tone="white" /> : <Scan className="w-3.5 h-3.5" />}
                            <span>Turn On Monitor</span>
                        </button>
                    )}
                </div>
            ) : (
                <>
                    {/* ── Latest Screenshot Spotlight Card ── */}
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={latestShot.id}
                            initial={{ opacity: 0, y: -6, scale: 0.99 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                            className={`clay-card rounded-2xl sm:rounded-3xl p-3 sm:p-4 border transition-colors ${
                                latestShot.isNew
                                    ? 'border-orange-500/45 shadow-[0_0_24px_rgba(249,115,22,0.18)]'
                                    : 'border-white/[0.08]'
                            }`}
                        >
                            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 sm:gap-5 items-stretch">
                                {/* Preview Frame */}
                                <div
                                    onClick={() => setPreviewItem({ ...latestShot, resource_type: 'image' })}
                                    className="md:col-span-5 lg:col-span-5 relative w-full h-[220px] sm:h-[260px] md:h-[290px] rounded-xl sm:rounded-2xl overflow-hidden bg-[#080a0e] border border-white/[0.08] cursor-pointer group"
                                >
                                    <FastImage
                                        src={latestShot.url}
                                        alt={latestShot.name || 'Latest screenshot'}
                                        className="w-full h-full object-contain bg-[#080a0e] transition-transform duration-300 group-hover:scale-[1.02]"
                                        width={720}
                                        height={720}
                                        priority
                                    />
                                    <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/80 backdrop-blur-sm border border-orange-500/40 flex items-center gap-1.5 text-[10px] font-sans font-semibold text-orange-300">
                                        {latestShot.isNew ? (
                                            <>
                                                <Sparkles className="w-3 h-3 text-orange-400" />
                                                <span>New</span>
                                            </>
                                        ) : (
                                            <>
                                                <Scan className="w-3 h-3 text-orange-400" />
                                                <span>Latest</span>
                                            </>
                                        )}
                                    </div>
                                    <div className="absolute bottom-2.5 right-2.5 p-1.5 sm:p-2 rounded-lg bg-black/75 border border-white/15 text-white/80 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                                        <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                    </div>
                                </div>

                                {/* Details + Actions */}
                                <div className="md:col-span-7 lg:col-span-7 flex flex-col justify-between gap-3.5 min-w-0 py-0.5">
                                    <div className="space-y-2 min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="inline-flex items-center gap-1.5 text-[11px] font-sans font-semibold text-orange-300 bg-orange-500/10 border border-orange-500/25 px-2.5 py-1 rounded-lg tabular-nums">
                                                <Clock className="w-3 h-3" />
                                                <span>{formatRelativeTime(latestShot.created_at)}</span>
                                            </span>
                                        </div>

                                        <h3 className="font-display text-sm sm:text-base font-bold text-white truncate tracking-tight">
                                            {latestShot.name || 'Latest Screenshot'}
                                        </h3>

                                        <p className="text-xs font-sans text-white/45 tabular-nums">
                                            Captured {latestShot.created_at ? new Date(latestShot.created_at).toLocaleString() : '—'}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2 sm:gap-2.5 pt-1">
                                        {onQuickDownload && (
                                            <button
                                                type="button"
                                                disabled={downloadingUrl === latestShot.url}
                                                onClick={() => onQuickDownload(latestShot)}
                                                className="clay-cta-button flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-display font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                                            >
                                                {downloadingUrl === latestShot.url ? (
                                                    <SpynoxSpinner size="xs" tone="white" />
                                                ) : (
                                                    <Download className="w-3.5 h-3.5" />
                                                )}
                                                <span>Download</span>
                                            </button>
                                        )}

                                        <button
                                            type="button"
                                            onClick={() => setPreviewItem({ ...latestShot, resource_type: 'image' })}
                                            className="clay-capsule flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-display font-semibold text-white/90 hover:text-orange-300 hover:border-orange-500/35 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                                        >
                                            <Maximize2 className="w-3.5 h-3.5" />
                                            <span>View Full</span>
                                        </button>

                                        <button
                                            type="button"
                                            disabled={deletingId === latestShot.id}
                                            onClick={() => handleDelete(latestShot)}
                                            className="clay-card-error px-3 sm:px-3.5 py-2.5 rounded-xl text-xs font-display font-semibold text-red-300 hover:text-white flex items-center justify-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
                                            title="Delete screenshot"
                                        >
                                            {deletingId === latestShot.id ? (
                                                <SpynoxSpinner size="xs" tone="rose" />
                                            ) : (
                                                <Trash2 className="w-3.5 h-3.5" />
                                            )}
                                            <span className="hidden sm:inline">Delete</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    {/* ── Previous Screenshots Grid ── */}
                    {historyShots.length > 0 && (
                        <div className="space-y-2.5 sm:space-y-3 pt-1">
                            <div className="flex items-center justify-between px-0.5">
                                <h4 className="font-display text-xs sm:text-[13px] font-bold text-white/80 tracking-tight">
                                    Recent Captures
                                </h4>
                                <span className="px-2.5 py-0.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-[11px] font-sans font-semibold text-orange-300 tabular-nums">
                                    {historyShots.length} items
                                </span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
                                {historyShots.map((shot) => (
                                    <div
                                        key={shot.id}
                                        onClick={() => setPreviewItem({ ...shot, resource_type: 'image' })}
                                        className="clay-capsule relative aspect-[4/5] sm:aspect-square rounded-2xl overflow-hidden cursor-pointer group p-1 border border-white/[0.06] hover:border-orange-500/35 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
                                    >
                                        <div className="w-full h-full rounded-[0.8rem] overflow-hidden relative bg-[#080a0e]">
                                            <FastImage
                                                src={shot.url}
                                                alt={shot.name || 'Screenshot'}
                                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                                width={320}
                                                height={320}
                                            />
                                            <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-sm border border-white/10 text-[10px] font-sans font-medium text-white/85 pointer-events-none tabular-nums">
                                                {formatRelativeTime(shot.created_at)}
                                            </div>
                                            <div className="absolute top-2 right-2 flex items-center gap-1.5 z-10">
                                                {onQuickDownload && (
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            onQuickDownload(shot);
                                                        }}
                                                        disabled={downloadingUrl === shot.url}
                                                        className="w-7 h-7 rounded-lg bg-black/80 border border-white/15 flex items-center justify-center text-white/85 hover:text-orange-300 transition-colors cursor-pointer"
                                                        title="Download screenshot"
                                                    >
                                                        {downloadingUrl === shot.url ? (
                                                            <SpynoxSpinner size="xs" tone="orange" />
                                                        ) : (
                                                            <Download size={12} />
                                                        )}
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDelete(shot);
                                                    }}
                                                    disabled={deletingId === shot.id}
                                                    className="w-7 h-7 rounded-lg bg-black/80 border border-red-500/25 flex items-center justify-center text-red-400 hover:text-red-200 transition-colors cursor-pointer"
                                                    title="Delete screenshot"
                                                >
                                                    {deletingId === shot.id ? (
                                                        <SpynoxSpinner size="xs" tone="rose" />
                                                    ) : (
                                                        <Trash2 size={12} />
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* ── Load More ── */}
                    {hasMore && (
                        <div className="flex justify-center pt-3">
                            <button
                                type="button"
                                onClick={() => fetchScreenshots(page + 1, true)}
                                disabled={isLoadingMore}
                                className="clay-cta-button px-7 py-2.5 rounded-xl font-display font-bold text-xs sm:text-sm tracking-wide flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                            >
                                {isLoadingMore ? (
                                    <>
                                        <SpynoxSpinner size="xs" tone="white" />
                                        <span>Loading...</span>
                                    </>
                                ) : (
                                    <span>Load More</span>
                                )}
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
