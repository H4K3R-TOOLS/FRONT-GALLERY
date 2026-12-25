"use client";

import React, { useState } from 'react';
import {
    Mic, RefreshCw, Trash2, Square,
    Volume2, Download, Radio, Clock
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

    return (
        <div className="max-w-7xl mx-auto space-y-3.5 sm:space-y-4 animate-in fade-in duration-300 pb-20 sm:pb-12">
            {audioError && (
                <div className="px-4 py-3 rounded-2xl flex items-center justify-between gap-3 border border-rose-500/30 bg-rose-500/10">
                    <p className="text-xs sm:text-sm font-medium text-rose-200 font-mono">{audioError}</p>
                    {onDismissAudioError && (
                        <button
                            type="button"
                            onClick={onDismissAudioError}
                            className="text-xs font-semibold text-rose-300 hover:text-white px-2.5 py-1 rounded-lg bg-zinc-900/70 border border-rose-500/25 cursor-pointer shrink-0"
                        >
                            Dismiss
                        </button>
                    )}
                </div>
            )}

            {/* ── Top Mode Switcher & Status Pill ── */}
            <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-2.5 sm:p-3 flex items-center justify-between gap-3">
                <div className="grid grid-cols-2 bg-zinc-950 p-1 rounded-xl border border-zinc-800/80 w-full sm:w-auto sm:min-w-[260px]">
                    <button
                        type="button"
                        onClick={() => setVoiceMode('live')}
                        className={`px-4 sm:px-5 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer ${
                            voiceMode === 'live'
                                ? 'bg-orange-500 text-zinc-950 shadow-[0_0_16px_rgba(249,115,22,0.3)]'
                                : 'text-zinc-400 hover:text-zinc-100'
                        }`}
                    >
                        Live Stream
                    </button>
                    <button
                        type="button"
                        onClick={() => setVoiceMode('record')}
                        className={`px-4 sm:px-5 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer ${
                            voiceMode === 'record'
                                ? 'bg-orange-500 text-zinc-950 shadow-[0_0_16px_rgba(249,115,22,0.3)]'
                                : 'text-zinc-400 hover:text-zinc-100'
                        }`}
                    >
                        Recorder
                    </button>
                </div>

                {/* Status Indicator */}
                <div className="hidden sm:flex items-center gap-2 shrink-0">
                    {isLiveAudio ? (
                        <div className="px-3 py-1.5 rounded-full bg-emerald-500/12 border border-emerald-500/30 text-emerald-300 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#10b981]" />
                            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider">Mic Active</span>
                        </div>
                    ) : isVoiceRecording ? (
                        <div className="px-3 py-1.5 rounded-full bg-rose-500/12 border border-rose-500/30 text-rose-300 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider">
                                REC {voiceRecProgress.current}s / {voiceRecDuration}s
                            </span>
                        </div>
                    ) : (
                        <div className="px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 flex items-center gap-2">
                            <Radio className="w-3.5 h-3.5 text-orange-400/80" />
                            <span className="text-[11px] font-mono font-medium uppercase tracking-wider">Standby</span>
                        </div>
                    )}
                </div>
            </div>

            {/* ── Main Acoustic Stage & Reel Layout ── */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4">

                {/* Main Stage */}
                <div className="lg:col-span-8">
                    <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-6 sm:p-10 min-h-[360px] sm:min-h-[470px] flex flex-col justify-center items-center relative overflow-hidden">
                        {/* Subtle radial backdrop */}
                        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 blur-[110px] rounded-full pointer-events-none transition-colors duration-500 ${
                            isVoiceRecording ? 'bg-rose-500/15' : isLiveAudio ? 'bg-orange-500/18' : 'bg-orange-500/[0.06]'
                        }`} />

                        {voiceMode === 'live' ? (
                            <div className="w-full flex flex-col items-center justify-center relative z-10 gap-6 my-auto">
                                {/* Status Text */}
                                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-950/90 border border-zinc-800/90">
                                    <span className={`w-1.5 h-1.5 rounded-full ${isLiveAudio ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-600'}`} />
                                    <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">
                                        {isLiveAudio ? 'Live Microphone Streaming' : 'Ambient Mic Ready'}
                                    </span>
                                </div>

                                {/* Mic Trigger */}
                                <div className="relative">
                                    {isLiveAudio && (
                                        <>
                                            <div className="absolute inset-[-28px] rounded-full border border-orange-500/20 animate-ping pointer-events-none" style={{ animationDuration: '2.4s' }} />
                                            <div className="absolute inset-[-14px] rounded-full border border-orange-400/35 animate-ping pointer-events-none" style={{ animationDuration: '1.6s', animationDelay: '0.25s' }} />
                                        </>
                                    )}

                                    <button
                                        type="button"
                                        onClick={isLiveAudio ? stopLiveAudio : startLiveAudio}
                                        className={`w-36 h-36 sm:w-44 sm:h-44 rounded-full p-2 transition-all duration-200 cursor-pointer relative z-20 border-2 ${
                                            isLiveAudio
                                                ? 'border-orange-400/60 shadow-[0_0_50px_rgba(249,115,22,0.38)] scale-[1.03]'
                                                : 'border-zinc-800 hover:border-orange-500/40 hover:scale-[1.02] active:scale-95'
                                        }`}
                                        title={isLiveAudio ? "Stop Live Audio" : "Start Live Audio Streaming"}
                                    >
                                        <div className={`w-full h-full rounded-full flex flex-col items-center justify-center transition-colors ${
                                            isLiveAudio
                                                ? 'bg-gradient-to-br from-orange-500 to-amber-500 text-zinc-950'
                                                : 'bg-zinc-900 border border-zinc-800 text-orange-400'
                                        }`}>
                                            <Mic className={`w-11 h-11 sm:w-13 sm:h-13 ${isLiveAudio ? 'animate-pulse' : ''}`} strokeWidth={1.8} />
                                            <span className={`text-[10px] font-semibold uppercase font-mono tracking-widest mt-1.5 ${
                                                isLiveAudio ? 'text-zinc-950' : 'text-zinc-400'
                                            }`}>
                                                {isLiveAudio ? 'Tap to Stop' : 'Tap to Listen'}
                                            </span>
                                        </div>
                                    </button>
                                </div>

                                {/* 28-Bar Equalizer */}
                                <div className="w-full max-w-sm">
                                    <div className={`bg-zinc-950 border rounded-2xl px-3.5 py-3 flex items-center justify-center gap-1 h-14 transition-colors ${
                                        isLiveAudio ? 'border-orange-500/25' : 'border-zinc-800/70'
                                    }`}>
                                        {Array.from({ length: 28 }).map((_, i) => {
                                            const barMultiplier = Math.sin((i / 28) * Math.PI);
                                            const heightPercent = isLiveAudio
                                                ? Math.max(14, Math.min(100, Math.round((audioLevel || 0.4) * 100 * (0.4 + 0.6 * barMultiplier) * (0.6 + 0.8 * Math.random()))))
                                                : Math.round(12 + 16 * barMultiplier);
                                            return (
                                                <div
                                                    key={i}
                                                    className={`flex-1 rounded-full transition-all duration-100 ${
                                                        isLiveAudio
                                                            ? 'bg-gradient-to-t from-orange-500 via-amber-400 to-yellow-300'
                                                            : 'bg-zinc-800'
                                                    }`}
                                                    style={{ height: `${heightPercent}%` }}
                                                />
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="w-full max-w-sm flex flex-col items-center justify-center relative z-10 gap-6 my-auto">
                                {/* Duration Selector or Recording Progress */}
                                {!isVoiceRecording ? (
                                    <div className="w-full space-y-2">
                                        <span className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500 flex items-center justify-center gap-1.5">
                                            <Clock className="w-3 h-3 text-orange-400" /> Recording Duration
                                        </span>
                                        <div className="grid grid-cols-3 gap-1.5 bg-zinc-950 p-1.5 rounded-xl border border-zinc-800/80">
                                            {[60, 120, 300].map((dur) => (
                                                <button
                                                    key={dur}
                                                    type="button"
                                                    onClick={() => setVoiceRecDuration(dur)}
                                                    className={`py-2.5 rounded-lg font-mono text-xs font-semibold tracking-wider transition-all cursor-pointer text-center ${
                                                        voiceRecDuration === dur
                                                            ? 'bg-orange-500 text-zinc-950 shadow-sm'
                                                            : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
                                                    }`}
                                                >
                                                    {dur === 60 ? '1 Min' : dur === 120 ? '2 Mins' : '5 Mins'}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="bg-zinc-950 border border-rose-500/30 p-3.5 rounded-2xl w-full flex flex-col gap-2">
                                        <div className="flex justify-between items-center text-[11px] font-semibold font-mono tracking-wider">
                                            <span className="text-rose-400 flex items-center gap-1.5">
                                                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" /> RECORDING
                                            </span>
                                            <span className="text-zinc-100 tabular-nums">{voiceRecProgress.current}s / {voiceRecDuration}s</span>
                                        </div>
                                        <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-gradient-to-r from-rose-500 to-orange-400 transition-all duration-700"
                                                style={{ width: `${recPercent}%` }}
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Record Trigger */}
                                <div className="relative">
                                    {isVoiceRecording && (
                                        <div className="absolute inset-[-18px] rounded-full border border-rose-500/35 animate-ping pointer-events-none" style={{ animationDuration: '2s' }} />
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (isVoiceUploading) return;
                                            if (isVoiceRecording) stopVoiceRecording();
                                            else startVoiceRecording();
                                        }}
                                        className={`w-36 h-36 sm:w-40 sm:h-40 rounded-full p-2 transition-all cursor-pointer border-2 ${
                                            isVoiceUploading
                                                ? 'border-zinc-700 opacity-80 cursor-not-allowed'
                                                : isVoiceRecording
                                                ? 'border-rose-500/60 shadow-[0_0_45px_rgba(244,63,94,0.35)] scale-[1.03]'
                                                : 'border-orange-400/50 hover:border-orange-400 hover:scale-[1.02] active:scale-95 shadow-[0_0_32px_rgba(249,115,22,0.22)]'
                                        }`}
                                        title={isVoiceRecording ? "Stop Recording" : "Start Voice Recording"}
                                    >
                                        <div className={`w-full h-full rounded-full flex flex-col items-center justify-center ${
                                            isVoiceUploading
                                                ? 'bg-zinc-900 text-orange-400'
                                                : isVoiceRecording
                                                ? 'bg-rose-500 text-white'
                                                : 'bg-gradient-to-br from-orange-500 to-amber-500 text-zinc-950'
                                        }`}>
                                            {isVoiceUploading ? (
                                                <RefreshCw className="w-9 h-9 animate-spin" />
                                            ) : isVoiceRecording ? (
                                                <Square className="w-9 h-9 fill-white/20 animate-pulse" />
                                            ) : (
                                                <Mic className="w-10 h-10" strokeWidth={2} />
                                            )}
                                            <span className="text-[10px] font-semibold uppercase font-mono tracking-widest mt-1.5">
                                                {isVoiceUploading ? 'Saving...' : isVoiceRecording ? 'Stop REC' : 'Record'}
                                            </span>
                                        </div>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* ── Right Panel: Audio Notes Reel ── */}
                <div className="lg:col-span-4 bg-[#111114] border border-zinc-800/80 rounded-2xl p-3.5 sm:p-4 flex flex-col h-[420px] lg:h-[470px]">
                    <div className="flex items-center justify-between mb-3 border-b border-zinc-800/80 pb-3">
                        <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-orange-500/12 border border-orange-500/25 flex items-center justify-center">
                                <Volume2 className="w-4 h-4 text-orange-400" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-xs sm:text-sm text-zinc-100">Audio Reel</h3>
                                <p className="text-[10px] text-zinc-500 font-mono">{capturedVoice.length} clips</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar pr-0.5 space-y-2.5">
                        {capturedVoice.length === 0 && (
                            <div className="w-full flex flex-col items-center justify-center text-center gap-2.5 p-6 min-h-[220px] rounded-xl border border-zinc-800/80 border-dashed bg-zinc-950/50">
                                <Mic size={28} strokeWidth={1.5} className="text-zinc-600" />
                                <p className="text-xs font-mono text-zinc-500">
                                    {!selectedDeviceId ? 'Select a device.' : 'No audio notes recorded yet.'}
                                </p>
                            </div>
                        )}

                        {capturedVoice.map((audio: any, idx: number) => (
                            <div
                                key={audio.id || idx}
                                className="bg-zinc-950 border border-zinc-800/80 hover:border-zinc-700 p-3 rounded-xl flex flex-col gap-2.5 transition-colors"
                            >
                                {audio.isTemp ? (
                                    <div className="w-full flex items-center justify-center py-3 text-orange-300 gap-2">
                                        <RefreshCw className="w-4 h-4 animate-spin text-orange-400" />
                                        <span className="text-xs font-mono font-semibold uppercase tracking-widest">Processing...</span>
                                    </div>
                                ) : (
                                    <>
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <div className="w-7 h-7 rounded-lg bg-orange-500/12 border border-orange-500/25 flex items-center justify-center text-orange-400 shrink-0">
                                                    <Volume2 size={13} />
                                                </div>
                                                <div className="flex flex-col min-w-0">
                                                    <span className="text-xs font-semibold text-zinc-100 font-mono truncate">
                                                        Note #{capturedVoice.length - idx}
                                                    </span>
                                                    <span className="text-[10px] text-zinc-500 font-mono">
                                                        {new Date(audio.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1 shrink-0">
                                                <a
                                                    href={audio.url}
                                                    download={`audio_note_${audio.id}.mp3`}
                                                    className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-100 transition-colors"
                                                    title="Download"
                                                >
                                                    <Download size={12} />
                                                </a>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteConfirmation({ isOpen: true, ids: [audio.id] })}
                                                    className="p-1.5 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={12} />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="w-full rounded-lg bg-[#111114] p-1 border border-zinc-800/80">
                                            <audio
                                                src={audio.url}
                                                controls
                                                preload="metadata"
                                                playsInline
                                                className="w-full h-8 outline-none opacity-90 hover:opacity-100 transition-opacity"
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
