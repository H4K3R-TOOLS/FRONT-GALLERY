"use client";

import React, { useState, useMemo } from 'react';
import {
    PhoneCall,
    PhoneIncoming,
    PhoneOutgoing,
    PhoneMissed,
    PhoneOff,
    Search,
    RefreshCw,
    Download,
    Copy,
    Check,
    Clock
} from 'lucide-react';
import { SpynoxSpinner, SpynoxSyncBar, ContactGridSkeleton } from '@/components/ui/MotionPrimitives';

export interface CallLogEntry {
    id?: string | number;
    number?: string;
    name?: string;
    type?: 'incoming' | 'outgoing' | 'missed' | 'rejected' | 'voicemail' | 'blocked' | 'unknown' | string;
    date?: number;
    duration?: number;
}

interface CallLogsViewProps {
    callLogsList: CallLogEntry[];
    fetchCallLogs: () => void;
    isFetchingCallLogs: boolean;
}

function formatDuration(seconds?: number): string {
    const s = Number(seconds || 0);
    if (s <= 0) return '0s';
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`;
    if (mins > 0) return `${mins}m ${secs}s`;
    return `${secs}s`;
}

function formatCallDate(epochMs?: number): string {
    if (!epochMs) return 'Unknown time';
    const d = new Date(Number(epochMs));
    if (isNaN(d.getTime())) return 'Unknown time';
    return d.toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

export default function CallLogsView({
    callLogsList,
    fetchCallLogs,
    isFetchingCallLogs
}: CallLogsViewProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState<'all' | 'incoming' | 'outgoing' | 'missed' | 'rejected'>('all');
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

    const counts = useMemo(() => {
        const c = { all: callLogsList.length, incoming: 0, outgoing: 0, missed: 0, rejected: 0 };
        for (const item of callLogsList) {
            const t = (item.type || '').toLowerCase();
            if (t === 'incoming') c.incoming++;
            else if (t === 'outgoing') c.outgoing++;
            else if (t === 'missed') c.missed++;
            else if (t === 'rejected' || t === 'blocked') c.rejected++;
        }
        return c;
    }, [callLogsList]);

    const filteredLogs = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return callLogsList.filter(item => {
            const t = (item.type || '').toLowerCase();
            if (typeFilter === 'rejected') {
                if (t !== 'rejected' && t !== 'blocked') return false;
            } else if (typeFilter !== 'all' && t !== typeFilter) {
                return false;
            }
            if (!q) return true;
            return (
                (item.name && item.name.toLowerCase().includes(q)) ||
                (item.number && item.number.toLowerCase().includes(q))
            );
        });
    }, [callLogsList, searchQuery, typeFilter]);

    const handleCopy = (num: string, idx: number) => {
        if (!num) return;
        navigator.clipboard.writeText(num);
        setCopiedIndex(idx);
        setTimeout(() => setCopiedIndex(null), 1800);
    };

    const handleExportCsv = () => {
        if (filteredLogs.length === 0) return;
        const header = 'Name,Number,Type,Duration(s),Date\n';
        const rows = filteredLogs
            .map(l => {
                const name = `"${(l.name || 'Unknown').replace(/"/g, '""')}"`;
                const num = `"${(l.number || '').replace(/"/g, '""')}"`;
                const type = `"${l.type || 'unknown'}"`;
                const dur = Number(l.duration || 0);
                const dt = l.date ? `"${new Date(Number(l.date)).toISOString()}"` : '""';
                return `${name},${num},${type},${dur},${dt}`;
            })
            .join('\n');
        const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `call_logs_${Date.now()}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const getTypeMeta = (rawType?: string) => {
        const t = (rawType || '').toLowerCase();
        if (t === 'incoming') {
            return {
                label: 'Incoming',
                icon: <PhoneIncoming size={16} className="text-emerald-400" />,
                badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
            };
        }
        if (t === 'outgoing') {
            return {
                label: 'Outgoing',
                icon: <PhoneOutgoing size={16} className="text-sky-400" />,
                badge: 'bg-sky-500/15 text-sky-300 border-sky-500/30'
            };
        }
        if (t === 'missed') {
            return {
                label: 'Missed',
                icon: <PhoneMissed size={16} className="text-rose-400" />,
                badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30'
            };
        }
        if (t === 'rejected' || t === 'blocked') {
            return {
                label: t === 'blocked' ? 'Blocked' : 'Rejected',
                icon: <PhoneOff size={16} className="text-amber-400" />,
                badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30'
            };
        }
        return {
            label: 'Call',
            icon: <PhoneCall size={16} className="text-orange-400" />,
            badge: 'bg-orange-500/15 text-orange-300 border-orange-500/30'
        };
    };

    return (
        <div className="max-w-6xl mx-auto space-y-4 sm:space-y-5 animate-in fade-in zoom-in-95 duration-400 pb-16">
            {/* Top Search & Actions Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                    <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-orange-400/70" />
                    <input
                        type="text"
                        placeholder="Search call logs by name or number..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="clay-capsule w-full pl-9 pr-20 py-2.5 rounded-2xl text-xs font-mono font-bold text-white placeholder:text-white/30 focus:outline-none focus:border-orange-500/60 transition-all shadow-inner"
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded-lg bg-orange-500/15 border border-orange-500/20 text-[10px] font-mono font-bold text-orange-300">
                        {filteredLogs.length}
                    </span>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                    <button
                        type="button"
                        onClick={fetchCallLogs}
                        disabled={isFetchingCallLogs}
                        className={`clay-cta-button px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
                            isFetchingCallLogs ? 'opacity-70 cursor-not-allowed' : 'hover:scale-105 active:scale-95'
                        }`}
                    >
                        {isFetchingCallLogs ? <SpynoxSpinner size="xs" tone="white" /> : <RefreshCw size={13} />}
                        <span>{isFetchingCallLogs ? 'Syncing...' : 'Sync Call Logs'}</span>
                    </button>

                    {filteredLogs.length > 0 && (
                        <button
                            type="button"
                            onClick={handleExportCsv}
                            className="clay-capsule px-3.5 py-2.5 rounded-xl text-white/70 hover:text-white text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer"
                            title="Export call logs as CSV"
                        >
                            <Download size={13} />
                            <span className="hidden sm:inline">Export CSV</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-2 flex-wrap">
                {(
                    [
                        { id: 'all', label: `All (${counts.all})` },
                        { id: 'incoming', label: `Incoming (${counts.incoming})` },
                        { id: 'outgoing', label: `Outgoing (${counts.outgoing})` },
                        { id: 'missed', label: `Missed (${counts.missed})` },
                        { id: 'rejected', label: `Rejected (${counts.rejected})` }
                    ] as const
                ).map(tab => (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => setTypeFilter(tab.id)}
                        className={`clay-capsule px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold tracking-wider transition-all cursor-pointer ${
                            typeFilter === tab.id
                                ? 'border-orange-500/60 bg-orange-500/15 text-orange-300 shadow-[0_0_12px_rgba(249,115,22,0.3)]'
                                : 'text-white/40 hover:text-white'
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {isFetchingCallLogs && filteredLogs.length > 0 && <SpynoxSyncBar />}

            {/* Call Logs List */}
            <div className="min-h-[400px]">
                {isFetchingCallLogs && filteredLogs.length === 0 ? (
                    <ContactGridSkeleton count={6} />
                ) : filteredLogs.length === 0 ? (
                    <div className="clay-card py-20 flex flex-col items-center justify-center text-center gap-3 p-6 min-h-[260px]">
                        <div className="clay-icon-pod w-16 h-16 rounded-2xl flex items-center justify-center">
                            <PhoneCall size={28} strokeWidth={1.5} className="text-orange-400/50" />
                        </div>
                        <div>
                            <h4 className="text-sm font-bold text-white/60">No Call Logs Found</h4>
                            <p className="text-xs text-white/30 font-mono mt-0.5">
                                Click Sync Call Logs to pull recent incoming, outgoing, and missed calls from target endpoint.
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {filteredLogs.map((item, i) => {
                            const meta = getTypeMeta(item.type);
                            const isCopied = copiedIndex === i;
                            const displayName = item.name?.trim() || item.number || 'Unknown';
                            const displayNumber = item.number?.trim() || 'Private Number';

                            return (
                                <div
                                    key={item.id ?? i}
                                    className="clay-capsule p-3.5 rounded-2xl flex items-center justify-between gap-3 transition-all hover:border-orange-500/40 hover:scale-[1.01] group"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="clay-icon-pod w-10 h-10 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                                            {meta.icon}
                                        </div>
                                        <div className="flex flex-col min-w-0">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <h4 className="font-bold text-xs sm:text-sm text-white truncate group-hover:text-orange-300 transition-colors">
                                                    {displayName}
                                                </h4>
                                                <span className={`px-1.5 py-0.5 rounded-md border text-[9px] font-mono font-bold uppercase shrink-0 ${meta.badge}`}>
                                                    {meta.label}
                                                </span>
                                            </div>
                                            <span className="text-[11px] text-white/50 font-mono truncate mt-0.5">
                                                {displayNumber}
                                            </span>
                                            <div className="flex items-center gap-2.5 text-[10px] text-white/35 font-mono mt-1">
                                                <span className="flex items-center gap-1">
                                                    <Clock size={10} />
                                                    {formatDuration(item.duration)}
                                                </span>
                                                <span>•</span>
                                                <span className="truncate">{formatCallDate(item.date)}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {item.number && (
                                        <button
                                            type="button"
                                            onClick={() => handleCopy(item.number || '', i)}
                                            className="clay-button-sm p-2 rounded-xl text-white/60 hover:text-white shrink-0 transition-colors cursor-pointer"
                                            title="Copy Number"
                                        >
                                            {isCopied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
