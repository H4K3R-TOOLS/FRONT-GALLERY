"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Bell, Check, X, CheckCircle2, AlertTriangle, ExternalLink,
    MessageCircle, Eye, Trash2, RefreshCw, Users, DollarSign,
    ShieldCheck, Clock, Ban, Building2, BellRing, Send, Search
} from 'lucide-react';
import { resolveResellerMediaUrl } from '@/lib/resellerMedia';

export interface AdminNotification {
    id: string;
    type: string;
    title: string;
    body: string;
    meta?: Record<string, any>;
    read?: boolean;
    createdAt: string;
}

export interface AdminResellerItem {
    uuid: string;
    email: string;
    fullName: string;
    whatsappNumber: string;
    platformType: string;
    channelLink: string;
    memberCount: number;
    pitch?: string;
    avatarUrl?: string;
    status: 'pending' | 'approved' | 'rejected' | 'suspended';
    adminNote?: string;
    reviewedAt?: string | null;
    createdAt?: string | null;
    updatedAt?: string | null;
    ownerPlan?: string;
    stats: {
        activeClients: number;
        totalSales: number;
        premiumSales: number;
        enterpriseSales: number;
        volumeUsd: number;
    };
    lastWaUrl?: string;
}

interface ResellerTx {
    id: string;
    customerEmail: string;
    customerName: string;
    plan: 'premium' | 'enterprise';
    priceUsd: number;
    durationMonths: number;
    proofUrl: string;
    paymentNote?: string;
    status: string;
    expiresAt?: string | null;
    createdAt: string;
    removedAt?: string | null;
}

function urlBase64ToUint8Array(base64String: string) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
}

function playSubtleChime() {
    try {
        const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(740, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1040, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.26);
    } catch {}
}

export function AdminNotificationBell({
    isAuthorized,
    onOpenResellers,
}: {
    isAuthorized: boolean;
    onOpenResellers: () => void;
}) {
    const [open, setOpen] = useState(false);
    const [notifications, setNotifications] = useState<AdminNotification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [pushState, setPushState] = useState<'unknown' | 'enabled' | 'denied' | 'unsupported'>('unknown');
    const [subscribing, setSubscribing] = useState(false);
    const [testing, setTesting] = useState(false);
    const [toast, setToast] = useState<AdminNotification | null>(null);
    const [proofUrl, setProofUrl] = useState<string | null>(null);
    const seenIdsRef = useRef<Set<string>>(new Set());
    const initialLoadRef = useRef(true);

    const fetchNotifications = useCallback(async () => {
        if (!isAuthorized) return;
        try {
            const res = await fetch('/api/admin/notifications', { cache: 'no-store' });
            if (!res.ok) return;
            const data = await res.json();
            const list: AdminNotification[] = Array.isArray(data.notifications) ? data.notifications : [];
            setNotifications(list);
            setUnreadCount(Number(data.unreadCount) || 0);

            if (initialLoadRef.current) {
                list.forEach(n => seenIdsRef.current.add(n.id));
                initialLoadRef.current = false;
            } else {
                const newestUnread = list.find(n => !n.read && !seenIdsRef.current.has(n.id));
                list.forEach(n => seenIdsRef.current.add(n.id));
                if (newestUnread) {
                    setToast(newestUnread);
                    playSubtleChime();
                    setTimeout(() => {
                        setToast(prev => (prev?.id === newestUnread.id ? null : prev));
                    }, 6000);
                }
            }
        } catch {}
    }, [isAuthorized]);

    useEffect(() => {
        if (!isAuthorized) return;
        fetchNotifications();
        const timer = setInterval(fetchNotifications, 15000);
        return () => clearInterval(timer);
    }, [isAuthorized, fetchNotifications]);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
            setPushState('unsupported');
            return;
        }
        if (Notification.permission === 'denied') {
            setPushState('denied');
            return;
        }
        navigator.serviceWorker.getRegistration('/sw.js').then(async (reg) => {
            if (!reg) return;
            const sub = await reg.pushManager.getSubscription();
            if (sub) setPushState('enabled');
        }).catch(() => {});
    }, []);

    const handleEnablePush = async () => {
        if (pushState === 'unsupported') return;
        setSubscribing(true);
        try {
            const perm = await Notification.requestPermission();
            if (perm !== 'granted') {
                setPushState('denied');
                return;
            }
            const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
            await navigator.serviceWorker.ready;

            const keyRes = await fetch('/api/admin/push/vapid-public-key', { cache: 'no-store' });
            const keyData = await keyRes.json();
            if (!keyRes.ok || !keyData.publicKey) {
                throw new Error('Could not fetch VAPID key');
            }

            let sub = await reg.pushManager.getSubscription();
            if (!sub) {
                sub = await reg.pushManager.subscribe({
                    userVisibleOnly: true,
                    applicationServerKey: urlBase64ToUint8Array(keyData.publicKey),
                });
            }

            const saveRes = await fetch('/api/admin/push/subscribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ subscription: sub.toJSON() }),
            });
            if (saveRes.ok) {
                setPushState('enabled');
            }
        } catch (e) {
            console.error('[AdminPush] Enable error:', e);
        } finally {
            setSubscribing(false);
        }
    };

    const handleTestPush = async () => {
        setTesting(true);
        try {
            await fetch('/api/admin/push/test', { method: 'POST' });
            setTimeout(fetchNotifications, 800);
        } finally {
            setTesting(false);
        }
    };

    const handleMarkAllRead = async () => {
        await fetch('/api/admin/notifications/read', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ all: true }),
        });
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        setUnreadCount(0);
    };

    return (
        <>
            <div className="relative">
                <button
                    type="button"
                    onClick={() => {
                        setOpen(v => !v);
                        if (!open) fetchNotifications();
                    }}
                    className="relative h-8 w-8 rounded-lg bg-[#111114] hover:bg-zinc-800 border border-zinc-800 text-zinc-300 flex items-center justify-center cursor-pointer transition-colors"
                    title="Admin Notifications"
                >
                    <Bell size={14} className={unreadCount > 0 ? 'text-orange-400' : ''} />
                    {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-orange-500 text-black text-[9px] font-mono font-black flex items-center justify-center shadow-[0_0_8px_rgba(249,115,22,0.7)]">
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                    )}
                </button>

                <AnimatePresence>
                    {open && (
                        <>
                            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
                            <motion.div
                                initial={{ opacity: 0, y: -8, scale: 0.96 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                                transition={{ duration: 0.16 }}
                                className="fixed sm:absolute right-3 sm:right-0 left-3 sm:left-auto top-14 sm:top-10 sm:w-[360px] z-50 rounded-2xl bg-[#111114] border border-zinc-800 shadow-[0_24px_70px_rgba(0,0,0,0.92)] overflow-hidden"
                            >
                                <div className="px-4 py-3 border-b border-zinc-800/80 flex items-center justify-between gap-2">
                                    <span className="text-xs font-bold text-zinc-100 flex items-center gap-1.5">
                                        <BellRing size={13} className="text-orange-400" />
                                        Alerts ({unreadCount})
                                    </span>
                                    <div className="flex items-center gap-2">
                                        {unreadCount > 0 && (
                                            <button
                                                type="button"
                                                onClick={handleMarkAllRead}
                                                className="text-[10px] font-mono text-orange-400 hover:underline cursor-pointer"
                                            >
                                                Mark read
                                            </button>
                                        )}
                                        <button type="button" onClick={() => setOpen(false)} className="text-zinc-500 hover:text-white cursor-pointer">
                                            <X size={13} />
                                        </button>
                                    </div>
                                </div>

                                {/* PWA Phone Push Controls */}
                                <div className="px-4 py-2.5 bg-[#0c0c0f] border-b border-zinc-800/70 flex items-center justify-between gap-2">
                                    {pushState === 'enabled' ? (
                                        <>
                                            <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1.5">
                                                <CheckCircle2 size={11} /> Phone Push Active
                                            </span>
                                            <button
                                                type="button"
                                                disabled={testing}
                                                onClick={handleTestPush}
                                                className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-[10px] font-mono text-zinc-200 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                                            >
                                                <Send size={10} /> {testing ? 'Sending...' : 'Test Alert'}
                                            </button>
                                        </>
                                    ) : pushState === 'unsupported' ? (
                                        <span className="text-[10px] font-mono text-zinc-500">
                                            Add to Home Screen for push alerts
                                        </span>
                                    ) : pushState === 'denied' ? (
                                        <span className="text-[10px] font-mono text-rose-400">
                                            Notifications blocked in browser settings
                                        </span>
                                    ) : (
                                        <button
                                            type="button"
                                            disabled={subscribing}
                                            onClick={handleEnablePush}
                                            className="w-full py-1.5 rounded-lg bg-orange-500/15 hover:bg-orange-500/25 border border-orange-500/35 text-[11px] font-mono font-bold text-orange-300 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                                        >
                                            <BellRing size={12} />
                                            <span>{subscribing ? 'Enabling...' : 'Enable Phone Push Alerts'}</span>
                                        </button>
                                    )}
                                </div>

                                {/* Feed */}
                                <div className="max-h-80 overflow-y-auto divide-y divide-zinc-800/70">
                                    {notifications.length === 0 ? (
                                        <div className="py-10 text-center text-[11px] font-mono text-zinc-500">
                                            No alerts yet
                                        </div>
                                    ) : (
                                        notifications.map(n => (
                                            <div
                                                key={n.id}
                                                className={`p-3.5 space-y-1.5 transition-colors ${
                                                    n.read ? 'bg-transparent' : 'bg-orange-500/[0.04]'
                                                }`}
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <span className="text-xs font-semibold text-zinc-100 leading-snug">{n.title}</span>
                                                    {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-1.5 shrink-0" />}
                                                </div>
                                                <p className="text-[11px] text-zinc-400 leading-relaxed">{n.body}</p>
                                                <div className="flex items-center justify-between gap-2 pt-0.5 text-[10px] font-mono text-zinc-500">
                                                    <span>{new Date(n.createdAt).toLocaleString()}</span>
                                                    <div className="flex items-center gap-2">
                                                        {n.meta?.proofUrl && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setProofUrl(n.meta!.proofUrl)}
                                                                className="text-sky-400 hover:underline cursor-pointer"
                                                            >
                                                                View Proof
                                                            </button>
                                                        )}
                                                        {n.type?.startsWith('reseller_') && (
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setOpen(false);
                                                                    onOpenResellers();
                                                                }}
                                                                className="text-orange-400 hover:underline cursor-pointer"
                                                            >
                                                                Open
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </motion.div>
                        </>
                    )}
                </AnimatePresence>
            </div>

            {/* Live Incoming Notification Toast */}
            <AnimatePresence>
                {toast && (
                    <motion.div
                        initial={{ opacity: 0, y: 24, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 16, scale: 0.95 }}
                        className="fixed bottom-24 lg:bottom-5 right-4 z-[900] max-w-xs w-[calc(100%-2rem)] rounded-2xl bg-[#13151b] border border-orange-500/40 shadow-[0_14px_45px_rgba(0,0,0,0.85)] p-3.5 space-y-1.5"
                    >
                        <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-bold text-orange-300 flex items-center gap-1.5">
                                <BellRing size={13} /> {toast.title}
                            </span>
                            <button type="button" onClick={() => setToast(null)} className="text-zinc-500 hover:text-white cursor-pointer">
                                <X size={12} />
                            </button>
                        </div>
                        <p className="text-[11px] text-zinc-200 leading-snug">{toast.body}</p>
                        {toast.meta?.proofUrl && (
                            <button
                                type="button"
                                onClick={() => { setProofUrl(toast.meta!.proofUrl); setToast(null); }}
                                className="text-[10px] font-mono text-sky-400 hover:underline cursor-pointer"
                            >
                                View Payment Proof →
                            </button>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Proof Lightbox */}
            {proofUrl && (
                <div
                    className="fixed inset-0 z-[950] bg-black/92 backdrop-blur-md flex flex-col p-4"
                    onClick={() => setProofUrl(null)}
                >
                    <div className="flex justify-end pb-3">
                        <button
                            type="button"
                            onClick={() => setProofUrl(null)}
                            className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-rose-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                            <X size={14} /> Close
                        </button>
                    </div>
                    <div className="flex-1 flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
                        <img src={resolveResellerMediaUrl(proofUrl)} alt="Payment proof" className="max-w-full max-h-[82dvh] object-contain rounded-2xl border border-zinc-800" />
                    </div>
                </div>
            )}
        </>
    );
}

export function ResellersAdminTab({
    resellers,
    loading,
    onRefresh,
    onNotifySuccess,
    onNotifyError,
}: {
    resellers: AdminResellerItem[];
    loading: boolean;
    onRefresh: () => void;
    onNotifySuccess: (msg: string) => void;
    onNotifyError: (msg: string) => void;
}) {
    const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
    const [search, setSearch] = useState('');
    const [noteMap, setNoteMap] = useState<Record<string, string>>({});
    const [busyUuid, setBusyUuid] = useState<string | null>(null);
    const [lastWaAction, setLastWaAction] = useState<{ name: string; url: string; action: string } | null>(null);

    // Sales & proofs drawer
    const [inspectReseller, setInspectReseller] = useState<AdminResellerItem | null>(null);
    const [txList, setTxList] = useState<ResellerTx[]>([]);
    const [txLoading, setTxLoading] = useState(false);
    const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
    const [brokenAvatars, setBrokenAvatars] = useState<Record<string, boolean>>({});

    const filtered = resellers.filter(r => {
        if (filter === 'pending' && r.status !== 'pending') return false;
        if (filter === 'approved' && r.status !== 'approved') return false;
        if (filter === 'rejected' && r.status !== 'rejected' && r.status !== 'suspended') return false;
        if (search.trim()) {
            const q = search.trim().toLowerCase();
            return (
                r.fullName.toLowerCase().includes(q) ||
                r.email.toLowerCase().includes(q) ||
                r.whatsappNumber.includes(q)
            );
        }
        return true;
    });

    const handleReview = async (r: AdminResellerItem, action: 'approve' | 'reject' | 'suspend') => {
        setBusyUuid(r.uuid);
        try {
            const res = await fetch('/api/admin/resellers/review', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    uuid: r.uuid,
                    action,
                    adminNote: (noteMap[r.uuid] || '').trim(),
                }),
            });
            const data = await res.json();
            if (res.ok && data.success) {
                onNotifySuccess(`Reseller ${r.fullName} marked as ${action.toUpperCase()}.`);
                if (data.waUrl) {
                    setLastWaAction({ name: r.fullName, url: data.waUrl, action });
                    window.open(data.waUrl, '_blank', 'noopener,noreferrer');
                }
                onRefresh();
            } else {
                onNotifyError(data?.error || 'Failed to review reseller.');
            }
        } catch {
            onNotifyError('Network error while reviewing reseller.');
        } finally {
            setBusyUuid(null);
        }
    };

    const handleOpenSales = async (r: AdminResellerItem) => {
        setInspectReseller(r);
        setTxList([]);
        setTxLoading(true);
        try {
            const res = await fetch(`/api/admin/resellers/${encodeURIComponent(r.uuid)}/transactions`, { cache: 'no-store' });
            const data = await res.json();
            if (res.ok) setTxList(Array.isArray(data.transactions) ? data.transactions : []);
        } finally {
            setTxLoading(false);
        }
    };

    return (
        <section className="space-y-4">
            {/* Fallback Direct WhatsApp Banner */}
            {lastWaAction && (
                <div className="px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-emerald-200">
                        Status updated for <strong>{lastWaAction.name}</strong> ({lastWaAction.action}). Forward notification on WhatsApp:
                    </span>
                    <div className="flex items-center gap-2">
                        <a
                            href={lastWaAction.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold inline-flex items-center gap-1.5"
                        >
                            <MessageCircle size={13} /> Open WhatsApp
                        </a>
                        <button type="button" onClick={() => setLastWaAction(null)} className="text-emerald-300 hover:text-white cursor-pointer">
                            <X size={14} />
                        </button>
                    </div>
                </div>
            )}

            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                    {[
                        { id: 'all' as const, label: `All (${resellers.length})` },
                        { id: 'pending' as const, label: `Pending (${resellers.filter(r => r.status === 'pending').length})` },
                        { id: 'approved' as const, label: `Approved (${resellers.filter(r => r.status === 'approved').length})` },
                        { id: 'rejected' as const, label: 'Other' },
                    ].map(tab => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setFilter(tab.id)}
                            className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-semibold border shrink-0 cursor-pointer transition-colors ${
                                filter === tab.id
                                    ? 'bg-orange-500/15 text-orange-300 border-orange-500/40'
                                    : 'bg-[#111114] text-zinc-400 border-zinc-800 hover:text-zinc-200'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="flex items-center gap-2">
                    <div className="relative flex-1 sm:w-56">
                        <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search reseller..."
                            className="w-full h-8 pl-8 pr-3 rounded-lg bg-[#111114] border border-zinc-800 focus:border-zinc-600 text-xs text-zinc-100 placeholder:text-zinc-600 outline-none"
                        />
                    </div>
                    <button
                        type="button"
                        onClick={onRefresh}
                        disabled={loading}
                        className="h-8 w-8 rounded-lg bg-[#111114] hover:bg-zinc-800 border border-zinc-800 flex items-center justify-center text-zinc-300 cursor-pointer disabled:opacity-50"
                        title="Refresh Resellers"
                    >
                        <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                    </button>
                </div>
            </div>

            {loading && resellers.length === 0 ? (
                <div className="py-20 text-center text-xs font-mono text-zinc-500">Loading resellers...</div>
            ) : filtered.length === 0 ? (
                <div className="py-20 text-center rounded-2xl bg-[#111114] border border-zinc-800/80 space-y-2">
                    <Building2 size={24} className="mx-auto text-zinc-600" />
                    <p className="text-xs font-mono text-zinc-400">No reseller requests match this filter.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                    {filtered.map(r => (
                        <div key={r.uuid} className="rounded-2xl bg-[#111114] border border-zinc-800/90 p-4 space-y-3.5">
                            {/* Header */}
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                    <button
                                        type="button"
                                        onClick={() => r.avatarUrl && !brokenAvatars[r.uuid] && setLightboxUrl(r.avatarUrl)}
                                        className="relative w-12 h-12 rounded-xl overflow-hidden bg-zinc-900 border border-zinc-700 flex items-center justify-center shrink-0 cursor-pointer"
                                    >
                                        {r.avatarUrl && !brokenAvatars[r.uuid] ? (
                                            <img
                                                src={resolveResellerMediaUrl(r.avatarUrl)}
                                                alt={r.fullName}
                                                onError={() => setBrokenAvatars(prev => ({ ...prev, [r.uuid]: true }))}
                                                className="absolute inset-0 w-full h-full object-cover"
                                            />
                                        ) : (
                                            <Users size={18} className="text-zinc-500" />
                                        )}
                                    </button>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="text-sm font-bold text-zinc-100 truncate">{r.fullName}</span>
                                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase border ${
                                                r.status === 'approved'
                                                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                                    : r.status === 'pending'
                                                        ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                                        : r.status === 'suspended'
                                                            ? 'bg-orange-500/15 text-orange-300 border-orange-500/30'
                                                            : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                                            }`}>
                                                {r.status}
                                            </span>
                                        </div>
                                        <p className="text-[11px] font-mono text-zinc-400 truncate">{r.email}</p>
                                    </div>
                                </div>

                                <span className="px-2 py-0.5 rounded-md bg-purple-500/12 border border-purple-500/25 text-[9px] font-mono font-bold text-purple-300 uppercase shrink-0">
                                    {r.ownerPlan || 'ent'}
                                </span>
                            </div>

                            {/* Details */}
                            <div className="p-3 rounded-xl bg-[#09090b] border border-zinc-800/80 grid grid-cols-2 gap-2.5 text-[11px] font-mono">
                                <div>
                                    <span className="text-zinc-500 block text-[9px] uppercase">WhatsApp</span>
                                    <span className="text-emerald-300">+{r.whatsappNumber}</span>
                                </div>
                                <div>
                                    <span className="text-zinc-500 block text-[9px] uppercase">Members</span>
                                    <span className="text-orange-300 font-bold">{r.memberCount.toLocaleString()} ({r.platformType})</span>
                                </div>
                                <div className="col-span-2 truncate">
                                    <span className="text-zinc-500 block text-[9px] uppercase">Channel / Group</span>
                                    <a href={r.channelLink} target="_blank" rel="noopener noreferrer" className="text-sky-400 hover:underline inline-flex items-center gap-1 max-w-full truncate">
                                        <span className="truncate">{r.channelLink}</span>
                                        <ExternalLink size={10} className="shrink-0" />
                                    </a>
                                </div>
                                {r.pitch && (
                                    <div className="col-span-2 text-zinc-400 font-sans text-[11px] pt-1 border-t border-zinc-800/70">
                                        {r.pitch}
                                    </div>
                                )}
                            </div>

                            {/* Sales Stats Strip */}
                            <div className="grid grid-cols-3 gap-2 text-center font-mono text-[11px]">
                                <div className="py-1.5 rounded-lg bg-zinc-900/70 border border-zinc-800">
                                    <div className="font-bold text-zinc-100">{r.stats.activeClients}</div>
                                    <div className="text-[9px] text-zinc-500 uppercase">Active</div>
                                </div>
                                <div className="py-1.5 rounded-lg bg-zinc-900/70 border border-zinc-800">
                                    <div className="font-bold text-zinc-100">{r.stats.totalSales}</div>
                                    <div className="text-[9px] text-zinc-500 uppercase">Total Sales</div>
                                </div>
                                <div className="py-1.5 rounded-lg bg-zinc-900/70 border border-zinc-800">
                                    <div className="font-bold text-amber-300">${r.stats.volumeUsd}</div>
                                    <div className="text-[9px] text-zinc-500 uppercase">Volume</div>
                                </div>
                            </div>

                            {/* Admin Note */}
                            <input
                                type="text"
                                value={noteMap[r.uuid] ?? r.adminNote ?? ''}
                                onChange={(e) => setNoteMap(prev => ({ ...prev, [r.uuid]: e.target.value }))}
                                placeholder="Optional admin note / reason (sent in WhatsApp msg)"
                                className="w-full h-8 px-3 rounded-lg bg-[#09090b] border border-zinc-800 focus:border-zinc-600 text-[11px] text-zinc-200 placeholder:text-zinc-600 outline-none"
                            />

                            {/* Actions */}
                            <div className="flex flex-wrap items-center gap-2">
                                {r.status !== 'approved' && (
                                    <button
                                        type="button"
                                        disabled={busyUuid === r.uuid}
                                        onClick={() => handleReview(r, 'approve')}
                                        className="flex-1 py-2 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                                    >
                                        <Check size={13} strokeWidth={3} /> Approve &amp; WA
                                    </button>
                                )}
                                {r.status === 'pending' && (
                                    <button
                                        type="button"
                                        disabled={busyUuid === r.uuid}
                                        onClick={() => handleReview(r, 'reject')}
                                        className="flex-1 py-2 px-3 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-300 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                                    >
                                        <Ban size={12} /> Deny &amp; WA
                                    </button>
                                )}
                                {r.status === 'approved' && (
                                    <button
                                        type="button"
                                        disabled={busyUuid === r.uuid}
                                        onClick={() => handleReview(r, 'suspend')}
                                        className="px-3 py-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-bold cursor-pointer disabled:opacity-50"
                                    >
                                        Suspend
                                    </button>
                                )}
                                {r.stats.totalSales > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => handleOpenSales(r)}
                                        className="px-3 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                                    >
                                        <Eye size={12} /> Sales ({r.stats.totalSales})
                                    </button>
                                )}
                                {r.lastWaUrl && (
                                    <a
                                        href={r.lastWaUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-2.5 py-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 text-emerald-300 text-xs flex items-center justify-center"
                                        title="Open WhatsApp Message"
                                    >
                                        <MessageCircle size={13} />
                                    </a>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Sales & Payment Proofs Drawer */}
            <AnimatePresence>
                {inspectReseller && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-stretch sm:justify-end"
                        onClick={() => setInspectReseller(null)}
                    >
                        <motion.div
                            initial={{ y: 30, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 30, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full sm:w-[460px] sm:h-full max-h-[90vh] sm:max-h-full bg-[#111114] border-t sm:border-t-0 sm:border-l border-zinc-800 rounded-t-2xl sm:rounded-none p-5 overflow-y-auto space-y-4"
                        >
                            <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-800">
                                <div>
                                    <h3 className="text-sm font-bold text-zinc-100">{inspectReseller.fullName} — Sales &amp; Proofs</h3>
                                    <p className="text-[11px] font-mono text-zinc-500">{inspectReseller.email}</p>
                                </div>
                                <button type="button" onClick={() => setInspectReseller(null)} className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center cursor-pointer">
                                    <X size={14} />
                                </button>
                            </div>

                            {txLoading ? (
                                <div className="py-12 text-center text-xs font-mono text-zinc-500">Loading proofs...</div>
                            ) : txList.length === 0 ? (
                                <div className="py-12 text-center text-xs font-mono text-zinc-500">No activations recorded yet.</div>
                            ) : (
                                <div className="space-y-3">
                                    {txList.map(tx => (
                                        <div key={tx.id} className="p-3.5 rounded-xl bg-[#09090b] border border-zinc-800 space-y-2.5">
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="min-w-0">
                                                    <div className="text-xs font-semibold text-zinc-100 truncate">{tx.customerEmail}</div>
                                                    <div className="text-[10px] font-mono text-zinc-500">
                                                        {new Date(tx.createdAt).toLocaleString()} · {tx.durationMonths}M
                                                    </div>
                                                </div>
                                                <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase border shrink-0 ${
                                                    tx.plan === 'enterprise'
                                                        ? 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                                                        : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                                }`}>
                                                    {tx.plan} ${tx.priceUsd}
                                                </span>
                                            </div>
                                            {tx.paymentNote && (
                                                <p className="text-[11px] font-mono text-zinc-400">Note: {tx.paymentNote}</p>
                                            )}
                                            <div className="flex items-center justify-between">
                                                <span className={`text-[10px] font-mono uppercase ${
                                                    tx.status === 'active' ? 'text-emerald-400' : 'text-rose-400'
                                                }`}>
                                                    {tx.status}
                                                </span>
                                                {tx.proofUrl && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setLightboxUrl(tx.proofUrl)}
                                                        className="px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-[10px] font-mono text-sky-300 inline-flex items-center gap-1 cursor-pointer"
                                                    >
                                                        <Eye size={11} /> View Screenshot
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Fullscreen Image Lightbox */}
            {lightboxUrl && (
                <div className="fixed inset-0 z-[950] bg-black/92 backdrop-blur-md flex flex-col p-4" onClick={() => setLightboxUrl(null)}>
                    <div className="flex justify-end pb-3">
                        <button type="button" onClick={() => setLightboxUrl(null)} className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-rose-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer">
                            <X size={14} /> Close
                        </button>
                    </div>
                    <div className="flex-1 flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
                        <img src={resolveResellerMediaUrl(lightboxUrl)} alt="Preview" className="max-w-full max-h-[82dvh] object-contain rounded-2xl border border-zinc-800" />
                    </div>
                </div>
            )}
        </section>
    );
}
