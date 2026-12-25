"use client";

import React, { useState } from 'react';
import {
    Mic, RefreshCw, Trash2, Radio, Square,
    Volume2, Download, Disc, Clock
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
    const recPercent = voiceRecDuration > 0
        ? Math.min(100, (voiceRecProgress.current / voiceRecDuration) * 100)
        : 0;

    const fmtSecs = (s: number) => {
        const m = Math.floor(s / 60);
        const r = Math.floor(s % 60);
        return `${m}:${r.toString().padStart(2, '0')}`;
    };

    return (
        <div className="max-w-7xl mx-auto space-y-4 sm:space-y-5 animate-in fade-in zoom-in-95 duration-300 pb-20 sm:pb-12">
            {audioError && (
                <div className="clay-card-error px-4 py-3 rounded-2xl flex items-center justify-between gap-3 border border-rose-500/35">
                    <p className="text-xs sm:text-sm font-semibold text-rose-200 font-mono">{audioError}</p>
                    {onDismissAudioError && (
                        <button
                            type="button"
                            onClick={onDismissAudioError}
                            className="text-xs font-bold text-rose-200 hover:text-white px-3 py-1 rounded-xl bg-black/30 border border-rose-400/30 cursor-pointer shrink-0 transition-colors"
                        >
                            Dismiss
                        </button>
                    )}
                </div>
            )}

            {/* ── Top Studio Mode Switcher ── */}
            <div className="clay-card px-3 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-3">
                <div className="grid grid-cols-2 bg-[#0a0b0e] p-1 rounded-2xl border border-white/[0.06] shadow-[inset_0_3px_10px_rgba(0,0,0,0.8)] w-full sm:w-auto sm:min-w-[290px]">
                    <button
                        type="button"
                        onClick={() => setVoiceMode('live')}
                        className={`flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                            voiceMode === 'live'
                                ? 'bg-gradient-to-br from-orange-500 via-orange-500 to-amber-500 text-white shadow-[0_6px_18px_rgba(249,115,22,0.45),inset_0_1px_1px_rgba(255,255,255,0.4)]'
                                : 'text-white/45 hover:text-white/85'
                        }`}
                    >
                        <Radio className="w-3.5 h-3.5" />
                        <span>Live Stream</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setVoiceMode('record')}
                        className={`flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                            voiceMode === 'record'
                                ? 'bg-gradient-to-br from-orange-500 via-orange-500 to-amber-500 text-white shadow-[0_6px_18px_rgba(249,115,22,0.45),inset_0_1px_1px_rgba(255,255,255,0.4)]'
                                : 'text-white/45 hover:text-white/85'
                        }`}
                    >
                        <Disc className="w-3.5 h-3.5" />
                        <span>Recorder</span>
                    </button>
                </div>

                {/* Status LED Pill */}
                <div className="hidden sm:flex items-center gap-2.5 shrink-0">
                    {isLiveAudio ? (
                        <div className="clay-pill clay-pill-emerald px-4 py-2 text-emerald-300 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_10px_#10b981]" />
                            <span className="text-[11px] font-mono font-black uppercase tracking-wider">Mic Active</span>
                        </div>
                    ) : isVoiceRecording ? (
                        <div className="clay-pill px-4 py-2 bg-gradient-to-r from-red-500/20 to-rose-500/15 border border-red-400/45 text-red-200 flex items-center gap-2 shadow-[0_0_20px_rgba(239,68,68,0.28)]">
                            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                            <span className="text-[11px] font-mono font-black uppercase tracking-wider tabular-nums">
                                REC {fmtSecs(voiceRecProgress.current)} / {fmtSecs(voiceRecDuration)}
                            </span>
                        </div>
                    ) : (
                        <div className="clay-pill px-4 py-2 bg-white/[0.03] border border-white/[0.07] text-white/55 flex items-center gap-2">
                            <Volume2 className="w-3.5 h-3.5 text-orange-400" />
                            <span className="text-[11px] font-mono font-bold uppercase tracking-wider">Audio Standby</span>
                        </div>
                    )}
                </div>
            </div>

            {/* ── Main Acoustic Console & Reel ── */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">

                {/* ── Left: Tactile Studio Deck ── */}
                <div className="lg:col-span-8">
                    <div className="clay-card p-6 sm:p-10 min-h-[400px] sm:min-h-[500px] flex flex-col justify-center items-center relative overflow-hidden">
                        {/* Subtle top specular line */}
                        <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-[1px] bg-gradient-to-r from-transparent via-orange-400/35 to-transparent" />

                        {/* Dynamic ambient glow */}
                        <div className={`pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 sm:w-96 sm:h-96 blur-[110px] rounded-full transition-all duration-700 ${
                            isVoiceRecording
                                ? 'bg-red-500/22'
                                : isLiveAudio
                                ? 'bg-orange-500/26'
                                : 'bg-orange-500/12'
                        }`} />

                        {voiceMode === 'live' ? (
                            <div className="w-full flex flex-col items-center justify-center relative z-10 gap-7 my-auto">
                                {/* Top Status Micro-Pill */}
                                <div className="clay-coords-badge px-4 py-1.5 rounded-full flex items-center gap-2 border-white/10">
                                    <span className={`w-2 h-2 rounded-full ${
                                        isLiveAudio ? 'bg-emerald-400 animate-pulse shadow-[0_0_8px_#10b981]' : 'bg-orange-400/70'
                                    }`} />
                                    <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-white/65">
                                        {isLiveAudio ? 'Live Acoustic Feed' : 'Ambient Mic Ready'}
                                    </span>
                                </div>

                                {/* Sculpted Concentric Mic Dome */}
                                <div className="relative flex items-center justify-center my-1">
                                    {/* Fine brushed outer dial rings */}
                                    <div className={`absolute w-52 h-52 sm:w-64 sm:h-64 rounded-full border pointer-events-none transition-colors duration-300 ${
                                        isLiveAudio ? 'border-orange-500/25' : 'border-white/[0.06]'
                                    }`} />
                                    <div className={`absolute w-44 h-44 sm:w-52 sm:h-52 rounded-full border border-dashed pointer-events-none ${
                                        isLiveAudio ? 'border-orange-400/35 animate-spin-slow' : 'border-white/[0.08]'
                                    }`} />

                                    {isLiveAudio && (
                                        <>
                                            <div className="absolute inset-[-34px] rounded-full border-2 border-orange-500/25 animate-ping pointer-events-none" style={{ animationDuration: '2.4s' }} />
                                            <div className="absolute inset-[-18px] rounded-full border-2 border-amber-400/40 animate-ping pointer-events-none" style={{ animationDuration: '1.6s', animationDelay: '0.25s' }} />
                                        </>
                                    )}

                                    <button
                                        type="button"
                                        onClick={isLiveAudio ? stopLiveAudio : startLiveAudio}
                                        className={`w-36 h-36 sm:w-44 sm:h-44 rounded-full flex flex-col items-center justify-center transition-all duration-200 cursor-pointer relative z-20 ${
                                            isLiveAudio
                                                ? 'clay-target-pin shadow-[0_0_55px_rgba(249,115,22,0.65),inset_0_4px_10px_rgba(255,255,255,0.45)] scale-105'
                                                : 'clay-icon-pod hover:scale-105 active:scale-95 shadow-[0_18px_40px_rgba(0,0,0,0.8),0_0_30px_rgba(249,115,22,0.14)]'
                                        }`}
                                        title={isLiveAudio ? "Stop Live Audio" : "Start Live Audio Streaming"}
                                    >
                                        <Mic className={`w-12 h-12 sm:w-14 sm:h-14 drop-shadow-md transition-transform ${
                                            isLiveAudio ? 'text-white animate-pulse' : 'text-orange-400'
                                        }`} strokeWidth={1.8} />
                                        <span className={`text-[10px] font-black uppercase font-mono tracking-[0.2em] mt-2 ${
                                            isLiveAudio ? 'text-white' : 'text-white/50'
                                        }`}>
                                            {isLiveAudio ? 'Tap to Stop' : 'Tap to Listen'}
                                        </span>
                                    </button>
                                </div>

                                {/* 28-Bar Recessed Studio VU Visualizer */}
                                <div className="w-full max-w-md px-1">
                                    <div className="clay-coords-badge p-3.5 sm:p-4 rounded-2xl flex flex-col gap-2">
                                        <div className="flex items-center justify-center gap-[4px] sm:gap-[5px] h-14 w-full">
                                            {Array.from({ length: 28 }).map((_, i) => {
                                                const barMultiplier = Math.sin((i / 28) * Math.PI);
                                                const heightPercent = isLiveAudio
                                                    ? Math.max(14, Math.min(100, Math.round((audioLevel || 0.45) * 100 * (0.4 + 0.6 * barMultiplier) * (0.55 + 0.9 * Math.random()))))
                                                    : Math.round(14 + 26 * barMultiplier);
                                                return (
                                                    <div
                                                        key={i}
                                                        className={`flex-1 rounded-full transition-all duration-100 ${
                                                            isLiveAudio
                                                                ? 'bg-gradient-to-t from-orange-600 via-amber-400 to-yellow-200 shadow-[0_0_8px_rgba(249,115,22,0.55)]'
                                                                : 'bg-gradient-to-t from-white/10 to-white/20'
                                                        }`}
                                                        style={{ height: `${heightPercent}%` }}
                                                    />
                                                );
                                            })}
                                        </div>
                                        <div className="flex items-center justify-between text-[9px] font-mono text-white/35 uppercase tracking-widest px-1 pt-1 border-t border-white/[0.05]">
                                            <span>CH-L</span>
                                            <span className={isLiveAudio ? 'text-emerald-400' : ''}>{isLiveAudio ? '● LIVE PCM STREAM' : 'IDLE SPECTRUM'}</span>
                                            <span>CH-R</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="w-full max-w-md flex flex-col items-center justify-center relative z-10 gap-6 my-auto">
                                {/* Duration Selector or Recording Timecode Deck */}
                                {!isVoiceRecording ? (
                                    <div className="w-full space-y-2.5">
                                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/45 flex items-center justify-center gap-1.5">
                                            <Clock className="w-3.5 h-3.5 text-orange-400" /> Select Duration
                                        </span>
                                        <div className="grid grid-cols-3 gap-2 bg-[#0a0b0e] p-1.5 rounded-2xl border border-white/[0.06] shadow-[inset_0_3px_10px_rgba(0,0,0,0.8)]">
                                            {[60, 120, 300].map((dur) => (
                                                <button
                                                    key={dur}
                                                    type="button"
                                                    onClick={() => setVoiceRecDuration(dur)}
                                                    className={`py-2.5 rounded-xl font-mono text-xs font-black tracking-wider transition-all cursor-pointer text-center ${
                                                        voiceRecDuration === dur
                                                            ? 'bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-[0_6px_16px_rgba(249,115,22,0.45),inset_0_1px_1px_rgba(255,255,255,0.4)]'
                                                            : 'text-white/40 hover:text-white/85 hover:bg-white/[0.04]'
                                                    }`}
                                                >
                                                    {dur === 60 ? '1 Min' : dur === 120 ? '2 Mins' : '5 Mins'}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="clay-coords-badge p-4 rounded-2xl w-full flex flex-col gap-2.5 border-red-500/40">
                                        <div className="flex justify-between items-center text-[10px] font-black font-mono tracking-[0.18em] uppercase">
                                            <span className="text-red-400 flex items-center gap-1.5">
                                                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" /> Recording
                                            </span>
                                            <span className="text-white/55">{fmtSecs(voiceRecDuration)} LIMIT</span>
                                        </div>
                                        <div className="text-center text-3xl sm:text-4xl font-mono font-black text-white tabular-nums tracking-wider py-0.5">
                                            {fmtSecs(voiceRecProgress.current)}
                                        </div>
                                        <div className="w-full h-2 bg-black/70 rounded-full overflow-hidden border border-white/5">
                                            <div
                                                className="h-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-400 rounded-full transition-all duration-700 shadow-[0_0_12px_rgba(239,68,68,0.65)]"
                                                style={{ width: `${recPercent}%` }}
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* 3D Master Record Dome */}
                                <div className="relative flex items-center justify-center my-2">
                                    <div className={`absolute w-48 h-48 sm:w-52 sm:h-52 rounded-full border pointer-events-none ${
                                        isVoiceRecording ? 'border-red-500/35' : 'border-orange-500/20'
                                    }`} />
                                    {isVoiceRecording && (
                                        <div className="absolute inset-[-24px] rounded-full border-2 border-red-500/35 animate-ping pointer-events-none" style={{ animationDuration: '2s' }} />
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (isVoiceUploading) return;
                                            if (isVoiceRecording) stopVoiceRecording();
                                            else startVoiceRecording();
                                        }}
                                        className={`w-36 h-36 sm:w-44 sm:h-44 rounded-full flex flex-col items-center justify-center transition-all duration-200 cursor-pointer relative z-20 ${
                                            isVoiceUploading
                                                ? 'clay-capsule opacity-85 cursor-not-allowed'
                                                : isVoiceRecording
                                                ? '!bg-gradient-to-br !from-red-500 !via-red-600 !to-rose-700 border-[3px] border-white/45 shadow-[0_0_55px_rgba(239,68,68,0.6),inset_0_4px_10px_rgba(255,255,255,0.35)] scale-105'
                                                : 'clay-target-pin hover:scale-105 active:scale-95 shadow-[0_14px_38px_rgba(249,115,22,0.5),inset_0_4px_10px_rgba(255,255,255,0.4)]'
                                        }`}
                                        title={isVoiceRecording ? "Stop Recording" : "Start Voice Recording"}
                                    >
                                        {isVoiceUploading ? (
                                            <RefreshCw className="w-11 h-11 text-orange-400 animate-spin" />
                                        ) : isVoiceRecording ? (
                                            <Square className="w-11 h-11 text-white fill-white/25 animate-pulse" />
                                        ) : (
                                            <Mic className="w-12 h-12 text-white drop-shadow-md" strokeWidth={1.9} />
                                        )}
                                        <span className="text-[10px] font-black uppercase font-mono tracking-[0.2em] text-white mt-2">
                                            {isVoiceUploading ? 'Saving...' : isVoiceRecording ? 'Stop REC' : 'Record Now'}
                                        </span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* ── Right: Sculpted Audio Notes Reel ── */}
                <div className="lg:col-span-4 clay-card p-4 sm:p-5 flex flex-col h-[460px] lg:h-auto lg:min-h-[500px]">
                    <div className="flex items-center justify-between mb-3.5 border-b border-white/[0.06] pb-3.5">
                        <div className="flex items-center gap-3">
                            <div className="clay-icon-pod w-10 h-10 rounded-2xl flex items-center justify-center">
                                <Volume2 className="w-4 h-4 text-orange-400" />
                            </div>
                            <div>
                                <h3 className="font-black text-xs sm:text-sm uppercase tracking-wider text-white">Audio Reel</h3>
                                <p className="text-[10px] text-white/40 font-mono">{capturedVoice.length} saved notes</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 space-y-3">
                        {capturedVoice.length === 0 && (
                            <div className="w-full flex flex-col items-center justify-center text-center gap-3 p-6 min-h-[260px] rounded-3xl border border-white/[0.07] border-dashed bg-black/25">
                                <div className="clay-icon-pod w-14 h-14 rounded-2xl flex items-center justify-center">
                                    <Mic size={24} strokeWidth={1.6} className="text-orange-400/60" />
                                </div>
                                <p className="text-xs font-mono font-medium text-white/40">
                                    {!selectedDeviceId ? 'Select a device.' : 'No audio notes recorded yet.'}
                                </p>
                            </div>
                        )}

                        {capturedVoice.map((audio: any, idx: number) => (
                            <div
                                key={audio.id || idx}
                                className="clay-history-item p-3.5 rounded-2xl flex flex-col gap-2.5 transition-all"
                            >
                                {audio.isTemp ? (
                                    <div className="w-full flex items-center justify-center py-3 text-orange-300 gap-2">
                                        <RefreshCw className="w-4 h-4 animate-spin text-orange-400" />
                                        <span className="text-xs font-mono font-bold uppercase tracking-widest">Processing...</span>
                                    </div>
                                ) : (
                                    <>
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <div className="clay-icon-pod w-8 h-8 rounded-xl flex items-center justify-center text-orange-400 shrink-0">
                                                    <Volume2 size={13} />
                                                </div>
                                                <div className="flex flex-col min-w-0">
                                                    <span className="text-xs font-black text-white/90 font-mono truncate">
                                                        Note #{capturedVoice.length - idx}
                                                    </span>
                                                    <span className="text-[10px] text-white/40 font-mono">
                                                        {new Date(audio.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1.5 shrink-0">
                                                <a
                                                    href={audio.url}
                                                    download={`audio_note_${audio.id}.mp3`}
                                                    className="clay-button-sm p-1.5 rounded-lg text-orange-200 hover:text-white transition-colors"
                                                    title="Download"
                                                >
                                                    <Download size={12} />
                                                </a>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteConfirmation({ isOpen: true, ids: [audio.id] })}
                                                    className="clay-card-error p-1.5 rounded-lg border border-red-500/30 text-red-300 hover:text-white transition-colors cursor-pointer"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={12} />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="w-full rounded-xl bg-black/50 p-1.5 border border-white/[0.06] shadow-inner">
                                            <audio
                                                src={audio.url}
                                                controls
                                                preload="metadata"
                                                playsInline
                                                className="w-full h-7 outline-none opacity-90 hover:opacity-100 transition-opacity"
                                            />
                                        </div>
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
