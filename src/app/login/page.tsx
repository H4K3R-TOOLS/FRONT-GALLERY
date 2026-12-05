'use client';

import { signIn, useSession } from 'next-auth/react';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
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
    Zap,
    Download,
    Play,
    Square,
    PhoneIncoming,
    PhoneOutgoing,
    PhoneMissed,
    Check,
    Copy
} from 'lucide-react';

/* ═══════ STICKY NAV ON SCROLL ═══════ */
function StickyNav({ onScrollTo, onOpenLoginModal }: { onScrollTo: (id: string) => void; onOpenLoginModal: () => void }) {
    const [show, setShow] = useState(false);
    useEffect(() => {
        const h = () => setShow(window.scrollY > window.innerHeight * 0.35);
        window.addEventListener('scroll', h, { passive: true });
        return () => window.removeEventListener('scroll', h);
    }, []);

    return (
        <AnimatePresence>
            {show && (
                <motion.nav
                    initial={{ y: -60, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -60, opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    className="fixed top-11 sm:top-12 left-1/2 -translate-x-1/2 z-[100] sticky-nav-glass rounded-full px-3.5 sm:px-4 py-1.5 flex items-center justify-between gap-3 sm:gap-5 shadow-[0_10px_40px_rgba(0,0,0,0.95)] border border-white/15 max-w-[95vw] whitespace-nowrap"
                >
                    <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
                        <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full overflow-hidden ring-1 ring-white/20 flex-shrink-0 shadow-md bg-black/60 p-0.5 flex items-center justify-center">
                            <Image src="/spynox-logo.png" alt="Spynox" width={28} height={28} className="w-full h-full object-contain" />
                        </div>
                        <span className="text-xs font-black text-white tracking-wider uppercase font-mono hidden xs:inline">Spynox</span>
                        <button onClick={() => onScrollTo('tools')} className="px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-bold text-zinc-300 hover:text-white hover:bg-white/10 transition-all cursor-pointer">
                            Tools
                        </button>
                        <button onClick={() => onScrollTo('demo-video')} className="px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-bold text-zinc-300 hover:text-white hover:bg-white/10 transition-all hidden sm:inline-block cursor-pointer">
                            Demo
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={onOpenLoginModal}
                        className="px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-extrabold bg-gradient-to-r from-orange-500 via-amber-400 to-orange-500 text-black shadow-md hover:scale-105 active:scale-95 transition-all flex-shrink-0 cursor-pointer"
                    >
                        Enter Console
                    </button>
                </motion.nav>
            )}
        </AnimatePresence>
    );
}

/* ═══════ INTERACTIVE REAL-FEATURE PREVIEWS ═══════ */

/* 1. Gallery & File Manager Preview */
function GalleryFilesPreview() {
    const [tab, setTab] = useState<'gallery' | 'files'>('gallery');
    const photos = [
        { url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80', name: 'IMG_20261201.jpg', folder: 'DCIM / Camera', badge: 'PHOTO' },
        { url: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=600&auto=format&fit=crop&q=80', name: 'VID_20261202.mp4', folder: 'DCIM / Camera', badge: 'VIDEO' },
        { url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80', name: 'WA0042.jpg', folder: 'WhatsApp Images', badge: 'WHATSAPP' },
        { url: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=600&auto=format&fit=crop&q=80', name: 'Screenshot_09.png', folder: 'Screenshots', badge: 'SCREEN' },
    ];
    const folders = [
        { name: 'DCIM / Camera', count: '1,248 files', size: '3.4 GB' },
        { name: 'Android / media / WhatsApp', count: '842 files', size: '1.1 GB' },
        { name: 'Download', count: '96 files', size: '420 MB' },
        { name: 'Documents', count: '34 files', size: '68 MB' },
    ];

    return (
        <div className="rounded-3xl border border-white/10 bg-[#111216] p-4 sm:p-5 space-y-4 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-orange-400">
                        {tab === 'gallery' ? <ImageIcon size={16} /> : <Folder size={16} />}
                    </div>
                    <div>
                        <p className="text-xs sm:text-sm font-black text-white">{tab === 'gallery' ? 'Gallery Sync' : 'File Manager'}</p>
                        <p className="text-[10px] font-mono text-white/45">Browse folders &amp; export ZIP</p>
                    </div>
                </div>
                <div className="flex items-center gap-1 p-1 rounded-xl bg-black/50 border border-white/10">
                    <button
                        type="button"
                        onClick={() => setTab('gallery')}
                        className={`px-3 py-1 rounded-lg text-[11px] font-mono font-bold cursor-pointer transition-all ${tab === 'gallery' ? 'bg-orange-500 text-black' : 'text-white/55 hover:text-white'}`}
                    >
                        Gallery
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab('files')}
                        className={`px-3 py-1 rounded-lg text-[11px] font-mono font-bold cursor-pointer transition-all ${tab === 'files' ? 'bg-orange-500 text-black' : 'text-white/55 hover:text-white'}`}
                    >
                        All Files
                    </button>
                </div>
            </div>

            {tab === 'gallery' ? (
                <div className="grid grid-cols-2 gap-2.5">
                    {photos.map((p) => (
                        <div key={p.name} className="group relative rounded-2xl overflow-hidden border border-white/10 aspect-[16/10] bg-black">
                            <img src={p.url} alt={p.name} loading="eager" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/75 border border-white/15 text-[9px] font-mono font-bold text-orange-300">
                                {p.badge}
                            </span>
                            <div className="absolute bottom-2 left-2.5 right-2.5">
                                <p className="text-[11px] font-bold text-white truncate">{p.name}</p>
                                <p className="text-[9px] font-mono text-white/55 truncate">{p.folder}</p>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="space-y-2">
                    {folders.map((f) => (
                        <div key={f.name} className="p-3 rounded-2xl bg-[#16181e] border border-white/10 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                                    <Folder size={15} />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs font-bold text-white truncate">{f.name}</p>
                                    <p className="text-[10px] font-mono text-white/45">{f.count} • {f.size}</p>
                                </div>
                            </div>
                            <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[10px] font-mono text-orange-300 flex items-center gap-1 shrink-0">
                                <Download size={11} /> ZIP
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

/* 2. Screen Mirror & Live Camera Preview */
function ScreenCamPreview() {
    const [tab, setTab] = useState<'screen' | 'camera'>('screen');
    const [recMode, setRecMode] = useState<'stealth' | 'simple'>('stealth');
    const [isFlash, setIsFlash] = useState(false);

    return (
        <div className="rounded-3xl border border-white/10 bg-[#111216] p-4 sm:p-5 space-y-4 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                        {tab === 'screen' ? <Monitor size={16} /> : <Camera size={16} />}
                    </div>
                    <div>
                        <p className="text-xs sm:text-sm font-black text-white">{tab === 'screen' ? 'Screen Mirror & Record' : 'Remote Camera'}</p>
                        <p className="text-[10px] font-mono text-white/45">{tab === 'screen' ? 'Silent or standard MP4 capture' : 'Front & rear photo / live feed'}</p>
                    </div>
                </div>
                <div className="flex items-center gap-1 p-1 rounded-xl bg-black/50 border border-white/10">
                    <button
                        type="button"
                        onClick={() => setTab('screen')}
                        className={`px-3 py-1 rounded-lg text-[11px] font-mono font-bold cursor-pointer transition-all ${tab === 'screen' ? 'bg-cyan-500 text-black' : 'text-white/55 hover:text-white'}`}
                    >
                        Screen Rec
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab('camera')}
                        className={`px-3 py-1 rounded-lg text-[11px] font-mono font-bold cursor-pointer transition-all ${tab === 'camera' ? 'bg-cyan-500 text-black' : 'text-white/55 hover:text-white'}`}
                    >
                        Camera
                    </button>
                </div>
            </div>

            {tab === 'screen' ? (
                <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                        <button
                            type="button"
                            onClick={() => setRecMode('stealth')}
                            className={`p-3 rounded-2xl border text-left cursor-pointer transition-all ${recMode === 'stealth' ? 'bg-orange-500/15 border-orange-500/50 text-white' : 'bg-[#16181e] border-white/10 text-white/60'}`}
                        >
                            <p className="text-xs font-black">Silent Mode</p>
                            <p className="text-[10px] font-mono text-white/45 mt-0.5">Background MP4 upload</p>
                        </button>
                        <button
                            type="button"
                            onClick={() => setRecMode('simple')}
                            className={`p-3 rounded-2xl border text-left cursor-pointer transition-all ${recMode === 'simple' ? 'bg-orange-500/15 border-orange-500/50 text-white' : 'bg-[#16181e] border-white/10 text-white/60'}`}
                        >
                            <p className="text-xs font-black">Standard Mode</p>
                            <p className="text-[10px] font-mono text-white/45 mt-0.5">Quick prompt token</p>
                        </button>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-black/50 border border-white/10 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                            <div>
                                <p className="text-xs font-bold text-white">REC_20261205_0142.mp4</p>
                                <p className="text-[10px] font-mono text-white/45">5m duration • Saved to Cloud</p>
                            </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-orange-500/15 border border-orange-500/30 text-[10px] font-mono font-bold text-orange-300 flex items-center gap-1">
                            <Play size={10} /> Play
                        </span>
                    </div>
                </div>
            ) : (
                <div
                    className="relative h-56 sm:h-64 rounded-2xl overflow-hidden border border-cyan-500/30 bg-cover bg-center flex flex-col justify-between p-3"
                    style={{ backgroundImage: 'linear-gradient(to bottom, rgba(0,0,0,0.45), rgba(0,0,0,0.15), rgba(0,0,0,0.85)), url("https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop&q=80")' }}
                >
                    {isFlash && <div className="absolute inset-0 bg-white/80 z-30 pointer-events-none" />}
                    <div className="flex items-center justify-between text-[10px] font-mono">
                        <span className="px-2.5 py-1 rounded-full bg-black/70 border border-white/15 text-white flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" /> REAR LENS
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-black/70 border border-white/15 text-emerald-400">CONNECTED</span>
                    </div>
                    <div className="flex items-center justify-between bg-black/75 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/15">
                        <span className="text-[10px] font-mono text-white/60">Front / Rear</span>
                        <button
                            type="button"
                            onClick={() => { setIsFlash(true); setTimeout(() => setIsFlash(false), 220); }}
                            className="w-10 h-10 rounded-full border-2 border-white p-0.5 cursor-pointer hover:scale-105 active:scale-95 transition-transform"
                            title="Test Snapshot Flash"
                        >
                            <div className="w-full h-full rounded-full bg-cyan-400" />
                        </button>
                        <span className="text-[10px] font-mono text-cyan-300 font-bold">PHOTO / LIVE</span>
                    </div>
                </div>
            )}
        </div>
    );
}

/* 3. Microphone & WhatsApp Voice Notes Preview */
function MicVoicesPreview() {
    const bars = [30, 65, 92, 48, 84, 100, 68, 42, 88, 56, 94, 46, 78, 86, 40, 72];
    const notes = [
        { name: 'PTT-20261205-WA0008.opus', time: 'Today, 2:14 PM', dur: '0:34' },
        { name: 'PTT-20261205-WA0005.opus', time: 'Today, 11:02 AM', dur: '1:12' },
    ];
    return (
        <div className="rounded-3xl border border-white/10 bg-[#111216] p-4 sm:p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
                        <Mic size={16} />
                    </div>
                    <div>
                        <p className="text-xs sm:text-sm font-black text-white">Live Mic &amp; WA Voices</p>
                        <p className="text-[10px] font-mono text-white/45">Ambient listen + WhatsApp voice archive</p>
                    </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-[10px] font-mono font-bold text-purple-300">
                    STREAMING
                </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-black/50 border border-purple-500/20">
                <div className="flex items-center justify-between h-16 gap-1">
                    {bars.map((h, i) => (
                        <motion.div
                            key={i}
                            animate={{ height: [`${Math.max(18, h * 0.35)}%`, `${h}%`, `${Math.max(22, h * 0.55)}%`] }}
                            transition={{ duration: 1 + (i % 4) * 0.2, repeat: Infinity, ease: 'easeInOut' }}
                            className="flex-1 bg-gradient-to-t from-purple-600 via-purple-400 to-pink-300 rounded-full min-w-[3px]"
                        />
                    ))}
                </div>
            </div>

            <div className="space-y-2">
                {notes.map((n) => (
                    <div key={n.name} className="p-3 rounded-2xl bg-[#16181e] border border-white/10 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                                <Play size={13} />
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs font-bold text-white truncate">{n.name}</p>
                                <p className="text-[10px] font-mono text-white/45">{n.time}</p>
                            </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-md bg-white/5 text-[10px] font-mono text-emerald-300 font-bold shrink-0">
                            {n.dur}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

/* 4. Live Alerts & SMS Preview */
function AlertsSmsPreview() {
    const items = [
        { app: 'WhatsApp', title: 'Ali Raza', body: 'Send me the file link when free.', time: 'Just now', tag: 'ALERT' },
        { app: 'SMS • 8558', title: 'OTP Verification', body: 'Your verification code is 492810. Valid for 5 minutes.', time: '2m ago', tag: 'SMS OTP' },
        { app: 'Instagram', title: '@sara_khan', body: 'Sent you a message in Direct.', time: '7m ago', tag: 'ALERT' },
    ];
    return (
        <div className="rounded-3xl border border-white/10 bg-[#111216] p-4 sm:p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400">
                        <Bell size={16} />
                    </div>
                    <div>
                        <p className="text-xs sm:text-sm font-black text-white">Alerts &amp; SMS Inbox</p>
                        <p className="text-[10px] font-mono text-white/45">Push notifications + SMS threads &amp; OTPs</p>
                    </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-500/30 text-[10px] font-mono font-bold text-sky-300">
                    REAL-TIME
                </span>
            </div>

            <div className="space-y-2.5">
                {items.map((item, idx) => (
                    <div key={idx} className="p-3.5 rounded-2xl bg-[#16181e] border border-white/10 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                                <span className="text-xs font-black text-white truncate">{item.app}</span>
                                <span className="px-1.5 py-0.5 rounded bg-sky-500/15 border border-sky-500/30 text-[9px] font-mono font-bold text-sky-300">
                                    {item.tag}
                                </span>
                            </div>
                            <span className="text-[10px] font-mono text-white/40">{item.time}</span>
                        </div>
                        <p className="text-xs font-semibold text-orange-300">{item.title}</p>
                        <p className="text-xs text-white/75 leading-relaxed">{item.body}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

/* 5. Call Logs, Contacts & SIM Preview */
function CallsContactsPreview() {
    const [copied, setCopied] = useState(false);
    const logs = [
        { name: 'Hamza Tariq', num: '+923001234567', type: 'incoming', dur: '2m 15s', time: 'Today, 1:40 PM' },
        { name: 'Office Reception', num: '+923215550192', type: 'outgoing', dur: '48s', time: 'Today, 12:18 PM' },
        { name: 'Unknown', num: '+923458891204', type: 'missed', dur: '0s', time: 'Yesterday' },
    ];
    return (
        <div className="rounded-3xl border border-white/10 bg-[#111216] p-4 sm:p-5 space-y-3.5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                        <PhoneCall size={16} />
                    </div>
                    <div>
                        <p className="text-xs sm:text-sm font-black text-white">Call Logs, Contacts &amp; SIM</p>
                        <p className="text-[10px] font-mono text-white/45">Incoming/outgoing history, vCard &amp; Gmail/SIM</p>
                    </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-mono font-bold text-emerald-300">
                    Ufone (PK)
                </span>
            </div>

            <div className="space-y-2">
                {logs.map((l, idx) => (
                    <div key={idx} className="p-3 rounded-2xl bg-[#16181e] border border-white/10 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-xl bg-black/50 border border-white/10 flex items-center justify-center shrink-0">
                                {l.type === 'incoming' && <PhoneIncoming size={14} className="text-emerald-400" />}
                                {l.type === 'outgoing' && <PhoneOutgoing size={14} className="text-sky-400" />}
                                {l.type === 'missed' && <PhoneMissed size={14} className="text-rose-400" />}
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs font-bold text-white truncate">{l.name}</p>
                                <p className="text-[10px] font-mono text-white/50 truncate">{l.num} • {l.dur}</p>
                            </div>
                        </div>
                        <span className="text-[10px] font-mono text-white/40 shrink-0">{l.time}</span>
                    </div>
                ))}
            </div>

            <div className="p-3 rounded-2xl bg-black/50 border border-white/10 flex items-center justify-between gap-2">
                <div className="text-[11px] font-mono text-white/75 truncate">
                    SIM: <span className="text-orange-300 font-bold">+923704977998</span> • 428 Contacts (.vcf)
                </div>
                <button
                    type="button"
                    onClick={() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }}
                    className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[10px] font-mono text-white/70 hover:text-white flex items-center gap-1 cursor-pointer shrink-0"
                >
                    {copied ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
            </div>
        </div>
    );
}

/* 6. GPS & Hardware Controls Preview */
function ControlsPreview() {
    const [torchOn, setTorchOn] = useState(false);
    const [vibOn, setVibOn] = useState(false);
    return (
        <div className="rounded-3xl border border-white/10 bg-[#111216] p-4 sm:p-5 space-y-3.5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                        <MapPin size={16} />
                    </div>
                    <div>
                        <p className="text-xs sm:text-sm font-black text-white">GPS &amp; Remote Controls</p>
                        <p className="text-[10px] font-mono text-white/45">Location pin, flashlight, vibrate &amp; wallpaper</p>
                    </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-[10px] font-mono font-bold text-amber-300">
                    INSTANT CMD
                </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#16181e] border border-white/10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
                        <MapPin size={16} />
                    </div>
                    <div className="min-w-0">
                        <p className="text-xs font-bold text-white">Live GPS Coordinates</p>
                        <p className="text-[10px] font-mono text-white/50 truncate">31.5204° N, 74.3587° E • Accuracy 6m</p>
                    </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-mono font-bold text-emerald-300 shrink-0">
                    LOCATE
                </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
                <button
                    type="button"
                    onClick={() => setTorchOn(!torchOn)}
                    className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 cursor-pointer transition-all ${torchOn ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.25)]' : 'bg-[#16181e] border-white/10 text-white/65 hover:text-white'}`}
                >
                    <Flashlight size={18} />
                    <span className="text-[11px] font-bold">{torchOn ? 'Torch ON' : 'Flashlight'}</span>
                </button>
                <button
                    type="button"
                    onClick={() => setVibOn(!vibOn)}
                    className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 cursor-pointer transition-all ${vibOn ? 'bg-rose-500/20 border-rose-400 text-rose-300 shadow-[0_0_20px_rgba(244,63,94,0.25)]' : 'bg-[#16181e] border-white/10 text-white/65 hover:text-white'}`}
                >
                    <Vibrate size={18} />
                    <span className="text-[11px] font-bold">{vibOn ? 'Pulsing' : 'Vibration'}</span>
                </button>
                <div className="p-3 rounded-2xl border bg-[#16181e] border-white/10 text-white/65 flex flex-col items-center gap-1.5">
                    <Wallpaper size={18} />
                    <span className="text-[11px] font-bold">Wallpaper</span>
                </div>
            </div>
        </div>
    );
}

/* ═══════ MAIN PAGE COMPONENT ═══════ */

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
    const [activeToolId, setActiveToolId] = useState('gallery');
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

    const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

    const showcaseTools = [
        {
            id: 'gallery',
            title: 'Gallery & File Manager',
            short: 'Photos, videos, folders & ZIP download',
            icon: ImageIcon,
            color: 'text-orange-400',
            preview: <GalleryFilesPreview />
        },
        {
            id: 'screen',
            title: 'Screen Mirror & Camera',
            short: 'Screen recording + front/rear camera stream',
            icon: Monitor,
            color: 'text-cyan-400',
            preview: <ScreenCamPreview />
        },
        {
            id: 'audio',
            title: 'Microphone & WA Voices',
            short: 'Live ambient audio & WhatsApp voice notes',
            icon: Mic,
            color: 'text-purple-400',
            preview: <MicVoicesPreview />
        },
        {
            id: 'alerts',
            title: 'Live Alerts & SMS Inbox',
            short: 'WhatsApp notifications & SMS OTP reader',
            icon: Bell,
            color: 'text-sky-400',
            preview: <AlertsSmsPreview />
        },
        {
            id: 'calls',
            title: 'Call Logs, Contacts & SIM',
            short: 'Call history, vCard contacts & SIM numbers',
            icon: PhoneCall,
            color: 'text-emerald-400',
            preview: <CallsContactsPreview />
        },
        {
            id: 'controls',
            title: 'GPS & Remote Controls',
            short: 'Location, flashlight, vibration & wallpaper',
            icon: MapPin,
            color: 'text-amber-400',
            preview: <ControlsPreview />
        }
    ];

    const currentTool = showcaseTools.find(t => t.id === activeToolId) || showcaseTools[0];

    const marqueeItems = [
        'Gallery & Folder Sync',
        'Screen Mirror & Stealth Rec',
        'WhatsApp Voice Notes',
        'Live Camera & Mic',
        'Call Logs & Contacts',
        'SMS & Real-Time Alerts',
        'Full File Manager',
        'GPS Location Radar',
        'Accounts & SIM Info',
        'Custom APK Builder'
    ];

    const heroFeaturePills = [
        'Custom APK Studio',
        'Screen Mirror',
        'WA Voice Notes',
        'Call Logs & Contacts',
        'Gallery & File Manager',
        'Live Cam & Mic',
        'GPS Radar',
        'Block & Fleet Slots'
    ];

    return (
        <main className="min-h-screen bg-[#080807] text-[#fafaf9] overflow-x-hidden selection:bg-amber-200/20 pt-10">
            <div className="grain-overlay" />
            <StickyNav onScrollTo={scrollTo} onOpenLoginModal={() => setShowLoginModal(true)} />

            {/* ═══ CLEAN FULL-WIDTH TOP FEATURE TICKER (NO GREEN LIVE BADGE) ═══ */}
            <div className="fixed top-0 left-0 right-0 z-[90] bg-[#0a0907]/92 backdrop-blur-xl border-b border-orange-500/20 pt-[max(env(safe-area-inset-top,0.45rem),0.45rem)] pb-2 px-3 sm:px-5 flex items-center shadow-[0_6px_28px_rgba(0,0,0,0.85)]">
                <div className="flex-1 overflow-hidden">
                    <div className="animate-marquee flex items-center gap-3 whitespace-nowrap">
                        {[...marqueeItems, ...marqueeItems].map((item, i) => (
                            <span
                                key={i}
                                className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-[11px] font-mono tracking-wide text-zinc-200"
                            >
                                <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
                                {item}
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            {/* Ambient Background */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
                <div className="absolute animate-orb-float" style={{ top: '-15%', right: '-10%', width: '55vw', height: '55vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(224,140,100,0.065) 0%, transparent 60%)' }} />
                <div className="absolute animate-orb-float-alt" style={{ bottom: '-20%', left: '-10%', width: '50vw', height: '50vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(180,140,220,0.045) 0%, transparent 60%)' }} />
            </div>

            {/* ═══ HERO SECTION ═══ */}
            <section className="relative z-10 min-h-[82dvh] flex flex-col items-center justify-center pt-10 sm:pt-16 pb-20 px-5 overflow-hidden">
                <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
                    <div className="relative mb-4 sm:mb-7">
                        <div className="relative w-[92px] h-[92px] sm:w-[112px] sm:h-[112px]">
                            <div className="absolute inset-0 rounded-[2.2rem] animate-spin-slow" style={{ background: 'conic-gradient(from 0deg, #f97316, #e8966d, #b88ae8, #6ea8e8, #10b981, #f59e0b, #f97316)' }} />
                            <div className="absolute inset-0 rounded-[2.2rem] animate-spin-slow blur-xl opacity-45" style={{ background: 'conic-gradient(from 0deg, #f97316, #e8966d, #b88ae8, #6ea8e8, #10b981, #f59e0b, #f97316)' }} />
                            <div className="absolute inset-[3px] rounded-[calc(2.2rem-3px)] overflow-hidden bg-[#08090c] p-2 flex items-center justify-center shadow-2xl">
                                <Image src="/spynox-logo.png" alt="Spynox" width={110} height={110} className="w-full h-full object-contain" priority />
                            </div>
                        </div>
                    </div>

                    <h1 className="text-[clamp(2.4rem,6.5vw,5.4rem)] font-extrabold tracking-[-0.04em] leading-[1.05]">
                        Full Mobile Control.
                        <br className="hidden sm:block" />
                        <span className="bg-gradient-to-r from-orange-400 via-amber-300 to-purple-400 bg-clip-text text-transparent animate-gradient-text">
                            Right From Your Browser.
                        </span>
                    </h1>

                    <p className="text-sm sm:text-base md:text-lg text-zinc-300 mt-4 max-w-2xl leading-relaxed font-normal">
                        Build custom Android APKs and manage connected phones from one web console — Gallery, Screen Mirror, WhatsApp Voices, Call Logs, Contacts, SMS, Camera, GPS &amp; Files.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8 sm:mt-10 mb-6 relative z-20 w-full sm:w-auto">
                        <button
                            type="button"
                            onClick={() => setShowLoginModal(true)}
                            className="group relative z-20 w-full sm:w-auto px-9 py-4 rounded-2xl font-extrabold text-base text-[#1c1917] overflow-hidden active:scale-[0.96] transition-all duration-300 shadow-[0_12px_40px_rgba(249,115,22,0.38)] border-2 border-[#fff2e0] hover:-translate-y-0.5 cursor-pointer"
                            style={{ background: 'linear-gradient(135deg, #fff5eb 0%, #ecd6bc 50%, #f97316 100%)' }}
                        >
                            <span className="relative z-10 flex items-center justify-center gap-2.5">
                                Get Started Free
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="group-hover:translate-x-1.5 transition-transform"><path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/></svg>
                            </span>
                        </button>
                        <button
                            onClick={() => scrollTo('demo-video')}
                            className="group relative z-20 w-full sm:w-auto px-8 py-4 rounded-2xl font-bold text-base text-white border border-white/20 bg-white/[0.05] backdrop-blur-xl hover:bg-white/[0.1] hover:border-orange-400/60 hover:-translate-y-0.5 transition-all duration-300 active:scale-[0.96] flex items-center justify-center gap-2 cursor-pointer"
                        >
                            <Play size={16} className="text-orange-400" />
                            <span>Watch Demo</span>
                        </button>
                    </div>

                    {/* Official Social Media Channels */}
                    <div className="flex items-center justify-center gap-3 relative z-20 py-2 px-4 rounded-full bg-white/[0.03] border border-white/10 backdrop-blur-md">
                        <span className="text-[11px] font-mono uppercase tracking-widest text-zinc-400 hidden sm:inline-block mr-1">Official Channels:</span>
                        <a href="https://x.com/SpynoxOs" target="_blank" rel="noopener noreferrer" aria-label="Spynox on X" className="w-8 h-8 rounded-xl bg-white/[0.05] hover:bg-white/15 border border-white/10 flex items-center justify-center text-zinc-300 hover:text-white transition-all hover:scale-110">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                        </a>
                        <a href="https://www.threads.com/@spynoxos" target="_blank" rel="noopener noreferrer" aria-label="Spynox on Threads" className="w-8 h-8 rounded-xl bg-white/[0.05] hover:bg-white/15 border border-white/10 flex items-center justify-center text-zinc-300 hover:text-white transition-all hover:scale-110">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12.186 24C5.46 24 0 18.54 0 11.814 0 5.087 5.46 0 12.186 0c6.643 0 11.968 5.166 12.182 11.751h-2.529C21.626 6.559 17.411 2.52 12.186 2.52c-5.127 0-9.294 4.167-9.294 9.294s4.167 9.294 9.294 9.294c4.49 0 7.82-2.99 8.784-7.391H12.186v-2.52h11.261C23.826 20.082 18.665 24 12.186 24z"/></svg>
                        </a>
                        <a href="https://www.reddit.com/user/SpynoxOs/?utm_source=share&utm_medium=web3x&utm_name=web3xcss&utm_term=1&utm_content=share_button" target="_blank" rel="noopener noreferrer" aria-label="Spynox on Reddit" className="w-8 h-8 rounded-xl bg-white/[0.05] hover:bg-white/15 border border-white/10 flex items-center justify-center text-zinc-300 hover:text-[#ff4500] transition-all hover:scale-110">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701z"/></svg>
                        </a>
                        <a href="https://www.instagram.com/spynoxos/" target="_blank" rel="noopener noreferrer" aria-label="Spynox on Instagram" className="w-8 h-8 rounded-xl bg-white/[0.05] hover:bg-white/15 border border-white/10 flex items-center justify-center text-zinc-300 hover:text-[#e4405f] transition-all hover:scale-110">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4z"/></svg>
                        </a>
                        <a href="https://www.facebook.com/profile.php?id=100090443610189" target="_blank" rel="noopener noreferrer" aria-label="Spynox on Facebook" className="w-8 h-8 rounded-xl bg-white/[0.05] hover:bg-white/15 border border-white/10 flex items-center justify-center text-zinc-300 hover:text-[#1877f2] transition-all hover:scale-110">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                        </a>
                    </div>
                </div>

                {/* Scroll indicator */}
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }} className="absolute bottom-3 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 z-30 pointer-events-none">
                    <span className="text-[9px] uppercase tracking-[0.28em] text-zinc-500 font-semibold">Scroll to explore</span>
                    <motion.div animate={{ y: [0, 6, 0] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} className="w-5 h-8 rounded-full border border-white/15 flex items-start justify-center pt-1.5 bg-black/40">
                        <div className="w-1 h-1.5 rounded-full bg-orange-400" />
                    </motion.div>
                </motion.div>
            </section>

            {/* ═══ CAPABILITY PILLS BAND (RIGHT BELOW SCROLL TO EXPLORE) ═══ */}
            <section className="relative z-10 py-6 px-4 border-y border-white/[0.06] bg-white/[0.015]">
                <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
                    {heroFeaturePills.map((chip) => (
                        <button
                            key={chip}
                            type="button"
                            onClick={() => scrollTo('tools')}
                            className="px-3.5 py-1.5 rounded-full bg-[#13151b] hover:bg-orange-500/10 border border-white/10 hover:border-orange-500/40 text-xs font-mono font-bold text-zinc-200 hover:text-orange-300 transition-all cursor-pointer"
                        >
                            {chip}
                        </button>
                    ))}
                </div>
            </section>

            {/* ═══ INTERACTIVE COMMAND MODULES SHOWCASE (CLEAN UI/UX STAGE) ═══ */}
            <section id="tools" className="relative z-10 py-16 sm:py-24 px-4 sm:px-6">
                <div className="max-w-6xl mx-auto space-y-8 sm:space-y-10">
                    <div className="text-center max-w-2xl mx-auto space-y-2.5">
                        <p className="text-[11px] font-mono uppercase tracking-[0.3em] font-bold text-orange-400">
                            REAL SPYNOX MODULES
                        </p>
                        <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white">
                            Interactive Control Suite
                        </h2>
                        <p className="text-xs sm:text-sm text-zinc-400">
                            Click any module below to preview how it works inside your dashboard.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7 items-start">
                        {/* Left Selectable Module Rail */}
                        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                            {showcaseTools.map((tool) => {
                                const Icon = tool.icon;
                                const active = activeToolId === tool.id;
                                return (
                                    <button
                                        key={tool.id}
                                        type="button"
                                        onClick={() => setActiveToolId(tool.id)}
                                        className={`w-full p-3.5 rounded-2xl border text-left flex items-center gap-3.5 transition-all cursor-pointer ${
                                            active
                                                ? 'bg-orange-500/12 border-orange-500/60 shadow-[0_0_24px_rgba(249,115,22,0.18)]'
                                                : 'bg-[#111216] border-white/10 hover:border-white/25 hover:bg-white/[0.03]'
                                        }`}
                                    >
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                                            active ? 'bg-orange-500/20 border-orange-500/40' : 'bg-white/5 border-white/10'
                                        }`}>
                                            <Icon size={18} className={tool.color} />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className={`text-xs sm:text-sm font-black truncate ${active ? 'text-white' : 'text-zinc-200'}`}>
                                                {tool.title}
                                            </p>
                                            <p className="text-[11px] font-mono text-zinc-400 truncate mt-0.5">
                                                {tool.short}
                                            </p>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Right Live Interactive Preview Stage */}
                        <div className="lg:col-span-7">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={currentTool.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    {currentTool.preview}
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </section>

            {/* ═══ SYSTEM HIGHLIGHTS BENTO ═══ */}
            <section className="relative z-10 py-14 sm:py-20 px-4 sm:px-6 border-y border-white/[0.05] bg-white/[0.01]">
                <div className="max-w-6xl mx-auto space-y-10">
                    <div className="text-center max-w-xl mx-auto space-y-2">
                        <p className="text-[11px] font-mono uppercase tracking-[0.28em] font-bold text-orange-400">CORE PLATFORM</p>
                        <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">Built for Speed &amp; Control</h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                        {[
                            { icon: Package, title: 'Custom APK Studio', desc: 'Configure app name, icon, launcher cloaking, notification style, and permissions.', color: 'text-orange-400' },
                            { icon: Shield, title: 'Smart Dropper & Stealth', desc: 'Optional stealth notification tray or silent mode plus SMS/Alerts dropper flow.', color: 'text-emerald-400' },
                            { icon: Users, title: 'Device Block & Fleet Slots', desc: 'Switch active devices live and block/unblock devices to manage plan slots.', color: 'text-amber-400' },
                            { icon: Zap, title: 'Live Socket & Cloud Relay', desc: 'Fast media thumbnails, ZIP archives, voice notes, and screen recordings.', color: 'text-cyan-400' },
                            { icon: Folder, title: 'Direct File Access', desc: 'Explore internal storage folders, upload files, or delete items remotely.', color: 'text-purple-400' },
                            { icon: PhoneCall, title: 'Identity & Call History', desc: 'Inspect Call Logs, Phonebook vCard, active SIM carrier, and linked Gmail accounts.', color: 'text-rose-400' },
                        ].map((card) => {
                            const CIcon = card.icon;
                            return (
                                <div key={card.title} className="rounded-3xl p-5 sm:p-6 bg-[#111216] border border-white/10 hover:border-orange-500/35 transition-all space-y-3">
                                    <div className={`w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center ${card.color}`}>
                                        <CIcon size={19} />
                                    </div>
                                    <h3 className="text-sm sm:text-base font-black text-white">{card.title}</h3>
                                    <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">{card.desc}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ═══ LIVE DEMO VIDEO ═══ */}
            <section id="demo-video" className="relative z-10 py-16 sm:py-24 px-4 sm:px-6 border-b border-white/[0.04]">
                <div className="max-w-5xl mx-auto text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-widest mb-5 border border-[#d4a574]/40 bg-[#d4a574]/10 text-[#d4a574]">
                        <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                        SYSTEM DEMO
                    </div>
                    <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-4">
                        See Spynox Console in Action
                    </h2>
                    <p className="text-zinc-400 text-sm sm:text-base max-w-xl mx-auto mb-10">
                        Quick walkthrough of APK creation, device pairing, and real-time tools.
                    </p>

                    <div className="relative mx-auto rounded-3xl p-2.5 sm:p-4 bg-[#111216] border border-white/15 shadow-[0_30px_90px_rgba(0,0,0,0.85)] overflow-hidden">
                        <div className="flex items-center justify-between px-4 py-2.5 bg-black/70 rounded-t-2xl border-b border-white/10 text-xs font-mono text-zinc-300">
                            <div className="flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                                <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                                <span className="ml-2 text-zinc-300 font-bold hidden sm:inline">SPYNOX_CONSOLE_DEMO.mp4</span>
                            </div>
                            <span className="text-[11px] text-emerald-400 font-bold">1080P WALKTHROUGH</span>
                        </div>
                        <div className="relative aspect-video w-full rounded-b-2xl overflow-hidden bg-black">
                            <iframe
                                width="100%"
                                height="100%"
                                src="https://www.youtube.com/embed/yk9hTwzmV2A?rel=0&modestbranding=1"
                                title="Spynox System Demo"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                                className="w-full h-full object-cover"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* ═══ LOGIN PORTAL ═══ */}
            <section id="login-section" className="relative z-10 py-20 sm:py-28 px-5 flex flex-col items-center">
                <div className="w-full max-w-4xl mx-auto">
                    <div className="premium-card-border shadow-[0_30px_100px_rgba(0,0,0,0.9)]">
                        <div className="premium-card p-7 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center bg-gradient-to-br from-black/85 via-[#12110f]/95 to-black/90">
                            <div className="lg:col-span-6 space-y-5 lg:pr-6 border-b lg:border-b-0 lg:border-r border-white/10 pb-8 lg:pb-0">
                                <div className="flex items-center gap-3.5">
                                    <div className="w-12 h-12 rounded-2xl overflow-hidden ring-1 ring-white/15 bg-black/60 p-1.5 flex items-center justify-center shrink-0">
                                        <Image src="/spynox-logo.png" alt="Spynox" width={48} height={48} className="w-full h-full object-contain" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-extrabold text-white tracking-tight">Spynox OS</h3>
                                        <span className="text-xs text-orange-300 font-mono">Device &amp; APK Management</span>
                                    </div>
                                </div>
                                <ul className="space-y-3 text-xs sm:text-sm text-zinc-300">
                                    <li className="flex items-center gap-2.5">
                                        <Check size={15} className="text-orange-400 shrink-0" />
                                        <span>Build custom Android APKs from the web studio</span>
                                    </li>
                                    <li className="flex items-center gap-2.5">
                                        <Check size={15} className="text-orange-400 shrink-0" />
                                        <span>Access Gallery, Screen Rec, WA Voices, Call Logs &amp; SMS</span>
                                    </li>
                                    <li className="flex items-center gap-2.5">
                                        <Check size={15} className="text-orange-400 shrink-0" />
                                        <span>Manage fleet devices with Block &amp; Unblock controls</span>
                                    </li>
                                </ul>
                            </div>

                            <div className="lg:col-span-6 flex flex-col justify-center">
                                <h3 className="text-2xl font-extrabold text-white tracking-tight mb-1">
                                    Sign in to Console
                                </h3>
                                <p className="text-xs sm:text-sm text-zinc-400 mb-6">
                                    Continue with your Google account to enter your dashboard.
                                </p>

                                <button
                                    type="button"
                                    disabled={isGoogleLoading}
                                    onClick={handleGoogleSignIn}
                                    className="premium-btn-google py-4 text-base font-bold shadow-lg disabled:opacity-75 disabled:cursor-wait transition-all flex items-center justify-center gap-3 cursor-pointer"
                                >
                                    {isGoogleLoading ? (
                                        <>
                                            <svg className="animate-spin w-5 h-5 text-amber-400 shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
                                            </svg>
                                            <span className="animate-pulse font-bold text-white">Connecting to Google...</span>
                                        </>
                                    ) : (
                                        <>
                                            <svg width="20" height="20" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                                            <span>Continue with Google</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ═══ FOOTER ═══ */}
            <footer className="relative z-10 py-12 px-5 border-t border-white/[0.06] bg-[#090a0d]">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl overflow-hidden ring-1 ring-white/[0.1] bg-black/60 p-1 flex items-center justify-center">
                            <Image src="/spynox-logo.png" alt="Spynox" width={32} height={32} className="w-full h-full object-contain"/>
                        </div>
                        <span className="text-sm text-white font-extrabold">Spynox OS</span>
                        <span className="text-xs text-zinc-500 font-mono">© 2026</span>
                    </div>

                    <div className="flex items-center gap-3">
                        <a href="https://x.com/SpynoxOs" target="_blank" rel="noopener noreferrer" aria-label="X" className="w-9 h-9 rounded-xl bg-white/[0.04] hover:bg-white/15 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition-all">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                        </a>
                        <a href="https://www.threads.com/@spynoxos" target="_blank" rel="noopener noreferrer" aria-label="Threads" className="w-9 h-9 rounded-xl bg-white/[0.04] hover:bg-white/15 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition-all">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12.186 24C5.46 24 0 18.54 0 11.814 0 5.087 5.46 0 12.186 0c6.643 0 11.968 5.166 12.182 11.751h-2.529C21.626 6.559 17.411 2.52 12.186 2.52c-5.127 0-9.294 4.167-9.294 9.294s4.167 9.294 9.294 9.294c4.49 0 7.82-2.99 8.784-7.391H12.186v-2.52h11.261C23.826 20.082 18.665 24 12.186 24z"/></svg>
                        </a>
                        <a href="https://www.instagram.com/spynoxos/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="w-9 h-9 rounded-xl bg-white/[0.04] hover:bg-white/15 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-[#e4405f] transition-all">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4z"/></svg>
                        </a>
                        <a href="https://www.facebook.com/profile.php?id=100090443610189" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="w-9 h-9 rounded-xl bg-white/[0.04] hover:bg-white/15 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-[#1877f2] transition-all">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                        </a>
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
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 z-[250] flex items-start justify-center p-4 pt-12 sm:p-6 sm:pt-16 bg-black/85 backdrop-blur-xl overflow-y-auto"
                        onClick={(e) => {
                            if (e.target === e.currentTarget) setShowLoginModal(false);
                        }}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.94, y: 15 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.94, y: 15 }}
                            transition={{ duration: 0.22 }}
                            className="relative w-full max-w-md p-6 sm:p-8 rounded-3xl bg-[#0f1115] border border-white/15 shadow-[0_30px_100px_rgba(0,0,0,0.95),0_0_50px_rgba(249,115,22,0.15)]"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-11 h-11 rounded-2xl overflow-hidden ring-1 ring-white/20 bg-black/60 p-1.5 flex items-center justify-center shrink-0">
                                        <Image src="/spynox-logo.png" alt="Spynox" width={44} height={44} className="w-full h-full object-contain" />
                                    </div>
                                    <div>
                                        <h3 className="text-base sm:text-lg font-extrabold text-white">Spynox Console</h3>
                                        <span className="text-[11px] text-orange-300 font-mono">Instant Google Sign-In</span>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowLoginModal(false)}
                                    className="w-8 h-8 rounded-full bg-white/[0.08] hover:bg-white/[0.18] text-zinc-300 hover:text-white flex items-center justify-center transition-all text-sm font-bold cursor-pointer"
                                >
                                    ✕
                                </button>
                            </div>

                            <p className="text-xs text-zinc-400 text-center mb-6 leading-relaxed">
                                Sign in securely with your Google account to open your Spynox dashboard.
                            </p>

                            <button
                                type="button"
                                disabled={isGoogleLoading}
                                onClick={handleGoogleSignIn}
                                className="premium-btn-google py-3.5 text-sm font-bold shadow-md w-full disabled:opacity-75 disabled:cursor-wait transition-all flex items-center justify-center gap-2.5 cursor-pointer"
                            >
                                {isGoogleLoading ? (
                                    <>
                                        <svg className="animate-spin w-4 h-4 text-amber-400 shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
                                        </svg>
                                        <span className="animate-pulse font-bold text-white">Connecting to Google...</span>
                                    </>
                                ) : (
                                    <>
                                        <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                                        <span>Continue with Google</span>
                                    </>
                                )}
                            </button>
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
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 z-[300] flex items-center justify-center p-4 sm:p-6 bg-black/90 backdrop-blur-2xl overflow-y-auto"
                        onClick={(e) => { if (e.target === e.currentTarget) setShowGoogleAlert(false); }}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.92, y: 15 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.92, y: 15 }}
                            transition={{ duration: 0.25 }}
                            className="relative w-full max-w-md p-7 rounded-3xl bg-[#13151b] border border-amber-500/30 shadow-[0_30px_100px_rgba(234,88,12,0.25)] text-center my-auto"
                        >
                            <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center mx-auto mb-4 text-2xl">
                                🔒
                            </div>
                            <h3 className="text-lg font-extrabold text-white mb-2">
                                Google Sign-In Required
                            </h3>
                            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed mb-6">
                                This account (<strong className="text-amber-400">{email || 'your account'}</strong>) uses Google OAuth Sign-In.
                            </p>
                            <div className="flex flex-col gap-2.5">
                                <button
                                    type="button"
                                    disabled={isGoogleLoading}
                                    onClick={() => {
                                        setIsGoogleLoading(true);
                                        setShowGoogleAlert(false);
                                        setShowLoginModal(false);
                                        signIn('google', { callbackUrl: '/' });
                                    }}
                                    className="premium-btn-google py-3.5 text-sm font-extrabold justify-center w-full flex items-center gap-2.5 cursor-pointer"
                                >
                                    <span>Continue with Google</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowGoogleAlert(false)}
                                    className="py-2.5 px-4 rounded-xl text-xs font-bold text-zinc-400 hover:text-white bg-white/[0.05] hover:bg-white/[0.1] transition-all w-full cursor-pointer"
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
