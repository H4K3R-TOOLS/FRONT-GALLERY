"use client";

import React, { useState, useEffect } from 'react';
import { Video } from 'lucide-react';

interface VideoThumbnailProps {
    src: string;
    className?: string;
    alt?: string;
}

// Bounded in-memory LRU cache (prevents RAM growth after loading hundreds of videos)
const MAX_CACHE_ENTRIES = 40;
const thumbnailCache = new Map<string, string>();

function setCachedThumb(key: string, value: string) {
    if (thumbnailCache.has(key)) {
        thumbnailCache.delete(key);
    } else if (thumbnailCache.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = thumbnailCache.keys().next().value;
        if (oldestKey) thumbnailCache.delete(oldestKey);
    }
    thumbnailCache.set(key, value);
}

function getCachedThumb(key: string): string | undefined {
    const val = thumbnailCache.get(key);
    if (val !== undefined) {
        // Refresh LRU position
        thumbnailCache.delete(key);
        thumbnailCache.set(key, val);
    }
    return val;
}

// Concurrency limiter so scrolling never spawns dozens of simultaneous <video> decoders
const MAX_CONCURRENT_VIDEO_THUMBS = 2;
let activeExtractions = 0;
type QueueTask = () => void;
const extractionQueue: QueueTask[] = [];

function runNextExtraction() {
    while (activeExtractions < MAX_CONCURRENT_VIDEO_THUMBS && extractionQueue.length > 0) {
        const next = extractionQueue.shift();
        if (next) next();
    }
}

export default function VideoThumbnail({ src, className = "w-full h-full object-cover", alt = "Video thumbnail" }: VideoThumbnailProps) {
    const [thumbUrl, setThumbUrl] = useState<string | null>(() => (src ? getCachedThumb(src) || null : null));
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        if (!src) return;

        // 1. Check bounded in-memory LRU cache
        const cached = getCachedThumb(src);
        if (cached) {
            setThumbUrl(cached);
            setHasError(false);
            return;
        }

        let cancelled = false;
        let started = false;
        let video: HTMLVideoElement | null = null;
        let timeout: ReturnType<typeof setTimeout> | null = null;

        const finishTask = () => {
            if (started) {
                started = false;
                activeExtractions = Math.max(0, activeExtractions - 1);
                runNextExtraction();
            }
        };

        const cleanupVideo = () => {
            if (timeout) {
                clearTimeout(timeout);
                timeout = null;
            }
            if (video) {
                video.removeEventListener('loadeddata', handleLoadedData);
                video.removeEventListener('error', handleError);
                try {
                    video.pause();
                    video.removeAttribute('src');
                    video.load();
                } catch {}
                video = null;
            }
        };

        const handleLoadedData = () => {
            if (cancelled || !video) {
                cleanupVideo();
                finishTask();
                return;
            }
            try {
                const rawW = video.videoWidth || 240;
                const rawH = video.videoHeight || 135;
                const maxW = 240;
                const scale = rawW > maxW ? maxW / rawW : 1;
                const canvas = document.createElement('canvas');
                canvas.width = Math.max(1, Math.round(rawW * scale));
                canvas.height = Math.max(1, Math.round(rawH * scale));
                const ctx = canvas.getContext('2d');
                if (ctx) {
                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                    const dataUrl = canvas.toDataURL('image/jpeg', 0.65);
                    setCachedThumb(src, dataUrl);
                    setThumbUrl(dataUrl);
                } else {
                    setHasError(true);
                }
                // Release canvas backing memory immediately
                canvas.width = 0;
                canvas.height = 0;
            } catch {
                setHasError(true);
            } finally {
                cleanupVideo();
                finishTask();
            }
        };

        const handleError = () => {
            if (!cancelled) setHasError(true);
            cleanupVideo();
            finishTask();
        };

        const startExtraction = () => {
            if (cancelled) {
                runNextExtraction();
                return;
            }
            started = true;
            activeExtractions++;

            video = document.createElement('video');
            video.crossOrigin = 'anonymous';
            video.muted = true;
            video.playsInline = true;
            video.preload = 'metadata';

            video.addEventListener('loadeddata', handleLoadedData);
            video.addEventListener('error', handleError);

            timeout = setTimeout(() => {
                if (!cancelled) setHasError(true);
                cleanupVideo();
                finishTask();
            }, 4000);

            const videoSrcWithFragment = src.includes('#') ? src : `${src}#t=0.5`;
            video.src = videoSrcWithFragment;
        };

        extractionQueue.push(startExtraction);
        runNextExtraction();

        return () => {
            cancelled = true;
            const idx = extractionQueue.indexOf(startExtraction);
            if (idx !== -1) extractionQueue.splice(idx, 1);
            cleanupVideo();
            finishTask();
        };
    }, [src]);

    // If thumbnail was extracted successfully, render lightweight <img>
    if (thumbUrl) {
        return (
            <div className="relative w-full h-full">
                <img src={thumbUrl} alt={alt} className={className} loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/10 transition-colors">
                    <div className="w-10 h-10 rounded-full bg-black/75 flex items-center justify-center border border-white/25 group-hover:scale-110 transition-transform shadow-lg">
                        <Video className="w-5 h-5 text-white ml-0.5" />
                    </div>
                </div>
            </div>
        );
    }

    // Lightweight poster placeholder while queued or if cross-origin frame capture fails (no idle <video> decoders)
    return (
        <div className="w-full h-full relative overflow-hidden bg-gradient-to-br from-[#14161e] via-[#0c0d11] to-[#08090c] flex items-center justify-center">
            <div className="w-10 h-10 rounded-full bg-black/75 flex items-center justify-center border border-white/20 group-hover:scale-110 group-hover:border-red-400/50 transition-all shadow-lg">
                <Video className={`w-5 h-5 ml-0.5 ${hasError ? 'text-white/60' : 'text-red-400/90'}`} />
            </div>
        </div>
    );
}
