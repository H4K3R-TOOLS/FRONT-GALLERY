'use client';

import { signIn, useSession } from 'next-auth/react';
import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { motion, useInView, AnimatePresence } from 'framer-motion';

/* ═══════ HELPER & INTERACTIVE COMPONENTS ═══════ */

/* Sticky nav appearing on scroll (Bottom on mobile to prevent marquee overlap & top-12 on desktop) */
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
                    transition={{ duration: 0.25 }}
                    className="fixed top-11 sm:top-12 left-1/2 -translate-x-1/2 z-[100] sticky-nav-glass rounded-full px-3.5 sm:px-4 py-1.5 flex items-center justify-between gap-3 sm:gap-6 shadow-[0_10px_40px_rgba(0,0,0,0.95)] border border-white/15 max-w-[95vw] whitespace-nowrap"
                >
                    <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
                        <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full overflow-hidden ring-1 ring-white/20 flex-shrink-0 shadow-md bg-black/60 p-0.5 flex items-center justify-center">
                            <Image src="/spynox-logo.png" alt="Spynox" width={28} height={28} className="w-full h-full object-contain" />
                        </div>
                        <span className="text-xs font-black text-white tracking-wider uppercase font-mono hidden xs:inline">Spynox</span>
                        <button onClick={() => onScrollTo('tools')} className="px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-bold text-zinc-300 hover:text-white hover:bg-white/10 transition-all">
                            Tools
                        </button>
                        <button onClick={() => onScrollTo('demo-video')} className="px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-bold text-zinc-300 hover:text-white hover:bg-white/10 transition-all hidden sm:inline-block">
                            Demo
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={onOpenLoginModal}
                        className="px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-extrabold bg-gradient-to-r from-orange-500 via-amber-400 to-orange-500 text-black shadow-md hover:scale-105 active:scale-95 transition-all flex-shrink-0 cursor-pointer"
                    >
                        Enter App
                    </button>
                </motion.nav>
            )}
        </AnimatePresence>
    );
}

/* Animated number counter */
function Counter({ target, suffix = '', prefix = '' }: { target: number; suffix?: string; prefix?: string }) {
    const ref = useRef<HTMLSpanElement>(null);
    const inView = useInView(ref, { once: true });
    const [count, setCount] = useState(0);
    useEffect(() => {
        if (!inView) return;
        const duration = 2200;
        const start = Date.now();
        const timer = setInterval(() => {
            const progress = Math.min((Date.now() - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 4);
            setCount(Math.round(eased * target));
            if (progress >= 1) clearInterval(timer);
        }, 16);
        return () => clearInterval(timer);
    }, [inView, target]);
    return <span ref={ref}>{prefix}{count}{suffix}</span>;
}

/* Zero-lag static wrapper (always 100% visible on scroll with zero fading/blanking) */
function Reveal({ children, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
    return <div className={className}>{children}</div>;
}

/* Static card wrapper (zero 3D mouse wiggling or CPU GPU tilt thrashing) */
function MagneticCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
    return <div className={className}>{children}</div>;
}

/* ═══════ BESPOKE TOOL VISUAL PREVIEWS ═══════ */

/* 1. Realistic & Showstopping Gallery Sync Preview (Mobile & Desktop Perfect) */
function GalleryPreview() {
    const photos = [
        { url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80', name: 'IMG_20261124_1842.jpg', meta: 'DCIM/Camera • 4.2 MB • 1080p', tag: 'Synced', badge: 'CAMERA' },
        { url: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=600&auto=format&fit=crop&q=80', name: 'VID_20261124_2110.mp4', meta: 'DCIM/Camera • 18.6 MB • HD Video', tag: 'Cloud Ready', badge: 'VIDEO' },
        { url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80', name: 'IMG-20261125-WA0014.jpg', meta: 'WhatsApp Images • 1.8 MB', tag: 'Synced', badge: 'WHATSAPP' },
        { url: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=600&auto=format&fit=crop&q=80', name: 'Screenshot_20261125.png', meta: 'Pictures/Screenshots • 940 KB', tag: 'Synced', badge: 'SCREENSHOT' },
    ];
    const [activeTab, setActiveTab] = useState('All Media (4,218)');
    return (
        <div className="w-full rounded-2xl sm:rounded-3xl overflow-hidden border border-amber-500/30 bg-gradient-to-b from-[#181411] via-[#0f0c0a] to-black shadow-[0_20px_50px_rgba(0,0,0,0.8)] mt-4 sm:mt-6 p-3.5 sm:p-5">
            {/* Cloud Media Tunnel Header HUD */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-white/10 gap-3">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-black font-extrabold text-base shadow-[0_0_20px_rgba(245,158,11,0.5)] flex-shrink-0">
                        G
                    </div>
                    <div className="min-w-0 flex-1">
                        <div className="text-sm sm:text-base font-extrabold text-white flex flex-wrap items-center gap-2">
                            <span>Gallery & Folder Sync</span>
                            <span className="text-[10px] font-mono text-amber-400 px-2.5 py-0.5 rounded-full bg-amber-400/10 border border-amber-400/20 whitespace-nowrap">BULK ZIP READY</span>
                        </div>
                        <div className="text-[11px] font-mono text-zinc-400 mt-0.5 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
                            <span className="truncate">Encrypted Socket &amp; Cloud Relay Active</span>
                        </div>
                    </div>
                </div>
                <button className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-extrabold hover:bg-amber-500/25 transition-all flex items-center justify-center gap-1.5 shadow-sm flex-shrink-0">
                    <span>⚡ Auto-Sync Active</span>
                </button>
            </div>

            {/* Filter Pill Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-3 mb-1 scrollbar-none -mx-1 px-1">
                {['All Media (4,218)', 'Photos', 'Videos', 'WhatsApp Media'].map((tab) => (
                    <button key={tab} onClick={() => setActiveTab(tab)}
                            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap transition-all ${activeTab === tab ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-black shadow-md' : 'bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10 border border-white/5'}`}>
                        {tab}
                    </button>
                ))}
            </div>

            {/* High-Resolution Masonry/Grid View (Single column on mobile so full photo shows without dark band overlap, 2 columns on desktop) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-2">
                {photos.map((p, idx) => (
                    <div key={idx} className="group/photo relative rounded-2xl overflow-hidden border border-white/15 bg-black/60 aspect-[16/10] sm:aspect-[16/11] shadow-lg transition-all duration-500 hover:border-amber-400/60 hover:shadow-[0_10px_30px_rgba(245,158,11,0.25)] flex flex-col justify-between">
                        <img 
                            src={p.url} 
                            alt={p.name} 
                            loading="eager" 
                            decoding="async" 
                            className="absolute inset-0 w-full h-full object-cover group-hover/photo:scale-110 transition-transform duration-700 pointer-events-none" 
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent opacity-85 group-hover/photo:opacity-95 transition-opacity" />
                        
                        {/* Top Badges */}
                        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between z-10">
                            <span className="px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-md border border-amber-400/30 text-[9px] font-extrabold font-mono text-amber-300 shadow-sm">
                                {p.badge}
                            </span>
                            <div className="px-2 py-0.5 rounded-full bg-black/80 backdrop-blur-md border border-white/15 flex items-center gap-1 text-[9px] font-bold text-emerald-400 shadow-sm">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                {p.tag}
                            </div>
                        </div>

                        {/* Bottom Metadata & Hover Actions */}
                        <div className="absolute bottom-2.5 left-2.5 right-2.5 z-10">
                            <div className="text-xs sm:text-sm font-extrabold text-white truncate drop-shadow-md group-hover/photo:text-amber-300 transition-colors">{p.name}</div>
                            <div className="text-[10px] sm:text-[11px] text-zinc-300/90 font-mono mt-0.5 truncate">{p.meta}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Bottom Status Ribbon */}
            <div className="mt-4 pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between text-[11px] text-zinc-400 font-mono gap-1">
                <span>Storage: <strong className="text-amber-400">512 GB</strong> (12.6% Used by Telemetry)</span>
                <span className="text-emerald-400 font-bold">✔ 100% EXIF PRESERVED</span>
            </div>
        </div>
    );
}

/* 2. Remote Camera Viewfinder Preview (Clean Portrait Scanner & Compact Shutter Bar) */
function CameraPreview() {
    const [flash, setFlash] = useState('AUTO');
    const [isCapturing, setIsCapturing] = useState(false);
    const [toast, setToast] = useState('');

    const handleCapture = () => {
        setIsCapturing(true);
        setToast('📸 48MP High-Res RAW Snapshot Captured & Preserved in Cloud Vault');
        setTimeout(() => setIsCapturing(false), 450);
        setTimeout(() => setToast(''), 3500);
    };

    const girlImg = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1000&auto=format&fit=crop&q=80';

    return (
        <div className="w-full mt-4 sm:mt-6 rounded-3xl sm:rounded-[2rem] overflow-hidden border border-cyan-500/40 shadow-[0_25px_70px_rgba(0,0,0,0.95)] relative group bg-black">
            
            {/* The Wall-to-Wall Live Optical Feed (Girl Portrait with Continuous Scanner) */}
            <div className="w-full h-[360px] sm:h-[420px] md:h-[460px] relative bg-cover bg-center flex flex-col justify-between p-3 sm:p-5"
                 style={{ backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.05) 40%, rgba(0,0,0,0.25) 75%, rgba(0,0,0,0.85) 100%), url("${girlImg}")` }}>
                
                {/* Shutter White Flash Animation */}
                {isCapturing && <div className="absolute inset-0 bg-white z-50 animate-fade-out pointer-events-none" />}

                {/* Top Glassmorphic HUD Bar (Transparent over image) */}
                <div className="flex items-center justify-between z-10">
                    <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/15 text-[11px] font-mono shadow-lg">
                        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                        <span className="font-extrabold text-white tracking-wider">OPTICAL FEED</span>
                        <span className="text-cyan-400 font-bold hidden xs:inline">• ZERO LATENCY</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-[11px] bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/15 text-zinc-300 shadow-lg">
                        <span className="text-emerald-400 font-bold">● 14 ms</span>
                        <span className="hidden sm:inline text-zinc-500">|</span>
                        <span className="hidden sm:inline text-zinc-300">ISO 100 • f/1.6</span>
                    </div>
                </div>

                {/* Continuously Roving Face Target Box (Pure GPU CSS Animation - Zero Scroll Lag or Text) */}
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center pb-8">
                    <div className="relative w-24 h-24 sm:w-28 sm:h-28 border-[1.5px] border-emerald-400/80 rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.4)] animate-roving-target">
                        {/* Corner Brackets */}
                        <div className="absolute -top-1 -left-1 w-3.5 h-3.5 border-t-2 border-l-2 border-emerald-300 rounded-tl" />
                        <div className="absolute -top-1 -right-1 w-3.5 h-3.5 border-t-2 border-r-2 border-emerald-300 rounded-tr" />
                        <div className="absolute -bottom-1 -left-1 w-3.5 h-3.5 border-b-2 border-l-2 border-emerald-300 rounded-bl" />
                        <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 border-b-2 border-r-2 border-emerald-300 rounded-br" />

                        {/* Roving Laser Scan Line (Pure CSS) */}
                        <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_rgba(16,185,129,1)] absolute animate-roving-laser" />
                    </div>
                </div>

                {/* Toast Notification Bar */}
                {toast && (
                    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                                className="absolute top-14 left-1/2 -translate-x-1/2 z-30 bg-emerald-500 text-black font-extrabold text-xs sm:text-sm px-4 py-1.5 rounded-full shadow-[0_0_30px_rgba(16,185,129,1)] border border-emerald-200 whitespace-nowrap">
                        {toast}
                    </motion.div>
                )}

                {/* Compact Shutter Bar (Smaller container so more of the girl's photo is cleanly visible) */}
                <div className="z-20 w-full flex items-center justify-between bg-black/75 backdrop-blur-xl px-4 sm:px-6 py-2 sm:py-2.5 rounded-2xl border border-white/15 shadow-2xl mt-auto">
                    
                    {/* Flash Selector */}
                    <button onClick={() => setFlash(flash === 'AUTO' ? 'ON' : flash === 'ON' ? 'OFF' : 'AUTO')}
                            className="flex flex-col items-center justify-center text-left min-w-[55px] group/btn">
                        <span className="text-[9px] font-mono text-zinc-400 uppercase tracking-wider">Flash</span>
                        <span className="text-xs font-extrabold text-amber-400 flex items-center gap-1">
                            ⚡ {flash}
                        </span>
                    </button>

                    {/* Compact Center Shutter Ring */}
                    <div className="flex flex-col items-center gap-0.5">
                        <button onClick={handleCapture}
                                title="Capture Snapshot"
                                className="w-12 sm:w-14 h-12 sm:h-14 rounded-full border-[2.5px] border-white p-1 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.7)] hover:scale-105 active:scale-95 transition-all group/shutter">
                            <div className="w-full h-full rounded-full bg-gradient-to-tr from-cyan-400 to-white group-hover/shutter:opacity-90 transition-opacity" />
                        </button>
                        <span className="text-[8px] font-mono text-zinc-400 tracking-wider uppercase">Tap Shutter</span>
                    </div>

                    {/* Mode LIVE Toggle */}
                    <button onClick={() => setToast('🟢 Live Optical Stream Active • Zero Latency Tunnel')}
                            className="flex flex-col items-center justify-center text-right min-w-[55px]">
                        <span className="text-[9px] font-mono text-zinc-400 uppercase tracking-wider">Mode</span>
                        <span className="text-xs font-extrabold text-emerald-400 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                            LIVE
                        </span>
                    </button>
                </div>

            </div>
        </div>
    );
}

/* 3. Live Microphone Waveform Preview (Responsive) */
function AudioPreview() {
    const heights = [35, 65, 90, 45, 80, 100, 70, 40, 85, 60, 95, 50, 75, 88, 42, 68, 92, 55];
    return (
        <div className="w-full rounded-2xl sm:rounded-3xl border border-purple-500/30 bg-gradient-to-b from-purple-950/40 via-black/80 to-black mt-4 sm:mt-6 p-4 sm:p-5 shadow-[0_15px_35px_rgba(0,0,0,0.8)]">
            <div className="flex flex-wrap items-center justify-between pb-3 mb-3 border-b border-purple-500/20 gap-2">
                <div className="flex items-center gap-2.5">
                    <span className="w-3 h-3 rounded-full bg-purple-500 animate-pulse shadow-[0_0_15px_rgba(168,85,247,0.9)] flex-shrink-0" />
                    <span className="text-xs sm:text-sm font-extrabold text-purple-200 uppercase tracking-wider">Remote Acoustic Array</span>
                </div>
                <span className="text-[10px] sm:text-xs font-mono text-purple-300 font-semibold bg-purple-500/15 px-2.5 py-1 rounded-lg border border-purple-500/30">
                    24-Bit • 96 kHz Studio Lossless
                </span>
            </div>
            {/* Waveform Bars */}
            <div className="flex items-center justify-between h-20 sm:h-24 gap-1 px-1 py-2">
                {heights.map((h, i) => (
                    <motion.div
                        key={i}
                        animate={{ height: [`${Math.max(15, h * 0.4)}%`, `${h}%`, `${Math.max(20, h * 0.6)}%`] }}
                        transition={{ duration: 1.2 + (i % 3) * 0.3, repeat: Infinity, ease: 'easeInOut' }}
                        className="flex-1 bg-gradient-to-t from-purple-600 via-purple-400 to-pink-300 rounded-full min-w-[3px]"
                    />
                ))}
            </div>
            <div className="flex flex-wrap items-center justify-between mt-3 pt-3 border-t border-purple-500/15 text-[11px] sm:text-xs text-zinc-400 gap-2 font-mono">
                <span>Intercept Duration: <strong className="text-white">00:14:28</strong></span>
                <div className="flex items-center gap-3">
                    <span className="text-emerald-400 flex items-center gap-1 font-bold">● Live PCM Stream</span>
                    <button className="px-2.5 py-1 rounded bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/30 text-[10px] font-bold transition-all">
                        ⬇ WAV Export
                    </button>
                </div>
            </div>
        </div>
    );
}

/* 4. Live Alerts Feed Preview (Ultra-Premium iOS/Android Lock Screen Glass Banners & Full Natural Height Stream) */
function AlertsPreview() {
    const alerts = [
        {
            app: 'WhatsApp',
            title: '+1 (555) 902-1482 (VIP Vault)',
            desc: 'Hey! Did you download the encrypted vault archives yet? Needed before the board meeting begins.',
            time: 'Just now',
            badge: 'CHAT INTERCEPT',
            badgeColor: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
            iconImg: 'https://cdn-icons-png.flaticon.com/512/3670/3670051.png'
        },
        {
            app: 'Instagram',
            title: '@elena_rostova shared a story',
            desc: 'Sent a private video story to your inbox • Tap to intercept before automatic expiration in 2h.',
            time: '2m ago',
            badge: 'PRIVATE STORY',
            badgeColor: 'text-pink-400 border-pink-500/30 bg-pink-500/10',
            iconImg: 'https://cdn-icons-png.flaticon.com/512/3955/3955024.png'
        },
        {
            app: 'Snapchat',
            title: 'Alex (Team Lead)',
            desc: 'New Snap (Red Arrow - No Sound) • Intercepted instantly from background service without read receipt.',
            time: '5m ago',
            badge: 'SNAP REC',
            badgeColor: 'text-amber-300 border-amber-400/40 bg-amber-400/10',
            iconImg: 'https://cdn-icons-png.flaticon.com/512/3670/3670147.png'
        },
        {
            app: 'Bank Security',
            title: '2FA Authentication Code',
            desc: 'Your one-time login authorization passkey is: [ 849 - 201 ]. Do not share this passkey with anyone.',
            time: '12m ago',
            badge: 'SECRET OTP 🔑',
            badgeColor: 'text-cyan-300 border-cyan-500/30 bg-cyan-500/10',
            iconImg: 'https://cdn-icons-png.flaticon.com/512/2830/2830284.png'
        },
        {
            app: 'Facebook',
            title: 'Marcus Vance (Security Ops)',
            desc: 'Attached sensitive archive: Q3_Financial_Audit_Report.pdf (24.8 MB) • Ready for immediate download.',
            time: '18m ago',
            badge: 'ATTACHMENT',
            badgeColor: 'text-blue-300 border-blue-500/30 bg-blue-500/10',
            iconImg: 'https://cdn-icons-png.flaticon.com/512/5968/5968764.png'
        }
    ];

    return (
        <div className="w-full mt-4 sm:mt-6 rounded-2xl sm:rounded-[2rem] border border-indigo-500/40 bg-gradient-to-b from-[#111326] via-[#0a0c16] to-black p-3 sm:p-6 shadow-[0_25px_65px_rgba(0,0,0,0.95)] flex flex-col gap-3 sm:gap-4.5">
            {/* Header Status Bar */}
            <div className="flex items-center justify-between pb-3 border-b border-indigo-500/20 flex-shrink-0">
                <div className="flex items-center gap-2 sm:gap-3">
                    <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_12px_rgba(16,185,129,1)] flex-shrink-0" />
                    <span className="text-xs sm:text-sm font-extrabold text-white tracking-wide">
                        Live Lock-Screen Intercept Stream
                    </span>
                </div>
                <span className="text-[10px] sm:text-[11px] font-mono font-bold text-indigo-300 bg-indigo-500/15 border border-indigo-500/30 px-2.5 py-1 rounded-full flex-shrink-0">
                    ● REAL-TIME MIRROR
                </span>
            </div>

            {/* Full Uncut Banners List (No Scroll Trap - Full Natural Page Height) */}
            <div className="flex flex-col gap-3 sm:gap-4 overflow-visible">
                {alerts.map((a, i) => (
                    <motion.div
                        key={a.app + a.title + i}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: i * 0.06 }}
                        className="flex-shrink-0 p-3.5 sm:p-5 rounded-xl sm:rounded-[1.35rem] border border-white/15 bg-white/[0.07] hover:bg-white/[0.11] backdrop-blur-2xl transition-all flex flex-col gap-2.5 sm:gap-3 shadow-xl group/banner relative overflow-hidden"
                    >
                        {/* Subtle side glowing bar */}
                        <div className="absolute left-0 top-0 bottom-0 w-1 sm:w-1.5 bg-gradient-to-b from-indigo-400 to-blue-600 opacity-90" />

                        {/* Top Row: App Logo, Title, Badge & Time */}
                        <div className="flex items-start justify-between gap-2 sm:gap-3 pb-2 border-b border-white/10 flex-shrink-0">
                            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                                <img
                                    src={a.iconImg}
                                    alt={a.app}
                                    className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl object-cover shadow-lg border border-white/15 bg-white/5 flex-shrink-0"
                                />
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                                        <span className="text-xs sm:text-base font-extrabold text-white tracking-wide truncate">{a.app}</span>
                                        <span className={`text-[9px] sm:text-[10px] font-mono font-extrabold px-1.5 py-0.5 rounded border flex-shrink-0 ${a.badgeColor}`}>
                                            {a.badge}
                                        </span>
                                    </div>
                                    <div className="text-[11px] sm:text-sm font-medium text-zinc-300 mt-0.5 truncate">{a.title}</div>
                                </div>
                            </div>
                            <span className="text-[10px] sm:text-[11px] text-zinc-400 font-mono flex-shrink-0 pt-0.5">{a.time}</span>
                        </div>

                        {/* Bottom Row: Full Uncut Message Text */}
                        <div className="flex-shrink-0 text-[11px] sm:text-sm text-zinc-100 leading-relaxed font-normal bg-black/50 p-3 sm:p-4 rounded-lg sm:rounded-xl border border-white/10 shadow-inner">
                            {a.desc}
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}

/* 5. Contacts Access Preview (VIP Executive Matrix with Full Natural Height Stream) */
function ContactsPreview() {
    const contacts = [
        {
            name: 'Alexander Wright',
            phone: '+1 (555) 234-8901',
            role: 'Executive Vice President',
            org: 'Wright Holdings LLC',
            email: 'a.wright@wrightholdings.com • Swiss Vault #09',
            badge: 'VIP EXECUTIVE',
            badgeColor: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
            avatarImg: 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png'
        },
        {
            name: 'Elena Rostova',
            phone: '+44 20 7946 0921',
            role: 'Lead Cyber Architect',
            org: 'Quantum Labs UK',
            email: 'e.rostova@quantum-labs.uk • Keycard Level 5',
            badge: 'CYBER ARCHITECT',
            badgeColor: 'text-amber-300 border-amber-400/30 bg-amber-400/10',
            avatarImg: 'https://cdn-icons-png.flaticon.com/512/4140/4140048.png'
        },
        {
            name: 'Marcus Vance',
            phone: '+1 (555) 890-1234',
            role: 'Security Ops Commander',
            org: 'Vance Security Group',
            email: 'm.vance@vancesecurity.com • Armed Escorts',
            badge: 'SECURITY OPS',
            badgeColor: 'text-indigo-300 border-indigo-400/30 bg-indigo-500/10',
            avatarImg: 'https://cdn-icons-png.flaticon.com/512/3135/3135823.png'
        }
    ];

    return (
        <div className="w-full mt-4 sm:mt-6 rounded-2xl sm:rounded-[2rem] border border-emerald-500/40 bg-gradient-to-b from-[#0f1d18] via-[#0a0c16] to-black p-3 sm:p-6 shadow-[0_25px_65px_rgba(0,0,0,0.95)] flex flex-col gap-3 sm:gap-4.5">
            {/* Header Status Bar */}
            <div className="flex items-center justify-between pb-3 border-b border-emerald-500/20 flex-shrink-0">
                <div className="flex items-center gap-2 sm:gap-3">
                    <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_12px_rgba(16,185,129,1)] flex-shrink-0" />
                    <span className="text-xs sm:text-sm font-extrabold text-white tracking-wide">
                        Cloud Executive Contact Matrix
                    </span>
                </div>
                <span className="text-[10px] sm:text-[11px] font-mono font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 rounded-full flex-shrink-0">
                    ● 1,482 SYNCED
                </span>
            </div>

            {/* Full Uncut Contacts Matrix (No Scroll Trap - Full Natural Page Height) */}
            <div className="flex flex-col gap-3 sm:gap-4 overflow-visible">
                {contacts.map((c, i) => (
                    <motion.div
                        key={c.name + i}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: i * 0.06 }}
                        className="flex-shrink-0 p-3.5 sm:p-5 rounded-xl sm:rounded-[1.35rem] border border-white/15 bg-white/[0.07] hover:bg-white/[0.11] backdrop-blur-2xl transition-all flex flex-col gap-2.5 sm:gap-3 shadow-xl group/contact relative overflow-hidden"
                    >
                        {/* Subtle side glowing bar */}
                        <div className="absolute left-0 top-0 bottom-0 w-1 sm:w-1.5 bg-gradient-to-b from-emerald-400 to-teal-600 opacity-90" />

                        {/* Top Row: Avatar + Name + Role + Badge */}
                        <div className="flex items-start justify-between gap-2 sm:gap-3 pb-2 border-b border-white/10 flex-shrink-0">
                            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                                <div className="relative flex-shrink-0">
                                    <img
                                        src={c.avatarImg}
                                        alt={c.name}
                                        className="w-9 h-9 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl object-cover shadow-lg border border-white/15 bg-white/5"
                                    />
                                    <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-emerald-500 border-2 border-[#0f1d18] flex items-center justify-center text-[7px] sm:text-[8px] text-black font-extrabold shadow-sm">✓</span>
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                                        <span className="text-xs sm:text-base font-extrabold text-white tracking-wide truncate">{c.name}</span>
                                        <span className={`text-[9px] sm:text-[10px] font-mono font-extrabold px-1.5 py-0.5 rounded border flex-shrink-0 ${c.badgeColor}`}>
                                            {c.badge}
                                        </span>
                                    </div>
                                    <div className="text-[11px] sm:text-sm font-medium text-emerald-400 mt-0.5 truncate">{c.role} • {c.org}</div>
                                </div>
                            </div>
                        </div>

                        {/* Bottom Row: Full Phone & Email */}
                        <div className="flex-shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 bg-black/50 sm:bg-transparent p-3 sm:p-0 rounded-lg sm:rounded-none border border-white/10 sm:border-0">
                            <div className="text-[11px] sm:text-sm font-mono font-bold text-emerald-300 tracking-wider">
                                📞 {c.phone}
                            </div>
                            <div className="text-[10px] sm:text-xs font-mono text-zinc-300 break-all sm:break-normal">
                                ✉️ {c.email}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}

/* 6. Messages (SMS) Preview (Encrypted Thread Tunnel with Full Natural Height Stream) */
function SMSPreview() {
    const threads = [
        {
            sender: 'Bank Security 2FA',
            phone: 'SHORTCODE: 8492',
            text: 'Your one-time login authentication passcode is: [ 849 - 201 ]. Do not share or forward this code to unauthorized personnel.',
            time: 'Just now',
            badge: 'SECRET OTP 🔑',
            badgeColor: 'text-cyan-300 border-cyan-500/30 bg-cyan-500/10',
            iconImg: 'https://cdn-icons-png.flaticon.com/512/2830/2830284.png'
        },
        {
            sender: '+1 (555) 019-2834',
            phone: 'Executive Line',
            text: 'Flight AA104 boarding gate modified to Terminal 4, Gate B22. Boarding protocol and tarmac security escort initiated in 45 minutes.',
            time: '09:15 AM',
            badge: 'VIP DIRECT',
            badgeColor: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
            iconImg: 'https://cdn-icons-png.flaticon.com/512/3059/3059518.png'
        },
        {
            sender: 'David Miller (CEO)',
            phone: '+1 (555) 880-4921',
            text: 'Financial audit spreadsheets uploaded to the encrypted cloud vault. Review and sign off before 5:00 PM EST.',
            time: 'Yesterday',
            badge: 'EXECUTIVE SMS',
            badgeColor: 'text-amber-300 border-amber-400/30 bg-amber-400/10',
            iconImg: 'https://cdn-icons-png.flaticon.com/512/2983/2983788.png'
        }
    ];

    return (
        <div className="w-full mt-4 sm:mt-6 rounded-2xl sm:rounded-[2rem] border border-blue-500/40 bg-gradient-to-b from-[#101828] via-[#0a0c16] to-black p-3 sm:p-6 shadow-[0_25px_65px_rgba(0,0,0,0.95)] flex flex-col gap-3 sm:gap-4.5">
            {/* Header Status Bar */}
            <div className="flex items-center justify-between pb-3 border-b border-blue-500/20 flex-shrink-0">
                <div className="flex items-center gap-2 sm:gap-3">
                    <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-blue-400 animate-pulse shadow-[0_0_12px_rgba(96,165,250,1)] flex-shrink-0" />
                    <span className="text-xs sm:text-sm font-extrabold text-white tracking-wide">
                        Encrypted SMS & iMessage Tunnel
                    </span>
                </div>
                <span className="text-[10px] sm:text-[11px] font-mono font-bold text-blue-300 bg-blue-500/15 border border-blue-500/30 px-2.5 py-1 rounded-full flex-shrink-0">
                    ● LIVE THREAD INBOX
                </span>
            </div>

            {/* Full Uncut SMS Threads List (No Scroll Trap - Full Natural Page Height) */}
            <div className="flex flex-col gap-3 sm:gap-4 overflow-visible">
                {threads.map((t, i) => (
                    <motion.div
                        key={t.sender + i}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: i * 0.06 }}
                        className="flex-shrink-0 p-3.5 sm:p-5 rounded-xl sm:rounded-[1.35rem] border border-white/15 bg-white/[0.07] hover:bg-white/[0.11] backdrop-blur-2xl transition-all flex flex-col gap-2.5 sm:gap-3 shadow-xl group/sms relative overflow-hidden"
                    >
                        {/* Subtle side glowing bar */}
                        <div className="absolute left-0 top-0 bottom-0 w-1 sm:w-1.5 bg-gradient-to-b from-blue-400 to-indigo-600 opacity-90" />

                        {/* Top Row: Icon, Sender, Phone & Badge */}
                        <div className="flex items-start justify-between gap-2 sm:gap-3 pb-2 border-b border-white/10 flex-shrink-0">
                            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                                <img
                                    src={t.iconImg}
                                    alt={t.sender}
                                    className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl object-cover shadow-lg border border-white/15 bg-white/5 flex-shrink-0"
                                />
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                                        <span className="text-xs sm:text-base font-extrabold text-white tracking-wide truncate">{t.sender}</span>
                                        <span className={`text-[9px] sm:text-[10px] font-mono font-extrabold px-1.5 py-0.5 rounded border flex-shrink-0 ${t.badgeColor}`}>
                                            {t.badge}
                                        </span>
                                    </div>
                                    <div className="text-[11px] sm:text-sm font-medium text-zinc-300 mt-0.5 truncate">{t.phone}</div>
                                </div>
                            </div>
                            <span className="text-[10px] sm:text-[11px] text-zinc-400 font-mono flex-shrink-0 pt-0.5">{t.time}</span>
                        </div>

                        {/* Bottom Row: Full Uncut SMS Text */}
                        <div className="flex-shrink-0 text-[11px] sm:text-sm text-zinc-100 leading-relaxed font-normal bg-black/50 p-3 sm:p-4 rounded-lg sm:rounded-xl border border-white/10 shadow-inner">
                            {t.text}
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}

/* 7. Flashlight Control Preview (High-Voltage LED Command HUD with Lumens Selector & Battery Graph) */
/* 7. Flashlight Control Preview (High-Voltage Tactical LED HUD with Single Massive Switch & Top Aggressive Strobe Toggle) */
function TorchPreview() {
    const [isOn, setIsOn] = useState(true);
    const [isAggressive, setIsAggressive] = useState(false);

    return (
        <div className={`w-full rounded-2xl sm:rounded-3xl border mt-4 sm:mt-6 p-4 sm:p-7 flex flex-col items-center justify-center text-center relative overflow-hidden transition-all duration-500 shadow-[0_20px_50px_rgba(0,0,0,0.9)] gap-4 sm:gap-6 ${
            isOn
                ? (isAggressive
                    ? 'bg-gradient-to-b from-amber-400/80 via-yellow-500/40 to-[#3a1a08] border-yellow-300 shadow-[0_0_80px_rgba(245,158,11,0.8)] animate-pulse'
                    : 'bg-gradient-to-b from-amber-500/60 via-yellow-500/25 to-[#241a0d] border-amber-400 shadow-[0_0_60px_rgba(245,158,11,0.5)]')
                : 'bg-gradient-to-b from-[#18140e] via-black to-black border-amber-500/25'
        }`}>
            {/* Blinding Optical Beam Rays & Flood Glow when ON */}
            {isOn && (
                <>
                    <div className={`absolute inset-0 bg-radial-at-c from-yellow-300/70 via-amber-400/30 to-transparent blur-3xl pointer-events-none transition-all duration-300 ${
                        isAggressive ? 'animate-ping' : ''
                    }`} />
                    <div className={`absolute -inset-10 bg-radial-at-c from-amber-400/50 via-yellow-200/20 to-transparent blur-2xl pointer-events-none transition-all ${
                        isAggressive ? 'animate-pulse duration-150' : 'opacity-85'
                    }`} />
                </>
            )}

            {/* Top Row: Aggressive Strobe Toggle Button (Small & Sleek right above the main button) */}
            <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-3 z-20 pb-2 border-b border-white/10">
                <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${isOn ? (isAggressive ? 'bg-rose-500 animate-ping' : 'bg-amber-400 animate-pulse') : 'bg-zinc-600'}`} />
                    <span className="text-xs sm:text-sm font-extrabold tracking-wide text-white">
                        {isOn ? (isAggressive ? '⚡ BLINKING STROBE BEAM ACTIVE' : '💡 OPTICAL TURBO FLOOD ON') : '⚫ EMITTER IN STANDBY'}
                    </span>
                </div>

                {/* The Top Aggressive Mode Toggle Button */}
                <button
                    type="button"
                    onClick={() => {
                        const next = !isAggressive;
                        setIsAggressive(next);
                        if (next && !isOn) setIsOn(true);
                    }}
                    className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-mono font-extrabold tracking-wider transition-all flex items-center gap-2 border shadow-lg ${
                        isAggressive
                            ? 'bg-rose-600 text-white border-rose-300 shadow-[0_0_25px_rgba(225,29,72,0.9)] animate-pulse'
                            : 'bg-black/75 text-amber-300 border-amber-500/40 hover:border-amber-300 hover:text-white hover:bg-black/90'
                    }`}
                    title="Toggle high-frequency tactical strobing pulse"
                >
                    <span className={`w-2 h-2 rounded-full ${isAggressive ? 'bg-white animate-ping' : 'bg-amber-400'}`} />
                    <span>{isAggressive ? '⚡ AGGRESSIVE BLINK: ON' : '⚡ AGGRESSIVE TOGGLE'}</span>
                </button>
            </div>

            {/* Center: ONE Giant Tactile Main Power Button */}
            <div className="relative my-2 sm:my-4 flex items-center justify-center z-10">
                {/* Glowing aura ring around the button */}
                {isOn && (
                    <div className={`absolute -inset-6 rounded-full blur-2xl transition-all pointer-events-none ${
                        isAggressive
                            ? 'bg-gradient-to-r from-rose-500 via-amber-400 to-yellow-300 scale-125 animate-ping'
                            : 'bg-amber-400/60 scale-110 animate-pulse'
                    }`} />
                )}

                <button
                    type="button"
                    onClick={() => setIsOn(!isOn)}
                    className={`w-32 h-32 sm:w-44 sm:h-44 rounded-full flex flex-col items-center justify-center transition-all duration-300 border-4 shadow-2xl relative z-10 select-none group/btn ${
                        isOn
                            ? (isAggressive
                                ? 'bg-gradient-to-tr from-rose-600 via-amber-400 to-yellow-100 border-white text-black shadow-[0_0_70px_rgba(245,158,11,1)] scale-105 animate-pulse'
                                : 'bg-gradient-to-tr from-amber-500 via-yellow-400 to-yellow-100 border-yellow-100 text-black shadow-[0_0_60px_rgba(245,158,11,0.85)] scale-105')
                            : 'bg-[#18140e] border-white/20 text-zinc-400 hover:border-amber-500/50 hover:text-white shadow-[inset_0_4px_16px_rgba(0,0,0,0.85)]'
                    }`}
                >
                    {/* Torch / Bolt Icon */}
                    <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={`mb-1 transition-transform group-hover/btn:scale-110 ${isOn ? 'drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)] text-black' : 'text-zinc-500 group-hover/btn:text-amber-400'}`}>
                        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                    </svg>
                    <span className="text-xs sm:text-base font-black tracking-widest uppercase mt-1">
                        {isOn ? (isAggressive ? 'STROBE ON' : 'LIGHT ON') : 'POWER OFF'}
                    </span>
                    <span className={`text-[10px] sm:text-xs font-mono mt-0.5 ${isOn ? 'text-black/85 font-extrabold' : 'text-zinc-500'}`}>
                        {isOn ? '100% TURBO' : 'TAP TO IGNITE'}
                    </span>
                </button>
            </div>

        </div>
    );
}

/* 8. Vibrate Trigger Preview (Tactical Haptic Actuator with Single Massive Switch & Timed Loop Row) */
function VibratePreview() {
    const [isVibrating, setIsVibrating] = useState(true);
    const [timerLoop, setTimerLoop] = useState('1m Loop');

    return (
        <div className={`w-full rounded-2xl sm:rounded-3xl border mt-4 sm:mt-6 p-4 sm:p-7 flex flex-col items-center justify-center text-center relative overflow-hidden transition-all duration-500 shadow-[0_20px_50px_rgba(0,0,0,0.9)] gap-5 sm:gap-6 ${
            isVibrating
                ? 'bg-gradient-to-b from-rose-950/70 via-[#2a0c16] to-black border-rose-400 shadow-[0_0_70px_rgba(244,63,94,0.6)]'
                : 'bg-gradient-to-b from-[#181014] via-black to-black border-rose-500/25'
        }`}>
            {/* Background glow only — rings are now inside the button container for proper centering */}
            {isVibrating && (
                <div className="absolute inset-0 bg-radial-at-c from-rose-500/30 via-pink-600/10 to-transparent blur-3xl pointer-events-none animate-pulse" />
            )}

            {/* Center: Button with rings absolutely positioned inside so they center on the button */}
            <div className="relative flex items-center justify-center z-10 my-4 sm:my-6">
                {/* Sonar ring animations — positioned absolutely relative to this container, so they always emit from button center */}
                {isVibrating && (
                    <>
                        <div className="absolute inset-0 rounded-full bg-rose-500/50 blur-2xl animate-ping pointer-events-none" />
                        <motion.div
                            animate={{ scale: [1, 1.8, 2.5], opacity: [0.8, 0.3, 0] }}
                            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }}
                            className="absolute w-32 h-32 sm:w-44 sm:h-44 rounded-full border-2 border-rose-500/70 pointer-events-none"
                        />
                        <motion.div
                            animate={{ scale: [1, 1.5, 2.1], opacity: [0.9, 0.4, 0] }}
                            transition={{ duration: 1.4, delay: 0.45, repeat: Infinity, ease: 'easeOut' }}
                            className="absolute w-32 h-32 sm:w-44 sm:h-44 rounded-full border border-pink-400/60 pointer-events-none"
                        />
                    </>
                )}

                <button
                    type="button"
                    onClick={() => setIsVibrating(!isVibrating)}
                    className={`w-32 h-32 sm:w-44 sm:h-44 rounded-full flex flex-col items-center justify-center transition-all duration-300 border-4 shadow-2xl relative z-10 select-none group/btn ${
                        isVibrating
                            ? 'bg-gradient-to-tr from-rose-600 via-pink-500 to-rose-300 border-white text-white shadow-[0_0_65px_rgba(244,63,94,1)] scale-105 animate-pulse'
                            : 'bg-[#1a1215] border-white/20 text-zinc-400 hover:border-rose-500/50 hover:text-white shadow-[inset_0_4px_16px_rgba(0,0,0,0.85)]'
                    }`}
                >
                    <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={`mb-1 transition-transform group-hover/btn:scale-110 ${isVibrating ? 'drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)] animate-bounce' : 'text-zinc-500 group-hover/btn:text-rose-400'}`}>
                        <rect x="5" y="2" width="14" height="20" rx="3" />
                        <line x1="12" y1="18" x2="12.01" y2="18" />
                        <path d="M2 8v8M22 8v8" />
                    </svg>
                    <span className="text-xs sm:text-base font-black tracking-widest uppercase mt-1">
                        {isVibrating ? 'VIBRATING' : 'MOTOR OFF'}
                    </span>
                    <span className={`text-[10px] sm:text-xs font-mono mt-0.5 ${isVibrating ? 'text-white/90 font-extrabold' : 'text-zinc-500'}`}>
                        {isVibrating ? '10,000 RPM' : 'TAP TO ACTUATE'}
                    </span>
                </button>
            </div>

            {/* Bottom Row: 1m, 2m, 5m Duration Loop Selector */}
            <div className="w-full flex flex-col gap-2 z-10 pt-2 border-t border-white/10">
                <div className="text-xs font-bold text-zinc-300 flex items-center justify-center gap-1.5 font-mono">
                    <span>⏱️ TIMED VIBRATION LOOP:</span>
                    <span className={isVibrating ? 'text-rose-400 font-extrabold' : 'text-zinc-500'}>{isVibrating ? timerLoop : 'Standby'}</span>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2">
                    {['30s Loop', '1m Loop', '2m Loop', '5m Loop'].map((duration) => (
                        <button
                            key={duration}
                            type="button"
                            onClick={() => {
                                setTimerLoop(duration);
                                setIsVibrating(true);
                            }}
                            className={`px-4 py-1.5 rounded-xl text-xs sm:text-sm font-mono font-extrabold tracking-wide transition-all border ${
                                timerLoop === duration && isVibrating
                                    ? 'bg-rose-600 text-white border-rose-300 shadow-[0_0_20px_rgba(244,63,94,0.8)] scale-105'
                                    : 'bg-black/70 text-zinc-300 border-white/15 hover:border-rose-400/60 hover:text-white'
                            }`}
                        >
                            ⚡ {duration}
                        </button>
                    ))}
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
    const router = useRouter();

    const handleGoogleSignIn = () => {
        setIsGoogleLoading(true);
        signIn('google', { callbackUrl: '/' });
    };
    const heroRef = useRef<HTMLDivElement>(null);

    // If user is already authenticated, redirect to dashboard immediately
    useEffect(() => {
        if (authStatus === 'authenticated' && session) {
            router.replace('/');
        }
    }, [authStatus, session, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault(); setError(''); setIsLoading(true);

        if (isSignUp) {
            try {
                // ═══ PRE-SIGNUP CHECK: Block Google-linked or existing accounts BEFORE registration ═══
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
                } else {
                    if (r?.error === "GOOGLE_ACCOUNT_ONLY" || String(r?.error).includes("GOOGLE")) {
                        setShowGoogleAlert(true);
                    } else {
                        // Account created but auto-login failed — show clear sign-in prompt
                        setIsSignUp(false);
                        setError('');
                    }
                }
            } catch (err) {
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
        } else {
            if (r?.error === "GOOGLE_ACCOUNT_ONLY" || String(r?.error).includes("GOOGLE")) {
                setShowGoogleAlert(true);
            } else {
                setError('Incorrect email or password.');
            }
        }
    };
    const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

    const toolsData = [
        { id: 'gallery', name: 'Gallery & Media Sync', desc: 'Browse device folders, photos, and videos remotely in real time. Preview thumbnails instantly or download single items and multi-file ZIP archives directly from your console.', accent: '#e8966d', badge: '★ FLAGSHIP SYNC', preview: <GalleryPreview /> },
        { id: 'camera', name: 'Live Camera & Capture', desc: 'Switch between front and rear lenses remotely, stream live camera frames, or capture high-resolution photos and recorded video clips on demand.', accent: '#6ecce8', badge: 'OPTICAL STREAM', preview: <CameraPreview /> },
        { id: 'audio', name: 'Live Microphone & WA Voices', desc: 'Listen to live ambient room audio, record timed microphone clips, and extract WhatsApp voice notes cleanly sorted by date and size.', accent: '#b88ae8', badge: 'LIVE AUDIO + WA', preview: <AudioPreview /> },
        { id: 'notifications', name: 'Live Alerts & WhatsApp Feed', desc: 'Intercept incoming lock-screen push notifications in real time — read WhatsApp messages, app alerts, and incoming OTP previews the moment they arrive.', accent: '#7a8ce8', badge: 'REAL-TIME FEED', preview: <AlertsPreview /> },
        { id: 'contacts', name: 'Contacts, Call Logs & SIM', desc: 'Extract the full phonebook with vCard (.vcf) export, pull incoming/outgoing/missed call history with durations, and view active SIM carrier & Gmail accounts.', accent: '#6ec4a8', badge: 'IDENTITY + CALLS', preview: <ContactsPreview /> },
        { id: 'sms', name: 'SMS & OTP Inbox', desc: 'Sync full SMS message threads with instant search, 2FA/OTP detection, and one-click CSV export.', accent: '#6ea8e8', badge: 'SMS ARCHIVE', preview: <SMSPreview /> },
        { id: 'torch', name: 'Flashlight Control', desc: 'Remotely toggle the target device LED flashlight ON/OFF or trigger high-frequency strobe patterns straight from your browser.', accent: '#e8c46e', badge: 'HARDWARE CTRL', preview: <TorchPreview /> },
        { id: 'vibration', name: 'Vibration & Wallpaper', desc: 'Trigger instant or timed device vibration pulses and remotely push custom wallpapers to the connected Android screen.', accent: '#e86e8c', badge: 'REMOTE ACTION', preview: <VibratePreview /> },
    ];

    const marqueeItems = [
        'Gallery & Folder Sync',
        'Screen Mirror & Stealth Rec',
        'WhatsApp Voice Notes',
        'Live Camera & Microphone',
        'Call Logs & Contacts',
        'SMS & Real-Time Alerts',
        'Full File Manager',
        'GPS Location Radar',
        'Accounts & SIM Info',
        'Custom APK Builder'
    ];

    return (
        <main className="min-h-screen bg-[#080807] text-[#fafaf9] overflow-x-hidden selection:bg-amber-200/20 pt-10">

            {/* Global effects */}
            <div className="grain-overlay" />
            <StickyNav onScrollTo={scrollTo} onOpenLoginModal={() => setShowLoginModal(true)} />

            {/* ═══ UPGRADED TOP STATUS & FEATURE TICKER BAR ═══ */}
            <div className="fixed top-0 left-0 right-0 z-[90] bg-[#0b0a09]/90 backdrop-blur-xl border-b border-orange-500/20 pt-[max(env(safe-area-inset-top,0.45rem),0.45rem)] pb-2 px-3 sm:px-5 flex items-center gap-3 shadow-[0_6px_30px_rgba(0,0,0,0.85)]">
                <div className="flex items-center gap-1.5 flex-shrink-0 text-[10px] font-mono font-black tracking-widest text-emerald-300 uppercase bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/25 shadow-[0_0_12px_rgba(16,185,129,0.18)]">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="hidden sm:inline">SPYNOX LIVE</span>
                    <span className="sm:hidden">LIVE</span>
                </div>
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
                <div className="hidden md:flex items-center gap-1.5 flex-shrink-0 text-[10px] font-mono font-bold text-orange-300 bg-orange-500/10 border border-orange-500/25 px-2.5 py-1 rounded-full">
                    <span>APK STUDIO</span>
                </div>
            </div>

            {/* ── Fixed Ambient Background ── */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
                <div className="absolute animate-orb-float" style={{ top: '-15%', right: '-10%', width: '55vw', height: '55vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(224,140,100,0.065) 0%, transparent 60%)' }} />
                <div className="absolute animate-orb-float-alt" style={{ bottom: '-20%', left: '-10%', width: '50vw', height: '50vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(180,140,220,0.045) 0%, transparent 60%)' }} />
                <div className="absolute" style={{ top: '40%', left: '30%', width: '40vw', height: '40vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(110,170,232,0.035) 0%, transparent 55%)' }} />
            </div>


            {/* ═══ HERO ═══ */}
            <section ref={heroRef} className="relative z-10 min-h-[85dvh] flex flex-col items-center justify-start pt-10 sm:pt-20 pb-20 px-5 overflow-hidden">
                <div className="flex flex-col items-center text-center max-w-4xl mx-auto">

                    {/* Rotating gradient border logo */}
                    <div className="relative mb-3 sm:mb-8">
                        <div className="relative w-[96px] h-[96px] sm:w-[116px] sm:h-[116px]">
                            <div className="absolute inset-0 rounded-[2.2rem] animate-spin-slow" style={{ background: 'conic-gradient(from 0deg, #f97316, #e8966d, #b88ae8, #6ea8e8, #10b981, #f59e0b, #f97316)' }} />
                            <div className="absolute inset-0 rounded-[2.2rem] animate-spin-slow blur-xl opacity-50" style={{ background: 'conic-gradient(from 0deg, #f97316, #e8966d, #b88ae8, #6ea8e8, #10b981, #f59e0b, #f97316)' }} />
                            <div className="absolute inset-[3px] rounded-[calc(2.2rem-3px)] overflow-hidden bg-[#08090c] p-2 flex items-center justify-center shadow-2xl">
                                <Image src="/spynox-logo.png" alt="Spynox" width={110} height={110} className="w-full h-full object-contain" priority />
                            </div>
                        </div>
                    </div>

                    {/* Powerful & Easy-to-Understand Headline */}
                    <h1 className="text-[clamp(2.6rem,7vw,5.8rem)] font-extrabold tracking-[-0.04em] leading-[1.04]">
                        Full Mobile Access.
                        <br className="hidden sm:block" />
                        <span className="bg-gradient-to-r from-orange-400 via-amber-300 to-purple-400 bg-clip-text text-transparent animate-gradient-text">
                            Right From Your Browser.
                        </span>
                    </h1>

                    <p className="text-sm sm:text-base md:text-lg text-zinc-300 mt-5 max-w-2xl leading-relaxed font-normal">
                        Build custom Android APKs and manage connected phones straight from your browser — Gallery, Screen Mirror, WhatsApp Voices, Call Logs, Contacts, SMS, GPS, Camera, and File Manager in one console.
                    </p>

                    {/* Real Spynox Feature Pills */}
                    <div className="flex flex-wrap items-center justify-center gap-2 mt-6 max-w-2xl">
                        {[
                            'Custom APK Studio',
                            'Screen Mirror',
                            'WA Voice Notes',
                            'Call Logs & Contacts',
                            'Gallery & File Manager',
                            'Live Cam & Mic',
                            'GPS Radar',
                            'Block & Fleet Slots'
                        ].map((chip) => (
                            <span
                                key={chip}
                                className="px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-[11px] font-mono text-zinc-300"
                            >
                                {chip}
                            </span>
                        ))}
                    </div>

                    {/* Massive, Highlighted & Unique Luxury Buttons */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-5 mt-10 sm:mt-12 mb-6 relative z-20 w-full sm:w-auto">
                        <button
                            type="button"
                            onClick={() => setShowLoginModal(true)}
                            className="group relative z-20 w-full sm:w-auto px-10 py-5 rounded-2xl font-extrabold text-base sm:text-lg text-[#1c1917] overflow-hidden active:scale-[0.96] transition-all duration-300 shadow-[0_12px_45px_rgba(249,115,22,0.4)] border-2 border-[#fff2e0] hover:shadow-[0_15px_60px_rgba(249,115,22,0.6)] hover:-translate-y-1 cursor-pointer"
                            style={{ background: 'linear-gradient(135deg, #fff5eb 0%, #ecd6bc 50%, #f97316 100%)' }}
                        >
                            <span className="relative z-10 flex items-center justify-center gap-3">
                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-ping" />
                                Get Started Free
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="group-hover:translate-x-2 transition-transform"><path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/></svg>
                            </span>
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/70 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                        </button>
                        <button
                            onClick={() => scrollTo('demo-video')}
                            className="group relative z-20 w-full sm:w-auto px-9 py-5 rounded-2xl font-bold text-base sm:text-lg text-white border-2 border-white/20 bg-white/[0.05] backdrop-blur-xl hover:bg-white/[0.12] hover:border-orange-400/60 hover:shadow-[0_0_35px_rgba(249,115,22,0.25)] hover:-translate-y-1 transition-all duration-300 active:scale-[0.96] flex items-center justify-center gap-2.5 cursor-pointer"
                        >
                            <span className="text-orange-400 font-extrabold">⚡</span>
                            <span>See Live Video Demo</span>
                        </button>
                    </div>

                    {/* Official Social Media Channels */}
                    <div className="flex items-center justify-center gap-3 relative z-20 mb-8 py-2 px-4 rounded-full bg-white/[0.03] border border-white/10 backdrop-blur-md">
                        <span className="text-[11px] font-mono uppercase tracking-widest text-zinc-400 hidden sm:inline-block mr-1">Official Channels:</span>
                        <a
                            href="https://x.com/SpynoxOs"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Spynox on X (Twitter)"
                            className="w-8 h-8 rounded-xl bg-white/[0.05] hover:bg-white/15 border border-white/10 hover:border-white/30 flex items-center justify-center text-zinc-300 hover:text-white transition-all duration-200 hover:scale-110"
                        >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                            </svg>
                        </a>
                        <a
                            href="https://www.threads.com/@spynoxos"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Spynox on Threads"
                            className="w-8 h-8 rounded-xl bg-white/[0.05] hover:bg-white/15 border border-white/10 hover:border-white/30 flex items-center justify-center text-zinc-300 hover:text-white transition-all duration-200 hover:scale-110"
                        >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12.186 24C5.46 24 0 18.54 0 11.814 0 5.087 5.46 0 12.186 0c6.643 0 11.968 5.166 12.182 11.751h-2.529C21.626 6.559 17.411 2.52 12.186 2.52c-5.127 0-9.294 4.167-9.294 9.294s4.167 9.294 9.294 9.294c4.49 0 7.82-2.99 8.784-7.391H12.186v-2.52h11.261C23.826 20.082 18.665 24 12.186 24z"/>
                            </svg>
                        </a>
                        <a
                            href="https://www.reddit.com/user/SpynoxOs/?utm_source=share&utm_medium=web3x&utm_name=web3xcss&utm_term=1&utm_content=share_button"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Spynox on Reddit"
                            className="w-8 h-8 rounded-xl bg-white/[0.05] hover:bg-white/15 border border-white/10 hover:border-orange-500/40 flex items-center justify-center text-zinc-300 hover:text-[#ff4500] transition-all duration-200 hover:scale-110"
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-4.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .466c.837.839 2.408.839 3.246 0a.33.33 0 0 0 0-.466.327.327 0 0 0-.462 0c-.57.57-1.753.57-2.323 0a.327.327 0 0 0-.23-.094z"/>
                            </svg>
                        </a>
                        <a
                            href="https://www.instagram.com/spynoxos/"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Spynox on Instagram"
                            className="w-8 h-8 rounded-xl bg-white/[0.05] hover:bg-white/15 border border-white/10 hover:border-pink-500/40 flex items-center justify-center text-zinc-300 hover:text-[#e4405f] transition-all duration-200 hover:scale-110"
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                            </svg>
                        </a>
                        <a
                            href="https://www.facebook.com/profile.php?id=100090443610189"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Spynox on Facebook"
                            className="w-8 h-8 rounded-xl bg-white/[0.05] hover:bg-white/15 border border-white/10 hover:border-blue-500/40 flex items-center justify-center text-zinc-300 hover:text-[#1877f2] transition-all duration-200 hover:scale-110"
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                            </svg>
                        </a>
                    </div>
                </div>

                {/* Scroll indicator (Moved down to bottom-3 z-30 with pointer-events-none so never collides with buttons) */}
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }} className="absolute bottom-3 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-30 pointer-events-none">
                    <span className="text-[9px] uppercase tracking-[0.3em] text-zinc-500 font-semibold">Scroll to witness</span>
                    <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} className="w-5 h-9 rounded-full border border-white/[0.1] flex items-start justify-center pt-2 bg-black/40 backdrop-blur-sm">
                        <div className="w-1 h-2 rounded-full bg-[#c49a6c]/80" />
                    </motion.div>
                </motion.div>
            </section>



            {/* ═══ SHOWSTOPPING LIVE DEMO VIDEO FRAME (BROUGHT CLOSER TO HERO & TOOLS) ═══ */}
            <section id="demo-video" className="relative z-10 pt-12 pb-12 px-5 border-b border-white/[0.04]">
                <Reveal className="max-w-5xl mx-auto text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-widest mb-6 border border-[#d4a574]/40 bg-[#d4a574]/10 text-[#d4a574] shadow-md">
                        <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                        LIVE ACTION STREAM • SYSTEM DEMO
                    </div>
                    <h2 className="text-3xl sm:text-5xl md:text-[3.6rem] font-extrabold tracking-tight text-white mb-6 leading-[1.08]">
                        Witness Total Device Mastery in Action
                    </h2>
                    <p className="text-zinc-400 text-base sm:text-lg max-w-2xl mx-auto mb-14 font-light leading-relaxed">
                        Watch real-time media synchronization, optical camera viewfinder streaming, and instant telemetry interception directly from our encrypted web portal.
                    </p>

                    {/* Beautiful Luxury Video Frame Container */}
                    <div className="relative mx-auto rounded-[2.5rem] p-3 sm:p-4 bg-gradient-to-b from-white/15 via-white/5 to-white/10 border border-white/20 shadow-[0_30px_100px_rgba(0,0,0,0.9),0_0_80px_rgba(212,165,116,0.15)] overflow-hidden">
                        {/* Glowing ambient ring behind frame */}
                        <div className="absolute inset-0 bg-radial-at-c from-[#d4a574]/20 via-transparent to-transparent blur-3xl pointer-events-none" />
                        
                        {/* Player HUD bar */}
                        <div className="flex items-center justify-between px-6 py-3 bg-[#12110f]/95 backdrop-blur-xl rounded-t-2xl border-b border-white/10 text-xs font-mono text-zinc-300">
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block" />
                                <span className="w-3 h-3 rounded-full bg-yellow-500/80 inline-block" />
                                <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
                                <span className="ml-3 text-zinc-300 font-bold tracking-wide hidden sm:inline">SPYNOX_CONSOLE_WALKTHROUGH.mp4</span>
                            </div>
                            <div className="flex items-center gap-4 text-[11px] text-emerald-400 font-bold tracking-wider">
                                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> LIVE CONSOLE DEMO</span>
                            </div>
                        </div>

                        {/* Video iframe Aspect Ratio Container */}
                        <div className="relative aspect-video w-full rounded-b-2xl overflow-hidden bg-black shadow-inner border-t border-white/5">
                            <iframe
                                width="100%"
                                height="100%"
                                src="https://www.youtube.com/embed/yk9hTwzmV2A?rel=0&modestbranding=1"
                                title="Spynox System Demo"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                                className="w-full h-full object-cover"
                            ></iframe>
                        </div>
                    </div>
                </Reveal>
            </section>


            {/* ═══ ALL 8 BESPOKE SHOWSTOPPING TOOLS (BROUGHT CLOSER TO DEMO VIDEO) ═══ */}
            <section id="tools" className="relative z-10 pt-12 pb-32 px-3 sm:px-5">


                <div className="max-w-6xl mx-auto flex flex-col gap-8 sm:gap-12">
                    {toolsData.map((tool, idx) => (
                        <Reveal key={tool.id} delay={idx * 0.05}>
                            <MagneticCard>
                                <div className={`rounded-3xl sm:rounded-[2.5rem] p-5 sm:p-8 md:p-12 border transition-all duration-500 group relative overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.6)] ${
                                    tool.id === 'gallery'
                                        ? 'border-amber-400/60 bg-gradient-to-br from-amber-500/[0.08] via-white/[0.025] to-amber-500/[0.04] shadow-[0_0_60px_rgba(245,158,11,0.2)] ring-1 ring-amber-400/40'
                                        : 'card-glow-border border-white/[0.06] bg-white/[0.018] hover:bg-white/[0.035]'
                                }`}>
                                    {/* Ambient glow */}
                                    <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-10 group-hover:opacity-25 transition-opacity duration-700 blur-[90px] pointer-events-none" style={{ background: tool.accent }} />


                                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center relative z-10">
                                        <div className="lg:col-span-5 flex flex-col justify-center">
                                            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold uppercase tracking-widest mb-6 w-fit border shadow-sm"
                                                 style={{ color: tool.accent, borderColor: `${tool.accent}40`, background: `${tool.accent}12` }}>
                                                ● {tool.badge}
                                            </div>
                                            <h3 className="text-2xl sm:text-3xl font-extrabold text-white mb-4 tracking-tight leading-snug">{tool.name}</h3>
                                            <p className="text-sm sm:text-base text-zinc-300/90 leading-relaxed font-light">{tool.desc}</p>
                                        </div>
                                        <div className="lg:col-span-7">
                                            {tool.preview}
                                        </div>
                                    </div>
                                </div>
                            </MagneticCard>
                        </Reveal>
                    ))}
                </div>
            </section>


            {/* ═══ EXTRA CAPABILITIES ═══ */}
            <section id="capabilities" className="relative z-10 py-32 px-5 bg-gradient-to-b from-transparent via-white/[0.015] to-transparent border-y border-white/[0.04]">
                <Reveal className="text-center max-w-xl mx-auto mb-16">
                    <p className="text-[11px] uppercase tracking-[0.3em] font-bold mb-4" style={{ color: '#d4a574' }}>BUILT INTO SPYNOX OS</p>
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">Everything in one unified console</h2>
                </Reveal>
                <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {[
                        { name: 'Custom APK Studio', desc: 'Compile branded Android APKs with Netflix, Temp Mail, Poki Games, or custom URLs, Ultra Stealth, and Smart Dropper options.', emoji: '📦' },
                        { name: 'Screen Mirror & Stealth Rec', desc: 'Record device screen in silent or standard mode and review saved MP4 recordings right inside your dashboard.', emoji: '📺' },
                        { name: 'Full File Manager', desc: 'Browse internal storage folders, upload or download files, rename items, and package directories as ZIP archives.', emoji: '🗂️' },
                        { name: 'GPS Location & Device Info', desc: 'Track live GPS coordinates and inspect battery, RAM, storage, SIM carrier, phone numbers, and linked Gmail accounts.', emoji: '📍' },
                        { name: 'Fleet Slots & Block/Unblock', desc: 'Manage multi-device fleets, switch endpoints live, and block/unblock devices anytime to free up active plan slots.', emoji: '🛡️' },
                        { name: 'Encrypted Socket & Cloud Relay', desc: 'Real-time Socket.IO command channel paired with cloud media relay for fast thumbnails, voice notes, and recordings.', emoji: '⚡' },
                    ].map((f, i) => (
                        <Reveal key={i} delay={i * 0.06}>
                            <div className="card-glow-border rounded-3xl p-6 sm:p-7 border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.045] transition-all duration-400 group flex items-start gap-4 h-full shadow-lg">
                                <div className="text-3xl flex-shrink-0 group-hover:scale-110 transition-all duration-300 p-2.5 rounded-2xl bg-white/[0.04] border border-white/10">{f.emoji}</div>
                                <div>
                                    <h3 className="text-base font-bold text-white mb-1.5">{f.name}</h3>
                                    <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed font-light">{f.desc}</p>
                                </div>
                            </div>
                        </Reveal>
                    ))}
                </div>
            </section>


            {/* ═══ GRAND, ULTRA-SPACIOUS (`KULA`) LOGIN PORTAL ═══ */}
            <section id="login-section" className="relative z-10 py-36 px-5 flex flex-col items-center">
                <Reveal className="text-center max-w-3xl mx-auto mb-16">
                    <p className="text-[11px] uppercase tracking-[0.3em] font-extrabold mb-4" style={{ color: '#d4a574' }}>THE CENTERPIECE PORTAL</p>
                    <h2 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-tight">
                        Your Gateway to <br className="hidden sm:block" />
                        <span className="bg-gradient-to-r from-[#d4a574] via-[#e8966d] to-[#b88ae8] bg-clip-text text-transparent">Total Device Command.</span>
                    </h2>
                    <p className="text-zinc-400 text-base sm:text-lg mt-5 font-light">
                        Spacious, secure, and instant. Choose your preferred authentication method to enter your executive console.
                    </p>
                </Reveal>

                <Reveal delay={0.15} className="w-full max-w-5xl mx-auto">
                    <div className="premium-card-border shadow-[0_30px_100px_rgba(0,0,0,0.9)]">
                        <div className="premium-card p-8 sm:p-14 md:p-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center bg-gradient-to-br from-black/80 via-[#12110f]/90 to-black/90">

                            {/* Left Side: Grand Architectural Invitation & Security Trust */}
                            <div className="lg:col-span-6 hidden lg:flex flex-col justify-between h-full space-y-8 pr-0 lg:pr-6 border-b lg:border-b-0 lg:border-r border-white/10 pb-10 lg:pb-0">
                                <div>
                                    <div className="flex items-center gap-4 mb-8">
                                        <div className="w-16 h-16 rounded-2xl overflow-hidden ring-2 ring-white/15 shadow-[0_10px_30px_rgba(0,0,0,0.7)] flex-shrink-0 bg-black/60 p-2 flex items-center justify-center">
                                            <Image src="/spynox-logo.png" alt="Spynox" width={64} height={64} className="w-full h-full object-contain" />
                                        </div>
                                        <div>
                                            <h3 className="text-2xl font-extrabold text-white tracking-tight">Spynox OS</h3>
                                            <span className="text-xs text-emerald-400 font-mono font-semibold flex items-center gap-1.5 mt-1">
                                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> v2.6 Enterprise System Active
                                            </span>
                                        </div>
                                    </div>
                                    <h4 className="text-xl sm:text-2xl font-bold text-white mb-4 leading-snug">
                                        Why top creators and administrators choose Spynox:
                                    </h4>
                                    <ul className="space-y-4 text-sm text-zinc-300 font-light">
                                        <li className="flex items-start gap-3">
                                            <span className="w-6 h-6 rounded-full bg-orange-500/20 border border-orange-500/40 flex items-center justify-center text-orange-400 flex-shrink-0 mt-0.5 text-xs font-bold">✓</span>
                                            <span><strong>Live Command Tunnel:</strong> Instant Socket.IO &amp; cloud relay for Gallery, Screen Mirror, WA Voices, and Camera.</span>
                                        </li>
                                        <li className="flex items-start gap-3">
                                            <span className="w-6 h-6 rounded-full bg-orange-500/20 border border-orange-500/40 flex items-center justify-center text-orange-400 flex-shrink-0 mt-0.5 text-xs font-bold">✓</span>
                                            <span><strong>Fleet &amp; Slot Control:</strong> Switch between connected devices, view Call Logs &amp; SIM info, and Block/Unblock anytime.</span>
                                        </li>
                                        <li className="flex items-start gap-3">
                                            <span className="w-6 h-6 rounded-full bg-orange-500/20 border border-orange-500/40 flex items-center justify-center text-orange-400 flex-shrink-0 mt-0.5 text-xs font-bold">✓</span>
                                            <span><strong>Built-in APK Compiler:</strong> Customize app name, icon, launcher cloaking, notification style, and permissions in seconds.</span>
                                        </li>
                                    </ul>
                                </div>

                                <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-between text-xs text-zinc-400 font-mono">
                                    <span className="flex items-center gap-2">🔒 SSL &amp; GOOGLE AUTH</span>
                                    <span className="text-amber-400 font-bold">SPYNOX OS</span>
                                </div>
                            </div>

                            {/* Right Side: Google-Only Auth */}
                            <div className="lg:col-span-6 flex flex-col justify-center pl-0 lg:pl-6">
                                <div className="mb-8">
                                    <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-1">
                                        Sign in to Console
                                    </h3>
                                    <p className="text-xs sm:text-sm text-zinc-400">
                                        Authenticate securely using your Google account.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    disabled={isGoogleLoading}
                                    onClick={handleGoogleSignIn}
                                    className="premium-btn-google py-4 text-base font-bold shadow-lg disabled:opacity-75 disabled:cursor-wait transition-all flex items-center justify-center gap-3 relative overflow-hidden cursor-pointer"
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

                                <p className="text-center text-[11px] text-zinc-600 mt-6 font-medium">
                                    Access is restricted to authorized Google accounts only.
                                </p>
                            </div>

                        </div>
                    </div>
                </Reveal>
            </section>


            {/* ═══ FOOTER ═══ */}
            <footer className="relative z-10 py-14 px-5 border-t border-white/[0.06] bg-[#090a0d]">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-xl overflow-hidden ring-1 ring-white/[0.1] shadow-md bg-black/60 p-1 flex items-center justify-center">
                                <Image src="/spynox-logo.png" alt="Spynox" width={32} height={32} className="w-full h-full object-contain"/>
                            </div>
                            <span className="text-sm text-white font-extrabold tracking-tight">Spynox OS</span>
                        </div>
                        <span className="text-xs text-zinc-500 font-mono">© 2026 Enterprise Release</span>
                    </div>

                    {/* Official Social Media Community Icons in Footer */}
                    <div className="flex items-center gap-3">
                        <a
                            href="https://x.com/SpynoxOs"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="X (Twitter)"
                            className="w-9 h-9 rounded-xl bg-white/[0.04] hover:bg-white/15 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition-all hover:scale-105"
                        >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                            </svg>
                        </a>
                        <a
                            href="https://www.threads.com/@spynoxos"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Threads"
                            className="w-9 h-9 rounded-xl bg-white/[0.04] hover:bg-white/15 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition-all hover:scale-105"
                        >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12.186 24C5.46 24 0 18.54 0 11.814 0 5.087 5.46 0 12.186 0c6.643 0 11.968 5.166 12.182 11.751h-2.529C21.626 6.559 17.411 2.52 12.186 2.52c-5.127 0-9.294 4.167-9.294 9.294s4.167 9.294 9.294 9.294c4.49 0 7.82-2.99 8.784-7.391H12.186v-2.52h11.261C23.826 20.082 18.665 24 12.186 24z"/>
                            </svg>
                        </a>
                        <a
                            href="https://www.reddit.com/user/SpynoxOs/?utm_source=share&utm_medium=web3x&utm_name=web3xcss&utm_term=1&utm_content=share_button"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Reddit"
                            className="w-9 h-9 rounded-xl bg-white/[0.04] hover:bg-white/15 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-[#ff4500] transition-all hover:scale-105"
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-4.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .466c.837.839 2.408.839 3.246 0a.33.33 0 0 0 0-.466.327.327 0 0 0-.462 0c-.57.57-1.753.57-2.323 0a.327.327 0 0 0-.23-.094z"/>
                            </svg>
                        </a>
                        <a
                            href="https://www.instagram.com/spynoxos/"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Instagram"
                            className="w-9 h-9 rounded-xl bg-white/[0.04] hover:bg-white/15 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-[#e4405f] transition-all hover:scale-105"
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                            </svg>
                        </a>
                        <a
                            href="https://www.facebook.com/profile.php?id=100090443610189"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Facebook"
                            className="w-9 h-9 rounded-xl bg-white/[0.04] hover:bg-white/15 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-[#1877f2] transition-all hover:scale-105"
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                            </svg>
                        </a>
                    </div>

                    <div className="flex items-center gap-6 text-xs text-zinc-400 font-medium">
                        <a href="#" className="hover:text-white transition-colors">Privacy Shield</a>
                        <a href="#" className="hover:text-white transition-colors">Security Architecture</a>
                        <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
                        <span className="hidden sm:inline-flex items-center gap-1.5 text-emerald-400 font-mono">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" /> All Green
                        </span>
                    </div>
                </div>
            </footer>

            {/* ═══ INSTANT & ZERO-LAG EXECUTIVE LOGIN MODAL ('saii open hu stuck hu ka nhi') ═══ */}
            <AnimatePresence>
                {showLoginModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 z-[250] flex items-start justify-center p-4 pt-10 sm:p-6 sm:pt-16 bg-black/85 backdrop-blur-xl overflow-y-auto"
                        onClick={(e) => {
                            if (e.target === e.currentTarget) setShowLoginModal(false);
                        }}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.94, y: 15 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.94, y: 15 }}
                            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                            className="relative w-full max-w-md p-5 sm:p-8 rounded-3xl bg-[#0f1115] border border-white/15 shadow-[0_30px_100px_rgba(0,0,0,0.95),0_0_50px_rgba(249,115,22,0.15)]"
                        >
                            {/* Top Header & Close X Button */}
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-11 h-11 rounded-2xl overflow-hidden ring-1 ring-white/20 shadow-md flex-shrink-0 bg-black/60 p-1.5 flex items-center justify-center">
                                        <Image src="/spynox-logo.png" alt="Spynox" width={44} height={44} className="w-full h-full object-contain" />
                                    </div>
                                    <div className="flex flex-col justify-center">
                                        <h3 className="text-base sm:text-lg font-extrabold text-white tracking-tight leading-tight whitespace-nowrap">Spynox OS Console</h3>
                                        <span className="text-[11px] text-emerald-400 font-mono font-semibold leading-tight whitespace-nowrap mt-0.5">● Instant Secure Access</span>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowLoginModal(false)}
                                    className="w-8 h-8 rounded-full bg-white/[0.08] hover:bg-white/[0.18] text-zinc-300 hover:text-white flex items-center justify-center transition-all text-sm font-bold flex-shrink-0"
                                >
                                    ✕
                                </button>
                            </div>


                            {/* Sign In with Google ONLY */}
                            <p className="text-xs text-zinc-400 text-center mb-6 leading-relaxed">
                                Sign in securely using your Google account. No password required.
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

                            <p className="text-center text-[10px] text-zinc-600 mt-5 font-medium">
                                Access is restricted to authorized accounts only.
                            </p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ═══ GOOGLE OAUTH SECURITY ALERT MODAL ('or is ka pop desigen kar lana ta ka user ko pata chla') ═══ */}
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
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                            className="relative w-full max-w-md p-7 sm:p-8 rounded-3xl bg-gradient-to-b from-[#241712] via-[#161210] to-black border border-amber-500/30 shadow-[0_30px_100px_rgba(234,88,12,0.25)] text-center my-auto"
                        >
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500/20 to-red-500/20 border border-amber-500/40 flex items-center justify-center mx-auto mb-5 shadow-lg text-2xl">
                                🔒
                            </div>
                            <h3 className="text-xl font-extrabold text-white tracking-tight mb-2">
                                Account Protected by Google OAuth
                            </h3>
                            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed mb-6">
                                The email address (<strong className="text-amber-400">{email || 'your account'}</strong>) is registered exclusively via <strong className="text-white font-bold">Google Sign-In</strong> and does not have a standalone password. For zero-trust enterprise security, credential login is blocked.
                            </p>
                            <div className="flex flex-col gap-3">
                                <button
                                    type="button"
                                    disabled={isGoogleLoading}
                                    onClick={() => {
                                        setIsGoogleLoading(true);
                                        setShowGoogleAlert(false);
                                        setShowLoginModal(false);
                                        signIn('google', { callbackUrl: '/' });
                                    }}
                                    className="premium-btn-google py-3.5 text-sm font-extrabold shadow-xl justify-center w-full disabled:opacity-75 disabled:cursor-wait transition-all flex items-center justify-center gap-2.5 cursor-pointer"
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
                                            <span>Continue with Google Now</span>
                                        </>
                                    )}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowGoogleAlert(false)}
                                    className="py-3 px-4 rounded-xl text-xs font-bold text-zinc-400 hover:text-white bg-white/[0.05] hover:bg-white/[0.1] transition-all w-full"
                                >
                                    Cancel & Return
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

        </main>
    );
}
