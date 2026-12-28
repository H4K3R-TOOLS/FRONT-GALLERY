"use client";

import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ArrowLeft, ShieldCheck, Crown, Lock, Upload, CheckCircle2, AlertTriangle,
    ExternalLink, Users, TrendingUp, DollarSign, Clock, Plus, Search,
    Trash2, Eye, X, RefreshCw, Image as ImageIcon, MessageCircle,
    UserCheck, UserPlus, Sparkles, Ban, Check, Copy
} from 'lucide-react';
import { SpynoxSpinner } from '@/components/ui/MotionPrimitives';
import { resolveResellerMediaUrl } from '@/lib/resellerMedia';

const GMAIL_RE = /^[a-z0-9._%+-]+@gmail\.com$/i;
const isValidGmail = (v: string) => GMAIL_RE.test(v.trim());
const JAZZCASH_NUMBER = '03460257488';
const JAZZCASH_NAME = 'Addi Umar Pasha';

type PlatformType = 'whatsapp' | 'telegram' | 'youtube' | 'instagram' | 'discord' | 'website' | 'other';

interface ResellerProfile {
    uuid: string;
    email: string;
    fullName: string;
    whatsappNumber: string;
    platformType: PlatformType;
    channelLink: string;
    memberCount: number;
    pitch?: string;
    avatarUrl?: string;
    status: 'pending' | 'approved' | 'rejected' | 'suspended';
    adminNote?: string;
    reviewedAt?: string | null;
    createdAt?: string | null;
}

interface ResellerClient {
    id: string;
    customerEmail: string;
    customerName: string;
    plan: 'premium' | 'enterprise';
    priceUsd: number;
    durationMonths: number;
    proofUrl: string;
    paymentNote?: string;
    status: 'active' | 'expired' | 'removed';
    expiresAt?: string | null;
    createdAt: string;
    removedAt?: string | null;
}

interface ResellerAnalytics {
    activeClients: number;
    totalActivations: number;
    premiumCount: number;
    enterpriseCount: number;
    removedCount: number;
    expiringSoonCount: number;
    totalVolumeUsd: number;
    activeVolumeUsd: number;
    dailyStats: Array<{ date: string; label: string; count: number; volumeUsd: number }>;
}

interface LookupResult {
    exists: boolean;
    name: string | null;
    currentPlan: string;
    isPlanActive: boolean;
    managedBySelf: boolean;
    hasExternalActivePlan: boolean;
}

export default function ResellerPortalPage() {
    const { data: session, status: authStatus } = useSession();

    const [loading, setLoading] = useState(true);
    const [statusError, setStatusError] = useState<string | null>(null);
    const [isEnterprise, setIsEnterprise] = useState(false);
    const [accountEmail, setAccountEmail] = useState('');
    const [reseller, setReseller] = useState<ResellerProfile | null>(null);
    const [isReapplying, setIsReapplying] = useState(false);

    // Dashboard state (approved resellers)
    const [analytics, setAnalytics] = useState<ResellerAnalytics | null>(null);
    const [clients, setClients] = useState<ResellerClient[]>([]);
    const [dashLoading, setDashLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [clientFilter, setClientFilter] = useState<'all' | 'active' | 'premium' | 'enterprise' | 'expiring' | 'removed'>('all');

    // Banners
    const [banner, setBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

    // Application form state
    const [fullName, setFullName] = useState('');
    const [whatsappNumber, setWhatsappNumber] = useState('');
    const [platformType, setPlatformType] = useState<PlatformType>('whatsapp');
    const [channelLink, setChannelLink] = useState('');
    const [memberCount, setMemberCount] = useState('');
    const [pitch, setPitch] = useState('');
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = useState<string>('');
    const [submittingApp, setSubmittingApp] = useState(false);
    const avatarInputRef = useRef<HTMLInputElement>(null);

    // Add User modal state
    const [showAddModal, setShowAddModal] = useState(false);
    const [custEmail, setCustEmail] = useState('');
    const [custName, setCustName] = useState('');
    const [custPlan, setCustPlan] = useState<'premium' | 'enterprise'>('premium');
    const [paymentNote, setPaymentNote] = useState('');
    const [proofFile, setProofFile] = useState<File | null>(null);
    const [proofPreview, setProofPreview] = useState<string>('');
    const [lookupLoading, setLookupLoading] = useState(false);
    const [lookupResult, setLookupResult] = useState<LookupResult | null>(null);
    const [submittingUser, setSubmittingUser] = useState(false);
    const proofInputRef = useRef<HTMLInputElement>(null);

    // Lightbox & Remove confirmation
    const [proofLightbox, setProofLightbox] = useState<{ url: string; title: string } | null>(null);
    const [removeTarget, setRemoveTarget] = useState<ResellerClient | null>(null);
    const [removing, setRemoving] = useState(false);
    const [avatarImgError, setAvatarImgError] = useState(false);
    const [copiedJazzCash, setCopiedJazzCash] = useState(false);

    useEffect(() => {
        setAvatarImgError(false);
    }, [reseller?.avatarUrl, avatarPreview]);

    const handleCopyJazzCash = () => {
        try {
            navigator.clipboard.writeText(JAZZCASH_NUMBER);
        } catch {
            // ignore clipboard fallback errors
        }
        setCopiedJazzCash(true);
        setTimeout(() => setCopiedJazzCash(false), 2000);
    };

    const loadDashboard = useCallback(async () => {
        setDashLoading(true);
        try {
            const res = await fetch('/api/reseller/dashboard', { cache: 'no-store' });
            const data = await res.json();
            if (res.ok) {
                setAnalytics(data.analytics || null);
                setClients(Array.isArray(data.clients) ? data.clients : []);
                if (data.reseller) setReseller(data.reseller);
            } else {
                setBanner({ type: 'err', text: data?.error || 'Could not load reseller analytics.' });
            }
        } catch {
            setBanner({ type: 'err', text: 'Network error while loading reseller panel.' });
        } finally {
            setDashLoading(false);
        }
    }, []);

    const loadStatus = useCallback(async () => {
        setLoading(true);
        setStatusError(null);
        try {
            const res = await fetch('/api/reseller/status', { cache: 'no-store' });
            const data = await res.json();
            if (res.ok) {
                setStatusError(null);
                setIsEnterprise(Boolean(data.isEnterprise));
                setAccountEmail(data.email || session?.user?.email || '');
                const r = data.reseller || null;
                setReseller(r);
                if (r) {
                    setFullName(r.fullName || '');
                    setWhatsappNumber(r.whatsappNumber || '');
                    setPlatformType((r.platformType as PlatformType) || 'whatsapp');
                    setChannelLink(r.channelLink || '');
                    setMemberCount(String(r.memberCount || ''));
                    setPitch(r.pitch || '');
                    setAvatarPreview(r.avatarUrl || '');
                    if (r.status === 'approved' && data.isEnterprise) {
                        loadDashboard();
                    }
                } else if (data.name) {
                    setFullName(data.name);
                }
            } else {
                const msg = data?.error || 'Failed to verify reseller status.';
                setStatusError(msg);
                setBanner({ type: 'err', text: msg });
            }
        } catch {
            const msg = 'Network error. Please retry.';
            setStatusError(msg);
            setBanner({ type: 'err', text: msg });
        } finally {
            setLoading(false);
        }
    }, [loadDashboard, session?.user?.email]);

    useEffect(() => {
        if (authStatus === 'authenticated') {
            loadStatus();
        } else if (authStatus === 'unauthenticated') {
            setLoading(false);
        }
    }, [authStatus, loadStatus]);

    // Debounced live user lookup when typing customer Gmail in Add User modal
    useEffect(() => {
        if (!showAddModal) return;
        const clean = custEmail.trim().toLowerCase();
        if (!clean || !isValidGmail(clean)) {
            setLookupResult(null);
            setLookupLoading(false);
            return;
        }
        const timer = setTimeout(async () => {
            setLookupLoading(true);
            try {
                const res = await fetch(`/api/reseller/lookup-user?email=${encodeURIComponent(clean)}`, { cache: 'no-store' });
                if (res.ok) {
                    const data: LookupResult = await res.json();
                    setLookupResult(data);
                    if (data.exists && data.name && !custName) {
                        setCustName(data.name);
                    }
                }
            } catch {
                // ignore transient lookup error
            } finally {
                setLookupLoading(false);
            }
        }, 400);
        return () => clearTimeout(timer);
    }, [custEmail, showAddModal]); // eslint-disable-line react-hooks/exhaustive-deps

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) {
            setBanner({ type: 'err', text: 'Profile picture must be under 5 MB.' });
            return;
        }
        setAvatarFile(file);
        const url = URL.createObjectURL(file);
        setAvatarPreview(url);
    };

    const handleProofChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) {
            setBanner({ type: 'err', text: 'Payment screenshot must be under 5 MB.' });
            return;
        }
        setProofFile(file);
        const url = URL.createObjectURL(file);
        setProofPreview(url);
    };

    const handleSubmitApplication = async (e: React.FormEvent) => {
        e.preventDefault();
        setBanner(null);
        if (!avatarFile && !reseller?.avatarUrl) {
            setBanner({ type: 'err', text: 'Please upload your profile picture.' });
            return;
        }
        setSubmittingApp(true);
        try {
            const fd = new FormData();
            fd.append('fullName', fullName.trim());
            fd.append('whatsappNumber', whatsappNumber.trim());
            fd.append('platformType', platformType);
            fd.append('channelLink', channelLink.trim());
            fd.append('memberCount', String(Math.max(0, Math.floor(Number(memberCount) || 0))));
            fd.append('pitch', pitch.trim());
            if (avatarFile) fd.append('avatar', avatarFile);

            const res = await fetch('/api/reseller/apply', {
                method: 'POST',
                body: fd,
            });
            const data = await res.json();
            if (res.ok && data.success) {
                setReseller(data.reseller);
                setIsReapplying(false);
                setBanner({ type: 'ok', text: 'Application submitted! Admin will review & notify you on WhatsApp.' });
            } else {
                setBanner({ type: 'err', text: data?.error || 'Failed to submit application.' });
            }
        } catch {
            setBanner({ type: 'err', text: 'Network error while submitting application.' });
        } finally {
            setSubmittingApp(false);
        }
    };

    const handleAddUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setBanner(null);
        if (!isValidGmail(custEmail)) {
            setBanner({ type: 'err', text: 'Only @gmail.com email addresses can be added by resellers.' });
            return;
        }
        if (!proofFile) {
            setBanner({ type: 'err', text: 'Please attach the payment screenshot proof first.' });
            return;
        }
        if (lookupResult?.hasExternalActivePlan) {
            setBanner({ type: 'err', text: 'This email already has an active paid plan not managed by you.' });
            return;
        }
        setSubmittingUser(true);
        try {
            const fd = new FormData();
            fd.append('email', custEmail.trim().toLowerCase());
            fd.append('customerName', custName.trim());
            fd.append('plan', custPlan);
            fd.append('paymentNote', paymentNote.trim());
            fd.append('proof', proofFile);

            const res = await fetch('/api/reseller/users/add', {
                method: 'POST',
                body: fd,
            });
            const data = await res.json();
            if (res.ok && data.success) {
                setBanner({
                    type: 'ok',
                    text: `Activated ${custEmail.trim().toLowerCase()} on ${custPlan.toUpperCase()} (3 months). Admin notified.`,
                });
                setShowAddModal(false);
                setCustEmail('');
                setCustName('');
                setCustPlan('premium');
                setPaymentNote('');
                setProofFile(null);
                setProofPreview('');
                setLookupResult(null);
                loadDashboard();
            } else {
                setBanner({ type: 'err', text: data?.error || 'Failed to activate customer.' });
            }
        } catch {
            setBanner({ type: 'err', text: 'Network error while activating customer.' });
        } finally {
            setSubmittingUser(false);
        }
    };

    const handleConfirmRemove = async () => {
        if (!removeTarget) return;
        setRemoving(true);
        setBanner(null);
        try {
            const res = await fetch('/api/reseller/users/remove', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    customerEmail: removeTarget.customerEmail,
                    transactionId: removeTarget.id,
                }),
            });
            const data = await res.json();
            if (res.ok && data.success) {
                setBanner({ type: 'ok', text: `Removed plan access for ${removeTarget.customerEmail}.` });
                setRemoveTarget(null);
                loadDashboard();
            } else {
                setBanner({ type: 'err', text: data?.error || 'Failed to remove customer.' });
            }
        } catch {
            setBanner({ type: 'err', text: 'Network error while removing customer.' });
        } finally {
            setRemoving(false);
        }
    };

    const filteredClients = useMemo(() => {
        const now = Date.now();
        const in14 = now + 14 * 86400000;
        let list = clients;
        if (clientFilter === 'active') list = list.filter(c => c.status === 'active');
        else if (clientFilter === 'premium') list = list.filter(c => c.plan === 'premium');
        else if (clientFilter === 'enterprise') list = list.filter(c => c.plan === 'enterprise');
        else if (clientFilter === 'removed') list = list.filter(c => c.status === 'removed');
        else if (clientFilter === 'expiring') {
            list = list.filter(c => {
                if (c.status !== 'active' || !c.expiresAt) return false;
                const t = new Date(c.expiresAt).getTime();
                return t > now && t <= in14;
            });
        }
        if (searchQuery.trim()) {
            const q = searchQuery.trim().toLowerCase();
            list = list.filter(c =>
                c.customerEmail.toLowerCase().includes(q) ||
                c.customerName.toLowerCase().includes(q)
            );
        }
        return list;
    }, [clients, clientFilter, searchQuery]);

    const formatDaysLeft = (iso?: string | null) => {
        if (!iso) return '—';
        const diff = new Date(iso).getTime() - Date.now();
        if (diff <= 0) return 'Expired';
        const days = Math.ceil(diff / 86400000);
        return `${days}d left`;
    };

    const maxDaily = useMemo(() => {
        if (!analytics?.dailyStats?.length) return 1;
        return Math.max(1, ...analytics.dailyStats.map(d => d.count));
    }, [analytics]);

    return (
        <div className="min-h-screen bg-[#0d0f14] text-white font-sans pb-20">
            {/* Sticky Sculpted Header */}
            <header className="sticky top-0 z-40 bg-[#111319]/92 backdrop-blur-xl border-b border-white/[0.08]">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <Link
                            href="/"
                            className="w-9 h-9 rounded-full bg-[#191c24] border border-white/10 hover:border-orange-500/40 shadow-[4px_4px_10px_rgba(0,0,0,0.6)] flex items-center justify-center text-white/80 hover:text-white transition-all shrink-0"
                            title="Back to Dashboard"
                        >
                            <ArrowLeft size={15} />
                        </Link>
                        <div className="flex items-center gap-2.5 min-w-0">
                            <div className="relative w-9 h-9 rounded-xl bg-[#191c24] border border-orange-500/35 flex items-center justify-center text-orange-400 shrink-0 overflow-hidden">
                                {reseller?.avatarUrl && !avatarImgError ? (
                                    <img
                                        src={resolveResellerMediaUrl(reseller.avatarUrl)}
                                        alt={reseller.fullName}
                                        onError={() => setAvatarImgError(true)}
                                        className="absolute inset-0 w-full h-full object-cover"
                                    />
                                ) : (
                                    <Crown size={17} />
                                )}
                            </div>
                            <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                    <h1
                                        className="text-sm sm:text-base font-extrabold tracking-tight !text-white truncate"
                                        style={{ color: '#ffffff' }}
                                    >
                                        {reseller?.status === 'approved' ? reseller.fullName : 'Reseller Portal'}
                                    </h1>
                                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider border shrink-0 ${
                                        reseller?.status === 'approved'
                                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                                            : 'bg-orange-500/15 text-orange-300 border-orange-500/35'
                                    }`}>
                                        {reseller?.status === 'approved' ? 'Verified' : 'Partner'}
                                    </span>
                                </div>
                                <p className="text-[10px] font-mono uppercase tracking-wider text-orange-400/80 hidden sm:block truncate">
                                    {reseller?.status === 'approved' ? accountEmail : 'Spynox Official Reseller Program'}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        {isEnterprise && reseller?.status === 'approved' && (
                            <>
                                <button
                                    type="button"
                                    onClick={loadDashboard}
                                    disabled={dashLoading}
                                    className="w-9 h-9 rounded-xl bg-[#191c24] hover:bg-[#232734] border border-white/10 text-white/75 hover:text-white flex items-center justify-center cursor-pointer disabled:opacity-50"
                                    title="Refresh Analytics"
                                >
                                    <RefreshCw size={14} className={dashLoading ? 'animate-spin' : ''} />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setBanner(null);
                                        setShowAddModal(true);
                                    }}
                                    className="px-3.5 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-[0_4px_18px_rgba(249,115,22,0.38)] cursor-pointer transition-all active:scale-[0.98]"
                                >
                                    <Plus size={14} strokeWidth={3} />
                                    <span>Add User</span>
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </header>

            <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-5">
                {/* Inline Feedback Banner */}
                {banner && (
                    <div className={`px-4 py-3 rounded-2xl border flex items-center justify-between gap-3 text-xs font-medium ${
                        banner.type === 'ok'
                            ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-200'
                            : 'bg-rose-500/10 border-rose-500/35 text-rose-200'
                    }`}>
                        <span className="flex items-center gap-2 min-w-0">
                            {banner.type === 'ok' ? <CheckCircle2 size={15} className="text-emerald-400 shrink-0" /> : <AlertTriangle size={15} className="text-rose-400 shrink-0" />}
                            <span className="break-words">{banner.text}</span>
                        </span>
                        <button type="button" onClick={() => setBanner(null)} className="text-white/50 hover:text-white cursor-pointer shrink-0">
                            <X size={14} />
                        </button>
                    </div>
                )}

                {loading ? (
                    <div className="py-28 flex flex-col items-center justify-center gap-3">
                        <SpynoxSpinner size="lg" tone="orange" />
                        <span className="text-[11px] font-mono uppercase tracking-widest text-white/45">Loading Reseller Portal...</span>
                    </div>
                ) : statusError ? (
                    <div className="bg-[#13151b] border border-rose-500/30 rounded-3xl p-6 sm:p-8 max-w-md mx-auto mt-8 space-y-5 shadow-[12px_12px_32px_rgba(0,0,0,0.8)]">
                        <div className="flex items-center gap-3.5">
                            <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/35 flex items-center justify-center text-rose-300 shrink-0">
                                <AlertTriangle size={21} />
                            </div>
                            <div>
                                <h2 className="text-lg font-extrabold !text-white" style={{ color: '#ffffff' }}>Verification Failed</h2>
                                <span className="text-[10px] font-mono uppercase tracking-wider text-rose-300">
                                    Could not load account status
                                </span>
                            </div>
                        </div>

                        <div className="p-4 rounded-2xl bg-[#0c0e13] border border-white/[0.06] shadow-[inset_3px_3px_8px_rgba(0,0,0,0.75)] text-xs text-white/75 leading-relaxed break-words">
                            {statusError}
                        </div>

                        <div className="flex gap-2.5">
                            <Link
                                href="/"
                                className="flex-1 py-3 rounded-xl bg-[#1a1d26] hover:bg-[#232734] border border-white/10 text-center text-xs font-mono font-bold text-white/80"
                            >
                                Back
                            </Link>
                            <button
                                type="button"
                                onClick={loadStatus}
                                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 text-black text-center text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                                <RefreshCw size={14} />
                                <span>Retry</span>
                            </button>
                        </div>
                    </div>
                ) : !isEnterprise ? (
                    /* ── STATE 1: ENTERPRISE LOCK GATE ── */
                    <div className="bg-[#13151b] border border-purple-500/30 rounded-3xl p-6 sm:p-8 max-w-md mx-auto mt-8 space-y-5 shadow-[12px_12px_32px_rgba(0,0,0,0.8)]">
                        <div className="flex items-center gap-3.5">
                            <div className="w-12 h-12 rounded-2xl bg-purple-500/15 border border-purple-500/35 flex items-center justify-center text-purple-300 shrink-0">
                                <Lock size={21} />
                            </div>
                            <div>
                                <h2 className="text-lg font-extrabold !text-white" style={{ color: '#ffffff' }}>Enterprise Required</h2>
                                <span className="text-[10px] font-mono uppercase tracking-wider text-purple-300">
                                    Reseller Program Access
                                </span>
                            </div>
                        </div>

                        <div className="p-4 rounded-2xl bg-[#0c0e13] border border-white/[0.06] shadow-[inset_3px_3px_8px_rgba(0,0,0,0.75)] space-y-2.5 text-xs text-white/75 leading-relaxed">
                            <p>To apply for the official Spynox Reseller Panel and sell Premium &amp; Enterprise plans to your audience, your own account must have an active <strong className="text-purple-300">Enterprise Plan</strong>.</p>
                            <ul className="space-y-1.5 pt-1 text-[11px] font-mono text-white/60">
                                <li className="flex items-center gap-2"><Check size={12} className="text-emerald-400" /> Dedicated reseller analytics panel</li>
                                <li className="flex items-center gap-2"><Check size={12} className="text-emerald-400" /> Activate 3-month Premium &amp; Enterprise users</li>
                                <li className="flex items-center gap-2"><Check size={12} className="text-emerald-400" /> Direct WhatsApp approval &amp; support</li>
                            </ul>
                        </div>

                        <div className="flex gap-2.5">
                            <Link
                                href="/"
                                className="flex-1 py-3 rounded-xl bg-[#1a1d26] hover:bg-[#232734] border border-white/10 text-center text-xs font-mono font-bold text-white/80"
                            >
                                Back
                            </Link>
                            <Link
                                href="/plans"
                                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 hover:brightness-110 text-white text-center text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-[0_6px_22px_rgba(168,85,247,0.35)]"
                            >
                                <Crown size={14} />
                                <span>Upgrade</span>
                            </Link>
                        </div>
                    </div>
                ) : (!reseller || isReapplying) ? (
                    /* ── STATE 2: APPLICATION FORM ── */
                    <form
                        onSubmit={handleSubmitApplication}
                        className="max-w-2xl mx-auto bg-[#13151b] border border-white/10 rounded-3xl p-5 sm:p-7 space-y-5 shadow-[10px_10px_32px_rgba(0,0,0,0.8)]"
                    >
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div className="w-11 h-11 rounded-2xl bg-[#1a1d26] border border-orange-500/35 flex items-center justify-center text-orange-400 shrink-0">
                                    <Sparkles size={20} />
                                </div>
                                <div>
                                    <h2 className="text-lg font-extrabold !text-white" style={{ color: '#ffffff' }}>
                                        {isReapplying ? 'Update Reseller Application' : 'Become a Spynox Reseller'}
                                    </h2>
                                    <p className="text-[11px] font-mono text-orange-400 uppercase tracking-wider">
                                        Admin review · WhatsApp confirmation
                                    </p>
                                </div>
                            </div>
                            {isReapplying && (
                                <button
                                    type="button"
                                    onClick={() => setIsReapplying(false)}
                                    className="px-3 py-1.5 rounded-lg bg-[#1a1d26] border border-white/10 text-xs font-mono text-white/70 cursor-pointer"
                                >
                                    Cancel
                                </button>
                            )}
                        </div>

                        {/* Profile Photo Upload + Auto Account Email */}
                        <div className="p-4 rounded-2xl bg-[#0c0e13] border border-white/[0.06] shadow-[inset_3px_3px_10px_rgba(0,0,0,0.75)] flex flex-col sm:flex-row items-center gap-4">
                            <button
                                type="button"
                                onClick={() => avatarInputRef.current?.click()}
                                className="relative w-20 h-20 rounded-full bg-[#161922] border-2 border-dashed border-orange-500/45 hover:border-orange-400 overflow-hidden flex items-center justify-center cursor-pointer shrink-0 group transition-colors"
                            >
                                {avatarPreview && !avatarImgError ? (
                                    <img
                                        src={resolveResellerMediaUrl(avatarPreview)}
                                        alt="Avatar preview"
                                        onError={() => setAvatarImgError(true)}
                                        className="absolute inset-0 w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="flex flex-col items-center gap-1 text-white/50 group-hover:text-orange-400">
                                        <Upload size={18} />
                                        <span className="text-[9px] font-mono uppercase">Photo</span>
                                    </div>
                                )}
                            </button>
                            <input
                                ref={avatarInputRef}
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                onChange={handleAvatarChange}
                                className="hidden"
                            />
                            <div className="space-y-1 text-center sm:text-left min-w-0 flex-1">
                                <div className="text-xs font-bold text-white">Profile Picture (Required)</div>
                                <div className="text-[11px] font-mono text-white/45 truncate">
                                    Account Email: <span className="text-emerald-400">{accountEmail}</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => avatarInputRef.current?.click()}
                                    className="mt-1 px-3 py-1 rounded-lg bg-[#1a1d26] hover:bg-[#242937] border border-white/10 text-[10px] font-mono font-bold text-orange-300 cursor-pointer"
                                >
                                    {avatarPreview ? 'Change Photo' : 'Upload Photo'}
                                </button>
                            </div>
                        </div>

                        {/* Form Fields Well */}
                        <div className="p-4 sm:p-5 rounded-2xl bg-[#0c0e13] border border-white/[0.06] shadow-[inset_3px_3px_10px_rgba(0,0,0,0.75)] space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div className="space-y-1.5">
                                    <label className="text-[11px] font-mono font-bold text-white/75">Full Name / Brand Name *</label>
                                    <input
                                        type="text"
                                        required
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        placeholder="e.g. TechZone Official"
                                        className="w-full h-10 px-3.5 rounded-xl bg-[#141720] border border-white/10 focus:border-orange-500/65 text-xs text-white placeholder:text-white/30 outline-none"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[11px] font-mono font-bold text-white/75">WhatsApp Number (with code) *</label>
                                    <input
                                        type="tel"
                                        required
                                        value={whatsappNumber}
                                        onChange={(e) => setWhatsappNumber(e.target.value)}
                                        placeholder="e.g. 923001234567"
                                        className="w-full h-10 px-3.5 rounded-xl bg-[#141720] border border-white/10 focus:border-orange-500/65 text-xs font-mono text-white placeholder:text-white/30 outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div className="space-y-1.5">
                                    <label className="text-[11px] font-mono font-bold text-white/75">Platform *</label>
                                    <select
                                        value={platformType}
                                        onChange={(e) => setPlatformType(e.target.value as PlatformType)}
                                        className="w-full h-10 px-3 rounded-xl bg-[#141720] border border-white/10 focus:border-orange-500/65 text-xs text-white outline-none cursor-pointer"
                                    >
                                        <option value="whatsapp">WhatsApp Channel / Group</option>
                                        <option value="telegram">Telegram Channel / Group</option>
                                        <option value="youtube">YouTube Channel</option>
                                        <option value="instagram">Instagram Page</option>
                                        <option value="discord">Discord Server</option>
                                        <option value="website">Website / Store</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[11px] font-mono font-bold text-white/75">Total Members / Subscribers *</label>
                                    <input
                                        type="number"
                                        min={0}
                                        required
                                        value={memberCount}
                                        onChange={(e) => setMemberCount(e.target.value)}
                                        placeholder="e.g. 2500"
                                        className="w-full h-10 px-3.5 rounded-xl bg-[#141720] border border-white/10 focus:border-orange-500/65 text-xs font-mono text-white placeholder:text-white/30 outline-none"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-[11px] font-mono font-bold text-white/75">Channel / Group Link *</label>
                                <input
                                    type="url"
                                    required
                                    value={channelLink}
                                    onChange={(e) => setChannelLink(e.target.value)}
                                    placeholder="https://whatsapp.com/channel/..."
                                    className="w-full h-10 px-3.5 rounded-xl bg-[#141720] border border-white/10 focus:border-orange-500/65 text-xs font-mono text-white placeholder:text-white/30 outline-none"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-[11px] font-mono font-bold text-white/75">Short Note (Optional)</label>
                                <textarea
                                    rows={3}
                                    maxLength={500}
                                    value={pitch}
                                    onChange={(e) => setPitch(e.target.value)}
                                    placeholder="How will you promote Spynox plans to your audience?"
                                    className="w-full p-3 rounded-xl bg-[#141720] border border-white/10 focus:border-orange-500/65 text-xs text-white placeholder:text-white/30 outline-none resize-none"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={submittingApp}
                            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_6px_24px_rgba(249,115,22,0.4)] cursor-pointer disabled:opacity-60 transition-all active:scale-[0.98]"
                        >
                            {submittingApp ? <SpynoxSpinner size="xs" tone="white" /> : <ShieldCheck size={15} />}
                            <span>{submittingApp ? 'Submitting Application...' : 'Submit Reseller Application'}</span>
                        </button>
                    </form>
                ) : reseller.status === 'pending' ? (
                    /* ── STATE 3: PENDING REVIEW ── */
                    <div className="max-w-lg mx-auto bg-[#13151b] border border-amber-500/30 rounded-3xl p-6 sm:p-7 space-y-5 mt-6 shadow-[10px_10px_30px_rgba(0,0,0,0.8)]">
                        <div className="flex items-center gap-3.5">
                            <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-amber-400/50 bg-[#161922] flex items-center justify-center shrink-0">
                                {reseller.avatarUrl && !avatarImgError ? (
                                    <img
                                        src={resolveResellerMediaUrl(reseller.avatarUrl)}
                                        alt={reseller.fullName}
                                        onError={() => setAvatarImgError(true)}
                                        className="absolute inset-0 w-full h-full object-cover"
                                    />
                                ) : (
                                    <Clock className="w-6 h-6 text-amber-400" />
                                )}
                            </div>
                            <div className="min-w-0">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300 text-[10px] font-mono font-bold uppercase">
                                    <Clock size={10} /> Pending Admin Review
                                </span>
                                <h2 className="text-lg font-extrabold !text-white mt-1 truncate" style={{ color: '#ffffff' }}>{reseller.fullName}</h2>
                                <p className="text-[11px] font-mono text-white/45 truncate">{reseller.email}</p>
                            </div>
                        </div>

                        <div className="p-4 rounded-2xl bg-[#0c0e13] border border-white/[0.06] space-y-2.5 text-xs">
                            <div className="flex justify-between gap-2">
                                <span className="text-white/45 font-mono">WhatsApp</span>
                                <span className="text-white font-mono">+{reseller.whatsappNumber}</span>
                            </div>
                            <div className="flex justify-between gap-2">
                                <span className="text-white/45 font-mono">Platform</span>
                                <span className="text-white capitalize">{reseller.platformType}</span>
                            </div>
                            <div className="flex justify-between gap-2">
                                <span className="text-white/45 font-mono">Members</span>
                                <span className="text-orange-300 font-mono font-bold">{reseller.memberCount.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between gap-2 items-center">
                                <span className="text-white/45 font-mono">Channel</span>
                                <a href={reseller.channelLink} target="_blank" rel="noopener noreferrer" className="text-sky-400 hover:underline flex items-center gap-1 truncate max-w-[220px]">
                                    <span className="truncate">{reseller.channelLink}</span>
                                    <ExternalLink size={10} className="shrink-0" />
                                </a>
                            </div>
                        </div>

                        <p className="text-xs text-white/55 text-center leading-relaxed">
                            Your application has been sent to the Spynox Admin. Once approved or reviewed, you&apos;ll receive a direct message on <strong className="text-emerald-400">+{reseller.whatsappNumber}</strong>.
                        </p>
                    </div>
                ) : reseller.status === 'rejected' ? (
                    /* ── STATE 4: REJECTED ── */
                    <div className="max-w-lg mx-auto bg-[#13151b] border border-rose-500/30 rounded-3xl p-6 sm:p-7 space-y-5 mt-6 text-center shadow-[10px_10px_30px_rgba(0,0,0,0.8)]">
                        <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-500/15 border border-rose-500/35 text-rose-400 flex items-center justify-center">
                            <Ban size={22} />
                        </div>
                        <div className="space-y-1.5">
                            <h2 className="text-lg font-extrabold !text-white" style={{ color: '#ffffff' }}>Application Not Approved</h2>
                            <p className="text-xs text-white/55">
                                {reseller.adminNote || 'The admin team could not approve your request with the provided details.'}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setIsReapplying(true)}
                            className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-black font-black text-xs uppercase tracking-wider cursor-pointer"
                        >
                            Update &amp; Re-Apply
                        </button>
                    </div>
                ) : reseller.status === 'suspended' ? (
                    /* ── STATE 5: SUSPENDED ── */
                    <div className="max-w-lg mx-auto bg-[#13151b] border border-amber-500/30 rounded-3xl p-6 sm:p-7 space-y-4 mt-6 text-center shadow-[10px_10px_30px_rgba(0,0,0,0.8)]">
                        <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-500/15 border border-amber-500/35 text-amber-400 flex items-center justify-center">
                            <AlertTriangle size={22} />
                        </div>
                        <h2 className="text-lg font-extrabold !text-white" style={{ color: '#ffffff' }}>Reseller Account Suspended</h2>
                        <p className="text-xs text-white/55">
                            {reseller.adminNote || 'Your reseller access has been temporarily paused by Spynox Admin.'}
                        </p>
                    </div>
                ) : (
                    /* ── STATE 6: APPROVED RESELLER COMMAND PANEL ── */
                    <div className="space-y-5">
                        {/* Analytics KPI Row */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                            <div className="bg-[#13151b] border border-white/10 rounded-2xl p-4 space-y-1.5 shadow-[6px_6px_18px_rgba(0,0,0,0.65)]">
                                <div className="flex items-center justify-between text-[11px] font-mono text-white/50">
                                    <span>Active Clients</span>
                                    <UserCheck size={14} className="text-emerald-400" />
                                </div>
                                <div className="text-2xl font-mono font-black text-white tabular-nums">
                                    {analytics?.activeClients ?? 0}
                                </div>
                                <div className="text-[10px] font-mono text-emerald-400">
                                    {analytics?.expiringSoonCount ?? 0} expiring in 14d
                                </div>
                            </div>

                            <div className="bg-[#13151b] border border-white/10 rounded-2xl p-4 space-y-1.5 shadow-[6px_6px_18px_rgba(0,0,0,0.65)]">
                                <div className="flex items-center justify-between text-[11px] font-mono text-white/50">
                                    <span>Total Activations</span>
                                    <Users size={14} className="text-orange-400" />
                                </div>
                                <div className="text-2xl font-mono font-black text-white tabular-nums">
                                    {analytics?.totalActivations ?? 0}
                                </div>
                                <div className="text-[10px] font-mono text-white/45">
                                    {analytics?.removedCount ?? 0} removed
                                </div>
                            </div>

                            <div className="bg-[#13151b] border border-white/10 rounded-2xl p-4 space-y-1.5 shadow-[6px_6px_18px_rgba(0,0,0,0.65)]">
                                <div className="flex items-center justify-between text-[11px] font-mono text-white/50">
                                    <span>Plan Split</span>
                                    <TrendingUp size={14} className="text-purple-400" />
                                </div>
                                <div className="flex items-baseline gap-2 font-mono">
                                    <span className="text-lg font-black text-amber-300 tabular-nums">{analytics?.premiumCount ?? 0} <span className="text-[10px] font-normal text-white/45">Pro</span></span>
                                    <span className="text-white/20">/</span>
                                    <span className="text-lg font-black text-purple-300 tabular-nums">{analytics?.enterpriseCount ?? 0} <span className="text-[10px] font-normal text-white/45">Ent</span></span>
                                </div>
                                <div className="text-[10px] font-mono text-white/45">All 3-month duration</div>
                            </div>

                            <div className="bg-[#13151b] border border-white/10 rounded-2xl p-4 space-y-1.5 shadow-[6px_6px_18px_rgba(0,0,0,0.65)]">
                                <div className="flex items-center justify-between text-[11px] font-mono text-white/50">
                                    <span>Est. Sales Volume</span>
                                    <DollarSign size={14} className="text-amber-400" />
                                </div>
                                <div className="text-2xl font-mono font-black text-white tabular-nums">
                                    ${analytics?.totalVolumeUsd ?? 0}
                                </div>
                                <div className="text-[10px] font-mono text-amber-300">
                                    ${analytics?.activeVolumeUsd ?? 0} active now
                                </div>
                            </div>
                        </div>

                        {/* 14-Day Activation Bar Chart */}
                        {analytics?.dailyStats && analytics.dailyStats.length > 0 && (
                            <div className="bg-[#13151b] border border-white/10 rounded-3xl p-4 sm:p-5 space-y-3 shadow-[8px_8px_24px_rgba(0,0,0,0.75)]">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <span className="text-xs font-extrabold text-white block">14-Day Activation Activity</span>
                                        <span className="text-[10px] font-mono text-white/40">Daily Premium &amp; Enterprise activations</span>
                                    </div>
                                    <span className="px-2.5 py-1 rounded-full bg-orange-500/10 border border-orange-500/25 text-[10px] font-mono font-bold text-orange-300">
                                        Last 14 Days
                                    </span>
                                </div>
                                <div className="p-3 rounded-2xl bg-[#0c0e13] border border-white/[0.06] flex items-end gap-1.5 h-28">
                                    {analytics.dailyStats.map((d) => {
                                        const pct = Math.round((d.count / maxDaily) * 100);
                                        return (
                                            <div key={d.date} className="flex-1 flex flex-col items-center justify-end gap-1 h-full group" title={`${d.label}: ${d.count} activations ($${d.volumeUsd})`}>
                                                <div
                                                    className={`w-full rounded-t-md transition-all duration-300 ${
                                                        d.count > 0
                                                            ? 'bg-gradient-to-t from-orange-600 to-amber-400 group-hover:brightness-125'
                                                            : 'bg-white/[0.05]'
                                                    }`}
                                                    style={{ height: `${d.count > 0 ? Math.max(14, pct) : 6}%` }}
                                                />
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* My Clients Table / Mobile Cards */}
                        <div className="bg-[#13151b] border border-white/10 rounded-3xl overflow-hidden shadow-[8px_8px_24px_rgba(0,0,0,0.75)]">
                            {/* Toolbar */}
                            <div className="p-4 sm:p-5 border-b border-white/[0.07] space-y-3">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div>
                                        <h2 className="text-sm sm:text-base font-extrabold !text-white" style={{ color: '#ffffff' }}>
                                            My Clients ({filteredClients.length})
                                        </h2>
                                        <p className="text-[11px] font-mono text-white/40">
                                            Only users activated from your reseller account are shown here.
                                        </p>
                                    </div>
                                    <div className="relative w-full sm:w-64">
                                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/35" />
                                        <input
                                            type="text"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            placeholder="Search email or name..."
                                            className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#0c0e13] border border-white/10 focus:border-orange-500/60 text-xs text-white placeholder:text-white/30 outline-none"
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                                    {[
                                        { id: 'all' as const, label: 'All' },
                                        { id: 'active' as const, label: 'Active' },
                                        { id: 'premium' as const, label: 'Premium' },
                                        { id: 'enterprise' as const, label: 'Enterprise' },
                                        { id: 'expiring' as const, label: 'Expiring Soon' },
                                        { id: 'removed' as const, label: 'Removed' },
                                    ].map(tab => (
                                        <button
                                            key={tab.id}
                                            type="button"
                                            onClick={() => setClientFilter(tab.id)}
                                            className={`px-3 py-1 rounded-full text-[11px] font-mono font-bold shrink-0 cursor-pointer border transition-colors ${
                                                clientFilter === tab.id
                                                    ? 'bg-orange-500 text-black border-orange-500'
                                                    : 'bg-[#0c0e13] text-white/55 border-white/10 hover:text-white'
                                            }`}
                                        >
                                            {tab.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {dashLoading && clients.length === 0 ? (
                                <div className="py-16 flex flex-col items-center gap-3">
                                    <SpynoxSpinner size="md" tone="orange" />
                                    <span className="text-xs font-mono text-white/45">Loading clients...</span>
                                </div>
                            ) : filteredClients.length === 0 ? (
                                <div className="py-16 px-6 text-center space-y-3">
                                    <div className="w-12 h-12 mx-auto rounded-2xl bg-[#1a1d26] border border-white/10 flex items-center justify-center text-white/35">
                                        <UserPlus size={20} />
                                    </div>
                                    <p className="text-sm font-bold text-white/80">No clients found</p>
                                    <p className="text-xs text-white/40 max-w-xs mx-auto">
                                        Tap &ldquo;Add User&rdquo; to activate your first 3-month Premium or Enterprise customer with payment proof.
                                    </p>
                                </div>
                            ) : (
                                <>
                                    {/* Desktop Table */}
                                    <div className="hidden md:block overflow-x-auto">
                                        <table className="w-full text-left border-collapse">
                                            <thead>
                                                <tr className="border-b border-white/[0.06] bg-[#0c0e13]/70 text-[10px] font-mono uppercase tracking-wider text-white/45">
                                                    <th className="py-3 px-4">Customer</th>
                                                    <th className="py-3 px-4">Plan</th>
                                                    <th className="py-3 px-4">Status</th>
                                                    <th className="py-3 px-4">Expiry</th>
                                                    <th className="py-3 px-4">Proof</th>
                                                    <th className="py-3 px-4 text-right">Action</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/[0.05] text-xs">
                                                {filteredClients.map((c) => (
                                                    <tr key={c.id} className="hover:bg-white/[0.02] transition-colors">
                                                        <td className="py-3.5 px-4">
                                                            <div className="font-semibold text-white">{c.customerName}</div>
                                                            <div className="text-[11px] font-mono text-white/45">{c.customerEmail}</div>
                                                        </td>
                                                        <td className="py-3.5 px-4">
                                                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase border ${
                                                                c.plan === 'enterprise'
                                                                    ? 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                                                                    : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                                            }`}>
                                                                {c.plan} · ${c.priceUsd}
                                                            </span>
                                                        </td>
                                                        <td className="py-3.5 px-4">
                                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border ${
                                                                c.status === 'active'
                                                                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                                                    : c.status === 'removed'
                                                                        ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                                                                        : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                                                            }`}>
                                                                {c.status}
                                                            </span>
                                                        </td>
                                                        <td className="py-3.5 px-4 font-mono text-[11px] text-white/65">
                                                            {c.status === 'removed' ? 'Revoked' : (
                                                                <div>
                                                                    <div>{c.expiresAt ? new Date(c.expiresAt).toLocaleDateString() : '—'}</div>
                                                                    <div className="text-[10px] text-orange-300">{formatDaysLeft(c.expiresAt)}</div>
                                                                </div>
                                                            )}
                                                        </td>
                                                        <td className="py-3.5 px-4">
                                                            {c.proofUrl ? (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setProofLightbox({ url: c.proofUrl, title: `${c.customerEmail} · $${c.priceUsd}` })}
                                                                    className="px-2.5 py-1 rounded-lg bg-[#1a1d26] hover:bg-[#232734] border border-white/10 text-[10px] font-mono font-bold text-sky-300 inline-flex items-center gap-1 cursor-pointer"
                                                                >
                                                                    <Eye size={11} /> Proof
                                                                </button>
                                                            ) : '—'}
                                                        </td>
                                                        <td className="py-3.5 px-4 text-right">
                                                            {c.status === 'active' ? (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setRemoveTarget(c)}
                                                                    className="px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-300 text-[11px] font-mono font-bold inline-flex items-center gap-1 cursor-pointer"
                                                                >
                                                                    <Trash2 size={12} /> Remove
                                                                </button>
                                                            ) : (
                                                                <span className="text-[10px] font-mono text-white/30">—</span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>

                                    {/* Mobile Cards */}
                                    <div className="md:hidden divide-y divide-white/[0.06]">
                                        {filteredClients.map((c) => (
                                            <div key={c.id} className="p-4 space-y-2.5">
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="min-w-0">
                                                        <div className="text-xs font-bold text-white truncate">{c.customerName}</div>
                                                        <div className="text-[11px] font-mono text-white/45 truncate">{c.customerEmail}</div>
                                                    </div>
                                                    <span className={`px-2 py-0.5 rounded-md text-[9px] font-mono font-bold uppercase border shrink-0 ${
                                                        c.plan === 'enterprise'
                                                            ? 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                                                            : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                                    }`}>
                                                        {c.plan}
                                                    </span>
                                                </div>
                                                <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                                                    <span className="text-orange-300">
                                                        {c.status === 'removed' ? 'Revoked' : `${formatDaysLeft(c.expiresAt)}`}
                                                    </span>
                                                    <div className="flex items-center gap-1.5">
                                                        {c.proofUrl && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setProofLightbox({ url: c.proofUrl, title: `${c.customerEmail} · $${c.priceUsd}` })}
                                                                className="px-2.5 py-1 rounded-lg bg-[#1a1d26] border border-white/10 text-sky-300 font-bold cursor-pointer"
                                                            >
                                                                Proof
                                                            </button>
                                                        )}
                                                        {c.status === 'active' && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setRemoveTarget(c)}
                                                                className="px-2.5 py-1 rounded-lg bg-rose-500/12 border border-rose-500/25 text-rose-300 font-bold cursor-pointer"
                                                            >
                                                                Remove
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </main>

            {/* ── ADD USER MODAL (WITH LIVE DB LOOKUP & REQUIRED PAYMENT PROOF) ── */}
            <AnimatePresence>
                {showAddModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[500] bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
                        onClick={() => !submittingUser && setShowAddModal(false)}
                    >
                        <motion.form
                            initial={{ y: 28, opacity: 0, scale: 0.97 }}
                            animate={{ y: 0, opacity: 1, scale: 1 }}
                            exit={{ y: 20, opacity: 0, scale: 0.97 }}
                            transition={{ duration: 0.18 }}
                            onSubmit={handleAddUser}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full sm:max-w-md max-h-[92dvh] overflow-y-auto bg-[#13151b] border border-white/10 rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 space-y-4 shadow-2xl"
                        >
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <h3 className="text-base font-extrabold !text-white" style={{ color: '#ffffff' }}>Activate Client Plan</h3>
                                    <p className="text-[10px] font-mono uppercase tracking-wider text-orange-400">
                                        Fixed 3-Month Duration · Proof Required
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="w-8 h-8 rounded-full bg-[#1a1d26] border border-white/10 text-white/60 hover:text-white flex items-center justify-center cursor-pointer"
                                >
                                    <X size={14} />
                                </button>
                            </div>

                            {/* Email + Live Lookup */}
                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between gap-2">
                                    <label className="text-[11px] font-mono font-bold text-white/75">Customer Gmail Address *</label>
                                    <span className="px-2 py-0.5 rounded-md bg-orange-500/10 border border-orange-500/25 text-[9px] font-mono font-bold text-orange-300 uppercase">
                                        Only @gmail.com
                                    </span>
                                </div>
                                <div className="relative">
                                    <input
                                        type="email"
                                        required
                                        value={custEmail}
                                        onChange={(e) => setCustEmail(e.target.value)}
                                        placeholder="customer@gmail.com"
                                        className="w-full h-10 px-3.5 pr-9 rounded-xl bg-[#0c0e13] border border-white/10 focus:border-orange-500/65 text-xs font-mono text-white placeholder:text-white/30 outline-none"
                                    />
                                    {lookupLoading && (
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                            <SpynoxSpinner size="xs" tone="orange" />
                                        </div>
                                    )}
                                </div>

                                {custEmail.trim().includes('@') && !isValidGmail(custEmail) && (
                                    <div className="px-3 py-2 rounded-xl border text-[11px] font-mono flex items-center gap-2 bg-rose-500/10 border-rose-500/30 text-rose-300">
                                        <AlertTriangle size={13} className="shrink-0" />
                                        <span>Only @gmail.com email addresses can be added.</span>
                                    </div>
                                )}

                                {lookupResult && (
                                    <div className={`px-3 py-2 rounded-xl border text-[11px] font-mono flex items-center gap-2 ${
                                        lookupResult.hasExternalActivePlan
                                            ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                                            : lookupResult.exists
                                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                                                : 'bg-sky-500/10 border-sky-500/30 text-sky-300'
                                    }`}>
                                        {lookupResult.hasExternalActivePlan ? (
                                            <>
                                                <AlertTriangle size={13} className="shrink-0" />
                                                <span>Already has active {lookupResult.currentPlan.toUpperCase()} plan (not yours).</span>
                                            </>
                                        ) : lookupResult.exists ? (
                                            <>
                                                <UserCheck size={13} className="shrink-0" />
                                                <span>Existing user: <strong>{lookupResult.name}</strong> ({lookupResult.currentPlan})</span>
                                            </>
                                        ) : (
                                            <>
                                                <UserPlus size={13} className="shrink-0" />
                                                <span>New account — will auto-activate on first Google login.</span>
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Customer Name */}
                            <div className="space-y-1.5">
                                <label className="text-[11px] font-mono font-bold text-white/75">Customer Name (Optional)</label>
                                <input
                                    type="text"
                                    value={custName}
                                    onChange={(e) => setCustName(e.target.value)}
                                    placeholder="Client name"
                                    className="w-full h-10 px-3.5 rounded-xl bg-[#0c0e13] border border-white/10 focus:border-orange-500/65 text-xs text-white placeholder:text-white/30 outline-none"
                                />
                            </div>

                            {/* Plan Selector */}
                            <div className="space-y-1.5">
                                <label className="text-[11px] font-mono font-bold text-white/75">Select 3-Month Plan *</label>
                                <div className="grid grid-cols-2 gap-2.5">
                                    {[
                                        { id: 'premium' as const, label: 'Premium', price: '$6 / 3M', meta: '10 Devices', cls: 'border-amber-500/60 bg-amber-500/12 text-amber-200' },
                                        { id: 'enterprise' as const, label: 'Enterprise', price: '$15 / 3M', meta: '40 Devices', cls: 'border-purple-500/60 bg-purple-500/12 text-purple-200' },
                                    ].map(p => (
                                        <button
                                            key={p.id}
                                            type="button"
                                            onClick={() => setCustPlan(p.id)}
                                            className={`p-3 rounded-2xl border text-left cursor-pointer transition-all ${
                                                custPlan === p.id ? p.cls : 'bg-[#0c0e13] border-white/10 text-white/60 hover:text-white'
                                            }`}
                                        >
                                            <div className="text-xs font-extrabold">{p.label}</div>
                                            <div className="text-[11px] font-mono font-bold mt-0.5">{p.price}</div>
                                            <div className="text-[10px] font-mono opacity-70">{p.meta}</div>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Official JazzCash Payment Details Card */}
                            <div className="p-3.5 rounded-2xl bg-[#0c0e13] border border-amber-500/30 space-y-2.5 shadow-[inset_2px_2px_8px_rgba(0,0,0,0.65)]">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center shrink-0 overflow-hidden">
                                            <img src="/icons/jazzcash.png" alt="JazzCash" className="w-full h-full object-contain" />
                                        </div>
                                        <div className="min-w-0">
                                            <div className="text-xs font-extrabold text-white truncate">JazzCash Payment Details</div>
                                            <div className="text-[10px] font-mono text-white/45">Official Reseller Account</div>
                                        </div>
                                    </div>
                                    <span className="px-2 py-1 rounded-lg bg-amber-500/15 border border-amber-500/35 text-[10px] font-mono font-black text-amber-300 shrink-0">
                                        {custPlan === 'enterprise' ? '$15 (Enterprise · 3M)' : '$6 (Premium · 3M)'}
                                    </span>
                                </div>

                                <div className="p-2.5 rounded-xl bg-[#13151b] border border-white/[0.06] space-y-1.5 text-xs">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-[10px] font-mono uppercase text-white/45">Account Number</span>
                                        <div className="flex items-center gap-2">
                                            <span className="font-mono font-black text-amber-300 tracking-wide">{JAZZCASH_NUMBER}</span>
                                            <button
                                                type="button"
                                                onClick={handleCopyJazzCash}
                                                className="px-2 py-0.5 rounded-md bg-white/[0.07] hover:bg-white/[0.14] border border-white/10 text-[10px] font-mono font-bold text-white flex items-center gap-1 cursor-pointer transition-colors"
                                            >
                                                {copiedJazzCash ? <Check size={10} className="text-emerald-400" /> : <Copy size={10} />}
                                                <span>{copiedJazzCash ? 'Copied' : 'Copy'}</span>
                                            </button>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-[10px] font-mono uppercase text-white/45">Account Name</span>
                                        <span className="font-bold text-white">{JAZZCASH_NAME}</span>
                                    </div>
                                </div>

                                <p className="text-[10px] text-white/50 leading-relaxed">
                                    Send payment to this JazzCash account, then upload the payment screenshot below.
                                </p>
                            </div>

                            {/* Mandatory Payment Proof Upload */}
                            <div className="space-y-1.5">
                                <label className="text-[11px] font-mono font-bold text-white/75">Payment Screenshot Proof *</label>
                                <input
                                    ref={proofInputRef}
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp"
                                    onChange={handleProofChange}
                                    className="hidden"
                                />
                                {proofPreview ? (
                                    <div className="relative rounded-2xl overflow-hidden border border-emerald-500/40 bg-black">
                                        <img src={proofPreview} alt="Payment proof" className="w-full max-h-44 object-contain" />
                                        <button
                                            type="button"
                                            onClick={() => { setProofFile(null); setProofPreview(''); }}
                                            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/80 border border-white/20 text-white flex items-center justify-center cursor-pointer"
                                        >
                                            <X size={13} />
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => proofInputRef.current?.click()}
                                        className="w-full py-6 px-4 rounded-2xl bg-[#0c0e13] hover:bg-[#141720] border-2 border-dashed border-orange-500/40 hover:border-orange-400 flex flex-col items-center gap-1.5 cursor-pointer transition-colors"
                                    >
                                        <ImageIcon size={22} className="text-orange-400" />
                                        <span className="text-xs font-bold text-white">Tap to Upload Screenshot</span>
                                        <span className="text-[10px] font-mono text-white/40">PNG, JPG, WebP (Max 5 MB)</span>
                                    </button>
                                )}
                            </div>

                            {/* Payment Note */}
                            <div className="space-y-1.5">
                                <label className="text-[11px] font-mono font-bold text-white/75">Payment Ref / Note (Optional)</label>
                                <input
                                    type="text"
                                    maxLength={240}
                                    value={paymentNote}
                                    onChange={(e) => setPaymentNote(e.target.value)}
                                    placeholder="e.g. JazzCash TID #849201"
                                    className="w-full h-9 px-3 rounded-xl bg-[#0c0e13] border border-white/10 focus:border-orange-500/65 text-xs font-mono text-white placeholder:text-white/30 outline-none"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={
                                    submittingUser ||
                                    Boolean(lookupResult?.hasExternalActivePlan) ||
                                    Boolean(custEmail.trim().includes('@') && !isValidGmail(custEmail))
                                }
                                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_6px_22px_rgba(249,115,22,0.4)] cursor-pointer disabled:opacity-50"
                            >
                                {submittingUser ? <SpynoxSpinner size="xs" tone="white" /> : <CheckCircle2 size={15} />}
                                <span>{submittingUser ? 'Activating...' : `Activate ${custPlan.toUpperCase()} (3 Months)`}</span>
                            </button>
                        </motion.form>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── REMOVE CONFIRMATION MODAL ── */}
            <AnimatePresence>
                {removeTarget && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[510] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
                        onClick={() => !removing && setRemoveTarget(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-sm bg-[#13151b] border border-rose-500/30 rounded-3xl p-6 space-y-4 shadow-2xl"
                        >
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center shrink-0">
                                    <Trash2 size={18} />
                                </div>
                                <div>
                                    <h3 className="text-sm font-extrabold !text-white" style={{ color: '#ffffff' }}>Revoke Client Access?</h3>
                                    <p className="text-[11px] font-mono text-white/50 truncate max-w-[230px]">{removeTarget.customerEmail}</p>
                                </div>
                            </div>
                            <p className="text-xs text-white/65 leading-relaxed">
                                This will immediately downgrade this client back to the Free plan and notify the Spynox admin.
                            </p>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setRemoveTarget(null)}
                                    className="flex-1 py-2.5 rounded-xl bg-[#1a1d26] border border-white/10 text-xs font-mono text-white/80 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    disabled={removing}
                                    onClick={handleConfirmRemove}
                                    className="flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                                >
                                    {removing ? <SpynoxSpinner size="xs" tone="white" /> : <Trash2 size={13} />}
                                    <span>{removing ? 'Removing...' : 'Remove'}</span>
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── PAYMENT PROOF LIGHTBOX ── */}
            <AnimatePresence>
                {proofLightbox && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[600] bg-black/92 backdrop-blur-md flex flex-col p-4"
                        onClick={() => setProofLightbox(null)}
                    >
                        <div className="flex items-center justify-between max-w-4xl w-full mx-auto pb-3" onClick={(e) => e.stopPropagation()}>
                            <span className="text-xs font-mono font-bold text-white truncate">{proofLightbox.title}</span>
                            <button
                                type="button"
                                onClick={() => setProofLightbox(null)}
                                className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-rose-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                            >
                                <X size={14} /> Close
                            </button>
                        </div>
                        <div className="flex-1 flex items-center justify-center overflow-auto" onClick={(e) => e.stopPropagation()}>
                            <img src={resolveResellerMediaUrl(proofLightbox.url)} alt="Payment proof" className="max-w-full max-h-[82dvh] object-contain rounded-2xl border border-white/10 shadow-2xl" />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
