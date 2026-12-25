"use client";

import React, { useState, useRef, useEffect } from 'react';
import {
    Mic, RefreshCw, Trash2, Radio, Square,
    Volume2, Download, Play, Pause, Clock, Waves
} from 'lucide-react';

interface VoiceViewProps {
    isLiveAudio: boolean;
    audioLevel: number;
    startLiveAudio: () => void;
    stopLiveAudio: () => void;
    voiceRecDuration: number;
    setVoiceRecDuration: (d: number) => void;
    isVoiceRecording: boolean;
    voiceRecProgress: { current: number };
    isVoiceUploading: boolean;
    startVoiceRecording: () => void;
    stopVoiceRecording: () => void;
    capturedVoice: any[];
    setDeleteConfirmation: (data: { isOpen: boolean; ids: string[] }) => void;
    selectedDeviceId: string | null;
    audioError?: string | null;
    onDismissAudioError?: () => void;
}

// Sleek Claymorphic Mini Audio Player matching Spynox style
function ClayMiniAudioPlayer({
    url,
    isPlaying,
    onToggle,
    onEnded
}: {
    url: string;
    isPlaying: boolean;
    onToggle: () => void;
    onEnded: () => void;
}) {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [progress, setProgress] = useState(0);
    const [duration, setDuration] = useState(0);
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        if (isPlaying) {
            setHasError(false);
            audio.play().catch((err) => {
                if (err?.name !== 'AbortError') {
                    setHasError(true);
                    onEnded();
                }
            });
        } else {
            audio.pause();
        }
    }, [isPlaying, url, onEnded]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        const onTime = () => setProgress(audio.currentTime || 0);
        const onMeta = () => {
            setDuration(audio.duration || 0);
            setHasError(false);
        };
        const onDone = () => {
            setProgress(0);
            onEnded();
        };
        const onErr = () => {
            setHasError(true);
            onEnded();
        };
        audio.addEventListener('timeupdate', onTime);
        audio.addEventListener('loadedmetadata', onMeta);
        audio.addEventListener('ended', onDone);
        audio.addEventListener('error', onErr);
        return () => {
            audio.removeEventListener('timeupdate', onTime);
            audio.removeEventListener('loadedmetadata', onMeta);
            audio.removeEventListener('ended', onDone);
            audio.removeEventListener('error', onErr);
        };
    }, [onEnded]);

    const fmt = (s: number) => {
        if (!isFinite(s) || isNaN(s) || s <= 0) return '0:00';
        const m = Math.floor(s / 60);
        const sec = Math.floor(s % 60);
        return `${m}:${sec.toString().padStart(2, '0')}`;
    };

    const pct = duration > 0 ? Math.min(100, (progress / duration) * 100) : 0;

    const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!audioRef.current || !duration) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        audioRef.current.currentTime = ratio * duration;
        setProgress(ratio * duration);
    };

    return (
        <div className="w-full rounded-xl bg-black/45 px-2 py-1.5 border border-white/[0.06] flex items-center gap-2">
            <audio ref={audioRef} src={url} preload="metadata" playsInline />
            <button
                type="button"
                onClick={() => {
                    if (hasError && audioRef.current) {
                        setHasError(false);
                        audioRef.current.load();
                    }
                    onToggle();
                }}
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-all cursor-pointer active:scale-95 ${
                    isPlaying
                        ? 'bg-gradient-to-tr from-orange-500 to-amber-400 text-black shadow-[0_0_12px_rgba(249,115,22,0.5)]'
                        : 'clay-icon-pod text-orange-400 hover:text-orange-300'
                }`}
                title={isPlaying ? 'Pause' : 'Play'}
            >
                {isPlaying ? <Pause size={11} className="fill-black text-black" /> : <Play size={11} className="fill-current ml-0.5" />}
            </button>

            <div
                className="flex-1 h-5 flex items-center cursor-pointer group"
                onClick={handleSeek}
            >
                <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-orange-500 to-amber-400 rounded-full transition-all duration-75"
                        style={{ width: `${pct}%` }}
                    />
                </div>
            </div>

            <span className="text-[9px] font-mono text-white/45 shrink-0 w-9 text-right tabular-nums">
                {hasError ? (
                    <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-rose-400 underline"
                    >
                        Err
                    </a>
                ) : (
                    fmt(isPlaying ? progress : duration)
                )}
            </span>
        </div>
    );
}

export default function VoiceView({
    isLiveAudio,
    audioLevel,
    startLiveAudio,
    stopLiveAudio,
    voiceRecDuration,
    setVoiceRecDuration,
    isVoiceRecording,
    voiceRecProgress,
    isVoiceUploading,
    startVoiceRecording,
    stopVoiceRecording,
    capturedVoice,
    setDeleteConfirmation,
    selectedDeviceId,
    audioError,
    onDismissAudioError
}: VoiceViewProps) {
    const [voiceMode, setVoiceMode] = useState<'live' | 'record'>('live');
    const [playingId, setPlayingId] = useState<string | null>(null);

    const recPct = voiceRecDuration > 0
        ? Math.min(100, (voiceRecProgress.current / voiceRecDuration) * 100)
        : 0;

    return (
        <div className="max-w-6xl mx-auto space-y-3 sm:space-y-4 animate-in fade-in zoom-in-95 duration-300 pb-20 sm:pb-14">
            {/* Error Banner */}
            {audioError && (
                <div className="clay-card-error px-3.5 py-2.5 rounded-2xl flex items-center justify-between gap-3 border border-rose-500/35 bg-rose-500/10">
                    <p className="text-xs font-semibold text-rose-200 font-mono truncate">{audioError}</p>
                    {onDismissAudioError && (
                        <button
                            type="button"
                            onClick={onDismissAudioError}
                            className="clay-button-sm text-[11px] font-bold text-rose-300 hover:text-white px-2.5 py-1 rounded-lg cursor-pointer shrink-0"
                        >
                            Dismiss
                        </button>
                    )}
                </div>
            )}

            {/* ── Compact Top Clay Switcher ── */}
            <div className="clay-card px-2.5 py-2 sm:px-3.5 sm:py-2.5 flex items-center justify-between gap-2.5">
                <div className="flex items-center bg-[#0b0d12] p-1 rounded-xl border border-white/[0.06] shadow-inner flex-1 sm:flex-none sm:min-w-[250px]">
                    <button
                        type="button"
                        onClick={() => setVoiceMode('live')}
                        className={`flex-1 px-3 sm:px-5 py-2 rounded-lg text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5 ${
                            voiceMode === 'live'
                                ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-[0_4px_14px_rgba(249,115,22,0.45)]'
                                : 'text-white/40 hover:text-white/80'
                        }`}
                    >
                        <Radio className="w-3.5 h-3.5 hidden sm:inline" />
                        <span>Live Stream</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setVoiceMode('record')}
                        className={`flex-1 px-3 sm:px-5 py-2 rounded-lg text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5 ${
                            voiceMode === 'record'
                                ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-[0_4px_14px_rgba(249,115,22,0.45)]'
                                : 'text-white/40 hover:text-white/80'
                        }`}
                    >
                        <Mic className="w-3.5 h-3.5 hidden sm:inline" />
                        <span>Recorder</span>
                    </button>
                </div>

                {/* Status Indicator Pill */}
                <div className="flex items-center gap-2 shrink-0">
                    {isLiveAudio ? (
                        <div className="clay-pill px-2.5 sm:px-3 py-1.5 clay-pill-emerald text-emerald-300 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#10b981]" />
                            <span className="text-[10px] font-mono font-black uppercase tracking-wider">Live</span>
                        </div>
                    ) : isVoiceRecording ? (
                        <div className="clay-pill px-2.5 sm:px-3 py-1.5 bg-red-500/15 border border-red-500/40 text-red-300 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                            <span className="text-[10px] font-mono font-black uppercase tracking-wider tabular-nums">
                                {voiceRecProgress.current}s
                            </span>
                        </div>
                    ) : (
                        <div className="clay-pill px-2.5 sm:px-3 py-1.5 bg-white/[0.04] border border-white/[0.06] text-white/50 flex items-center gap-1.5">
                            <Waves className="w-3 h-3 text-orange-400/80" />
                            <span className="text-[10px] font-mono font-bold uppercase tracking-wider hidden sm:inline">Ready</span>
                        </div>
                    )}
                </div>
            </div>

            {/* ── Main Acoustic Deck & Audio Reel (Responsive Mobile / Laptop) ── */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4">

                {/* Left: Main Acoustic Stage */}
                <div className="lg:col-span-8">
                    <div className="clay-card px-4 py-6 sm:p-8 min-h-[300px] sm:min-h-[420px] flex flex-col justify-center items-center relative overflow-hidden">
                        {/* Ambient Acoustic Glow */}
                        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 sm:w-80 h-64 sm:h-80 blur-[95px] rounded-full pointer-events-none transition-colors duration-500 ${
                            isVoiceRecording ? 'bg-red-500/15' : isLiveAudio ? 'bg-orange-500/18' : 'bg-orange-500/[0.08]'
                        }`} />

                        {/* Subtle Acoustic Grid Lines */}
                        <div className="absolute inset-0 opacity-[0.06] pointer-events-none" style={{
                            backgroundImage: 'radial-gradient(rgba(249,115,22,0.5) 1px, transparent 1px)',
                            backgroundSize: '28px 28px'
                        }} />

                        {voiceMode === 'live' ? (
                            <div className="w-full flex flex-col items-center justify-center relative z-10 gap-5 sm:gap-6 my-auto">
                                {/* Top Micro Status Chip */}
                                <div className={`clay-coords-badge px-3 py-1 rounded-full flex items-center gap-1.5 text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-widest ${
                                    isLiveAudio ? 'text-emerald-300 border-emerald-500/35' : 'text-white/45'
                                }`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${isLiveAudio ? 'bg-emerald-400 animate-pulse' : 'bg-orange-400/50'}`} />
                                    <span>{isLiveAudio ? 'Live Microphone Feed' : 'Ambient Mic Standby'}</span>
                                </div>

                                {/* 3D Clay Mic Orb */}
                                <div className="relative flex items-center justify-center">
                                    {/* Concentric rings */}
                                    <div className="absolute w-40 h-40 sm:w-52 sm:h-52 rounded-full border border-orange-500/10 pointer-events-none" />
                                    {isLiveAudio && (
                                        <>
                                            <div className="absolute inset-[-26px] rounded-full border-2 border-orange-500/20 animate-ping pointer-events-none" style={{ animationDuration: '2.4s' }} />
                                            <div className="absolute inset-[-13px] rounded-full border-2 border-orange-400/35 animate-ping pointer-events-none" style={{ animationDuration: '1.6s', animationDelay: '0.25s' }} />
                                        </>
                                    )}

                                    <button
                                        type="button"
                                        onClick={isLiveAudio ? stopLiveAudio : startLiveAudio}
                                        className={`w-[126px] h-[126px] sm:w-[152px] sm:h-[152px] rounded-full flex flex-col items-center justify-center transition-all duration-200 cursor-pointer relative z-20 ${
                                            isLiveAudio
                                                ? 'clay-target-pin shadow-[0_0_42px_rgba(249,115,22,0.58)] scale-105'
                                                : 'clay-icon-pod hover:scale-105 active:scale-95 border-2 border-white/10 shadow-[0_12px_32px_rgba(0,0,0,0.5)]'
                                        }`}
                                        title={isLiveAudio ? "Stop Live Audio" : "Start Live Audio Streaming"}
                                    >
                                        <Mic className={`w-10 h-10 sm:w-12 sm:h-12 transition-transform drop-shadow-md ${
                                            isLiveAudio ? 'text-white animate-pulse' : 'text-orange-400/85'
                                        }`} />
                                        <span className={`text-[9px] sm:text-[10px] font-black uppercase font-mono tracking-widest mt-1.5 ${
                                            isLiveAudio ? 'text-white' : 'text-white/45'
                                        }`}>
                                            {isLiveAudio ? 'Tap to Mute' : 'Tap to Listen'}
                                        </span>
                                    </button>
                                </div>

                                {/* Always-Visible 28-Bar Clay Waveform Pod */}
                                <div className="w-full max-w-[340px] sm:max-w-sm px-1">
                                    <div className={`clay-coords-badge px-3 py-2.5 sm:p-3 rounded-2xl flex items-center justify-center gap-[3px] sm:gap-1 h-12 sm:h-14 w-full transition-all ${
                                        isLiveAudio ? 'border-orange-500/30 shadow-[0_0_20px_rgba(249,115,22,0.12)]' : ''
                                    }`}>
                                        {Array.from({ length: 28 }).map((_, i) => {
                                            const barMultiplier = Math.sin((i / 28) * Math.PI);
                                            const heightPercent = isLiveAudio
                                                ? Math.max(16, Math.min(100, Math.round((audioLevel || 0.4) * 100 * (0.4 + 0.6 * barMultiplier) * (0.6 + 0.8 * Math.random()))))
                                                : Math.round(14 + 22 * barMultiplier);
                                            return (
                                                <div
                                                    key={i}
                                                    className={`flex-1 rounded-full transition-all duration-100 ${
                                                        isLiveAudio
                                                            ? 'bg-gradient-to-t from-orange-500 via-amber-400 to-yellow-300 shadow-[0_0_6px_rgba(249,115,22,0.4)]'
                                                            : 'bg-white/12'
                                                    }`}
                                                    style={{ height: `${heightPercent}%` }}
                                                />
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="w-full max-w-sm flex flex-col items-center justify-center relative z-10 gap-5 my-auto">
                                {/* Duration Picker OR Live REC Progress */}
                                {!isVoiceRecording ? (
                                    <div className="w-full space-y-2">
                                        <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-white/40 flex items-center justify-center gap-1.5">
                                            <Clock className="w-3 h-3 text-orange-400" /> Recording Length
                                        </span>
                                        <div className="grid grid-cols-3 gap-2 w-full">
                                            {[60, 120, 300].map((dur) => (
                                                <button
                                                    key={dur}
                                                    type="button"
                                                    onClick={() => setVoiceRecDuration(dur)}
                                                    className={`clay-capsule py-2 sm:py-2.5 rounded-xl font-mono text-[11px] sm:text-xs font-black tracking-wider transition-all cursor-pointer text-center ${
                                                        voiceRecDuration === dur
                                                            ? 'border-orange-500/60 text-orange-300 shadow-[0_0_15px_rgba(249,115,22,0.3)] bg-orange-500/15'
                                                            : 'text-white/40 hover:text-white'
                                                    }`}
                                                >
                                                    {dur === 60 ? '1 Min' : dur === 120 ? '2 Mins' : '5 Mins'}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="clay-coords-badge p-3 rounded-2xl w-full flex flex-col gap-2 border-red-500/35">
                                        <div className="flex justify-between items-center text-[10px] sm:text-[11px] font-bold font-mono tracking-widest">
                                            <span className="text-red-400 flex items-center gap-1.5">
                                                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" /> RECORDING
                                            </span>
                                            <span className="text-white tabular-nums">{voiceRecProgress.current}s / {voiceRecDuration}s</span>
                                        </div>
                                        <div className="w-full h-2 bg-black/60 rounded-full overflow-hidden border border-white/[0.06]">
                                            <div
                                                className="h-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-400 transition-all duration-700"
                                                style={{ width: `${recPct}%` }}
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* 3D Master Record Trigger */}
                                <div className="relative flex items-center justify-center my-1">
                                    <div className="absolute w-36 h-36 sm:w-44 sm:h-44 rounded-full border border-orange-500/10 pointer-events-none" />
                                    {isVoiceRecording && (
                                        <div className="absolute inset-[-18px] rounded-full border-2 border-red-500/35 animate-ping pointer-events-none" style={{ animationDuration: '2s' }} />
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (isVoiceUploading) return;
                                            if (isVoiceRecording) stopVoiceRecording();
                                            else startVoiceRecording();
                                        }}
                                        className={`w-[126px] h-[126px] sm:w-[144px] sm:h-[144px] rounded-full flex flex-col items-center justify-center transition-all cursor-pointer relative z-20 ${
                                            isVoiceUploading
                                                ? 'clay-capsule opacity-80 cursor-not-allowed'
                                                : isVoiceRecording
                                                ? 'clay-target-pin shadow-[0_0_42px_rgba(239,68,68,0.5)] border-red-500 scale-105'
                                                : 'clay-target-pin hover:scale-105 active:scale-95 shadow-[0_10px_30px_rgba(249,115,22,0.42)]'
                                        }`}
                                        title={isVoiceRecording ? "Stop Recording" : "Start Voice Recording"}
                                    >
                                        {isVoiceUploading ? (
                                            <RefreshCw className="w-9 h-9 text-orange-400 animate-spin" />
                                        ) : isVoiceRecording ? (
                                            <Square className="w-9 h-9 text-white fill-white/20 animate-pulse" />
                                        ) : (
                                            <Mic className="w-10 h-10 text-white drop-shadow-md" />
                                        )}
                                        <span className="text-[9px] sm:text-[10px] font-black uppercase font-mono tracking-widest text-white mt-1.5">
                                            {isVoiceUploading ? 'Saving...' : isVoiceRecording ? 'Stop REC' : 'Record Now'}
                                        </span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right: Recent Audio Notes Clay Reel */}
                <div className="lg:col-span-4 clay-card p-3 sm:p-4 flex flex-col h-[360px] sm:h-[420px]">
                    <div className="flex items-center justify-between mb-3 border-b border-white/[0.06] pb-2.5">
                        <div className="flex items-center gap-2.5">
                            <div className="clay-icon-pod w-8 h-8 rounded-xl flex items-center justify-center shrink-0">
                                <Volume2 className="w-4 h-4 text-orange-400" />
                            </div>
                            <div>
                                <h3 className="font-black text-xs uppercase tracking-wider text-white flex items-center gap-1.5">
                                    <span>Audio Reel</span>
                                    <span className="px-1.5 py-0.5 rounded-md bg-orange-500/15 border border-orange-500/25 text-orange-300 text-[9px] font-mono">
                                        {capturedVoice.length}
                                    </span>
                                </h3>
                                <p className="text-[10px] text-white/35 font-mono">Saved recordings</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar pr-0.5 space-y-2">
                        {capturedVoice.length === 0 && (
                            <div className="w-full flex flex-col items-center justify-center text-white/30 text-center gap-2.5 p-6 min-h-[210px] rounded-2xl border border-white/[0.06] border-dashed bg-black/20">
                                <div className="clay-icon-pod w-12 h-12 rounded-2xl flex items-center justify-center">
                                    <Mic size={22} strokeWidth={1.6} className="text-orange-400/50" />
                                </div>
                                <p className="text-[11px] font-mono font-medium text-white/40">
                                    {!selectedDeviceId ? 'Select a device.' : 'No audio notes recorded.'}
                                </p>
                            </div>
                        )}

                        {capturedVoice.map((audio: any, idx: number) => {
                            const noteKey = String(audio.id || idx);
                            const isPlaying = playingId === noteKey;

                            return (
                                <div
                                    key={noteKey}
                                    className={`clay-capsule p-2.5 rounded-xl flex flex-col gap-2 transition-all ${
                                        isPlaying ? 'border-orange-500/45 shadow-[0_0_16px_rgba(249,115,22,0.18)]' : 'hover:border-orange-500/25'
                                    }`}
                                >
                                    {audio.isTemp ? (
                                        <div className="w-full flex items-center justify-center py-2.5 text-orange-300 gap-2">
                                            <RefreshCw className="w-3.5 h-3.5 animate-spin text-orange-400" />
                                            <span className="text-[11px] font-mono font-bold uppercase tracking-widest">Processing...</span>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <div className="w-6 h-6 rounded-lg bg-orange-500/15 border border-orange-500/25 flex items-center justify-center text-orange-400 shrink-0">
                                                        <Volume2 size={11} />
                                                    </div>
                                                    <div className="flex flex-col min-w-0">
                                                        <span className="text-[11px] font-black text-white/90 font-mono truncate">
                                                            Note #{capturedVoice.length - idx}
                                                        </span>
                                                        <span className="text-[9px] text-white/40 font-mono">
                                                            {new Date(audio.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-1 shrink-0">
                                                    <a
                                                        href={audio.url}
                                                        download={`audio_note_${audio.id}.mp3`}
                                                        className="clay-button-sm p-1.5 rounded-lg text-white/70 hover:text-white transition-colors"
                                                        title="Download"
                                                    >
                                                        <Download size={11} />
                                                    </a>
                                                    <button
                                                        type="button"
                                                        onClick={() => setDeleteConfirmation({ isOpen: true, ids: [audio.id] })}
                                                        className="clay-card-error p-1.5 rounded-lg text-red-400 hover:text-red-300 transition-colors cursor-pointer"
                                                        title="Delete"
                                                    >
                                                        <Trash2 size={11} />
                                                    </button>
                                                </div>
                                            </div>

                                            <ClayMiniAudioPlayer
                                                url={audio.url}
                                                isPlaying={isPlaying}
                                                onToggle={() => setPlayingId(isPlaying ? null : noteKey)}
                                                onEnded={() => setPlayingId(null)}
                                            />
                                        </>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
