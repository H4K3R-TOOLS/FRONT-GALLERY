"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { motion } from 'framer-motion';
import {
    ArrowLeft, Cloud, ShieldCheck, Lock, CheckCircle2, AlertTriangle,
    Eye, EyeOff, Loader2, ExternalLink, Power, Trash2, RefreshCw,
    Sparkles, Crown, Database, Server, HardDrive, Globe, type LucideIcon
} from 'lucide-react';
import { SpynoxSpinner } from '@/components/ui/MotionPrimitives';

type ProviderId = 'cloudinary' | 'cloudflare_r2' | 'backblaze_b2' | 'supabase';

interface ProviderMeta {
    id: ProviderId;
    name: string;
    freeQuota: string;
    tagline: string;
    accent: string;
    borderActive: string;
    badgeBg: string;
    consoleUrl: string;
    icon: LucideIcon;
    steps: string[];
    fields: Array<{
        key: string;
        label: string;
        placeholder: string;
        secret?: boolean;
        help?: string;
    }>;
}

const PROVIDERS: ProviderMeta[] = [
    {
        id: 'cloudinary',
        name: 'Cloudinary',
        freeQuota: '25 GB Free',
        tagline: 'Easiest setup — photos, videos & global CDN in 60 seconds',
        accent: 'text-sky-400',
        borderActive: 'border-sky-500/60 bg-sky-500/10',
        badgeBg: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
        consoleUrl: 'https://console.cloudinary.com/settings/api-keys',
        icon: Cloud,
        steps: [
            'Create a free Cloudinary account (no credit card required).',
            'Open Settings → API Keys in the Cloudinary Console.',
            'Copy your Cloud Name, API Key, and API Secret into the form below.',
        ],
        fields: [
            { key: 'cloudName', label: 'Cloud Name', placeholder: 'e.g. dxyz123ab' },
            { key: 'apiKey', label: 'API Key', placeholder: 'e.g. 123456789012345' },
            { key: 'apiSecret', label: 'API Secret', placeholder: 'Paste API Secret', secret: true },
        ],
    },
    {
        id: 'cloudflare_r2',
        name: 'Cloudflare R2',
        freeQuota: '10 GB Free',
        tagline: 'Zero egress fees — ultra-fast S3-compatible edge storage',
        accent: 'text-orange-400',
        borderActive: 'border-orange-500/60 bg-orange-500/10',
        badgeBg: 'bg-orange-500/15 text-orange-300 border-orange-500/35',
        consoleUrl: 'https://dash.cloudflare.com/',
        icon: Globe,
        steps: [
            'Open Cloudflare Dashboard → R2 Object Storage → Create a bucket.',
            'In bucket Settings → Public Access, enable R2.dev subdomain and copy its HTTPS URL.',
            'Go to Manage R2 API Tokens → Create Object Read & Write token and copy Account ID, Access Key ID & Secret.',
        ],
        fields: [
            { key: 'accountId', label: 'Account ID (32 hex chars)', placeholder: 'e.g. a1b2c3d4e5f6...' },
            { key: 'bucket', label: 'Bucket Name', placeholder: 'e.g. my-spynox-media' },
            { key: 'publicUrl', label: 'Public Bucket URL (HTTPS)', placeholder: 'https://pub-xxxx.r2.dev' },
            { key: 'accessKeyId', label: 'Access Key ID', placeholder: 'Paste R2 Access Key ID', secret: true },
            { key: 'secretAccessKey', label: 'Secret Access Key', placeholder: 'Paste R2 Secret Access Key', secret: true },
        ],
    },
    {
        id: 'backblaze_b2',
        name: 'Backblaze B2',
        freeQuota: '10 GB Free',
        tagline: 'Reliable S3-compatible object vault with generous free tier',
        accent: 'text-rose-400',
        borderActive: 'border-rose-500/60 bg-rose-500/10',
        badgeBg: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
        consoleUrl: 'https://secure.backblaze.com/b2_buckets.htm',
        icon: HardDrive,
        steps: [
            'Create a Public bucket in Backblaze B2 and note its S3 Endpoint (e.g. https://s3.us-west-004.backblazeb2.com).',
            'Open App Keys → Add a New Application Key scoped to that bucket (Read & Write).',
            'Paste your S3 Endpoint, Bucket Name, keyID, and applicationKey below.',
        ],
        fields: [
            { key: 'endpoint', label: 'S3 Endpoint (HTTPS)', placeholder: 'https://s3.us-west-004.backblazeb2.com' },
            { key: 'bucket', label: 'Bucket Name', placeholder: 'e.g. my-b2-bucket' },
            { key: 'publicUrl', label: 'Public URL (Optional)', placeholder: 'Auto-detected if left blank' },
            { key: 'accessKeyId', label: 'Application Key ID (keyID)', placeholder: 'Paste keyID', secret: true },
            { key: 'secretAccessKey', label: 'Application Key', placeholder: 'Paste applicationKey', secret: true },
        ],
    },
    {
        id: 'supabase',
        name: 'Supabase Storage',
        freeQuota: '1 GB Free',
        tagline: 'Clean developer storage with built-in S3 endpoint & CDN',
        accent: 'text-emerald-400',
        borderActive: 'border-emerald-500/60 bg-emerald-500/10',
        badgeBg: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
        consoleUrl: 'https://supabase.com/dashboard',
        icon: Database,
        steps: [
            'Create a free Supabase project and add a Public bucket under Storage.',
            'Go to Project Settings → Storage → S3 Access Keys → Generate New Access Key.',
            'Enter your Project Ref, Region (e.g. us-east-1), Bucket Name, and S3 keys.',
        ],
        fields: [
            { key: 'projectRef', label: 'Project Ref', placeholder: 'e.g. abcdefghijklmnop' },
            { key: 'region', label: 'Region', placeholder: 'e.g. us-east-1' },
            { key: 'bucket', label: 'Public Bucket Name', placeholder: 'e.g. media' },
            { key: 'accessKeyId', label: 'S3 Access Key ID', placeholder: 'Paste Access Key ID', secret: true },
            { key: 'secretAccessKey', label: 'S3 Secret Access Key', placeholder: 'Paste Secret Access Key', secret: true },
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
    verifiedAt?: string | null;
    updatedAt?: string | null;
    fileCount?: number;
}

export default function CustomCloudSettingsPage() {
    const { data: session, status: authStatus } = useSession();
    const [loading, setLoading] = useState(true);
    const [cloudStatus, setCloudStatus] = useState<CloudStatus>({});
    const [selectedProvider, setSelectedProvider] = useState<ProviderId>('cloudinary');
    const [formValues, setFormValues] = useState<Record<string, string>>({});
    const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});
    const [isTesting, setIsTesting] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isToggling, setIsToggling] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

    const activeMeta = PROVIDERS.find(p => p.id === selectedProvider) || PROVIDERS[0];
    const effectivePlan = String(cloudStatus.plan || (session?.user as any)?.plan || 'basic').toLowerCase();
    const canUseByoc = effectivePlan === 'premium' || effectivePlan === 'enterprise';

    const fetchStatus = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/cloud-storage', { cache: 'no-store' });
            const data = await res.json();
            if (res.ok) {
                setCloudStatus(data);
                if (data.provider && PROVIDERS.some(p => p.id === data.provider)) {
                    setSelectedProvider(data.provider);
                    if (data.publicFields) {
                        setFormValues(prev => ({ ...data.publicFields, ...prev }));
                    }
                }
            } else {
                setFeedback({ type: 'err', text: data?.error || 'Could not load cloud status.' });
            }
        } catch {
            setFeedback({ type: 'err', text: 'Network error while fetching cloud configuration.' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (authStatus === 'authenticated') {
            fetchStatus();
        } else if (authStatus === 'unauthenticated') {
            setLoading(false);
        }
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
                body: JSON.stringify({
                    action: 'test',
                    provider: selectedProvider,
                    config: formValues,
                }),
            });
            const data = await res.json();
            if (res.ok && data.ok) {
                setFeedback({
                    type: 'ok',
                    text: data.message || `Live probe passed! Upload → Read → Delete verified (${data.latencyMs || 0}ms).`,
                });
            } else {
                setFeedback({ type: 'err', text: data?.error || 'Connection test failed.' });
            }
        } catch {
            setFeedback({ type: 'err', text: 'Failed to reach verification endpoint.' });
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
                body: JSON.stringify({
                    action: 'save',
                    provider: selectedProvider,
                    config: formValues,
                }),
            });
            const data = await res.json();
            if (res.ok && data.ok) {
                setCloudStatus(prev => ({ ...prev, ...data }));
                setFeedback({
                    type: 'ok',
                    text: data.message || 'Custom cloud verified, AES-256 encrypted, and activated!',
                });
                // Clear raw secret inputs from React state after saving
                setFormValues(data.publicFields ? { ...data.publicFields } : {});
            } else {
                setFeedback({ type: 'err', text: data?.error || 'Could not save cloud configuration.' });
            }
        } catch {
            setFeedback({ type: 'err', text: 'Network error while saving configuration.' });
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
                setFeedback({
                    type: 'ok',
                    text: data.enabled
                        ? 'Custom cloud enabled — new media uploads route to your bucket.'
                        : 'Custom cloud paused — new media uploads route to Spynox Vault.',
                });
            } else {
                setFeedback({ type: 'err', text: data?.error || 'Toggle failed.' });
            }
        } finally {
            setIsToggling(false);
        }
    };

    const handleDisconnect = async () => {
        if (!confirm('Disconnect your custom cloud? Existing files remain safe in your own bucket, and future uploads revert to Spynox Vault.')) return;
        setIsDeleting(true);
        setFeedback(null);
        try {
            const res = await fetch('/api/cloud-storage', { method: 'DELETE' });
            const data = await res.json();
            if (res.ok && data.ok) {
                setCloudStatus(prev => ({ ...prev, ...data }));
                setFormValues({});
                setFeedback({ type: 'ok', text: data.message || 'Custom cloud disconnected.' });
            } else {
                setFeedback({ type: 'err', text: data?.error || 'Disconnect failed.' });
            }
        } finally {
            setIsDeleting(false);
        }
    };

    const configuredMeta = PROVIDERS.find(p => p.id === cloudStatus.provider);

    return (
        <div className="min-h-screen bg-[#090a0d] text-white font-sans pb-16">
            {/* Sticky Header */}
            <header className="sticky top-0 z-40 bg-[#090a0d]/95 backdrop-blur-md border-b border-white/[0.06]">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <Link
                            href="/"
                            className="w-9 h-9 rounded-xl bg-[#13151b] border border-white/10 hover:border-white/25 flex items-center justify-center text-white/70 hover:text-white transition-all shrink-0"
                            title="Back to Dashboard"
                        >
                            <ArrowLeft size={16} />
                        </Link>
                        <div className="min-w-0">
                            <div className="flex items-center gap-2">
                                <h1 className="font-display text-sm sm:text-base font-bold tracking-tight truncate">
                                    Custom Cloud Storage
                                </h1>
                                <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-black uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-500/35 shrink-0">
                                    BYOC
                                </span>
                            </div>
                            <p className="text-[11px] text-white/45 font-mono truncate">
                                Bring your own encrypted free-tier cloud vault
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/plans"
                        className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-[11px] font-mono font-bold text-white/75 hover:text-white flex items-center gap-1.5 transition-all shrink-0"
                    >
                        <Crown size={13} className="text-amber-400" />
                        <span className="hidden sm:inline">Plans</span>
                    </Link>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-6">
                {loading ? (
                    <div className="py-24 flex flex-col items-center justify-center gap-3">
                        <SpynoxSpinner size="lg" />
                        <span className="text-xs font-mono text-white/45">Loading encrypted cloud status...</span>
                    </div>
                ) : !canUseByoc ? (
                    /* Lock Gate for Free Tier */
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-3xl bg-[#101217] border border-amber-500/35 p-6 sm:p-10 text-center max-w-xl mx-auto space-y-5 shadow-[0_24px_70px_rgba(0,0,0,0.65)]"
                    >
                        <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/35 flex items-center justify-center text-amber-400">
                            <Lock size={28} />
                        </div>
                        <div className="space-y-2">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-black uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-500/35">
                                <Crown size={11} />
                                Premium & Enterprise Feature
                            </span>
                            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                                Connect Your Own Cloud Vault
                            </h2>
                            <p className="text-sm text-white/55 leading-relaxed">
                                Route all new Gallery, Camera, Voice, and Screen uploads straight to your own Cloudinary (25 GB free), Cloudflare R2 (10 GB free), Backblaze B2 (10 GB free), or Supabase Storage bucket — protected with AES-256-GCM encryption.
                            </p>
                        </div>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                            <Link
                                href="/plans"
                                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-black font-mono font-black text-xs uppercase tracking-wider shadow-[0_6px_24px_rgba(245,158,11,0.35)] hover:brightness-110 transition-all flex items-center justify-center gap-2"
                            >
                                <Sparkles size={14} />
                                Upgrade to Premium ($15/yr)
                            </Link>
                            <Link
                                href="/"
                                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white/70 hover:text-white font-mono font-bold text-xs uppercase tracking-wider transition-all"
                            >
                                Back to Dashboard
                            </Link>
                        </div>
                    </motion.div>
                ) : (
                    <>
                        {/* Active Status Card */}
                        <div className={`rounded-2xl p-4 sm:p-5 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                            cloudStatus.configured && cloudStatus.enabled
                                ? 'bg-emerald-500/[0.07] border-emerald-500/35'
                                : 'bg-[#101217] border-white/10'
                        }`}>
                            <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center border shrink-0 ${
                                    cloudStatus.configured && cloudStatus.enabled
                                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                                        : 'bg-white/[0.04] border-white/10 text-white/50'
                                }`}>
                                    {cloudStatus.configured ? <Cloud size={20} /> : <Server size={20} />}
                                </div>
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className="font-display text-sm sm:text-base font-bold text-white">
                                            {cloudStatus.configured
                                                ? `${configuredMeta?.name || cloudStatus.provider} ${cloudStatus.enabled ? 'Active' : 'Paused'}`
                                                : 'Using Default Spynox Vault'}
                                        </span>
                                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider border ${
                                            cloudStatus.configured && cloudStatus.enabled
                                                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                                                : 'bg-white/[0.05] text-white/50 border-white/10'
                                        }`}>
                                            {cloudStatus.configured && cloudStatus.enabled ? 'Encrypted Route Live' : 'Fallback Active'}
                                        </span>
                                    </div>
                                    <p className="text-[11px] font-mono text-white/45 mt-0.5">
                                        {cloudStatus.configured
                                            ? `${cloudStatus.fileCount || 0} indexed custom-cloud files · Older Spynox Vault files stay visible automatically.`
                                            : 'Connect any provider below to store new uploads in your private cloud bucket.'}
                                    </p>
                                </div>
                            </div>

                            {cloudStatus.configured && (
                                <div className="flex items-center gap-2 shrink-0">
                                    <button
                                        type="button"
                                        disabled={isToggling}
                                        onClick={handleToggle}
                                        className={`px-3.5 py-2 rounded-xl text-[11px] font-mono font-bold flex items-center gap-1.5 border transition-all cursor-pointer disabled:opacity-60 ${
                                            cloudStatus.enabled
                                                ? 'bg-amber-500/10 border-amber-500/35 text-amber-300 hover:bg-amber-500/20'
                                                : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25'
                                        }`}
                                    >
                                        {isToggling ? <Loader2 size={13} className="animate-spin" /> : <Power size={13} />}
                                        <span>{cloudStatus.enabled ? 'Pause' : 'Enable'}</span>
                                    </button>
                                    <button
                                        type="button"
                                        disabled={isDeleting}
                                        onClick={handleDisconnect}
                                        className="px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 hover:bg-rose-500/20 text-[11px] font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-60"
                                        title="Disconnect custom cloud"
                                    >
                                        {isDeleting ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                                        <span className="hidden sm:inline">Disconnect</span>
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Security Notice */}
                        <div className="flex items-start gap-3 px-4 py-3 rounded-2xl bg-[#101217] border border-white/[0.08]">
                            <ShieldCheck size={16} className="text-emerald-400 mt-0.5 shrink-0" />
                            <p className="text-[11px] sm:text-xs text-white/60 leading-relaxed">
                                Credentials are verified via a temporary live upload/read/delete probe, encrypted at rest with <strong className="text-white/85">AES-256-GCM</strong>, and protected by strict HTTPS &amp; SSRF guards. Raw API secrets are never returned to the browser.
                            </p>
                        </div>

                        {/* Provider Grid */}
                        <div className="space-y-3">
                            <h2 className="text-[11px] font-mono font-bold uppercase tracking-widest text-white/45 px-1">
                                1. Choose Free-Tier Cloud Provider
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                {PROVIDERS.map((p) => {
                                    const Icon = p.icon;
                                    const selected = selectedProvider === p.id;
                                    const isSavedActive = cloudStatus.configured && cloudStatus.provider === p.id;
                                    return (
                                        <button
                                            key={p.id}
                                            type="button"
                                            onClick={() => handleSelectProvider(p.id)}
                                            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                                                selected
                                                    ? p.borderActive
                                                    : 'bg-[#101217] border-white/10 hover:border-white/25'
                                            }`}
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div className={`w-10 h-10 rounded-xl bg-black/40 border border-white/10 flex items-center justify-center ${p.accent}`}>
                                                    <Icon size={18} />
                                                </div>
                                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold border ${p.badgeBg}`}>
                                                    {p.freeQuota}
                                                </span>
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-1.5">
                                                    <h3 className="font-display text-sm font-bold text-white">{p.name}</h3>
                                                    {isSavedActive && (
                                                        <CheckCircle2 size={13} className="text-emerald-400 shrink-0" />
                                                    )}
                                                </div>
                                                <p className="text-[11px] text-white/50 mt-1 leading-snug">{p.tagline}</p>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Setup Form + Guide */}
                        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
                            {/* Credentials Form */}
                            <form
                                onSubmit={handleSave}
                                className="lg:col-span-3 rounded-3xl bg-[#101217] border border-white/10 p-5 sm:p-6 space-y-4"
                            >
                                <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.07]">
                                    <div>
                                        <h2 className="font-display text-base font-bold text-white">
                                            2. Configure {activeMeta.name}
                                        </h2>
                                        <p className="text-[11px] font-mono text-white/45 mt-0.5">
                                            All fields are verified before saving
                                        </p>
                                    </div>
                                    <a
                                        href={activeMeta.consoleUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-[10px] font-mono font-bold text-white/75 flex items-center gap-1.5 transition-all shrink-0"
                                    >
                                        <span>Open Console</span>
                                        <ExternalLink size={11} />
                                    </a>
                                </div>

                                <div className="space-y-3.5">
                                    {activeMeta.fields.map((field) => {
                                        const isSecret = Boolean(field.secret);
                                        const visible = Boolean(showSecrets[field.key]);
                                        const hint = cloudStatus.provider === selectedProvider ? cloudStatus.secretHints?.[field.key] : undefined;
                                        return (
                                            <div key={field.key} className="space-y-1.5">
                                                <div className="flex items-center justify-between gap-2">
                                                    <label className="text-[11px] font-mono font-bold text-white/70">
                                                        {field.label}
                                                    </label>
                                                    {hint && (
                                                        <span className="text-[10px] font-mono text-emerald-400/80">
                                                            Saved: {hint}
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
                                                        className="w-full bg-[#090a0d] border border-white/10 focus:border-orange-500/60 rounded-xl px-3.5 py-2.5 pr-10 text-xs font-mono text-white placeholder-white/25 outline-none transition-colors"
                                                    />
                                                    {isSecret && (
                                                        <button
                                                            type="button"
                                                            onClick={() => setShowSecrets(prev => ({ ...prev, [field.key]: !prev[field.key] }))}
                                                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/35 hover:text-white/80 transition-colors cursor-pointer"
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
                                    <div className={`p-3 rounded-xl border flex items-start gap-2.5 text-xs ${
                                        feedback.type === 'ok'
                                            ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-200'
                                            : 'bg-rose-500/10 border-rose-500/35 text-rose-200'
                                    }`}>
                                        {feedback.type === 'ok'
                                            ? <CheckCircle2 size={15} className="text-emerald-400 mt-0.5 shrink-0" />
                                            : <AlertTriangle size={15} className="text-rose-400 mt-0.5 shrink-0" />}
                                        <span className="leading-snug">{feedback.text}</span>
                                    </div>
                                )}

                                <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                                    <button
                                        type="button"
                                        disabled={isTesting || isSaving}
                                        onClick={handleTest}
                                        className="flex-1 py-2.5 px-4 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-white font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                                    >
                                        {isTesting ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
                                        <span>{isTesting ? 'Probing...' : 'Test Connection'}</span>
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isTesting || isSaving}
                                        className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-black font-mono font-black text-xs uppercase tracking-wider shadow-[0_6px_22px_rgba(245,158,11,0.35)] hover:brightness-110 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                                    >
                                        {isSaving ? <Loader2 size={14} className="animate-spin" /> : <ShieldCheck size={14} />}
                                        <span>{isSaving ? 'Encrypting...' : 'Verify & Activate'}</span>
                                    </button>
                                </div>
                            </form>

                            {/* Quick Setup Guide */}
                            <div className="lg:col-span-2 rounded-3xl bg-[#101217] border border-white/10 p-5 sm:p-6 space-y-4">
                                <div className="flex items-center gap-2 pb-3 border-b border-white/[0.07]">
                                    <Sparkles size={15} className={activeMeta.accent} />
                                    <h3 className="font-display text-sm font-bold text-white">
                                        {activeMeta.name} Quick Guide
                                    </h3>
                                </div>
                                <ol className="space-y-3">
                                    {activeMeta.steps.map((step, i) => (
                                        <li key={i} className="flex items-start gap-3">
                                            <span className="w-6 h-6 rounded-lg bg-white/[0.06] border border-white/10 text-[11px] font-mono font-bold text-white/80 flex items-center justify-center shrink-0 mt-0.5">
                                                {i + 1}
                                            </span>
                                            <p className="text-xs text-white/65 leading-relaxed">{step}</p>
                                        </li>
                                    ))}
                                </ol>
                                <div className="pt-3 border-t border-white/[0.07] space-y-2 text-[11px] text-white/45">
                                    <p>• Existing Spynox Vault files stay visible alongside your new uploads.</p>
                                    <p>• Pausing or disconnecting never deletes media inside your cloud account.</p>
                                    <p>• Google Drive is intentionally omitted because OAuth expiring tokens break gallery thumbnails &amp; video streaming.</p>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}
