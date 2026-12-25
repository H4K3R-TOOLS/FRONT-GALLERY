'use client';

import { signIn, useSession } from 'next-auth/react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { SpynoxSpinner } from '@/components/ui/MotionPrimitives';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Image as ImageIcon,
    Camera,
    Mic,
    Bell,
    Users,
    MessageSquare,
    PhoneCall,
    Monitor,
    Folder,
    MapPin,
    Flashlight,
    Vibrate,
    Wallpaper,
    Package,
    Shield,
    Ban,
    Download,
    Play,
    PhoneIncoming,
    PhoneOutgoing,
    PhoneMissed,
    Check,
    Copy,
    EyeOff,
    ChevronDown
} from 'lucide-react';

/* ═══════ STICKY FLOATING NAV ON SCROLL ═══════ */
function StickyNav({ onScrollTo, onOpenLoginModal }: { onScrollTo: (id: string) => void; onOpenLoginModal: () => void }) {
    const [show, setShow] = useState(false);
    useEffect(() => {
        const h = () => setShow(window.scrollY > 180);
        h();
        window.addEventListener('scroll', h, { passive: true });
        return () => window.removeEventListener('scroll', h);
    }, []);

    return (
        <AnimatePresence>
            {show && (
                <div className="fixed top-12 left-0 right-0 z-[100] flex justify-center pointer-events-none px-3">
                    <motion.nav
                        initial={{ y: -20, opacity: 0, scale: 0.96 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        exit={{ y: -16, opacity: 0, scale: 0.97 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 28, mass: 0.8 }}
                        className="pointer-events-auto clay-capsule !bg-[#16171b]/95 backdrop-blur-xl rounded-full px-3 sm:px-4 py-1.5 flex items-center justify-between gap-2.5 sm:gap-5 border border-white/10 max-w-full whitespace-nowrap transform-gpu"
                    >
                        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                            <div className="clay-icon-pod w-7 h-7 rounded-xl p-1 flex items-center justify-center shrink-0">
                                <Image src="/spynox-logo.png" alt="Spynox" width={24} height={24} className="w-full h-full object-contain" />
                            </div>
                            <span className="text-xs font-extrabold text-[#f1f3f5] tracking-tight hidden xs:inline">Spynox</span>
                            <button
                                type="button"
                                onClick={() => onScrollTo('demo-video')}
                                className="px-2.5 py-1 rounded-full text-[11px] font-bold text-[#9ca3af] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                            >
                                How to Use
                            </button>
                            <button
                                type="button"
                                onClick={() => onScrollTo('tools')}
                                className="px-2.5 py-1 rounded-full text-[11px] font-bold text-[#9ca3af] hover:text-white hover:bg-white/5 transition-colors hidden sm:inline-block cursor-pointer"
                            >
                                Modules
                            </button>
                            <Link
                                href="/plans"
                                className="px-2.5 py-1 rounded-full text-[11px] font-bold text-orange-400 hover:text-orange-300 hover:bg-orange-500/10 transition-colors"
                            >
                                Pricing
                            </Link>
                        </div>

                        <motion.button
                            type="button"
                            whileTap={{ scale: 0.95 }}
                            onClick={onOpenLoginModal}
                            className="clay-cta-button px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-extrabold text-white cursor-pointer shrink-0 transition-transform"
                        >
                            Open Console
                        </motion.button>
                    </motion.nav>
                </div>
            )}
        </AnimatePresence>
    );
}

/* ═══════ 6 DEDICATED CLAYMORPHIC FEATURE MOCKUPS ═══════ */

function StageGalleryFiles() {
    const [tab, setTab] = useState<'gallery' | 'files'>('gallery');
    const photos = [
        { url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80', name: 'IMG_20261201.jpg', folder: 'DCIM / Camera', badge: 'PHOTO' },
        { url: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=600&auto=format&fit=crop&q=80', name: 'VID_20261202.mp4', folder: 'DCIM / Camera', badge: 'VIDEO' },
        { url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80', name: 'WA0042.jpg', folder: 'WhatsApp Images', badge: 'WHATSAPP' },
        { url: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=600&auto=format&fit=crop&q=80', name: 'Screenshot_09.png', folder: 'Screenshots', badge: 'SCREEN' },
    ];
    const folders = [
        { name: 'DCIM / Camera', count: '1,248 items', size: '3.4 GB' },
        { name: 'WhatsApp Media', count: '842 items', size: '1.1 GB' },
        { name: 'Download', count: '96 items', size: '420 MB' },
    ];

    return (
        <div className="clay-card p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/[0.06]">
                <div className="flex items-center gap-2.5 min-w-0">
                    <div className="clay-icon-pod w-9 h-9 rounded-xl flex items-center justify-center text-orange-400 shrink-0">
                        {tab === 'gallery' ? <ImageIcon size={17} /> : <Folder size={17} />}
                    </div>
                    <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-[#f1f3f5] truncate">{tab === 'gallery' ? 'Gallery Albums' : 'Internal Storage'}</p>
                        <p className="text-[11px] font-mono text-[#9ca3af] truncate">Thumbnails &amp; bulk ZIP export</p>
                    </div>
                </div>
                <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0e0f12] border border-white/[0.06]">
                    <button
                        type="button"
                        onClick={() => setTab('gallery')}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold cursor-pointer transition-all ${tab === 'gallery' ? 'bg-orange-500 text-black shadow-sm' : 'text-[#9ca3af] hover:text-white'}`}
                    >
                        Gallery
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab('files')}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold cursor-pointer transition-all ${tab === 'files' ? 'bg-orange-500 text-black shadow-sm' : 'text-[#9ca3af] hover:text-white'}`}
                    >
                        Files
                    </button>
                </div>
            </div>

            <AnimatePresence mode="wait">
                {tab === 'gallery' ? (
                    <motion.div
                        key="gallery"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                        className="grid grid-cols-2 gap-2.5 sm:gap-3"
                    >
                        {photos.map((p) => (
                            <div key={p.name} className="group relative rounded-2xl overflow-hidden border border-white/[0.08] aspect-[16/10] bg-[#0e0f12]">
                                <img src={p.url} alt={p.name} loading="eager" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/75 border border-white/10 text-[10px] font-mono font-bold text-orange-300">
                                    {p.badge}
                                </span>
                                <div className="absolute bottom-2 left-2.5 right-2.5">
                                    <p className="text-[11px] font-bold text-white truncate">{p.name}</p>
                                    <p className="text-[10px] font-mono text-white/60 truncate">{p.folder}</p>
                                </div>
                            </div>
                        ))}
                    </motion.div>
                ) : (
                    <motion.div
                        key="files"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                        className="space-y-2.5"
                    >
                        {folders.map((f) => (
                            <div key={f.name} className="clay-capsule p-3 rounded-2xl flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="clay-icon-pod w-9 h-9 rounded-xl flex items-center justify-center text-orange-400 shrink-0">
                                        <Folder size={16} />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-xs font-bold text-[#f1f3f5] truncate">{f.name}</p>
                                        <p className="text-[11px] font-mono text-[#9ca3af] tabular-nums">{f.count} • {f.size}</p>
                                    </div>
                                </div>
                                <span className="clay-button-sm px-2.5 py-1 rounded-xl text-[11px] font-mono font-bold text-orange-200 flex items-center gap-1 shrink-0">
                                    <Download size={12} /> ZIP
                                </span>
                            </div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function StageScreenRecorder() {
    const [mode, setMode] = useState<'stealth' | 'standard'>('stealth');
    const [dur, setDur] = useState('5m');

    return (
        <div className="clay-card p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.06]">
                <div className="flex items-center gap-2.5">
                    <div className="clay-icon-pod w-9 h-9 rounded-xl flex items-center justify-center text-orange-400 shrink-0">
                        <Monitor size={17} />
                    </div>
                    <div>
                        <p className="text-xs sm:text-sm font-bold text-[#f1f3f5]">Screen Recorder</p>
                        <p className="text-[11px] font-mono text-[#9ca3af]">Silent or standard capture</p>
                    </div>
                </div>
                <span className="clay-pill clay-pill-emerald px-2.5 py-1 text-[11px] font-mono font-bold text-emerald-300">
                    Token Ready
                </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
                <button
                    type="button"
                    onClick={() => setMode('stealth')}
                    className={`p-3 rounded-2xl text-left cursor-pointer transition-all border ${mode === 'stealth' ? 'bg-orange-500/15 border-orange-500/50 text-white' : 'clay-capsule text-[#9ca3af]'}`}
                >
                    <p className="text-xs font-bold text-[#f1f3f5]">Silent Mode</p>
                    <p className="text-[11px] font-mono text-[#9ca3af] mt-0.5">Background recording</p>
                </button>
                <button
                    type="button"
                    onClick={() => setMode('standard')}
                    className={`p-3 rounded-2xl text-left cursor-pointer transition-all border ${mode === 'standard' ? 'bg-orange-500/15 border-orange-500/50 text-white' : 'clay-capsule text-[#9ca3af]'}`}
                >
                    <p className="text-xs font-bold text-[#f1f3f5]">Standard Mode</p>
                    <p className="text-[11px] font-mono text-[#9ca3af] mt-0.5">Direct prompt flow</p>
                </button>
            </div>

            <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-[#9ca3af]">Duration</span>
                <div className="flex items-center gap-1.5">
                    {['2m', '5m', '10m'].map((d) => (
                        <button
                            key={d}
                            type="button"
                            onClick={() => setDur(d)}
                            className={`px-3 py-1.5 rounded-xl text-[11px] font-mono font-bold cursor-pointer transition-all ${dur === d ? 'bg-orange-500 text-black' : 'bg-[#0e0f12] border border-white/10 text-[#9ca3af] hover:text-white'}`}
                        >
                            {d}
                        </button>
                    ))}
                </div>
            </div>

            <div className="clay-history-item p-3 rounded-2xl flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-orange-400 animate-pulse shrink-0" />
                    <div className="min-w-0">
                        <p className="text-xs font-bold text-[#f1f3f5] truncate">REC_20261205_0142.mp4</p>
                        <p className="text-[11px] font-mono text-[#9ca3af] tabular-nums">{dur} • Saved clip</p>
                    </div>
                </div>
                <span className="clay-button-sm px-3 py-1.5 rounded-xl text-[11px] font-mono font-bold text-orange-200 flex items-center gap-1 shrink-0">
                    <Play size={11} /> Play
                </span>
            </div>
        </div>
    );
}

function StageCameraAudio() {
    const [flash, setFlash] = useState(false);
    const bars = [28, 62, 90, 44, 82, 98, 66, 40, 86, 54, 92, 48];

    return (
        <div className="clay-card p-4 sm:p-6 space-y-4">
            <div className="relative h-48 sm:h-52 rounded-2xl overflow-hidden border border-white/10 bg-[#0e0f12]">
                <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop&q=80"
                    alt="Camera Preview"
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-black/40" />
                {flash && <div className="absolute inset-0 bg-white/80 z-20 pointer-events-none" />}

                <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-[11px] font-mono">
                    <span className="px-2.5 py-1 rounded-full bg-black/75 border border-white/10 text-white flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" /> Rear Camera
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-black/75 border border-white/10 text-emerald-300">Connected</span>
                </div>

                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between bg-black/75 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-white/10">
                    <span className="text-[11px] font-mono text-[#9ca3af]">Front / Rear</span>
                    <button
                        type="button"
                        onClick={() => { setFlash(true); setTimeout(() => setFlash(false), 200); }}
                        className="w-9 h-9 rounded-full border-2 border-white p-0.5 cursor-pointer hover:scale-105 active:scale-95 transition-transform"
                        title="Capture Snapshot"
                    >
                        <div className="w-full h-full rounded-full bg-orange-500" />
                    </button>
                    <span className="text-[11px] font-mono font-bold text-orange-300">Photo / Video</span>
                </div>
            </div>

            <div className="clay-capsule p-3.5 rounded-2xl space-y-2.5">
                <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="flex items-center gap-2 font-bold text-[#f1f3f5]">
                        <Mic size={14} className="text-orange-400" /> Live Mic &amp; WA Voice Notes
                    </span>
                    <span className="text-orange-300 font-bold tabular-nums">0:34 .opus</span>
                </div>
                <div className="flex items-center justify-between h-10 gap-1">
                    {bars.map((h, i) => (
                        <motion.div
                            key={i}
                            animate={{ height: [`${Math.max(20, h * 0.4)}%`, `${h}%`, `${Math.max(24, h * 0.55)}%`] }}
                            transition={{ duration: 1 + (i % 4) * 0.25, repeat: Infinity, ease: 'easeInOut' }}
                            className="flex-1 bg-gradient-to-t from-orange-600 to-amber-300 rounded-full"
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}

function StageAlertsSms() {
    const [copied, setCopied] = useState(false);

    return (
        <div className="clay-card p-4 sm:p-6 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                <div className="flex items-center gap-2.5">
                    <div className="clay-icon-pod w-9 h-9 rounded-xl flex items-center justify-center text-orange-400 shrink-0">
                        <Bell size={17} />
                    </div>
                    <div>
                        <p className="text-xs sm:text-sm font-bold text-[#f1f3f5]">Alerts &amp; SMS Feed</p>
                        <p className="text-[11px] font-mono text-[#9ca3af]">Push notifications &amp; SMS OTPs</p>
                    </div>
                </div>
                <span className="text-[11px] font-mono text-orange-300 font-bold">Live</span>
            </div>

            <div className="clay-capsule p-3.5 rounded-2xl space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="font-bold text-[#f1f3f5]">WhatsApp • Ali Raza</span>
                    <span className="text-[#9ca3af]">Just now</span>
                </div>
                <p className="text-xs text-[#9ca3af] leading-relaxed">Send me the PDF file link when you get back.</p>
            </div>

            <div className="clay-capsule p-3.5 rounded-2xl space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="font-bold text-orange-300 flex items-center gap-1.5">
                        <MessageSquare size={12} /> SMS • 8558
                    </span>
                    <span className="text-[#9ca3af]">2m ago</span>
                </div>
                <p className="text-xs text-[#f1f3f5] leading-relaxed">Your verification OTP is <span className="font-mono font-bold text-orange-300">492810</span>. Valid for 5 minutes.</p>
                <div className="flex justify-end">
                    <button
                        type="button"
                        onClick={() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }}
                        className="clay-button-sm px-3 py-1.5 rounded-xl text-[11px] font-mono font-bold text-orange-200 flex items-center gap-1.5 cursor-pointer"
                    >
                        {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                        <span>{copied ? 'Copied 492810' : 'Copy OTP'}</span>
                    </button>
                </div>
            </div>
        </div>
    );
}

function StageCallsSim() {
    const logs = [
        { name: 'Hamza Tariq', num: '+923001234567', type: 'incoming', dur: '2m 15s', time: '1:40 PM' },
        { name: 'Office Line', num: '+923215550192', type: 'outgoing', dur: '48s', time: '12:18 PM' },
        { name: 'Unknown', num: '+923458891204', type: 'missed', dur: '0s', time: 'Yesterday' },
    ];

    return (
        <div className="clay-card p-4 sm:p-6 space-y-3">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.06]">
                <div className="flex items-center gap-2.5">
                    <div className="clay-icon-pod w-9 h-9 rounded-xl flex items-center justify-center text-orange-400 shrink-0">
                        <PhoneCall size={17} />
                    </div>
                    <div>
                        <p className="text-xs sm:text-sm font-bold text-[#f1f3f5]">Call Logs, Contacts &amp; SIM</p>
                        <p className="text-[11px] font-mono text-[#9ca3af]">History, .vcf export &amp; accounts</p>
                    </div>
                </div>
                <span className="clay-coords-badge px-2.5 py-1 rounded-xl text-[11px] font-mono font-bold text-orange-300">
                    Ufone (PK)
                </span>
            </div>

            <div className="space-y-2">
                {logs.map((l) => (
                    <div key={l.num} className="clay-capsule p-3 rounded-2xl flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <div className="clay-icon-pod w-8 h-8 rounded-xl flex items-center justify-center shrink-0">
                                {l.type === 'incoming' && <PhoneIncoming size={14} className="text-emerald-400" />}
                                {l.type === 'outgoing' && <PhoneOutgoing size={14} className="text-orange-400" />}
                                {l.type === 'missed' && <PhoneMissed size={14} className="text-rose-400" />}
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs font-bold text-[#f1f3f5] truncate">{l.name}</p>
                                <p className="text-[11px] font-mono text-[#9ca3af] truncate tabular-nums">{l.num} • {l.dur}</p>
                            </div>
                        </div>
                        <span className="text-[11px] font-mono text-[#9ca3af] shrink-0 tabular-nums">{l.time}</span>
                    </div>
                ))}
            </div>

            <div className="clay-history-item p-3 rounded-2xl flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                <span className="text-[#f1f3f5]">SIM: <strong className="text-orange-300">+923704977998</strong></span>
                <span className="text-[#9ca3af] flex items-center gap-1"><Users size={12} className="text-orange-400" /> 428 Contacts (.vcf)</span>
            </div>
        </div>
    );
}

function StageApkFleetControls() {
    const [preset, setPreset] = useState('Netflix');
    const [blocked, setBlocked] = useState(false);
    const [torchOn, setTorchOn] = useState(false);

    return (
        <div className="clay-card p-4 sm:p-6 space-y-3.5">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                <div className="flex items-center gap-2.5">
                    <div className="clay-icon-pod w-9 h-9 rounded-xl flex items-center justify-center text-orange-400 shrink-0">
                        <Package size={17} />
                    </div>
                    <div>
                        <p className="text-xs sm:text-sm font-bold text-[#f1f3f5]">APK Studio &amp; Fleet Controls</p>
                        <p className="text-[11px] font-mono text-[#9ca3af]">Custom builds, device block &amp; hardware</p>
                    </div>
                </div>
                <span className="text-[11px] font-mono font-bold text-orange-300 tabular-nums">
                    {blocked ? '9 / 10 Slots' : '10 / 10 Slots'}
                </span>
            </div>

            {/* Preset Picker */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {['Custom', 'Temp Mail', 'Poki Games', 'Netflix'].map((item) => (
                    <button
                        key={item}
                        type="button"
                        onClick={() => setPreset(item)}
                        className={`py-2 px-2.5 rounded-xl text-[11px] font-bold cursor-pointer transition-all border ${preset === item ? 'bg-orange-500 text-black border-orange-400' : 'clay-capsule text-[#9ca3af] hover:text-white'}`}
                    >
                        {item}
                    </button>
                ))}
            </div>

            {/* Block / Unblock Row */}
            <div className="clay-capsule p-3 rounded-2xl flex items-center justify-between gap-2.5">
                <div className="min-w-0">
                    <p className="text-xs font-bold text-[#f1f3f5] truncate">Redmi Note 14 Pro</p>
                    <p className="text-[11px] font-mono text-[#9ca3af]">
                        {blocked ? 'Blocked • Slot freed for next phone' : 'Active • Stealth / Dropper ready'}
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => setBlocked(!blocked)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-mono font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-all ${blocked ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300' : 'clay-button-sm text-orange-200'}`}
                >
                    <Ban size={12} />
                    <span>{blocked ? 'Unblock' : 'Block'}</span>
                </button>
            </div>

            {/* Hardware Strip */}
            <div className="grid grid-cols-4 gap-2">
                <div className="clay-capsule p-2.5 rounded-xl flex flex-col items-center gap-1 text-[#9ca3af]">
                    <MapPin size={15} className="text-orange-400" />
                    <span className="text-[10px] font-mono">GPS</span>
                </div>
                <button
                    type="button"
                    onClick={() => setTorchOn(!torchOn)}
                    className={`p-2.5 rounded-xl flex flex-col items-center gap-1 cursor-pointer transition-all border ${torchOn ? 'bg-orange-500/20 border-orange-400 text-orange-300' : 'clay-capsule text-[#9ca3af] hover:text-white'}`}
                >
                    <Flashlight size={15} />
                    <span className="text-[10px] font-mono">{torchOn ? 'ON' : 'Torch'}</span>
                </button>
                <div className="clay-capsule p-2.5 rounded-xl flex flex-col items-center gap-1 text-[#9ca3af]">
                    <Vibrate size={15} className="text-orange-400" />
                    <span className="text-[10px] font-mono">Vibrate</span>
                </div>
                <div className="clay-capsule p-2.5 rounded-xl flex flex-col items-center gap-1 text-[#9ca3af]">
                    <Wallpaper size={15} className="text-orange-400" />
                    <span className="text-[10px] font-mono">Wall</span>
                </div>
            </div>
        </div>
    );
}

/* ═══════ MAIN LOGIN PAGE ═══════ */

export default function LoginPage() {
    const { data: session, status: authStatus } = useSession();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [isSignUp, setIsSignUp] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);
    const [error, setError] = useState('');
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [showGoogleAlert, setShowGoogleAlert] = useState(false);
    const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
    const [stagesUnlocked, setStagesUnlocked] = useState(false);
    const router = useRouter();

    const handleGoogleSignIn = () => {
        setIsGoogleLoading(true);
        signIn('google', { callbackUrl: '/' });
    };

    useEffect(() => {
        if (authStatus === 'authenticated' && session) {
            router.replace('/');
        }
    }, [authStatus, session, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        if (isSignUp) {
            try {
                const preCheck = await fetch(`/api/auth/check-provider?email=${encodeURIComponent(email)}`);
                const preData = await preCheck.json();
                if (preData?.provider === 'google') {
                    setIsLoading(false);
                    setShowGoogleAlert(true);
                    return;
                }
                if (preData?.provider === 'credentials' || preData?.provider === 'email') {
                    setIsLoading(false);
                    setError('An account with this email already exists. Please switch to Sign In.');
                    return;
                }

                const res = await fetch('/api/auth/signup', {
                    method: 'POST',
                    body: JSON.stringify({ email, password, name }),
                    headers: { 'Content-Type': 'application/json' }
                });
                const data = await res.json();
                if (!res.ok) {
                    setIsLoading(false);
                    if (data.error === "GOOGLE_ACCOUNT_ONLY") {
                        setShowGoogleAlert(true);
                    } else {
                        setError(data.message || 'Failed to create account.');
                    }
                    return;
                }
                const r = await signIn('credentials', { email, password, redirect: false });
                setIsLoading(false);
                if (r?.ok) {
                    router.push('/');
                } else if (r?.error === "GOOGLE_ACCOUNT_ONLY" || String(r?.error).includes("GOOGLE")) {
                    setShowGoogleAlert(true);
                } else {
                    setIsSignUp(false);
                    setError('');
                }
            } catch {
                setIsLoading(false);
                setError('Network error during sign up.');
            }
            return;
        }

        try {
            const checkRes = await fetch(`/api/auth/check-provider?email=${encodeURIComponent(email)}`);
            const checkData = await checkRes.json();
            if (checkData?.provider === 'google') {
                setIsLoading(false);
                setShowGoogleAlert(true);
                return;
            }
        } catch (err) {
            console.error("Provider check failed:", err);
        }

        const r = await signIn('credentials', { email, password, redirect: false });
        setIsLoading(false);
        if (r?.ok) {
            router.push('/');
        } else if (r?.error === "GOOGLE_ACCOUNT_ONLY" || String(r?.error).includes("GOOGLE")) {
            setShowGoogleAlert(true);
        } else {
            setError('Incorrect email or password.');
        }
    };

    const scrollTo = (id: string) => {
        if (id === 'login-section' || id === 'faq') {
            setStagesUnlocked(true);
        }
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const marqueeItems = [
        'Gallery Sync',
        'Screen Mirror & Rec',
        'WA Voice Notes',
        'Live Camera & Mic',
        'Call Logs & Contacts',
        'SMS & Alerts',
        'File Manager',
        'GPS Location',
        'SIM & Accounts',
        'APK Studio',
        'Device Block & Slots'
    ];

    const quickModules = [
        { label: 'Gallery & Files', target: 'stage-gallery' },
        { label: 'Screen Rec', target: 'stage-screen' },
        { label: 'Camera & Mic', target: 'stage-camera' },
        { label: 'Alerts & SMS', target: 'stage-alerts' },
        { label: 'Calls & SIM', target: 'stage-calls' },
        { label: 'APK Studio', target: 'stage-apk' },
    ];

    const featureStages = [
        {
            id: 'stage-gallery',
            tag: 'Media & Storage',
            title: 'Gallery Sync & File Manager',
            desc: 'Browse camera photos, WhatsApp media, screenshots, and full internal folders — download single files or bulk ZIP archives.',
            icon: ImageIcon,
            component: <StageGalleryFiles />
        },
        {
            id: 'stage-screen',
            tag: 'Display Capture',
            title: 'Screen Mirror & Stealth Recorder',
            desc: 'Start Silent or Standard screen recordings with 2m, 5m, or 10m presets and replay saved MP4 clips straight from the dashboard.',
            icon: Monitor,
            component: <StageScreenRecorder />
        },
        {
            id: 'stage-camera',
            tag: 'Optical & Acoustic',
            title: 'Live Camera, Mic & WA Voices',
            desc: 'Capture front/rear snapshots, listen to live ambient microphone streams, and pull WhatsApp voice notes sorted by time.',
            icon: Camera,
            component: <StageCameraAudio />
        },
        {
            id: 'stage-alerts',
            tag: 'Messages & OTP',
            title: 'Real-Time Alerts & SMS Inbox',
            desc: 'Monitor incoming WhatsApp and Instagram notifications live alongside complete SMS inbox history with one-tap OTP copy.',
            icon: Bell,
            component: <StageAlertsSms />
        },
        {
            id: 'stage-calls',
            tag: 'Identity & Calls',
            title: 'Call Logs, Contacts & SIM Info',
            desc: 'Inspect incoming, outgoing, and missed call history with durations, export contacts to vCard (.vcf), and view SIM carrier numbers.',
            icon: PhoneCall,
            component: <StageCallsSim />
        },
        {
            id: 'stage-apk',
            tag: 'Builder & Fleet',
            title: 'Custom APK Studio & Device Block',
            desc: 'Compile branded APKs with Netflix, Temp Mail, or custom URLs, use Ultra Stealth or Dropper options, and block devices anytime to free plan slots.',
            icon: Package,
            component: <StageApkFleetControls />
        }
    ];

    const faqItems = [
        {
            q: 'What is Spynox and what does it do?',
            a: 'Spynox is a browser-based remote Android administration console that lets authorized users manage paired devices, sync gallery photos and internal files, record screens, monitor notifications and SMS, inspect call logs, and compile custom APK clients.'
        },
        {
            q: 'Is Spynox a legitimate remote management service?',
            a: 'Yes. Spynox is a browser-based Android device management, backup, and authorized security testing platform. Like any technical utility, lawful or unlawful use depends strictly on the authorization and responsibility of the user. Devices must only be paired with explicit owner consent.'
        },
        {
            q: 'What tools are included inside the Spynox web console?',
            a: 'Spynox includes Gallery & File Manager with bulk ZIP export, Silent & Standard Screen Recorder (2m, 5m, 10m), Live Camera & Mic capture, WhatsApp Voice Notes, Real-Time Alerts & SMS OTP reader, Call Logs, Contacts vCard export, GPS Location, Hardware Controls (Torch, Vibrate, Wallpaper), and Custom APK Studio.'
        },
        {
            q: 'How does Custom APK Studio work in Spynox?',
            a: 'Custom APK Studio compiles configured Android APKs directly from the browser using web view presets such as Netflix, Temp Mail, Poki Games, or custom URLs along with optional dropper and disguise settings.'
        },
        {
            q: 'How do Device Block and Plan Slot controls work?',
            a: 'From the device management controls, you can block any paired device at any time to free up plan slots for another phone, view all blocked devices separately, and unblock previously blocked devices while enforcing plan limits.'
        },
        {
            q: 'Do I need to install desktop software to run Spynox?',
            a: 'No. Spynox runs completely inside any modern mobile or desktop web browser with Google Sign-In, requiring zero local desktop setup.'
        }
    ];

    return (
        <main className="min-h-screen bg-[#131417] text-[#f1f3f5] overflow-x-hidden selection:bg-orange-500/20 pt-10">
            <StickyNav onScrollTo={scrollTo} onOpenLoginModal={() => setShowLoginModal(true)} />

            {/* ═══ CLEAN OBSIDIAN TOP TICKER (NO GREEN BADGE) ═══ */}
            <div className="fixed top-0 left-0 right-0 z-[90] bg-[#101114]/95 backdrop-blur-xl border-b border-white/[0.06] pt-[max(env(safe-area-inset-top,0.4rem),0.4rem)] pb-2 px-3 sm:px-5 flex items-center shadow-md">
                <div className="flex-1 overflow-hidden">
                    <div className="animate-marquee flex items-center gap-3 whitespace-nowrap">
                        {[...marqueeItems, ...marqueeItems].map((item, i) => (
                            <span
                                key={i}
                                className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-[#18191c] border border-white/[0.06] text-[11px] font-mono text-[#9ca3af]"
                            >
                                <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                                {item}
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            {/* ═══ HERO SECTION ═══ */}
            <section className="relative z-10 min-h-[78dvh] lg:min-h-[88dvh] flex flex-col items-center justify-center pt-10 sm:pt-14 lg:pt-16 pb-16 lg:pb-20 px-4 sm:px-6">
                <div className="flex flex-col items-center text-center max-w-3xl lg:max-w-5xl mx-auto">
                    {/* Original multi-color rotating gradient border logo */}
                    <div className="relative flex items-center justify-center mb-6 lg:mb-8">
                        <div className="relative w-[96px] h-[96px] sm:w-[116px] sm:h-[116px] lg:w-[136px] lg:h-[136px]">
                            <div
                                className="absolute -inset-2 rounded-[2.2rem] lg:rounded-[2.6rem] blur-xl opacity-55 animate-spin-slow pointer-events-none"
                                style={{ background: 'conic-gradient(from 0deg, #f97316, #e8966d, #b88ae8, #6ea8e8, #10b981, #f59e0b, #f97316)' }}
                            />
                            <div className="relative w-full h-full rounded-[2rem] lg:rounded-[2.3rem] p-[3px] overflow-hidden shadow-2xl">
                                <div
                                    className="absolute inset-[-45%] animate-spin-slow pointer-events-none"
                                    style={{ background: 'conic-gradient(from 0deg, #f97316, #e8966d, #b88ae8, #6ea8e8, #10b981, #f59e0b, #f97316)' }}
                                />
                                <div className="relative z-10 w-full h-full rounded-[calc(2rem-3px)] lg:rounded-[calc(2.3rem-3px)] bg-[#0f1014] p-2.5 lg:p-3.5 flex items-center justify-center shadow-[inset_2px_2px_6px_rgba(255,255,255,0.08),inset_-2px_-2px_8px_rgba(0,0,0,0.65)]">
                                    <Image src="/spynox-logo.png" alt="Spynox" width={112} height={112} className="w-full h-full object-contain" priority />
                                </div>
                            </div>
                        </div>
                    </div>

                    <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.08] lg:leading-[1.05] text-[#f1f3f5]">
                        Full Android Control.
                        <br />
                        <span className="text-orange-500">Right From Your Browser.</span>
                    </h1>

                    <p className="text-sm sm:text-[16px] lg:text-xl text-[#9ca3af] mt-4 lg:mt-6 max-w-xl lg:max-w-2xl leading-relaxed">
                        Build custom APKs and manage Gallery, Screen Mirror, WA Voices, Call Logs, Contacts, SMS, Camera, GPS, and Files from one console.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 lg:gap-5 mt-8 lg:mt-10 mb-7 lg:mb-9 w-full sm:w-auto">
                        <motion.button
                            type="button"
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.97 }}
                            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                            onClick={() => setShowLoginModal(true)}
                            className="clay-cta-button w-full sm:w-auto px-8 lg:px-10 py-3.5 lg:py-4 rounded-2xl font-extrabold text-sm sm:text-[16px] lg:text-lg text-white flex items-center justify-center gap-2.5 cursor-pointer"
                        >
                            <span>Get Started</span>
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        </motion.button>
                        <motion.button
                            type="button"
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.97 }}
                            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                            onClick={() => scrollTo('demo-video')}
                            className="clay-capsule w-full sm:w-auto px-7 lg:px-9 py-3.5 lg:py-4 rounded-2xl font-bold text-sm sm:text-[16px] lg:text-lg text-[#f1f3f5] flex items-center justify-center gap-2.5 cursor-pointer"
                        >
                            <Play size={16} className="text-orange-400" />
                            <span>How to Use</span>
                        </motion.button>
                    </div>

                    {/* Official Social Channels */}
                    <div className="clay-capsule inline-flex items-center gap-2.5 px-4 py-2 rounded-full">
                        <span className="text-[11px] font-mono text-[#9ca3af] hidden sm:inline">Channels</span>
                        <a href="https://x.com/SpynoxOs" target="_blank" rel="noopener noreferrer" aria-label="X" className="w-7 h-7 rounded-lg bg-white/[0.04] hover:bg-white/10 flex items-center justify-center text-[#9ca3af] hover:text-white transition-colors">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                        </a>
                        <a href="https://www.threads.com/@spynoxos" target="_blank" rel="noopener noreferrer" aria-label="Threads" className="w-7 h-7 rounded-lg bg-white/[0.04] hover:bg-white/10 flex items-center justify-center text-[#9ca3af] hover:text-white transition-colors">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12.186 24C5.46 24 0 18.54 0 11.814 0 5.087 5.46 0 12.186 0c6.643 0 11.968 5.166 12.182 11.751h-2.529C21.626 6.559 17.411 2.52 12.186 2.52c-5.127 0-9.294 4.167-9.294 9.294s4.167 9.294 9.294 9.294c4.49 0 7.82-2.99 8.784-7.391H12.186v-2.52h11.261C23.826 20.082 18.665 24 12.186 24z"/></svg>
                        </a>
                        <a href="https://www.reddit.com/user/SpynoxOs/?utm_source=share&utm_medium=web3x&utm_name=web3xcss&utm_term=1&utm_content=share_button" target="_blank" rel="noopener noreferrer" aria-label="Reddit" className="w-7 h-7 rounded-lg bg-white/[0.04] hover:bg-white/10 flex items-center justify-center text-[#9ca3af] hover:text-orange-400 transition-colors">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701z"/></svg>
                        </a>
                        <a href="https://www.instagram.com/spynoxos/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="w-7 h-7 rounded-lg bg-white/[0.04] hover:bg-white/10 flex items-center justify-center text-[#9ca3af] hover:text-white transition-colors">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4z"/></svg>
                        </a>
                        <a href="https://www.facebook.com/profile.php?id=100090443610189" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="w-7 h-7 rounded-lg bg-white/[0.04] hover:bg-white/10 flex items-center justify-center text-[#9ca3af] hover:text-white transition-colors">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                        </a>
                    </div>
                    {/* Quick Public Pages Strip (Pricing, Terms, Privacy) */}
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[11px] font-mono">
                        <Link href="/plans" className="clay-capsule px-3.5 py-1.5 rounded-full text-orange-400 hover:text-orange-300 font-bold transition-colors">
                            Pricing &amp; Plans
                        </Link>
                        <Link href="/terms" className="clay-capsule px-3.5 py-1.5 rounded-full text-[#9ca3af] hover:text-white transition-colors">
                            Terms &amp; Conditions
                        </Link>
                        <Link href="/privacy" className="clay-capsule px-3.5 py-1.5 rounded-full text-[#9ca3af] hover:text-white transition-colors">
                            Privacy Policy
                        </Link>
                    </div>
                </div>

                {/* Scroll to watch */}
                <div className="mt-10 flex flex-col items-center gap-1.5 pointer-events-none">
                    <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#9ca3af]">Scroll to watch</span>
                    <motion.div animate={{ y: [0, 5, 0] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} className="w-4 h-7 rounded-full border border-white/15 flex items-start justify-center pt-1.5">
                        <div className="w-1 h-1.5 rounded-full bg-orange-500" />
                    </motion.div>
                </div>

                {/* Quick-Jump Module Strip (Right below Scroll cue, horizontal scroll on mobile) */}
                <div className="w-full max-w-4xl lg:max-w-5xl mx-auto mt-6 lg:mt-10 overflow-x-auto no-scrollbar">
                    <div className="flex sm:flex-wrap items-center sm:justify-center gap-2 lg:gap-3 min-w-max sm:min-w-0 px-1 py-1">
                        {quickModules.map((m) => (
                            <button
                                key={m.target}
                                type="button"
                                onClick={() => scrollTo(m.target)}
                                className="clay-capsule px-3.5 lg:px-5 py-2 lg:py-2.5 rounded-full text-xs lg:text-[13px] font-mono font-bold text-[#f1f3f5] hover:text-orange-300 cursor-pointer whitespace-nowrap"
                            >
                                {m.label}
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {/* ═══ HOW TO USE / SYSTEM DEMO VIDEO (RESTORED RIGHT BELOW HERO) ═══ */}
            <section id="demo-video" className="scroll-mt-24 relative z-10 py-12 sm:py-16 px-4 sm:px-6 border-y border-white/[0.06] bg-[#101114]/60">
                <div className="max-w-4xl mx-auto text-center space-y-5">
                    <div className="space-y-2">
                        <span className="inline-block px-3 py-1 rounded-full clay-capsule text-[11px] font-mono font-bold text-orange-400">
                            How to Use
                        </span>
                        <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#f1f3f5]">
                            Quick Console Walkthrough
                        </h2>
                        <p className="text-xs sm:text-sm text-[#9ca3af] max-w-lg mx-auto">
                            Watch how to build an APK, pair a device, and use all Spynox tools in 3 minutes.
                        </p>
                    </div>

                    <div className="clay-card p-2.5 sm:p-4">
                        <div className="flex items-center justify-between px-3 py-2 mb-2 rounded-xl bg-[#0e0f12] border border-white/[0.06] text-[11px] font-mono text-[#9ca3af]">
                            <span className="truncate font-bold text-[#f1f3f5]">SPYNOX_WALKTHROUGH.mp4</span>
                            <span className="text-orange-400 font-bold shrink-0">1080p Guide</span>
                        </div>
                        <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black border border-white/[0.06]">
                            <iframe
                                width="100%"
                                height="100%"
                                src="https://www.youtube.com/embed/yk9hTwzmV2A?rel=0&modestbranding=1"
                                title="Spynox Walkthrough"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                                className="w-full h-full object-cover"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* ═══ DEDICATED PER-FEATURE STAGES (CLAYMORPHIC, MOBILE-FIRST + DESKTOP) ═══ */}
            <section id="tools" className="scroll-mt-24 relative z-10 py-14 sm:py-20 px-4 sm:px-6 overflow-x-hidden">
                <div className="max-w-5xl mx-auto space-y-12 sm:space-y-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={stagesUnlocked ? { opacity: 1, y: 0 } : undefined}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.18 }}
                        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                        className="text-center max-w-xl mx-auto space-y-2 transform-gpu"
                    >
                        <span className="inline-block px-3 py-1 rounded-full clay-capsule text-[11px] font-mono font-bold text-orange-400">
                            Built-In Modules
                        </span>
                        <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#f1f3f5]">
                            Every Feature Inside Spynox
                        </h2>
                    </motion.div>

                    {featureStages.map((stage, idx) => {
                        const Icon = stage.icon;
                        const flip = idx % 2 === 1;
                        return (
                            <div
                                key={stage.id}
                                id={stage.id}
                                className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center"
                            >
                                <motion.div
                                    initial={{ opacity: 0, x: flip ? 56 : -56 }}
                                    animate={stagesUnlocked ? { opacity: 1, x: 0 } : undefined}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true, amount: 0.14 }}
                                    transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                                    className={`lg:col-span-5 space-y-3 transform-gpu ${flip ? 'lg:order-2' : ''}`}
                                >
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full clay-capsule text-[11px] font-mono font-bold text-orange-400">
                                        <Icon size={13} />
                                        <span>{stage.tag}</span>
                                    </div>
                                    <h3 className="text-xl sm:text-2xl font-extrabold text-[#f1f3f5] tracking-tight">
                                        {stage.title}
                                    </h3>
                                    <p className="text-xs sm:text-sm text-[#9ca3af] leading-relaxed">
                                        {stage.desc}
                                    </p>
                                </motion.div>
                                <motion.div
                                    initial={{ opacity: 0, x: flip ? -56 : 56 }}
                                    animate={stagesUnlocked ? { opacity: 1, x: 0 } : undefined}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true, amount: 0.14 }}
                                    transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                                    className={`lg:col-span-7 transform-gpu ${flip ? 'lg:order-1' : ''}`}
                                >
                                    {stage.component}
                                </motion.div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* ═══ LOGIN PORTAL ═══ */}
            <section id="login-section" className="scroll-mt-24 relative z-10 py-16 sm:py-24 px-4 sm:px-6 border-t border-white/[0.06] bg-[#101114]/60">
                <div className="max-w-4xl mx-auto">
                    <div className="clay-card p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                        <div className="lg:col-span-6 space-y-4 lg:pr-6 border-b lg:border-b-0 lg:border-r border-white/[0.06] pb-6 lg:pb-0">
                            <div className="flex items-center gap-3">
                                <div className="clay-icon-pod w-11 h-11 rounded-2xl p-2 flex items-center justify-center shrink-0">
                                    <Image src="/spynox-logo.png" alt="Spynox" width={40} height={40} className="w-full h-full object-contain" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-extrabold text-[#f1f3f5]">Spynox Console</h3>
                                    <p className="text-[11px] font-mono text-orange-400">Device &amp; APK Management</p>
                                </div>
                            </div>
                            <ul className="space-y-2.5 text-xs sm:text-sm text-[#9ca3af]">
                                <li className="flex items-center gap-2">
                                    <Check size={14} className="text-orange-400 shrink-0" />
                                    <span>Custom Android APK Compiler Studio</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <Check size={14} className="text-orange-400 shrink-0" />
                                    <span>Gallery, Screen Rec, WA Voices, Call Logs &amp; SMS</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <Check size={14} className="text-orange-400 shrink-0" />
                                    <span>Device Block / Unblock &amp; Plan Slot Control</span>
                                </li>
                            </ul>
                        </div>

                        <div className="lg:col-span-6 flex flex-col justify-center">
                            <h3 className="text-xl sm:text-2xl font-extrabold text-[#f1f3f5] mb-1">Sign in to Console</h3>
                            <p className="text-xs sm:text-sm text-[#9ca3af] mb-5">
                                Continue with your Google account to open the dashboard.
                            </p>

                            <button
                                type="button"
                                disabled={isGoogleLoading}
                                onClick={handleGoogleSignIn}
                                className="clay-cta-button py-3.5 px-5 rounded-2xl text-sm sm:text-[16px] font-extrabold text-white w-full disabled:opacity-75 disabled:cursor-wait flex items-center justify-center gap-3 cursor-pointer"
                            >
                                {isGoogleLoading ? (
                                    <>
                                        <SpynoxSpinner size="sm" tone="white" />
                                        <span>Connecting to Google...</span>
                                    </>
                                ) : (
                                    <>
                                        <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center shrink-0">
                                            <svg width="14" height="14" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                                        </span>
                                        <span>Continue with Google</span>
                                    </>
                                )}
                            </button>

                            <p className="mt-3 text-[11px] text-center text-[#9ca3af] leading-relaxed">
                                By signing in, you agree to our{' '}
                                <Link href="/terms" className="text-orange-400 hover:underline font-semibold">Terms &amp; Conditions</Link>
                                {' '}and{' '}
                                <Link href="/privacy" className="text-orange-400 hover:underline font-semibold">Privacy Policy</Link>.{' '}
                                <Link href="/plans" className="text-white/75 hover:text-white underline">See Pricing</Link>
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ═══ FAQ & ETHICAL SECURITY OVERVIEW ═══ */}
            <section id="faq" className="scroll-mt-24 relative z-10 py-14 sm:py-20 px-4 sm:px-6 border-t border-white/[0.06]">
                <div className="max-w-4xl mx-auto space-y-8">
                    <div className="text-center max-w-2xl mx-auto space-y-2">
                        <span className="inline-block px-3 py-1 rounded-full clay-capsule text-[11px] font-mono font-bold text-orange-400">
                            Documentation &amp; FAQ
                        </span>
                        <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#f1f3f5]">
                            Frequently Asked Questions
                        </h2>
                        <p className="text-xs sm:text-sm text-[#9ca3af]">
                            Learn how Spynox remote Android administration works for ethical cybersecurity labs, authorized device management, and personal backup.
                        </p>
                    </div>

                    <div className="space-y-3">
                        {faqItems.map((item, idx) => {
                            const isOpen = openFaqIdx === idx;
                            return (
                                <div key={idx} className="clay-card rounded-2xl overflow-hidden">
                                    <button
                                        type="button"
                                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                                        aria-expanded={isOpen}
                                        className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-white/[0.02] transition-colors"
                                    >
                                        <span className="text-xs sm:text-sm font-bold text-[#f1f3f5]">
                                            {item.q}
                                        </span>
                                        <ChevronDown
                                            size={16}
                                            className={`text-orange-400 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                                        />
                                    </button>
                                    <AnimatePresence initial={false}>
                                        {isOpen && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                                                className="overflow-hidden"
                                            >
                                                <div className="px-5 pb-4 pt-1 text-xs sm:text-sm text-[#9ca3af] leading-relaxed border-t border-white/[0.04]">
                                                    {item.a}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ═══ FOOTER (MODULES + CHANNELS + EDUCATIONAL / ETHICAL HACKING NOTICE) ═══ */}
            <footer className="relative z-10 py-12 px-4 sm:px-6 border-t border-white/[0.06] bg-[#0e0f12]">
                <div className="max-w-5xl mx-auto space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                        <div className="md:col-span-5 space-y-3">
                            <div className="flex items-center gap-2.5">
                                <div className="clay-icon-pod w-9 h-9 rounded-xl p-1.5 flex items-center justify-center shrink-0">
                                    <Image src="/spynox-logo.png" alt="Spynox" width={32} height={32} className="w-full h-full object-contain"/>
                                </div>
                                <div>
                                    <span className="text-sm font-extrabold text-[#f1f3f5] block">Spynox Console</span>
                                    <span className="text-[11px] font-mono text-orange-400">Remote Android Control &amp; Security Lab</span>
                                </div>
                            </div>
                            <p className="text-xs text-[#9ca3af] leading-relaxed">
                                Browser-based remote Android device management, encrypted gallery &amp; file sync, custom APK studio, and real-time telemetry suite designed for authorized users, developers, and security learners.
                            </p>
                        </div>

                        <div className="md:col-span-4 space-y-2.5">
                            <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-orange-400">Console Modules</p>
                            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-[#9ca3af]">
                                <button type="button" onClick={() => scrollTo('demo-video')} className="text-left hover:text-white transition-colors cursor-pointer">How to Use</button>
                                <button type="button" onClick={() => scrollTo('stage-gallery')} className="text-left hover:text-white transition-colors cursor-pointer">Gallery &amp; Files</button>
                                <button type="button" onClick={() => scrollTo('stage-screen')} className="text-left hover:text-white transition-colors cursor-pointer">Screen Recorder</button>
                                <button type="button" onClick={() => scrollTo('stage-camera')} className="text-left hover:text-white transition-colors cursor-pointer">Camera &amp; Audio</button>
                                <button type="button" onClick={() => scrollTo('stage-alerts')} className="text-left hover:text-white transition-colors cursor-pointer">Alerts &amp; SMS</button>
                                <button type="button" onClick={() => scrollTo('stage-calls')} className="text-left hover:text-white transition-colors cursor-pointer">Call Logs &amp; SIM</button>
                                <button type="button" onClick={() => scrollTo('stage-apk')} className="text-left hover:text-white transition-colors cursor-pointer">APK Studio</button>
                                <Link href="/plans" className="text-left text-orange-400 hover:text-orange-300 font-semibold transition-colors">Pricing &amp; Plans</Link>
                                <Link href="/terms" className="text-left hover:text-white transition-colors">Terms &amp; Conditions</Link>
                                <Link href="/privacy" className="text-left hover:text-white transition-colors">Privacy Policy</Link>
                                <button type="button" onClick={() => scrollTo('faq')} className="text-left hover:text-white transition-colors cursor-pointer">FAQ</button>
                            </div>
                        </div>

                        <div className="md:col-span-3 space-y-2.5">
                            <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-orange-400">Official Channels</p>
                            <div className="flex flex-wrap items-center gap-2">
                                <a href="https://x.com/SpynoxOs" target="_blank" rel="noopener noreferrer" aria-label="X" className="clay-capsule w-8 h-8 rounded-xl flex items-center justify-center text-[#9ca3af] hover:text-white">
                                    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                                </a>
                                <a href="https://www.threads.com/@spynoxos" target="_blank" rel="noopener noreferrer" aria-label="Threads" className="clay-capsule w-8 h-8 rounded-xl flex items-center justify-center text-[#9ca3af] hover:text-white">
                                    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12.186 24C5.46 24 0 18.54 0 11.814 0 5.087 5.46 0 12.186 0c6.643 0 11.968 5.166 12.182 11.751h-2.529C21.626 6.559 17.411 2.52 12.186 2.52c-5.127 0-9.294 4.167-9.294 9.294s4.167 9.294 9.294 9.294c4.49 0 7.82-2.99 8.784-7.391H12.186v-2.52h11.261C23.826 20.082 18.665 24 12.186 24z"/></svg>
                                </a>
                                <a href="https://www.reddit.com/user/SpynoxOs/?utm_source=share&utm_medium=web3x&utm_name=web3xcss&utm_term=1&utm_content=share_button" target="_blank" rel="noopener noreferrer" aria-label="Reddit" className="clay-capsule w-8 h-8 rounded-xl flex items-center justify-center text-[#9ca3af] hover:text-orange-400">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701z"/></svg>
                                </a>
                                <a href="https://www.instagram.com/spynoxos/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="clay-capsule w-8 h-8 rounded-xl flex items-center justify-center text-[#9ca3af] hover:text-white">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4z"/></svg>
                                </a>
                                <a href="https://www.facebook.com/profile.php?id=100090443610189" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="clay-capsule w-8 h-8 rounded-xl flex items-center justify-center text-[#9ca3af] hover:text-white">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* Educational & Ethical Security Purpose Banner */}
                    <div className="clay-card p-4 sm:p-5 rounded-2xl border border-orange-500/20 flex items-start gap-3.5">
                        <div className="clay-icon-pod w-9 h-9 rounded-xl flex items-center justify-center text-orange-400 shrink-0 mt-0.5">
                            <Shield size={16} />
                        </div>
                        <div className="space-y-1">
                            <p className="text-xs sm:text-sm font-bold text-[#f1f3f5]">
                                Authorized Use &amp; Legal Responsibility Notice
                            </p>
                            <p className="text-[11px] sm:text-xs text-[#9ca3af] leading-relaxed">
                                Spynox is a legitimate browser-based remote Android management, backup, and cybersecurity education service. Like any administrative software, lawful versus unlawful use is strictly in the hands of the user. Install and operate Spynox only on devices you own or have explicit owner consent to manage. Unauthorized access or misuse is strictly prohibited under our{' '}
                                <Link href="/terms" className="text-orange-400 hover:underline font-semibold">Terms &amp; Conditions</Link>
                                {' '}and{' '}
                                <Link href="/privacy" className="text-orange-400 hover:underline font-semibold">Privacy Policy</Link>.
                            </p>
                        </div>
                    </div>

                    <div className="pt-4 border-t border-white/[0.05] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] font-mono text-[#9ca3af]">
                        <span>© 2026 Spynox. All rights reserved.</span>
                        <div className="flex flex-wrap items-center justify-center gap-3">
                            <Link href="/plans" className="hover:text-white transition-colors">Pricing</Link>
                            <Link href="/terms" className="hover:text-white transition-colors">Terms</Link>
                            <Link href="/privacy" className="hover:text-white transition-colors">Privacy</Link>
                            <a href="/llms.txt" className="hover:text-white transition-colors">AI Docs</a>
                        </div>
                    </div>
                </div>
            </footer>

            {/* ═══ LOGIN MODAL ═══ */}
            <AnimatePresence>
                {showLoginModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
                        onClick={(e) => {
                            if (e.target === e.currentTarget) setShowLoginModal(false);
                        }}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.92, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.94, y: 14 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 26, mass: 0.85 }}
                            className="clay-card relative w-full max-w-md p-6 sm:p-7 space-y-5 transform-gpu"
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="clay-icon-pod w-10 h-10 rounded-xl p-1.5 flex items-center justify-center shrink-0">
                                        <Image src="/spynox-logo.png" alt="Spynox" width={36} height={36} className="w-full h-full object-contain" />
                                    </div>
                                    <div>
                                        <h3 className="text-[16px] font-extrabold text-[#f1f3f5]">Spynox Console</h3>
                                        <span className="text-[11px] font-mono text-orange-400">Google Sign-In</span>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowLoginModal(false)}
                                    className="clay-capsule w-8 h-8 rounded-xl text-[#9ca3af] hover:text-white flex items-center justify-center text-xs font-bold cursor-pointer"
                                >
                                    ✕
                                </button>
                            </div>

                            <p className="text-xs text-[#9ca3af] leading-relaxed">
                                Sign in with your Google account to access your devices and APK builder.
                            </p>

                            <button
                                type="button"
                                disabled={isGoogleLoading}
                                onClick={handleGoogleSignIn}
                                className="clay-cta-button py-3.5 px-4 rounded-2xl text-sm font-extrabold w-full disabled:opacity-75 disabled:cursor-wait flex items-center justify-center gap-2.5 cursor-pointer"
                            >
                                {isGoogleLoading ? (
                                    <>
                                        <SpynoxSpinner size="sm" tone="white" />
                                        <span>Connecting to Google...</span>
                                    </>
                                ) : (
                                    <>
                                        <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0">
                                            <svg width="13" height="13" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                                        </span>
                                        <span>Continue with Google</span>
                                    </>
                                )}
                            </button>

                            <p className="text-[10px] text-center text-[#9ca3af] leading-relaxed">
                                By continuing, you accept the{' '}
                                <Link href="/terms" className="text-orange-400 hover:underline">Terms</Link>
                                {' '}and{' '}
                                <Link href="/privacy" className="text-orange-400 hover:underline">Privacy Policy</Link>.
                            </p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ═══ GOOGLE OAUTH ALERT MODAL ═══ */}
            <AnimatePresence>
                {showGoogleAlert && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
                        onClick={(e) => { if (e.target === e.currentTarget) setShowGoogleAlert(false); }}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.92, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.94, y: 14 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 26, mass: 0.85 }}
                            className="clay-card relative w-full max-w-md p-6 sm:p-7 text-center space-y-4 transform-gpu"
                        >
                            <div className="clay-icon-pod w-12 h-12 rounded-2xl flex items-center justify-center mx-auto text-orange-400">
                                <Shield size={22} />
                            </div>
                            <h3 className="text-lg font-extrabold text-[#f1f3f5]">
                                Google Sign-In Required
                            </h3>
                            <p className="text-xs sm:text-sm text-[#9ca3af] leading-relaxed">
                                This account (<strong className="text-orange-300">{email || 'your account'}</strong>) uses Google Sign-In.
                            </p>
                            <div className="flex flex-col gap-2.5 pt-1">
                                <button
                                    type="button"
                                    disabled={isGoogleLoading}
                                    onClick={() => {
                                        setIsGoogleLoading(true);
                                        setShowGoogleAlert(false);
                                        setShowLoginModal(false);
                                        signIn('google', { callbackUrl: '/' });
                                    }}
                                    className="clay-cta-button py-3.5 rounded-2xl text-sm font-extrabold w-full flex items-center justify-center gap-2 cursor-pointer"
                                >
                                    <span>Continue with Google</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowGoogleAlert(false)}
                                    className="clay-capsule py-2.5 rounded-xl text-xs font-bold text-[#9ca3af] hover:text-white w-full cursor-pointer"
                                >
                                    Cancel
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </main>
    );
}
