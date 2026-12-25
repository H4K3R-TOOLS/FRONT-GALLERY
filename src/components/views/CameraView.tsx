"use client";

import React, { useState, useEffect } from 'react';
import {
    Camera, Video, Square, RefreshCw, Maximize, Minimize,
    CheckSquare, Download, Trash2, SwitchCamera,
    Image as ImageIcon, Sliders, Radio, Clock, Play, Aperture
} from 'lucide-react';
import { FastImage } from '@/components/FastThumbnail';
import { SpynoxSpinner } from '@/components/ui/MotionPrimitives';

interface CameraViewProps {
    cameraMode: 'front' | 'back';
    setCameraMode: (mode: 'front' | 'back') => void;
    cameraQuality: number;
    setCameraQuality: (q: number) => void;
    recordingDuration: number;
    setRecordingDuration: (d: number) => void;
    isLiveStreaming: boolean;
    isCapturingPhoto: boolean;
    isRecording: boolean;
    recordingProgress: { current: number; total: number };
    liveImageRef: React.RefObject<HTMLImageElement>;
    capturedMedia: any[];
    onToggleLiveStream: () => void;
    onCapturePhoto: () => void;
    onToggleRecording: () => void;
    setPreviewItem: (item: any) => void;
    setDeleteConfirmation: (data: { isOpen: boolean; ids: string[] }) => void;
    selectedDeviceId: string | null;
    cameraError?: string | null;
    onDismissCameraError?: () => void;
}

export default function CameraView({
    cameraMode,
    setCameraMode,
    cameraQuality,
    setCameraQuality,
    recordingDuration,
    setRecordingDuration,
    isLiveStreaming,
    isCapturingPhoto,
    isRecording,
    recordingProgress,
    liveImageRef,
    capturedMedia,
    onToggleLiveStream,
    onCapturePhoto,
    onToggleRecording,
    setPreviewItem,
    setDeleteConfirmation,
    selectedDeviceId,
    cameraError,
    onDismissCameraError
}: CameraViewProps) {
    const [isCameraFullscreen, setIsCameraFullscreen] = useState(false);
    const [isCameraSelectMode, setIsCameraSelectMode] = useState(false);
    const [cameraSelectedItems, setCameraSelectedItems] = useState<Set<string>>(new Set());
    const [isFrameReady, setIsFrameReady] = useState(false);

    useEffect(() => {
        if (!isLiveStreaming) {
            setIsFrameReady(false);
            return;
        }
        const img = liveImageRef.current;
        if (!img) return;
        const checkFrame = () => {
            if (img.src && !img.src.includes('R0lGODlhAQABAIAAAAAAAP') && img.src.startsWith('data:image')) {
                setIsFrameReady(true);
            }
        };
        img.addEventListener('load', checkFrame);
        checkFrame();
        return () => img.removeEventListener('load', checkFrame);
    }, [isLiveStreaming, liveImageRef]);

    const qualityOptions = [
        { val: 144, label: '144p' },
        { val: 240, label: '240p' },
        { val: 360, label: '360p' },
        { val: 480, label: '480p' },
        { val: 720, label: '720p' },
    ];

    const durationOptions = [
        { val: 30, label: '30s' },
        { val: 60, label: '1m' },
        { val: 120, label: '2m' },
        { val: 300, label: '5m' },
    ];

    const recPercent = recordingProgress.total > 0
        ? Math.min(100, (recordingProgress.current / recordingProgress.total) * 100)
        : 0;

    return (
        <div className={`space-y-4 sm:space-y-5 pb-20 sm:pb-12 animate-in fade-in duration-300 ${
            isCameraFullscreen
                ? 'fixed inset-0 z-[9990] h-[100dvh] w-screen bg-[#06070a] p-3 sm:p-5 flex flex-col justify-between overflow-hidden'
                : 'relative max-w-7xl mx-auto'
        }`}>
            {cameraError && (
                <div className="clay-card-error px-4 py-3 rounded-2xl flex items-center justify-between gap-3 border border-rose-500/35">
                    <p className="text-xs sm:text-sm font-semibold text-rose-200 font-mono">{cameraError}</p>
                    {onDismissCameraError && (
                        <button
                            type="button"
                            onClick={onDismissCameraError}
                            className="text-xs font-bold text-rose-200 hover:text-white px-3 py-1 rounded-xl bg-black/30 border border-rose-400/30 cursor-pointer shrink-0 transition-colors"
                        >
                            Dismiss
                        </button>
                    )}
                </div>
            )}

            {/* ── Top Optical Mode Deck ── */}
            {!isCameraFullscreen && (
                <div className="clay-card px-3 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-3">
                    {/* Recessed Dual-Lens Selector */}
                    <div className="relative grid grid-cols-2 bg-[#0a0b0e] p-1 rounded-2xl border border-white/[0.06] shadow-[inset_0_3px_10px_rgba(0,0,0,0.8)] w-full sm:w-auto sm:min-w-[280px]">
                        <button
                            type="button"
                            onClick={() => setCameraMode('back')}
                            className={`relative z-10 flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                                cameraMode === 'back'
                                    ? 'bg-gradient-to-br from-orange-500 via-orange-500 to-amber-500 text-white shadow-[0_6px_18px_rgba(249,115,22,0.45),inset_0_1px_1px_rgba(255,255,255,0.4)]'
                                    : 'text-white/45 hover:text-white/85'
                            }`}
                        >
                            <Aperture className="w-3.5 h-3.5" />
                            <span>Rear</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setCameraMode('front')}
                            className={`relative z-10 flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                                cameraMode === 'front'
                                    ? 'bg-gradient-to-br from-orange-500 via-orange-500 to-amber-500 text-white shadow-[0_6px_18px_rgba(249,115,22,0.45),inset_0_1px_1px_rgba(255,255,255,0.4)]'
                                    : 'text-white/45 hover:text-white/85'
                            }`}
                        >
                            <SwitchCamera className="w-3.5 h-3.5" />
                            <span>Front</span>
                        </button>
                    </div>

                    {/* Live Telemetry Pill */}
                    <div className="hidden sm:flex items-center gap-2.5 shrink-0">
                        {isLiveStreaming ? (
                            <div className="clay-pill clay-pill-emerald px-4 py-2 text-emerald-300 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_10px_#10b981]" />
                                <span className="text-[11px] font-mono font-black uppercase tracking-wider">LIVE · {cameraQuality}P</span>
                            </div>
                        ) : isRecording ? (
                            <div className="clay-pill px-4 py-2 bg-gradient-to-r from-red-500/20 to-rose-500/15 border border-red-400/45 text-red-200 flex items-center gap-2 shadow-[0_0_20px_rgba(239,68,68,0.28)]">
                                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                                <span className="text-[11px] font-mono font-black uppercase tracking-wider tabular-nums">
                                    REC {recordingProgress.current}s / {recordingProgress.total}s
                                </span>
                            </div>
                        ) : (
                            <div className="clay-pill px-4 py-2 bg-white/[0.03] border border-white/[0.07] text-white/55 flex items-center gap-2">
                                <Radio className="w-3.5 h-3.5 text-orange-400" />
                                <span className="text-[11px] font-mono font-bold uppercase tracking-wider">Sensor Ready</span>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ── Main Studio Grid ── */}
            <div className={`grid grid-cols-1 ${isCameraFullscreen ? 'h-full flex-1 min-h-0' : 'lg:grid-cols-12'} gap-4 sm:gap-5 items-stretch`}>

                {/* ── Left: Cinema Viewfinder & Grip Deck ── */}
                <div className={`flex flex-col gap-4 ${isCameraFullscreen ? 'h-full w-full min-h-0' : 'lg:col-span-8'}`}>

                    {/* Viewfinder Housing */}
                    <div className={`clay-card p-2 sm:p-3 relative overflow-hidden flex flex-col ${
                        isCameraFullscreen ? 'flex-1 min-h-0' : ''
                    }`}>
                        {/* Outer ambient glow rim when Live or Recording */}
                        {(isLiveStreaming || isRecording) && (
                            <div className={`pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[70%] h-40 blur-[70px] rounded-full opacity-55 ${
                                isRecording ? 'bg-red-500/40' : 'bg-emerald-500/35'
                            }`} />
                        )}

                        <div className={`w-full bg-[#050609] rounded-[1.5rem] border border-white/[0.09] overflow-hidden relative flex items-center justify-center shadow-[inset_0_8px_36px_rgba(0,0,0,0.95)] ${
                            isCameraFullscreen ? 'flex-1 min-h-0' : 'aspect-video'
                        }`}>

                            {/* Subtle Radial Optical Vignette */}
                            <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_40%,rgba(0,0,0,0.72)_100%)] z-10" />

                            {/* Rule-of-thirds Hairline Grid */}
                            <div className="absolute inset-0 opacity-20 pointer-events-none z-10" style={{
                                backgroundImage: `
                                    linear-gradient(rgba(249,115,22,0.12) 1px, transparent 1px),
                                    linear-gradient(90deg, rgba(249,115,22,0.12) 1px, transparent 1px)
                                `,
                                backgroundSize: '33.33% 33.33%'
                            }} />

                            {/* Corner Cinema Framing Brackets */}
                            <div className="absolute top-3.5 left-3.5 w-6 h-6 border-t-2 border-l-2 border-orange-400/50 rounded-tl-md pointer-events-none z-20" />
                            <div className="absolute top-3.5 right-3.5 w-6 h-6 border-t-2 border-r-2 border-orange-400/50 rounded-tr-md pointer-events-none z-20" />
                            <div className="absolute bottom-3.5 left-3.5 w-6 h-6 border-b-2 border-l-2 border-orange-400/50 rounded-bl-md pointer-events-none z-20" />
                            <div className="absolute bottom-3.5 right-3.5 w-6 h-6 border-b-2 border-r-2 border-orange-400/50 rounded-br-md pointer-events-none z-20" />

                            {/* Top-Left HUD Badge */}
                            <div className="absolute top-4 left-4 z-30 flex items-center gap-2">
                                {isLiveStreaming ? (
                                    <div className="px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-emerald-400/40 shadow-[0_0_18px_rgba(16,185,129,0.28)] flex items-center gap-1.5">
                                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                        <span className="text-[10px] font-mono font-black text-emerald-300 uppercase tracking-widest">
                                            LIVE · {cameraMode.toUpperCase()}
                                        </span>
                                    </div>
                                ) : isRecording ? (
                                    <div className="px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-red-400/45 shadow-[0_0_18px_rgba(239,68,68,0.3)] flex items-center gap-1.5">
                                        <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                                        <span className="text-[10px] font-mono font-black text-red-300 uppercase tracking-widest tabular-nums">
                                            REC {recordingProgress.current}s
                                        </span>
                                    </div>
                                ) : (
                                    <div className="px-3 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/10 flex items-center gap-1.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
                                        <span className="text-[10px] font-mono font-bold text-white/65 uppercase tracking-widest">
                                            {cameraMode === 'back' ? 'REAR' : 'FRONT'} · {cameraQuality}P
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Bottom-Left Optical Readout */}
                            <div className="hidden sm:flex absolute bottom-4 left-4 z-30 items-center gap-2 px-2.5 py-1 rounded-lg bg-black/55 backdrop-blur-md border border-white/[0.08] text-[9px] font-mono text-white/45 tracking-widest uppercase">
                                <span>OPTICAL</span>
                                <span className="text-orange-400/70">•</span>
                                <span>AF LOCK</span>
                                <span className="text-orange-400/70">•</span>
                                <span>{recordingDuration}S CLIP</span>
                            </div>

                            {/* Viewport Content */}
                            {isLiveStreaming ? (
                                <>
                                    {!isFrameReady && (
                                        <div className="absolute inset-0 flex flex-col items-center justify-center z-20 bg-[#050609]">
                                            <div className="relative flex items-center justify-center">
                                                <SpynoxSpinner size="xl" tone="orange" />
                                                <div className="clay-icon-pod absolute w-11 h-11 rounded-full flex items-center justify-center">
                                                    <Radio className="w-4 h-4 text-orange-400 animate-pulse" />
                                                </div>
                                            </div>
                                            <span className="text-[11px] font-mono font-black text-orange-400 mt-4 tracking-[0.22em] uppercase animate-pulse">
                                                Connecting Live Feed...
                                            </span>
                                            <span className="text-[10px] font-mono text-white/35 mt-1">
                                                Synchronizing optical sensor
                                            </span>
                                        </div>
                                    )}
                                    <img
                                        ref={liveImageRef}
                                        src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
                                        className={`w-full h-full object-contain relative z-10 transition-opacity duration-300 ${
                                            isFrameReady ? 'opacity-100' : 'opacity-0'
                                        }`}
                                        alt=""
                                    />
                                </>
                            ) : isRecording ? (
                                <div className="absolute inset-0 flex items-center justify-center bg-red-500/[0.05] z-20 px-4">
                                    <div className="flex flex-col items-center gap-4 w-full max-w-xs">
                                        <div className="relative flex items-center justify-center">
                                            <div className="absolute inset-[-14px] rounded-full border border-red-500/35 animate-ping" style={{ animationDuration: '1.8s' }} />
                                            <div className="clay-icon-pod w-20 h-20 rounded-full flex items-center justify-center border-red-500/50 shadow-[0_0_40px_rgba(239,68,68,0.4)]">
                                                <Square className="w-7 h-7 text-red-400 fill-red-400/30 animate-pulse" />
                                            </div>
                                        </div>
                                        <div className="clay-coords-badge px-5 py-2.5 rounded-2xl border-red-500/35 text-center w-full space-y-2">
                                            <div className="flex items-center justify-between text-[10px] font-mono font-black tracking-widest uppercase">
                                                <span className="text-red-400">Recording</span>
                                                <span className="text-white tabular-nums">{recordingProgress.current}s / {recordingProgress.total}s</span>
                                            </div>
                                            <div className="w-full h-2 bg-black/70 rounded-full overflow-hidden border border-white/5">
                                                <div
                                                    className="h-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-400 rounded-full transition-all duration-500 shadow-[0_0_12px_rgba(239,68,68,0.6)]"
                                                    style={{ width: `${recPercent}%` }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="relative z-20 flex flex-col items-center gap-3.5 text-center px-4">
                                    {/* Sculpted Concentric Optical Lens Housing */}
                                    <div className="relative flex items-center justify-center">
                                        <div className="absolute w-36 h-36 sm:w-44 sm:h-44 rounded-full border border-orange-500/12 pointer-events-none" />
                                        <div className="absolute w-28 h-28 sm:w-32 sm:h-32 rounded-full border border-dashed border-white/10 animate-spin-slow pointer-events-none" />
                                        <div className="absolute w-24 h-24 rounded-full bg-orange-500/12 blur-2xl pointer-events-none" />
                                        <div className="clay-icon-pod w-20 h-20 sm:w-24 sm:h-24 rounded-[1.75rem] flex items-center justify-center shadow-[0_14px_34px_rgba(0,0,0,0.8),0_0_26px_rgba(249,115,22,0.18)]">
                                            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-orange-500/20 to-amber-500/5 border border-orange-400/35 flex items-center justify-center">
                                                <Camera className="w-7 h-7 sm:w-8 sm:h-8 text-orange-400 drop-shadow-[0_0_12px_rgba(249,115,22,0.5)]" strokeWidth={1.7} />
                                            </div>
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-[11px] sm:text-xs font-mono font-black tracking-[0.22em] uppercase text-white/55">
                                            Camera Sensor Idle
                                        </div>
                                        <div className="text-[10px] font-mono text-white/30 mt-1">
                                            Tap Live, Shutter, or REC below
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Top-Right Fullscreen Button */}
                            <button
                                type="button"
                                onClick={() => setIsCameraFullscreen(!isCameraFullscreen)}
                                className="absolute top-3.5 right-3.5 z-30 w-9 h-9 rounded-xl bg-black/65 hover:bg-orange-500/25 backdrop-blur-md border border-white/15 hover:border-orange-400/50 flex items-center justify-center text-white/85 hover:text-white transition-all cursor-pointer active:scale-95 shadow-lg"
                                title={isCameraFullscreen ? "Exit Fullscreen" : "Fullscreen Monitor"}
                            >
                                {isCameraFullscreen ? <Minimize size={16} /> : <Maximize size={16} />}
                            </button>
                        </div>
                    </div>

                    {/* ── Tactile 3D Shutter Grip Deck ── */}
                    <div className="clay-card px-4 py-4 sm:py-5 flex items-center justify-center gap-6 sm:gap-12 relative overflow-hidden">
                        {/* Subtle top highlight arc */}
                        <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-[1px] bg-gradient-to-r from-transparent via-orange-400/35 to-transparent" />

                        {/* Live Video Trigger */}
                        <button
                            type="button"
                            onClick={onToggleLiveStream}
                            className={`clay-capsule w-[72px] h-[72px] sm:w-[84px] sm:h-[84px] rounded-[1.4rem] flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
                                isLiveStreaming
                                    ? '!border-emerald-400/55 !bg-gradient-to-br !from-emerald-500/25 !to-emerald-950/60 text-emerald-200 shadow-[0_0_28px_rgba(16,185,129,0.35),inset_0_1px_2px_rgba(255,255,255,0.2)]'
                                    : 'text-white/70 hover:text-white'
                            }`}
                            title="Live Video Stream"
                        >
                            <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                                isLiveStreaming ? 'bg-emerald-500/25 text-emerald-300' : 'bg-orange-500/12 text-orange-400'
                            }`}>
                                <Video className={`w-4 h-4 sm:w-[18px] sm:h-[18px] ${isLiveStreaming ? 'animate-pulse' : ''}`} />
                            </div>
                            <span className="text-[9px] sm:text-[10px] font-black uppercase font-mono tracking-widest">
                                {isLiveStreaming ? 'Stop' : 'Live'}
                            </span>
                        </button>

                        {/* Master 3D Hardware Shutter Dome */}
                        <div className="relative flex items-center justify-center">
                            <div className={`absolute inset-[-8px] sm:inset-[-10px] rounded-full border border-orange-500/25 transition-all duration-300 pointer-events-none ${
                                isCapturingPhoto ? 'scale-95 opacity-90 border-orange-400/60' : ''
                            }`} />
                            <div className="absolute inset-[-18px] rounded-full bg-orange-500/18 blur-2xl pointer-events-none" />

                            <button
                                type="button"
                                onClick={onCapturePhoto}
                                disabled={isCapturingPhoto}
                                className={`clay-target-pin relative z-10 w-[84px] h-[84px] sm:w-[100px] sm:h-[100px] rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer ${
                                    isCapturingPhoto
                                        ? 'opacity-85 scale-95'
                                        : 'hover:scale-105 active:scale-95 shadow-[0_14px_38px_rgba(249,115,22,0.55),inset_0_3px_8px_rgba(255,255,255,0.45)]'
                                }`}
                                title="Capture Remote Photo"
                            >
                                <div className="w-[58px] h-[58px] sm:w-[70px] sm:h-[70px] rounded-full border-[3px] border-white/45 bg-gradient-to-br from-white/15 to-transparent flex items-center justify-center shadow-inner">
                                    {isCapturingPhoto ? (
                                        <RefreshCw className="animate-spin text-white w-7 h-7" />
                                    ) : (
                                        <Camera className="w-7 h-7 sm:w-8 sm:h-8 text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)]" strokeWidth={2.2} />
                                    )}
                                </div>
                            </button>
                        </div>

                        {/* Video Record Trigger */}
                        <button
                            type="button"
                            onClick={onToggleRecording}
                            className={`clay-capsule w-[72px] h-[72px] sm:w-[84px] sm:h-[84px] rounded-[1.4rem] flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
                                isRecording
                                    ? '!border-red-400/55 !bg-gradient-to-br !from-red-500/25 !to-rose-950/60 text-red-200 shadow-[0_0_28px_rgba(239,68,68,0.35),inset_0_1px_2px_rgba(255,255,255,0.2)]'
                                    : 'text-white/70 hover:text-white'
                            }`}
                            title="Record Video Clip"
                        >
                            <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                                isRecording ? 'bg-red-500/25' : 'bg-red-500/12'
                            }`}>
                                <span className={`w-3.5 h-3.5 rounded-full bg-red-500 ${
                                    isRecording ? 'animate-ping' : 'shadow-[0_0_12px_rgba(239,68,68,0.9)]'
                                }`} />
                            </div>
                            <span className="text-[9px] sm:text-[10px] font-black uppercase font-mono tracking-widest">
                                {isRecording ? 'Stop' : 'REC'}
                            </span>
                        </button>
                    </div>

                    {/* ── Quality & Duration Tactile Pods ── */}
                    {!isCameraFullscreen && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                            <div className="clay-card p-3.5 sm:p-4 flex flex-col gap-2.5 !rounded-[1.6rem]">
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-black uppercase tracking-[0.18em] text-white/50 flex items-center gap-1.5">
                                        <Sliders className="w-3.5 h-3.5 text-orange-400" /> Stream Quality
                                    </span>
                                    <span className="text-[10px] font-mono font-bold text-orange-300">{cameraQuality}p</span>
                                </div>
                                <div className="grid grid-cols-5 gap-1.5 bg-[#0a0b0e] p-1.5 rounded-2xl border border-white/[0.06] shadow-[inset_0_3px_10px_rgba(0,0,0,0.8)]">
                                    {qualityOptions.map((opt) => (
                                        <button
                                            key={opt.val}
                                            type="button"
                                            onClick={() => setCameraQuality(opt.val)}
                                            className={`py-2 px-1 text-[11px] font-mono font-bold rounded-xl transition-all text-center cursor-pointer ${
                                                cameraQuality === opt.val
                                                    ? 'bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-[0_4px_14px_rgba(249,115,22,0.45),inset_0_1px_1px_rgba(255,255,255,0.35)] font-black'
                                                    : 'text-white/40 hover:text-white/85 hover:bg-white/[0.04]'
                                            }`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="clay-card p-3.5 sm:p-4 flex flex-col gap-2.5 !rounded-[1.6rem]">
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-black uppercase tracking-[0.18em] text-white/50 flex items-center gap-1.5">
                                        <Clock className="w-3.5 h-3.5 text-red-400" /> Clip Duration
                                    </span>
                                    <span className="text-[10px] font-mono font-bold text-red-300">{recordingDuration >= 60 ? `${recordingDuration / 60} min` : `${recordingDuration}s`}</span>
                                </div>
                                <div className="grid grid-cols-4 gap-1.5 bg-[#0a0b0e] p-1.5 rounded-2xl border border-white/[0.06] shadow-[inset_0_3px_10px_rgba(0,0,0,0.8)]">
                                    {durationOptions.map((opt) => (
                                        <button
                                            key={opt.val}
                                            type="button"
                                            onClick={() => setRecordingDuration(opt.val)}
                                            className={`py-2 px-1 text-[11px] font-mono font-bold rounded-xl transition-all text-center cursor-pointer ${
                                                recordingDuration === opt.val
                                                    ? 'bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-[0_4px_14px_rgba(239,68,68,0.45),inset_0_1px_1px_rgba(255,255,255,0.35)] font-black'
                                                    : 'text-white/40 hover:text-white/85 hover:bg-white/[0.04]'
                                            }`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* ── Right: Recent Captures Gallery Reel ── */}
                {!isCameraFullscreen && (
                    <div className="lg:col-span-4 clay-card p-4 sm:p-5 flex flex-col h-[480px] lg:h-auto lg:min-h-[600px]">
                        <div className="flex items-center justify-between mb-3.5 border-b border-white/[0.06] pb-3.5">
                            <div className="flex items-center gap-3">
                                <div className="clay-icon-pod w-10 h-10 rounded-2xl flex items-center justify-center">
                                    <ImageIcon className="w-4 h-4 text-orange-400" />
                                </div>
                                <div>
                                    <h3 className="font-black text-xs sm:text-sm uppercase tracking-wider text-white">Recent Captures</h3>
                                    <p className="text-[10px] text-white/40 font-mono">{capturedMedia.length} saved items</p>
                                </div>
                            </div>
                            {capturedMedia.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsCameraSelectMode(!isCameraSelectMode);
                                        setCameraSelectedItems(new Set());
                                    }}
                                    className={`px-3 py-1.5 text-[11px] font-bold rounded-xl transition-all cursor-pointer border ${
                                        isCameraSelectMode
                                            ? 'bg-orange-500/20 border-orange-500/50 text-orange-300 shadow-[0_0_12px_rgba(249,115,22,0.25)]'
                                            : 'clay-capsule text-white/70 hover:text-white'
                                    }`}
                                >
                                    {isCameraSelectMode ? 'Cancel' : 'Select'}
                                </button>
                            )}
                        </div>

                        {/* Multi-Select Action Bar */}
                        {isCameraSelectMode && cameraSelectedItems.size > 0 && (
                            <div className="clay-coords-badge p-2.5 rounded-2xl mb-3 flex items-center justify-between animate-in fade-in">
                                <span className="text-xs font-black text-orange-300 font-mono pl-1">
                                    {cameraSelectedItems.size} selected
                                </span>
                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            Array.from(cameraSelectedItems).forEach(id => {
                                                const img = capturedMedia.find(i => i.id === id);
                                                if (img) window.open(img.url, '_blank');
                                            });
                                            setIsCameraSelectMode(false);
                                            setCameraSelectedItems(new Set());
                                        }}
                                        className="clay-button-sm p-2 rounded-xl text-white transition-all cursor-pointer"
                                        title="Download Selected"
                                    >
                                        <Download size={13} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setDeleteConfirmation({ isOpen: true, ids: Array.from(cameraSelectedItems) })}
                                        className="clay-card-error p-2 rounded-xl border border-red-500/35 text-red-300 hover:text-white transition-all cursor-pointer"
                                        title="Delete Selected"
                                    >
                                        <Trash2 size={13} />
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Captures Grid */}
                        <div className="flex-1 overflow-y-auto custom-scrollbar pr-1">
                            <div className="grid grid-cols-2 gap-3">
                                {capturedMedia.slice(0, 12).map((img: any, idx: number) => (
                                    <div
                                        key={img.id}
                                        className={`clay-capsule rounded-2xl flex flex-col overflow-hidden transition-all ${
                                            isCameraSelectMode && cameraSelectedItems.has(img.id)
                                                ? '!border-orange-500 shadow-[0_0_20px_rgba(249,115,22,0.4)] scale-[0.97]'
                                                : ''
                                        }`}
                                    >
                                        <div
                                            onClick={() => {
                                                if (isCameraSelectMode) {
                                                    const newSet = new Set(cameraSelectedItems);
                                                    if (newSet.has(img.id)) newSet.delete(img.id);
                                                    else newSet.add(img.id);
                                                    setCameraSelectedItems(newSet);
                                                } else {
                                                    setPreviewItem(img);
                                                }
                                            }}
                                            className="relative aspect-square cursor-pointer group overflow-hidden"
                                        >
                                            {img.isTemp ? (
                                                <div className="w-full h-full flex flex-col items-center justify-center bg-black/70">
                                                    <RefreshCw className="w-5 h-5 animate-spin text-orange-400 mb-1.5" />
                                                    <span className="text-[9px] text-orange-300 font-bold uppercase tracking-widest">
                                                        {img.resource_type === 'video' ? 'Uploading' : 'Saving'}
                                                    </span>
                                                </div>
                                            ) : img.resource_type === 'video' ? (
                                                <div className="w-full h-full bg-gradient-to-br from-orange-950/50 via-[#0d0e13] to-black flex flex-col items-center justify-center p-2 text-center">
                                                    <div className="clay-icon-pod w-11 h-11 rounded-full flex items-center justify-center text-orange-400 group-hover:scale-110 transition-transform mb-1.5 shadow-[0_0_20px_rgba(249,115,22,0.2)]">
                                                        <Play size={16} className="fill-orange-400 ml-0.5" />
                                                    </div>
                                                    <span className="text-[9px] font-mono font-bold text-orange-300/80 uppercase tracking-widest">Video Clip</span>
                                                </div>
                                            ) : (
                                                <FastImage
                                                    src={img.url}
                                                    alt="Captured"
                                                    className="w-full h-full object-cover pointer-events-none group-hover:scale-105 transition-transform duration-300"
                                                    priority={idx < 4}
                                                />
                                            )}

                                            {isCameraSelectMode && (
                                                <div className="absolute top-2 right-2">
                                                    <div className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center transition-colors ${
                                                        cameraSelectedItems.has(img.id) ? 'bg-orange-500 border-orange-500' : 'bg-black/65 border-white/40'
                                                    }`}>
                                                        {cameraSelectedItems.has(img.id) && <CheckSquare size={10} className="text-white" />}
                                                    </div>
                                                </div>
                                            )}

                                            {img.resource_type === 'video' && (
                                                <div className="absolute top-1.5 left-1.5 bg-black/70 backdrop-blur-sm border border-orange-400/25 rounded-lg px-1.5 py-0.5 pointer-events-none flex items-center gap-1">
                                                    <Video size={9} className="text-orange-400" />
                                                    <span className="text-[8px] font-mono font-bold text-orange-200 uppercase">MP4</span>
                                                </div>
                                            )}
                                        </div>

                                        {!isCameraSelectMode && (
                                            <div className="flex w-full p-1.5 gap-1.5 bg-black/45 border-t border-white/[0.06] mt-auto">
                                                <button
                                                    type="button"
                                                    onClick={async (e) => {
                                                        e.stopPropagation();
                                                        try {
                                                            const response = await fetch(img.url);
                                                            const blob = await response.blob();
                                                            const blobUrl = window.URL.createObjectURL(blob);
                                                            const link = document.createElement('a');
                                                            link.href = blobUrl;
                                                            link.download = img.name || (img.resource_type === 'video' ? 'video.mp4' : 'image.jpg');
                                                            document.body.appendChild(link);
                                                            link.click();
                                                            document.body.removeChild(link);
                                                            setTimeout(() => window.URL.revokeObjectURL(blobUrl), 1000);
                                                        } catch {
                                                            const link = document.createElement('a');
                                                            link.href = img.url;
                                                            link.download = img.name || 'download';
                                                            document.body.appendChild(link);
                                                            link.click();
                                                            document.body.removeChild(link);
                                                        }
                                                    }}
                                                    className="flex-1 py-1.5 flex justify-center items-center bg-white/[0.05] hover:bg-orange-500/20 text-white/70 hover:text-orange-300 rounded-lg border border-white/[0.04] transition-colors cursor-pointer"
                                                    title="Download"
                                                >
                                                    <Download size={12} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setDeleteConfirmation({ isOpen: true, ids: [img.id] });
                                                    }}
                                                    className="flex-1 py-1.5 flex justify-center items-center bg-red-500/12 hover:bg-red-500/25 text-red-400 hover:text-red-200 rounded-lg border border-red-500/15 transition-colors cursor-pointer"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={12} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {capturedMedia.length === 0 && (
                                <div className="w-full flex flex-col items-center justify-center text-center gap-3 p-6 min-h-[260px] rounded-3xl border border-white/[0.07] border-dashed bg-black/25">
                                    <div className="clay-icon-pod w-14 h-14 rounded-2xl flex items-center justify-center">
                                        <Camera size={24} strokeWidth={1.6} className="text-orange-400/60" />
                                    </div>
                                    <p className="text-xs font-mono font-medium text-white/40">
                                        {!selectedDeviceId ? 'Select a device.' : 'No recent captures yet.'}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
