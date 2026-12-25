"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import {
    ArrowLeft, Cloud, ShieldCheck, Lock, CheckCircle2, AlertTriangle,
    Eye, EyeOff, Loader2, ExternalLink, Power, Trash2, RefreshCw,
    Crown, Server, ChevronDown
} from 'lucide-react';
import { SpynoxSpinner } from '@/components/ui/MotionPrimitives';

type ProviderId = 'cloudinary' | 'cloudflare_r2' | 'backblaze_b2' | 'supabase';

/* Authentic official brand vector logos for each BYOC cloud provider */
function ProviderLogo({ id, className = 'w-5 h-5' }: { id: ProviderId; className?: string }) {
    switch (id) {
        case 'cloudinary':
            return (
                <svg viewBox="0 0 24 24" fill="none" className={className} aria-label="Cloudinary">
                    <path
                        d="M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"
                        fill="#3448C5"
                    />
                    <path
                        d="M12 8.5l-3.2 3.2h2.1v3.8h2.2v-3.8h2.1L12 8.5z"
                        fill="#FFCC33"
                    />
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
    freeQuota: string;
    accent: string;
    borderActive: string;
    badgeBg: string;
    consoleUrl: string;
    steps: string[];
    fields: Array<{ key: string; label: string; placeholder: string; secret?: boolean }>;
}

const PROVIDERS: ProviderMeta[] = [
    {
        id: 'cloudinary',
        name: 'Cloudinary',
        freeQuota: '25 GB',
        accent: 'text-sky-400',
        borderActive: 'border-sky-500/60 bg-sky-500/12',
        badgeBg: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
        consoleUrl: 'https://console.cloudinary.com/settings/api-keys',
        steps: [
            'Open Cloudinary Settings → API Keys.',
            'Copy Cloud Name, API Key & API Secret.',
            'Test connection & activate.',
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
        freeQuota: '10 GB',
        accent: 'text-orange-400',
        borderActive: 'border-orange-500/60 bg-orange-500/12',
        badgeBg: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
        consoleUrl: 'https://dash.cloudflare.com/',
        steps: [
            'Create an R2 bucket & enable Public R2.dev URL.',
            'Create an Object Read & Write API Token.',
            'Paste Account ID, Bucket, URL & S3 keys.',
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
        freeQuota: '10 GB',
        accent: 'text-rose-400',
        borderActive: 'border-rose-500/60 bg-rose-500/12',
        badgeBg: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
        consoleUrl: 'https://secure.backblaze.com/b2_buckets.htm',
        steps: [
            'Create a Public B2 bucket & copy S3 Endpoint.',
            'Generate a Read/Write App Key for that bucket.',
            'Paste Endpoint, Bucket, keyID & App Key.',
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
        freeQuota: '1 GB',
        accent: 'text-emerald-400',
        borderActive: 'border-emerald-500/60 bg-emerald-500/12',
        badgeBg: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
        consoleUrl: 'https://supabase.com/dashboard',
        steps: [
            'Create a Public Storage bucket in Supabase.',
            'Generate S3 Access Keys in Storage Settings.',
            'Enter Project Ref, Region, Bucket & keys.',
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
        <div className="min-h-screen bg-[#131417] text-[#f1f3f5] font-sans pb-16">
            {/* Compact Topbar (High-Contrast Warm Charcoal) */}
            <header className="sticky top-0 z-40 bg-[#17181d]/95 backdrop-blur-md border-b border-white/[0.1]">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <Link
                            href="/"
                            className="w-9 h-9 rounded-xl bg-[#202229] border border-white/[0.12] hover:border-orange-500/40 flex items-center justify-center text-white/80 hover:text-white transition-colors shrink-0"
                            title="Dashboard"
                        >
                            <ArrowLeft size={16} />
                        </Link>
                        <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-xl bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-orange-400 shrink-0">
                                <Cloud size={16} />
                            </div>
                            <h1 className="font-display text-base sm:text-lg font-extrabold tracking-tight text-white truncate">
                                Custom Cloud
                            </h1>
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase bg-orange-500/15 text-orange-300 border border-orange-500/35 shrink-0">
                                BYOC
                            </span>
                        </div>
                    </div>

                    <Link
                        href="/plans"
                        className="px-3 py-1.5 rounded-xl bg-[#202229] hover:bg-[#282b34] border border-white/[0.12] text-xs font-mono font-bold text-white/85 hover:text-white flex items-center gap-1.5 shrink-0 transition-colors"
                    >
                        <Crown size={13} className="text-amber-400" />
                        <span>Plans</span>
                    </Link>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 space-y-5">
                {loading ? (
                    <div className="py-24 flex flex-col items-center justify-center gap-3">
                        <SpynoxSpinner size="lg" />
                    </div>
                ) : !canUseByoc ? (
                    /* Compact Lock Card */
                    <div className="rounded-3xl bg-[#0e1015] border border-amber-500/30 p-7 sm:p-10 text-center max-w-md mx-auto space-y-5 mt-6">
                        <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                            <Lock size={24} />
                        </div>
                        <div className="space-y-1.5">
                            <h2 className="font-display text-xl font-bold text-white">Premium Feature</h2>
                            <p className="text-xs text-white/50">
                                Connect Cloudinary, Cloudflare R2, Backblaze B2, or Supabase to store uploads in your own bucket.
                            </p>
                        </div>
                        <Link
                            href="/plans"
                            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-black font-mono font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:brightness-110 transition-all"
                        >
                            <Crown size={14} />
                            <span>Upgrade to Premium</span>
                        </Link>
                    </div>
                ) : (
                    <>
                        {/* Compact Status Strip */}
                        <div className={`rounded-2xl px-4 py-3.5 border flex items-center justify-between gap-3 flex-wrap ${
                            cloudStatus.configured && cloudStatus.enabled
                                ? 'bg-emerald-500/[0.06] border-emerald-500/30'
                                : 'bg-[#0e1015] border-white/[0.08]'
                        }`}>
                            <div className="flex items-center gap-3 min-w-0">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 ${
                                    cloudStatus.configured && cloudStatus.enabled
                                        ? 'bg-emerald-500/12 border-emerald-500/35'
                                        : 'bg-[#202229] border-white/10 text-white/55'
                                }`}>
                                    {cloudStatus.configured && cloudStatus.provider ? (
                                        <ProviderLogo id={cloudStatus.provider} className="w-5 h-5" />
                                    ) : (
                                        <Server size={17} />
                                    )}
                                </div>
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className="font-display text-sm font-bold text-white truncate">
                                            {cloudStatus.configured ? (configuredMeta?.name || cloudStatus.provider) : 'Spynox Vault'}
                                        </span>
                                        <span className={`px-2 py-0.5 rounded-md text-[9px] font-mono font-bold uppercase border ${
                                            cloudStatus.configured && cloudStatus.enabled
                                                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                                : 'bg-white/[0.05] text-white/45 border-white/10'
                                        }`}>
                                            {cloudStatus.configured ? (cloudStatus.enabled ? 'Active' : 'Paused') : 'Default'}
                                        </span>
                                    </div>
                                    <span className="text-[11px] font-mono text-white/40">
                                        {cloudStatus.configured ? `${cloudStatus.fileCount || 0} files synced` : 'No custom bucket connected'}
                                    </span>
                                </div>
                            </div>

                            {cloudStatus.configured && (
                                <div className="flex items-center gap-2 shrink-0">
                                    <button
                                        type="button"
                                        disabled={isToggling}
                                        onClick={handleToggle}
                                        className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-mono font-bold text-white/80 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                                    >
                                        {isToggling ? <Loader2 size={12} className="animate-spin" /> : <Power size={12} />}
                                        <span>{cloudStatus.enabled ? 'Pause' : 'Enable'}</span>
                                    </button>
                                    <button
                                        type="button"
                                        disabled={isDeleting}
                                        onClick={handleDisconnect}
                                        className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-300 cursor-pointer disabled:opacity-50"
                                        title="Disconnect"
                                    >
                                        {isDeleting ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Provider Selector: 2x2 compact on Mobile, 4-col strip on Desktop */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
                            {PROVIDERS.map((p) => {
                                const selected = selectedProvider === p.id;
                                const isSaved = cloudStatus.configured && cloudStatus.provider === p.id;
                                return (
                                    <button
                                        key={p.id}
                                        type="button"
                                        onClick={() => handleSelectProvider(p.id)}
                                        className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                                            selected
                                                ? p.borderActive
                                                : 'bg-[#1a1c22] border-white/[0.09] hover:border-white/20 hover:bg-[#1f2128]'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <div className="w-10 h-10 rounded-xl bg-[#111216] border border-white/10 flex items-center justify-center shrink-0 shadow-inner">
                                                <ProviderLogo id={p.id} className="w-5 h-5" />
                                            </div>
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-1">
                                                    <span className="font-display text-xs sm:text-sm font-bold text-white truncate">{p.name}</span>
                                                    {isSaved && <CheckCircle2 size={12} className="text-emerald-400 shrink-0" />}
                                                </div>
                                                <span className={`inline-block mt-0.5 text-[10px] font-mono font-bold ${p.accent}`}>
                                                    {p.freeQuota} Free
                                                </span>
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Workspace Grid: Stacked on Mobile (collapsible steps), 2-Column on Desktop */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                            {/* Credentials Form */}
                            <form
                                onSubmit={handleSave}
                                className="lg:col-span-7 rounded-3xl bg-[#1a1c22] border border-white/[0.09] p-5 sm:p-6 space-y-4"
                            >
                                <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-8 h-8 rounded-lg bg-[#111216] border border-white/10 flex items-center justify-center shrink-0">
                                            <ProviderLogo id={activeMeta.id} className="w-4 h-4" />
                                        </div>
                                        <h2 className="font-display text-sm sm:text-base font-bold text-white">
                                            {activeMeta.name} Credentials
                                        </h2>
                                    </div>
                                    <a
                                        href={activeMeta.consoleUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-[10px] font-mono font-bold text-white/75 flex items-center gap-1"
                                    >
                                        <span>Console</span>
                                        <ExternalLink size={10} />
                                    </a>
                                </div>

                                <div className="space-y-3">
                                    {activeMeta.fields.map((field) => {
                                        const isSecret = Boolean(field.secret);
                                        const visible = Boolean(showSecrets[field.key]);
                                        const hint = cloudStatus.provider === selectedProvider ? cloudStatus.secretHints?.[field.key] : undefined;
                                        return (
                                            <div key={field.key} className="space-y-1">
                                                <div className="flex items-center justify-between gap-2">
                                                    <label className="text-[11px] font-mono font-semibold text-white/65">
                                                        {field.label}
                                                    </label>
                                                    {hint && <span className="text-[10px] font-mono text-emerald-400/80">{hint}</span>}
                                                </div>
                                                <div className="relative">
                                                    <input
                                                        type={isSecret && !visible ? 'password' : 'text'}
                                                        value={formValues[field.key] || ''}
                                                        onChange={(e) => setFormValues(prev => ({ ...prev, [field.key]: e.target.value }))}
                                                        placeholder={field.placeholder}
                                                        autoComplete="off"
                                                        className="w-full bg-[#08090c] border border-white/10 focus:border-orange-500/60 rounded-xl px-3.5 py-2.5 pr-10 text-xs font-mono text-white placeholder-white/25 outline-none transition-colors"
                                                    />
                                                    {isSecret && (
                                                        <button
                                                            type="button"
                                                            onClick={() => setShowSecrets(prev => ({ ...prev, [field.key]: !prev[field.key] }))}
                                                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/35 hover:text-white/80 cursor-pointer"
                                                            tabIndex={-1}
                                                        >
                                                            {visible ? <EyeOff size={14} /> : <Eye size={14} />}
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {feedback && (
                                    <div className={`px-3.5 py-2.5 rounded-xl border flex items-center gap-2 text-xs ${
                                        feedback.type === 'ok'
                                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                                            : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                                    }`}>
                                        {feedback.type === 'ok'
                                            ? <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                                            : <AlertTriangle size={14} className="text-rose-400 shrink-0" />}
                                        <span className="truncate">{feedback.text}</span>
                                    </div>
                                )}

                                <div className="grid grid-cols-2 gap-2.5 pt-1">
                                    <button
                                        type="button"
                                        disabled={isTesting || isSaving}
                                        onClick={handleTest}
                                        className="py-2.5 px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/12 text-white font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                                    >
                                        {isTesting ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
                                        <span>{isTesting ? 'Testing' : 'Test'}</span>
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isTesting || isSaving}
                                        className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-black font-mono font-black text-xs uppercase tracking-wider hover:brightness-110 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                                    >
                                        {isSaving ? <Loader2 size={13} className="animate-spin" /> : <ShieldCheck size={13} />}
                                        <span>{isSaving ? 'Saving' : 'Activate'}</span>
                                    </button>
                                </div>

                                <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[10px] font-mono text-white/35">
                                    <span className="flex items-center gap-1.5">
                                        <ShieldCheck size={12} className="text-emerald-400" />
                                        AES-256-GCM Encrypted
                                    </span>
                                    <span>HTTPS Probe Verified</span>
                                </div>
                            </form>

                            {/* Setup Steps — Collapsible on Mobile, Always Open on Desktop */}
                            <div className="lg:col-span-5 rounded-3xl bg-[#0e1015] border border-white/[0.08] overflow-hidden">
                                <button
                                    type="button"
                                    onClick={() => setShowMobileGuide(v => !v)}
                                    className="w-full lg:pointer-events-none px-5 py-4 flex items-center justify-between border-b border-white/[0.06] cursor-pointer"
                                >
                                    <span className="font-display text-sm font-bold text-white">Quick Setup</span>
                                    <ChevronDown size={15} className={`lg:hidden text-white/45 transition-transform ${showMobileGuide ? 'rotate-180' : ''}`} />
                                </button>

                                <div className={`${showMobileGuide ? 'block' : 'hidden'} lg:block p-5 space-y-3.5`}>
                                    <ol className="space-y-3">
                                        {activeMeta.steps.map((step, i) => (
                                            <li key={i} className="flex items-center gap-3">
                                                <span className="w-6 h-6 rounded-lg bg-white/[0.05] border border-white/10 text-[11px] font-mono font-bold text-white/75 flex items-center justify-center shrink-0">
                                                    {i + 1}
                                                </span>
                                                <span className="text-xs text-white/65">{step}</span>
                                            </li>
                                        ))}
                                    </ol>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}
