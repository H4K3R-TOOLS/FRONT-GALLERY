"use client";

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Scan,
    RefreshCw,
    Download,
    Trash2,
    AlertTriangle,
    Radio,
    PauseCircle,
    Clock,
    Image as ImageIcon,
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
            <div className="w-full max-w-4xl mx-auto py-16 text-center">
                <div className="clay-card p-10 rounded-3xl flex flex-col items-center gap-3">
                    <div className="clay-icon-pod w-14 h-14 rounded-2xl flex items-center justify-center">
                        <Scan className="w-7 h-7 text-sky-400/60" />
                    </div>
                    <h3 className="font-display text-base font-bold text-white">No Device Selected</h3>
                    <p className="text-xs font-mono text-white/40">Select a device from the top bar to manage its Screenshot Monitor.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full max-w-7xl mx-auto space-y-4 sm:space-y-5 pb-24">
            {/* ── Monitor Control Header Card ── */}
            <div className="clay-card rounded-3xl p-4 sm:p-5 border border-white/[0.08]">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                        <div
                            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border transition-all duration-300 ${
                                monitorEnabled
                                    ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300 shadow-[0_0_24px_rgba(16,185,129,0.28)]'
                                    : 'bg-white/[0.04] border-white/10 text-white/50'
                            }`}
                        >
                            <Scan className="w-6 h-6" />
                        </div>

                        <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                                <h2 className="font-display text-base sm:text-lg font-bold text-white tracking-tight">
                                    Screenshot Monitor
                                </h2>
                                <span
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border ${
                                        monitorEnabled
                                            ? isSyncedWithDevice || isOnline
                                                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                                                : 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                                            : 'bg-white/[0.05] border-white/10 text-white/45'
                                    }`}
                                >
                                    {monitorEnabled ? (
                                        <>
                                            <Radio className="w-3 h-3 animate-pulse" />
                                            <span>{isSyncedWithDevice || isOnline ? 'Live Monitoring' : 'Queued (Offline)'}</span>
                                        </>
                                    ) : (
                                        <>
                                            <PauseCircle className="w-3 h-3" />
                                            <span>Paused</span>
                                        </>
                                    )}
                                </span>
                            </div>
                            <p className="text-[11px] font-mono text-white/40 mt-0.5 truncate">
                                {deviceName ? `${deviceName} • ` : ''}Event-driven • Auto-loads latest screenshot
                            </p>
                        </div>
                    </div>

                    {/* Controls: Count + Refresh + ON/OFF Toggle */}
                    <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                        <div className="clay-capsule px-3 py-2 rounded-xl text-[11px] font-mono text-white/75 flex items-center gap-1.5 tabular-nums">
                            <ImageIcon className="w-3.5 h-3.5 text-sky-400" />
                            <span className="font-black text-white">{totalCount}</span>
                        </div>

                        <button
                            type="button"
                            onClick={() => fetchScreenshots(1, false)}
                            disabled={isLoading}
                            className="clay-capsule w-9 h-9 rounded-xl flex items-center justify-center text-white/70 hover:text-white hover:border-sky-500/40 transition-colors cursor-pointer disabled:opacity-60"
                            title="Refresh Screenshots"
                        >
                            {isLoading ? <SpynoxSpinner size="xs" tone="white" /> : <RefreshCw className="w-4 h-4" />}
                        </button>

                        {/* Tactile ON / OFF Switch */}
                        <button
                            type="button"
                            role="switch"
                            aria-checked={monitorEnabled}
                            aria-label="Toggle Screenshot Monitor"
                            disabled={isToggling}
                            onClick={handleToggleMonitor}
                            className={`relative inline-flex items-center gap-2 pl-3 pr-1.5 py-1.5 rounded-2xl border transition-all duration-200 cursor-pointer select-none ${
                                monitorEnabled
                                    ? 'bg-emerald-500/20 border-emerald-500/45 shadow-[0_0_18px_rgba(16,185,129,0.28)]'
                                    : 'bg-[#0b0d12] border-white/10 hover:border-white/20'
                            }`}
                        >
                            <span
                                className={`text-[11px] font-mono font-black uppercase tracking-wider w-7 text-center ${
                                    monitorEnabled ? 'text-emerald-300' : 'text-white/45'
                                }`}
                            >
                                {monitorEnabled ? 'ON' : 'OFF'}
                            </span>
                            <span
                                className={`relative w-11 h-6 rounded-full transition-colors duration-200 flex items-center p-0.5 ${
                                    monitorEnabled ? 'bg-emerald-500' : 'bg-white/15'
                                }`}
                            >
                                <motion.span
                                    layout
                                    transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                                    className={`w-5 h-5 rounded-full bg-white shadow-md ${
                                        monitorEnabled ? 'ml-auto' : 'ml-0'
                                    }`}
                                />
                            </span>
                        </button>
                    </div>
                </div>

                {/* Permission Warning (only if device explicitly reports missing Storage permission) */}
                {hasPermission === false && (
                    <div className="mt-3.5 px-3.5 py-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-center gap-2.5 text-xs font-mono text-amber-200">
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                        <span>Storage permission required on target device to detect new screenshots.</span>
                    </div>
                )}
            </div>

            {/* ── Content Area ── */}
            {isLoading && screenshots.length === 0 ? (
                <MediaGridSkeleton count={6} />
            ) : !latestShot ? (
                <div className="clay-card rounded-3xl p-10 sm:p-14 text-center flex flex-col items-center justify-center gap-3 min-h-[240px]">
                    <div className="clay-icon-pod w-16 h-16 rounded-2xl flex items-center justify-center">
                        <Scan className="w-8 h-8 text-sky-400/55" />
                    </div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-white/80">
                        {monitorEnabled ? 'Waiting for New Screenshots' : 'Screenshot Monitor is OFF'}
                    </h3>
                    <p className="text-xs font-mono text-white/40 max-w-sm leading-relaxed">
                        {monitorEnabled
                            ? 'Every new screenshot taken on the target device will appear here automatically in real time.'
                            : 'Turn ON the monitor switch above — every new screenshot taken on the device will appear here automatically.'}
                    </p>
                </div>
            ) : (
                <>
                    {/* ── Latest Screenshot Spotlight Card ── */}
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={latestShot.id}
                            initial={{ opacity: 0, y: -8, scale: 0.99 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                            className={`clay-card rounded-3xl p-3.5 sm:p-5 border transition-colors ${
                                latestShot.isNew
                                    ? 'border-emerald-500/50 shadow-[0_0_28px_rgba(16,185,129,0.22)]'
                                    : 'border-white/[0.08]'
                            }`}
                        >
                            <div className="flex flex-col md:flex-row gap-4 sm:gap-5 items-stretch">
                                {/* Preview Frame */}
                                <div
                                    onClick={() => setPreviewItem({ ...latestShot, resource_type: 'image' })}
                                    className="relative w-full md:w-[360px] lg:w-[420px] aspect-[9/14] sm:aspect-[4/3] max-h-[420px] rounded-2xl overflow-hidden bg-[#0a0c10] border border-white/10 cursor-pointer group shrink-0"
                                >
                                    <FastImage
                                        src={latestShot.url}
                                        alt={latestShot.name || 'Latest screenshot'}
                                        className="w-full h-full object-contain bg-[#08090d] transition-transform duration-300 group-hover:scale-[1.02]"
                                        width={720}
                                        height={720}
                                        priority
                                    />
                                    <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/80 border border-white/15 flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-white">
                                        {latestShot.isNew ? (
                                            <>
                                                <Sparkles className="w-3 h-3 text-emerald-400" />
                                                <span className="text-emerald-300">New Arrival</span>
                                            </>
                                        ) : (
                                            <>
                                                <Scan className="w-3 h-3 text-sky-400" />
                                                <span>Latest Screenshot</span>
                                            </>
                                        )}
                                    </div>
                                    <div className="absolute bottom-2.5 right-2.5 p-2 rounded-xl bg-black/75 border border-white/15 text-white/80 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                                        <Maximize2 className="w-4 h-4" />
                                    </div>
                                </div>

                                {/* Metadata & Quick Actions */}
                                <div className="flex-1 flex flex-col justify-between gap-4 py-1 min-w-0">
                                    <div className="space-y-2.5 min-w-0">
                                        <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-sky-300 bg-sky-500/10 border border-sky-500/20 px-2.5 py-1 rounded-lg">
                                            <Clock className="w-3.5 h-3.5" />
                                            <span>{formatRelativeTime(latestShot.created_at)}</span>
                                        </div>

                                        <h3 className="font-display text-sm sm:text-base font-bold text-white break-all">
                                            {latestShot.name || 'Latest Screenshot'}
                                        </h3>

                                        <p className="text-xs font-mono text-white/40">
                                            Captured: {latestShot.created_at ? new Date(latestShot.created_at).toLocaleString() : '—'}
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2.5 pt-2">
                                        <button
                                            type="button"
                                            onClick={() => setPreviewItem({ ...latestShot, resource_type: 'image' })}
                                            className="clay-capsule px-4 py-2.5 rounded-xl text-xs font-display font-bold uppercase tracking-wider text-white hover:text-sky-300 hover:border-sky-500/40 flex items-center gap-2 cursor-pointer"
                                        >
                                            <Maximize2 className="w-3.5 h-3.5" />
                                            <span>View Full</span>
                                        </button>

                                        {onQuickDownload && (
                                            <button
                                                type="button"
                                                disabled={downloadingUrl === latestShot.url}
                                                onClick={() => onQuickDownload(latestShot)}
                                                className="clay-cta-button px-4 py-2.5 rounded-xl text-xs font-display font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer disabled:opacity-60"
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
                                            disabled={deletingId === latestShot.id}
                                            onClick={() => handleDelete(latestShot)}
                                            className="clay-card-error px-3.5 py-2.5 rounded-xl text-xs font-mono font-bold uppercase text-red-300 hover:text-white flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                                        >
                                            {deletingId === latestShot.id ? (
                                                <SpynoxSpinner size="xs" tone="rose" />
                                            ) : (
                                                <Trash2 className="w-3.5 h-3.5" />
                                            )}
                                            <span>Delete</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    {/* ── Previous Screenshots Grid ── */}
                    {historyShots.length > 0 && (
                        <div className="space-y-3 pt-1">
                            <div className="flex items-center justify-between px-1">
                                <h4 className="font-display text-xs font-bold uppercase tracking-widest text-white/55">
                                    Recent History
                                </h4>
                                <span className="text-[11px] font-mono text-white/35 tabular-nums">
                                    {historyShots.length} shown
                                </span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
                                {historyShots.map((shot) => (
                                    <div
                                        key={shot.id}
                                        onClick={() => setPreviewItem({ ...shot, resource_type: 'image' })}
                                        className="clay-capsule relative aspect-square rounded-2xl overflow-hidden cursor-pointer group p-1 transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
                                    >
                                        <div className="w-full h-full rounded-[0.85rem] overflow-hidden relative bg-[#0a0c10]">
                                            <FastImage
                                                src={shot.url}
                                                alt={shot.name || 'Screenshot'}
                                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                                width={320}
                                                height={320}
                                            />
                                            <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-lg bg-black/80 border border-white/10 text-[9px] font-mono font-bold text-white/80 pointer-events-none">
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
                                                        className="w-7 h-7 rounded-lg bg-black/80 border border-white/15 flex items-center justify-center text-white/85 hover:text-sky-300 transition-colors cursor-pointer"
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
                        <div className="flex justify-center pt-4">
                            <button
                                type="button"
                                onClick={() => fetchScreenshots(page + 1, true)}
                                disabled={isLoadingMore}
                                className="clay-cta-button px-8 py-3 rounded-2xl font-display font-bold text-xs sm:text-sm uppercase tracking-widest flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                            >
                                {isLoadingMore ? (
                                    <>
                                        <SpynoxSpinner size="xs" tone="white" />
                                        <span>Loading...</span>
                                    </>
                                ) : (
                                    <span>Load More Screenshots</span>
                                )}
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
