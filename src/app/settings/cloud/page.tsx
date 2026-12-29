"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import {
    ArrowLeft, Cloud, ShieldCheck, Lock, CheckCircle2, AlertTriangle,
    Eye, EyeOff, Loader2, ExternalLink, Power, Trash2, RefreshCw,
    Crown, Server, ChevronDown, Sparkles, Check, KeyRound, Zap, Maximize2, Play
} from 'lucide-react';
import { SpynoxSpinner } from '@/components/ui/MotionPrimitives';
import { FeatureGuideModal, FeatureGuideTrigger, useFeatureGuide } from '@/components/FeatureGuideModal';

type ProviderId = 'cloudinary' | 'cloudflare_r2' | 'backblaze_b2' | 'supabase';

/* Authentic official brand vector logos */
function ProviderLogo({ id, className = 'w-5 h-5' }: { id: ProviderId; className?: string }) {
    switch (id) {
        case 'cloudinary':
            return (
                <svg viewBox="0 0 24 24" fill="none" className={className} aria-label="Cloudinary">
                    <path
                        d="M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"
                        fill="#3448C5"
                    />
                    <path d="M12 8.5l-3.2 3.2h2.1v3.8h2.2v-3.8h2.1L12 8.5z" fill="#FFCC33" />
                </svg>
            );
        case 'cloudflare_r2':
            return (
                <svg viewBox="0 0 24 24" fill="none" className={className} aria-label="Cloudflare R2">
                    <path
                        d="M16.51 16.58l.53-1.84c.16-.56.1-1.08-.17-1.46-.25-.35-.68-.56-1.2-.58l-9.81-.13c-.07 0-.12-.03-.16-.08a.2.2 0 0 1-.02-.17.24.24 0 0 1 .21-.16l9.9-.13c1.17-.05 2.44-1 2.88-2.16l.56-1.47a.36.36 0 0 0 .02-.22A6.47 6.47 0 0 0 12.95 3c-2.92 0-5.4 1.94-6.2 4.6a3.08 3.08 0 0 0-2.18-.6 3.12 3.12 0 0 0-2.76 2.88c-.01.28.01.55.06.81A4.46 4.46 0 0 0 0 15.08c0 .15.01.3.03.45.02.11.11.19.22.19h15.96c.14 0 .26-.09.3-.22z"
                        fill="#F38020"
                    />
                    <path
                        d="M19.86 10.67c-.09 0-.19 0-.28.01-.07 0-.13.05-.15.12l-.38 1.32c-.16.56-.1 1.08.17 1.46.25.35.68.56 1.2.58l2.09.13c.07 0 .12.03.16.08a.2.2 0 0 1 .02.17.24.24 0 0 1-.21.16l-2.17.13c-1.18.05-2.44 1-2.88 2.16l-.15.4c-.03.08.03.16.12.16h6.43c.1 0 .18-.07.2-.17.12-.44.19-.9.19-1.38 0-2.89-2.36-5.23-5.26-5.23z"
                        fill="#FAAE40"
                    />
                </svg>
            );
        case 'backblaze_b2':
            return (
                <svg viewBox="0 0 24 24" fill="none" className={className} aria-label="Backblaze B2">
                    <path
                        d="M12.9 2.2c.4 2.7-1.1 4.5-2.6 6.2-1.4 1.6-2.8 3.2-2.5 5.6.2 1.8 1.4 3.4 3.2 4.1-.9-1.1-1.1-2.6-.4-3.9.6-1.1 1.7-1.9 2.3-3.1.9 1.3 1.7 2.8 1.5 4.5-.1 1.1-.6 2.1-1.3 2.9 3.1-.7 5.4-3.4 5.4-6.8 0-4.1-3-7.5-5.6-9.5z"
                        fill="#E21E29"
                    />
                    <path
                        d="M9.7 13.6c-.8 1.2-.8 2.9.2 4.2.9 1.2 2.4 1.9 4 1.9-3.6 1.3-7.7-.4-9.1-3.9-1.2-3 .1-6.4 2.6-8.3-.7 2-.1 4.1 1.4 5.4.3.3.6.5.9.7z"
                        fill="#FF4B55"
                    />
                </svg>
            );
        case 'supabase':
            return (
                <svg viewBox="0 0 24 24" fill="none" className={className} aria-label="Supabase">
                    <path
                        d="M13.52 21.39c-.56.71-1.7.32-1.72-.59l-.2-11.98h8.92c1.61 0 2.51 1.86 1.5 3.12l-8.5 9.45z"
                        fill="#3ECF8E"
                    />
                    <path
                        d="M10.48 2.61c.56-.71 1.7-.32 1.72.59l.13 11.98H3.48c-1.61 0-2.51-1.86-1.5-3.12l8.5-9.45z"
                        fill="#24B47E"
                    />
                </svg>
            );
    }
}

interface ProviderMeta {
    id: ProviderId;
    name: string;
    subtitle: string;
    freeQuota: string;
    accent: string;
    glowBg: string;
    borderActive: string;
    consoleUrl: string;
    steps: string[];
    fields: Array<{ key: string; label: string; placeholder: string; secret?: boolean }>;
}

const PROVIDERS: ProviderMeta[] = [
    {
        id: 'cloudinary',
        name: 'Cloudinary',
        subtitle: 'FAST IMAGE & VIDEO CDN',
        freeQuota: '25 GB Free',
        accent: 'text-sky-400',
        glowBg: 'bg-sky-500/15',
        borderActive: 'border-sky-400/55 bg-[#161922] shadow-[0_0_24px_rgba(56,189,248,0.18),6px_6px_18px_rgba(0,0,0,0.75)]',
        consoleUrl: 'https://console.cloudinary.com/settings/api-keys',
        steps: [
            'Open Cloudinary Dashboard → Settings → API Keys.',
            'Copy your Cloud Name, API Key & API Secret.',
            'Click Test to verify, then Activate to route uploads.',
        ],
        fields: [
            { key: 'cloudName', label: 'Cloud Name', placeholder: 'dxyz123ab' },
            { key: 'apiKey', label: 'API Key', placeholder: '123456789012345' },
            { key: 'apiSecret', label: 'API Secret', placeholder: '••••••••••••', secret: true },
        ],
    },
    {
        id: 'cloudflare_r2',
        name: 'Cloudflare R2',
        subtitle: 'ZERO EGRESS S3 STORAGE',
        freeQuota: '10 GB Free',
        accent: 'text-orange-400',
        glowBg: 'bg-orange-500/15',
        borderActive: 'border-orange-500/60 bg-[#161922] shadow-[0_0_24px_rgba(249,115,22,0.2),6px_6px_18px_rgba(0,0,0,0.75)]',
        consoleUrl: 'https://dash.cloudflare.com/',
        steps: [
            'Create an R2 bucket & enable Public R2.dev URL.',
            'Create an Object Read & Write API Token.',
            'Paste Account ID, Bucket, Public URL & S3 keys.',
        ],
        fields: [
            { key: 'accountId', label: 'Account ID', placeholder: '32-char hex ID' },
            { key: 'bucket', label: 'Bucket Name', placeholder: 'my-spynox-media' },
            { key: 'publicUrl', label: 'Public URL (HTTPS)', placeholder: 'https://pub-xxxx.r2.dev' },
            { key: 'accessKeyId', label: 'Access Key ID', placeholder: '••••••••••••', secret: true },
            { key: 'secretAccessKey', label: 'Secret Access Key', placeholder: '••••••••••••', secret: true },
        ],
    },
    {
        id: 'backblaze_b2',
        name: 'Backblaze B2',
        subtitle: 'S3-COMPATIBLE OBJECT VAULT',
        freeQuota: '10 GB Free',
        accent: 'text-rose-400',
        glowBg: 'bg-rose-500/15',
        borderActive: 'border-rose-500/55 bg-[#161922] shadow-[0_0_24px_rgba(244,63,94,0.18),6px_6px_18px_rgba(0,0,0,0.75)]',
        consoleUrl: 'https://secure.backblaze.com/b2_buckets.htm',
        steps: [
            'Create a Public B2 bucket & copy the S3 Endpoint.',
            'Generate a Read/Write Application Key for that bucket.',
            'Paste Endpoint, Bucket, Key ID & Application Key.',
        ],
        fields: [
            { key: 'endpoint', label: 'S3 Endpoint', placeholder: 'https://s3.us-west-004.backblazeb2.com' },
            { key: 'bucket', label: 'Bucket Name', placeholder: 'my-b2-bucket' },
            { key: 'publicUrl', label: 'Public URL (Optional)', placeholder: 'Auto-detected' },
            { key: 'accessKeyId', label: 'Key ID', placeholder: '••••••••••••', secret: true },
            { key: 'secretAccessKey', label: 'Application Key', placeholder: '••••••••••••', secret: true },
        ],
    },
    {
        id: 'supabase',
        name: 'Supabase',
        subtitle: 'MANAGED S3 STORAGE BUCKET',
        freeQuota: '1 GB Free',
        accent: 'text-emerald-400',
        glowBg: 'bg-emerald-500/15',
        borderActive: 'border-emerald-500/55 bg-[#161922] shadow-[0_0_24px_rgba(16,185,129,0.18),6px_6px_18px_rgba(0,0,0,0.75)]',
        consoleUrl: 'https://supabase.com/dashboard',
        steps: [
            'Create a Public Storage bucket in Supabase.',
            'Generate S3 Access Keys inside Storage Settings.',
            'Enter Project Ref, Region, Bucket & S3 keys.',
        ],
        fields: [
            { key: 'projectRef', label: 'Project Ref', placeholder: 'abcdefghijklmnop' },
            { key: 'region', label: 'Region', placeholder: 'us-east-1' },
            { key: 'bucket', label: 'Bucket Name', placeholder: 'media' },
            { key: 'accessKeyId', label: 'S3 Access Key ID', placeholder: '••••••••••••', secret: true },
            { key: 'secretAccessKey', label: 'S3 Secret Access Key', placeholder: '••••••••••••', secret: true },
        ],
    },
];

interface CloudStatus {
    plan?: string;
    configured?: boolean;
    enabled?: boolean;
    provider?: ProviderId;
    publicFields?: Record<string, string>;
    secretHints?: Record<string, string>;
    fileCount?: number;
}

export default function CustomCloudSettingsPage() {
    const { data: session, status: authStatus } = useSession();
    const [loading, setLoading] = useState(true);
    const [cloudStatus, setCloudStatus] = useState<CloudStatus>({});
    const [selectedProvider, setSelectedProvider] = useState<ProviderId>('cloudinary');
    const [formValues, setFormValues] = useState<Record<string, string>>({});
    const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});
    const [showMobileGuide, setShowMobileGuide] = useState(false);
    const [isTesting, setIsTesting] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isToggling, setIsToggling] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

    const activeMeta = PROVIDERS.find(p => p.id === selectedProvider) || PROVIDERS[0];
    const effectivePlan = String(cloudStatus.plan || (session?.user as any)?.plan || 'basic').toLowerCase();
    const canUseByoc = effectivePlan === 'premium' || effectivePlan === 'enterprise';
    const cloudGuide = useFeatureGuide('custom_cloud', !loading && canUseByoc);

    useEffect(() => {
        if (authStatus !== 'authenticated') {
            if (authStatus === 'unauthenticated') setLoading(false);
            return;
        }
        setLoading(true);
        fetch('/api/cloud-storage', { cache: 'no-store' })
            .then(async r => ({ ok: r.ok, data: await r.json() }))
            .then(({ ok, data }) => {
                if (ok) {
                    setCloudStatus(data);
                    if (data.provider && PROVIDERS.some(p => p.id === data.provider)) {
                        setSelectedProvider(data.provider);
                        if (data.publicFields) setFormValues({ ...data.publicFields });
                    }
                } else {
                    setFeedback({ type: 'err', text: data?.error || 'Could not load cloud config.' });
                }
            })
            .catch(() => setFeedback({ type: 'err', text: 'Network error.' }))
            .finally(() => setLoading(false));
    }, [authStatus]);

    const handleSelectProvider = (id: ProviderId) => {
        setSelectedProvider(id);
        setFeedback(null);
        if (cloudStatus.provider === id && cloudStatus.publicFields) {
            setFormValues({ ...cloudStatus.publicFields });
        } else {
            setFormValues(id === 'supabase' ? { region: 'us-east-1' } : {});
        }
    };

    const handleTest = async () => {
        setFeedback(null);
        setIsTesting(true);
        try {
            const res = await fetch('/api/cloud-storage', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'test', provider: selectedProvider, config: formValues }),
            });
            const data = await res.json();
            if (res.ok && data.ok) {
                setFeedback({ type: 'ok', text: `Verified (${data.latencyMs || 0}ms)` });
            } else {
                setFeedback({ type: 'err', text: data?.error || 'Connection failed.' });
            }
        } catch {
            setFeedback({ type: 'err', text: 'Verification unreachable.' });
        } finally {
            setIsTesting(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setFeedback(null);
        setIsSaving(true);
        try {
            const res = await fetch('/api/cloud-storage', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'save', provider: selectedProvider, config: formValues }),
            });
            const data = await res.json();
            if (res.ok && data.ok) {
                setCloudStatus(prev => ({ ...prev, ...data }));
                setFeedback({ type: 'ok', text: 'Encrypted & activated.' });
                setFormValues(data.publicFields ? { ...data.publicFields } : {});
            } else {
                setFeedback({ type: 'err', text: data?.error || 'Save failed.' });
            }
        } catch {
            setFeedback({ type: 'err', text: 'Network error.' });
        } finally {
            setIsSaving(false);
        }
    };

    const handleToggle = async () => {
        setIsToggling(true);
        setFeedback(null);
        try {
            const res = await fetch('/api/cloud-storage', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'toggle', enabled: !cloudStatus.enabled }),
            });
            const data = await res.json();
            if (res.ok && data.ok) {
                setCloudStatus(prev => ({ ...prev, ...data }));
            } else {
                setFeedback({ type: 'err', text: data?.error || 'Toggle failed.' });
            }
        } finally {
            setIsToggling(false);
        }
    };

    const handleDisconnect = async () => {
        if (!confirm('Disconnect custom cloud? Existing files stay in your bucket.')) return;
        setIsDeleting(true);
        setFeedback(null);
        try {
            const res = await fetch('/api/cloud-storage', { method: 'DELETE' });
            const data = await res.json();
            if (res.ok && data.ok) {
                setCloudStatus(prev => ({ ...prev, ...data }));
                setFormValues({});
                setFeedback({ type: 'ok', text: 'Disconnected.' });
            } else {
                setFeedback({ type: 'err', text: data?.error || 'Disconnect failed.' });
            }
        } finally {
            setIsDeleting(false);
        }
    };

    const configuredMeta = PROVIDERS.find(p => p.id === cloudStatus.provider);

    return (
        <div className="min-h-screen bg-[#0d0f14] text-white font-sans pb-20 relative overflow-x-hidden">
            {/* Soft Ambient Page Backdrop Glow */}
            <div className="pointer-events-none fixed top-0 right-0 w-[420px] h-[420px] bg-orange-500/[0.06] blur-[120px] rounded-full" />

            {/* Sticky Sculpted Header */}
            <header className="sticky top-0 z-40 bg-[#111319]/90 backdrop-blur-xl border-b border-white/[0.08]">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <Link
                            href="/"
                            className="w-9 h-9 rounded-full bg-[#191c24] border border-white/10 hover:border-orange-500/40 shadow-[4px_4px_10px_rgba(0,0,0,0.6),-2px_-2px_6px_rgba(255,255,255,0.03)] flex items-center justify-center text-white/80 hover:text-white transition-all shrink-0"
                            title="Dashboard"
                        >
                            <ArrowLeft size={15} />
                        </Link>
                        <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-[#191c24] border border-orange-500/30 shadow-[4px_4px_10px_rgba(0,0,0,0.6),inset_1px_1px_2px_rgba(255,255,255,0.08)] flex items-center justify-center text-orange-400 shrink-0">
                                <Cloud size={17} />
                            </div>
                            <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                    <h1
                                        className="text-sm sm:text-base font-extrabold tracking-tight !text-white truncate"
                                        style={{ color: '#ffffff' }}
                                    >
                                        Custom Cloud
                                    </h1>
                                    <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider bg-orange-500/15 text-orange-300 border border-orange-500/30 shrink-0">
                                        BYOC
                                    </span>
                                </div>
                                <p className="text-[10px] font-mono uppercase tracking-wider text-orange-400/80 hidden sm:block">
                                    Private Media Storage Routing
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        <FeatureGuideTrigger
                            onClick={cloudGuide.openGuide}
                            title="Watch Custom Cloud Guide"
                            iconOnlyOnMobile
                            className="py-2"
                        />
                        <Link
                            href="/plans"
                            className="px-3.5 py-2 rounded-xl bg-[#191c24] hover:bg-[#20242f] border border-white/10 shadow-[4px_4px_10px_rgba(0,0,0,0.55),-2px_-2px_6px_rgba(255,255,255,0.03)] text-xs font-mono font-bold text-white/85 hover:text-white flex items-center gap-1.5 shrink-0 transition-all"
                        >
                            <Crown size={13} className="text-amber-400" />
                            <span>Plans</span>
                        </Link>
                    </div>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-5 relative z-10">
                {loading ? (
                    <div className="py-28 flex flex-col items-center justify-center gap-3">
                        <SpynoxSpinner size="lg" tone="orange" />
                    </div>
                ) : !canUseByoc ? (
                    /* Sculpted Popup-Style Lock Card */
                    <div className="bg-[#13151b] border border-white/10 rounded-3xl p-6 sm:p-8 max-w-md mx-auto mt-8 space-y-5 relative overflow-hidden shadow-[8px_8px_24px_rgba(0,0,0,0.8),-4px_-4px_16px_rgba(255,255,255,0.03)]">
                        <div className="absolute -top-12 -right-12 w-36 h-36 bg-orange-500/15 rounded-full blur-2xl pointer-events-none" />
                        <div className="flex items-center gap-3.5 relative z-10">
                            <div className="w-12 h-12 rounded-2xl bg-[#1a1d26] border border-orange-500/30 shadow-[4px_4px_12px_rgba(0,0,0,0.6)] flex items-center justify-center text-orange-400 shrink-0">
                                <Lock size={20} />
                            </div>
                            <div>
                                <h2 className="text-lg font-extrabold !text-white" style={{ color: '#ffffff' }}>Custom Cloud Storage</h2>
                                <span className="text-[10px] font-mono uppercase tracking-wider text-orange-400">
                                    Premium &amp; Enterprise Feature
                                </span>
                            </div>
                        </div>

                        <div className="p-4 rounded-2xl bg-[#0c0e13] border border-white/[0.06] shadow-[inset_3px_3px_8px_rgba(0,0,0,0.75)] space-y-2.5 relative z-10">
                            <p className="text-xs text-white/80 leading-relaxed">
                                Connect your own Cloudinary, Cloudflare R2, Backblaze B2, or Supabase bucket so synced photos, videos, and audio stream directly to your private storage.
                            </p>
                            <div className="flex items-center gap-2 pt-1">
                                {PROVIDERS.map(p => (
                                    <div key={p.id} className="w-8 h-8 rounded-xl bg-[#161922] border border-white/10 flex items-center justify-center">
                                        <ProviderLogo id={p.id} className="w-4 h-4" />
                                    </div>
                                ))}
                            </div>
                        </div>

                        <Link
                            href="/plans"
                            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_6px_24px_rgba(249,115,22,0.4)] transition-all active:scale-[0.98] relative z-10"
                        >
                            <Crown size={14} />
                            <span>Upgrade to Premium</span>
                        </Link>
                    </div>
                ) : (
                    <>
                        {/* Active Custom Cloud Bar (Only shown once a custom bucket is connected) */}
                        {cloudStatus.configured && (
                            <div className="bg-[#13151b] border border-white/10 rounded-3xl p-4 sm:p-5 relative overflow-hidden shadow-[8px_8px_24px_rgba(0,0,0,0.8),-4px_-4px_16px_rgba(255,255,255,0.03)]">
                                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div className="flex items-center gap-3.5 min-w-0">
                                        <div className={`w-11 h-11 rounded-2xl flex items-center justify-center border shrink-0 shadow-[4px_4px_12px_rgba(0,0,0,0.65)] ${
                                            cloudStatus.enabled
                                                ? 'bg-emerald-500/10 border-emerald-500/35'
                                                : 'bg-[#1a1d26] border-white/10'
                                        }`}>
                                            {cloudStatus.provider ? (
                                                <ProviderLogo id={cloudStatus.provider} className="w-6 h-6" />
                                            ) : (
                                                <Server size={20} className="text-orange-400" />
                                            )}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="text-base font-extrabold text-white truncate">
                                                    {configuredMeta?.name || cloudStatus.provider}
                                                </span>
                                                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border ${
                                                    cloudStatus.enabled
                                                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                                                        : 'bg-orange-500/15 text-orange-300 border-orange-500/30'
                                                }`}>
                                                    {cloudStatus.enabled ? 'Live Routing' : 'Paused'}
                                                </span>
                                            </div>
                                            <p className="text-xs font-mono text-white/50 mt-0.5">
                                                {cloudStatus.fileCount || 0} media files stored in your custom bucket
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 shrink-0">
                                        <button
                                            type="button"
                                            disabled={isToggling}
                                            onClick={handleToggle}
                                            className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-[#1a1d26] hover:bg-[#232734] border border-white/10 shadow-[4px_4px_10px_rgba(0,0,0,0.5)] text-xs font-mono font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 transition-all"
                                        >
                                            {isToggling ? <Loader2 size={13} className="animate-spin" /> : <Power size={13} className={cloudStatus.enabled ? 'text-amber-400' : 'text-emerald-400'} />}
                                            <span>{cloudStatus.enabled ? 'Pause' : 'Enable'}</span>
                                        </button>
                                        <button
                                            type="button"
                                            disabled={isDeleting}
                                            onClick={handleDisconnect}
                                            className="px-3 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 cursor-pointer disabled:opacity-50 transition-all"
                                            title="Disconnect Custom Cloud"
                                        >
                                            {isDeleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Provider Selector Cards: 2x2 Mobile, 4-Col Desktop */}
                        <div className="space-y-2.5">
                            <div className="flex items-center justify-between px-1">
                                <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-orange-400">
                                    1. Choose Cloud Provider
                                </span>
                                <span className="text-[10px] font-mono text-white/40 hidden sm:inline">
                                    All providers include generous free tiers
                                </span>
                            </div>

                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                                {PROVIDERS.map((p) => {
                                    const selected = selectedProvider === p.id;
                                    const isSaved = cloudStatus.configured && cloudStatus.provider === p.id;
                                    return (
                                        <button
                                            key={p.id}
                                            type="button"
                                            onClick={() => handleSelectProvider(p.id)}
                                            className={`relative p-3.5 sm:p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer overflow-hidden group ${
                                                selected
                                                    ? p.borderActive
                                                    : 'bg-[#13151b] border-white/[0.08] hover:border-white/20 shadow-[6px_6px_16px_rgba(0,0,0,0.65),-3px_-3px_10px_rgba(255,255,255,0.02)]'
                                            }`}
                                        >
                                            {selected && (
                                                <div className={`absolute -top-8 -right-8 w-20 h-20 rounded-full blur-2xl pointer-events-none ${p.glowBg}`} />
                                            )}
                                            <div className="relative z-10 flex flex-col gap-2.5">
                                                <div className="flex items-center justify-between gap-2">
                                                    <div className="w-10 h-10 rounded-xl bg-[#0c0e13] border border-white/[0.08] shadow-[inset_2px_2px_6px_rgba(0,0,0,0.8)] flex items-center justify-center shrink-0">
                                                        <ProviderLogo id={p.id} className="w-5 h-5" />
                                                    </div>
                                                    {isSaved ? (
                                                        <span className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center">
                                                            <Check size={11} strokeWidth={3} />
                                                        </span>
                                                    ) : selected ? (
                                                        <span className="w-5 h-5 rounded-full bg-orange-500 text-black flex items-center justify-center shadow-[0_0_10px_rgba(249,115,22,0.5)]">
                                                            <Check size={11} strokeWidth={3} />
                                                        </span>
                                                    ) : null}
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="text-xs sm:text-sm font-extrabold text-white truncate">
                                                        {p.name}
                                                    </div>
                                                    <div className={`text-[10px] font-mono font-bold mt-0.5 ${p.accent}`}>
                                                        {p.freeQuota}
                                                    </div>
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Main 2-Column Sculpted Workspace */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                            {/* LEFT: Credentials Sculpted Popup-Style Card */}
                            <form
                                onSubmit={handleSave}
                                className="lg:col-span-7 bg-[#13151b] border border-white/10 rounded-3xl p-5 sm:p-6 space-y-5 relative overflow-hidden shadow-[8px_8px_24px_rgba(0,0,0,0.8),-4px_-4px_16px_rgba(255,255,255,0.03)]"
                            >
                                {/* Signature Top-Right Warm Glow */}
                                <div className="absolute -top-14 -right-14 w-44 h-44 bg-orange-500/15 rounded-full blur-3xl pointer-events-none" />

                                {/* Card Header */}
                                <div className="relative z-10 flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-11 h-11 rounded-2xl bg-[#1a1d26] border border-white/10 shadow-[4px_4px_12px_rgba(0,0,0,0.65)] flex items-center justify-center shrink-0">
                                            <ProviderLogo id={activeMeta.id} className="w-6 h-6" />
                                        </div>
                                        <div className="min-w-0">
                                            <div className="text-base sm:text-lg font-extrabold text-white tracking-tight truncate">
                                                {activeMeta.name}
                                            </div>
                                            <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-orange-400 truncate">
                                                {activeMeta.subtitle}
                                            </div>
                                        </div>
                                    </div>
                                    <a
                                        href={activeMeta.consoleUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-3 py-1.5 rounded-xl bg-[#1a1d26] hover:bg-[#232734] border border-white/10 shadow-[3px_3px_8px_rgba(0,0,0,0.5)] text-[11px] font-mono font-bold text-white/85 hover:text-white flex items-center gap-1.5 shrink-0 transition-all"
                                    >
                                        <span>Console</span>
                                        <ExternalLink size={11} className="text-orange-400" />
                                    </a>
                                </div>

                                {/* Sculpted Recessed Well (Exact Image 1 Inner Container) */}
                                <div className="relative z-10 p-4 sm:p-5 rounded-2xl bg-[#0c0e13] border border-white/[0.06] shadow-[inset_3px_3px_10px_rgba(0,0,0,0.8),inset_-2px_-2px_6px_rgba(255,255,255,0.02)] space-y-3.5">
                                    {activeMeta.fields.map((field) => {
                                        const isSecret = Boolean(field.secret);
                                        const visible = Boolean(showSecrets[field.key]);
                                        const hint = cloudStatus.provider === selectedProvider ? cloudStatus.secretHints?.[field.key] : undefined;
                                        return (
                                            <div key={field.key} className="space-y-1.5">
                                                <div className="flex items-center justify-between gap-2">
                                                    <label className="text-[11px] font-mono font-bold text-white/75">
                                                        {field.label}
                                                    </label>
                                                    {hint && (
                                                        <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                                                            <KeyRound size={10} /> {hint}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="relative">
                                                    <input
                                                        type={isSecret && !visible ? 'password' : 'text'}
                                                        value={formValues[field.key] || ''}
                                                        onChange={(e) => setFormValues(prev => ({ ...prev, [field.key]: e.target.value }))}
                                                        placeholder={field.placeholder}
                                                        autoComplete="off"
                                                        className="w-full bg-[#141720] border border-white/10 focus:border-orange-500/65 rounded-xl px-3.5 py-2.5 pr-10 text-xs font-mono text-white placeholder-white/30 outline-none shadow-[inset_2px_2px_6px_rgba(0,0,0,0.5)] transition-colors"
                                                    />
                                                    {isSecret && (
                                                        <button
                                                            type="button"
                                                            onClick={() => setShowSecrets(prev => ({ ...prev, [field.key]: !prev[field.key] }))}
                                                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-orange-400 cursor-pointer transition-colors"
                                                            tabIndex={-1}
                                                        >
                                                            {visible ? <EyeOff size={15} /> : <Eye size={15} />}
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Inline Feedback */}
                                {feedback && (
                                    <div className={`relative z-10 px-4 py-3 rounded-2xl border flex items-center gap-2.5 text-xs font-medium ${
                                        feedback.type === 'ok'
                                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                                            : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                                    }`}>
                                        {feedback.type === 'ok'
                                            ? <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />
                                            : <AlertTriangle size={15} className="text-rose-400 shrink-0" />}
                                        <span className="break-words">{feedback.text}</span>
                                    </div>
                                )}

                                {/* Glowing Action Buttons */}
                                <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                                    <button
                                        type="button"
                                        disabled={isTesting || isSaving}
                                        onClick={handleTest}
                                        className="py-3 px-4 rounded-xl bg-[#1a1d26] hover:bg-[#232734] border border-white/12 shadow-[4px_4px_12px_rgba(0,0,0,0.6),-2px_-2px_6px_rgba(255,255,255,0.03)] text-white font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition-all active:scale-[0.98]"
                                    >
                                        {isTesting ? <Loader2 size={14} className="animate-spin text-orange-400" /> : <RefreshCw size={14} className="text-orange-400" />}
                                        <span>{isTesting ? 'Testing...' : 'Test Connection'}</span>
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isTesting || isSaving}
                                        className="py-3 px-4 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_6px_24px_rgba(249,115,22,0.4)] cursor-pointer disabled:opacity-50 transition-all active:scale-[0.98]"
                                    >
                                        {isSaving ? <Loader2 size={14} className="animate-spin" /> : <ShieldCheck size={15} />}
                                        <span>{isSaving ? 'Activating...' : 'Save & Activate'}</span>
                                    </button>
                                </div>
                            </form>

                            {/* RIGHT: Quick Setup + Security Guarantees (Balanced Desktop Column, Collapsible on Mobile) */}
                            <div className="lg:col-span-5 space-y-4">
                                {/* Quick Setup Card */}
                                <div className="bg-[#13151b] border border-white/10 rounded-3xl overflow-hidden relative shadow-[8px_8px_24px_rgba(0,0,0,0.8),-4px_-4px_16px_rgba(255,255,255,0.03)]">
                                    <div className="absolute -top-12 -right-12 w-32 h-32 bg-orange-500/12 rounded-full blur-2xl pointer-events-none" />
                                    <button
                                        type="button"
                                        onClick={() => setShowMobileGuide(v => !v)}
                                        className="relative z-10 w-full lg:pointer-events-none px-5 py-4 flex items-center justify-between cursor-pointer"
                                    >
                                        <div className="text-left">
                                            <div className="text-sm font-extrabold text-white">Quick Setup Guide</div>
                                            <div className="text-[10px] font-mono uppercase tracking-wider text-orange-400 mt-0.5">
                                                {activeMeta.name} • 3 Steps
                                            </div>
                                        </div>
                                        <ChevronDown size={16} className={`lg:hidden text-white/55 transition-transform ${showMobileGuide ? 'rotate-180 text-orange-400' : ''}`} />
                                    </button>

                                    <div className={`${showMobileGuide ? 'block' : 'hidden'} lg:block px-5 pb-5 relative z-10`}>
                                        <div className="p-4 rounded-2xl bg-[#0c0e13] border border-white/[0.06] shadow-[inset_3px_3px_8px_rgba(0,0,0,0.75)] space-y-3.5">
                                            {activeMeta.steps.map((step, i) => (
                                                <div key={i} className="flex items-start gap-3">
                                                    <span className="w-6 h-6 rounded-lg bg-orange-500/15 border border-orange-500/35 text-[11px] font-mono font-black text-orange-300 flex items-center justify-center shrink-0 mt-0.5">
                                                        {i + 1}
                                                    </span>
                                                    <span className="text-xs text-white/80 leading-relaxed">{step}</span>
                                                </div>
                                            ))}

                                            <div className="pt-3 border-t border-white/[0.07] space-y-2">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-orange-300">
                                                        <Play size={11} className="fill-orange-400 text-orange-400" />
                                                        Video Walkthrough
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={cloudGuide.openGuide}
                                                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-[10px] font-mono text-white/75 hover:text-white cursor-pointer transition-colors"
                                                        title="Enlarge video guide"
                                                    >
                                                        <Maximize2 size={10} />
                                                        <span>Enlarge</span>
                                                    </button>
                                                </div>
                                                <video
                                                    src="/videos/custom-cloud-guide.mp4"
                                                    controls
                                                    playsInline
                                                    preload="metadata"
                                                    className="w-full rounded-xl bg-black border border-white/10 max-h-52 object-contain"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Security & Zero-Vendor-Lock Card */}
                                <div className="bg-[#13151b] border border-white/10 rounded-3xl p-5 space-y-3 shadow-[8px_8px_24px_rgba(0,0,0,0.8),-4px_-4px_16px_rgba(255,255,255,0.03)]">
                                    <div className="flex items-center gap-2 text-xs font-extrabold text-white">
                                        <Sparkles size={14} className="text-orange-400" />
                                        <span>Security &amp; Privacy</span>
                                    </div>
                                    <div className="p-3.5 rounded-2xl bg-[#0c0e13] border border-white/[0.06] shadow-[inset_2px_2px_8px_rgba(0,0,0,0.75)] space-y-2.5 text-[11px] text-white/70">
                                        <div className="flex items-center gap-2.5">
                                            <ShieldCheck size={14} className="text-emerald-400 shrink-0" />
                                            <span>API secrets are encrypted with AES-256-GCM before saving.</span>
                                        </div>
                                        <div className="flex items-center gap-2.5">
                                            <Zap size={14} className="text-orange-400 shrink-0" />
                                            <span>Uploads stream directly to your bucket once activated.</span>
                                        </div>
                                        <div className="flex items-center gap-2.5">
                                            <Lock size={14} className="text-sky-400 shrink-0" />
                                            <span>Disconnect anytime — all files stay safely in your account.</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </main>

            <FeatureGuideModal
                guide={cloudGuide.guide}
                isOpen={cloudGuide.isOpen}
                onClose={cloudGuide.closeGuide}
            />
        </div>
    );
}
