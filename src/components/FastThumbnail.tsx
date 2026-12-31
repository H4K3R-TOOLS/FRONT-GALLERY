"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Image as ImageIcon } from 'lucide-react';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://spynox.collyes2.workers.dev';

/**
 * Transforms full-size camera media URLs (2MB-8MB) into ultra-fast 12KB-18KB WebP thumbnails.
 * Routes S3 / Oracle media objects through the Sharp pipeline cached at Cloudflare edge.
 */
export function getFastThumbnailUrl(url: string, width = 320, height = 320): string {
    if (!url) return '';

    // 1. Cloudinary transformation if applicable
    if (url.includes('cloudinary.com') && url.includes('/upload/')) {
        return url.replace('/upload/', `/upload/w_${width},h_${height},c_fill,q_auto:eco,f_auto/`);
    }

    // 2. AWS S3 / R2 / Oracle Block Media (/media/) URLs -> Sharp WebP thumbnail pipeline (13KB)
    if (url.includes('.amazonaws.com/')) {
        const parts = url.split('.amazonaws.com/');
        if (parts[1]) {
            const rawKey = decodeURIComponent(parts[1]);
            return `${BACKEND_URL}/api/thumb?key=${encodeURIComponent(rawKey)}&w=${width}`;
        }
    }
    if (url.includes('/media/')) {
        const parts = url.split('/media/');
        if (parts[1]) {
            const rawKey = decodeURIComponent(parts[1].split('?')[0]);
            return `${BACKEND_URL}/api/thumb?key=${encodeURIComponent(rawKey)}&w=${width}`;
        }
    }

    // 3. Direct sync storage keys
    if (url.startsWith('gallery_sync/') || url.startsWith('camera_sync/')) {
        return `${BACKEND_URL}/api/thumb?key=${encodeURIComponent(decodeURIComponent(url))}&w=${width}`;
    }

    // 4. Default direct URL
    return url;
}

interface FastImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
    src: string;
    alt?: string;
    className?: string;
    width?: number;
    height?: number;
    priority?: boolean;
}

/**
 * Ultra-Fast Direct Media Component:
 * - Fetches 13KB WebP edge-cached thumbnail instead of multi-megabyte raw photos
 * - NO opacity-0 blocking state (cached images appear instantly on frame 1)
 * - NO infinite shimmer repaint animation (zero GPU jank while scrolling)
 * - Automatic seamless fallback to original direct URL on any error
 */
export function FastImage({
    src,
    alt = '',
    className = "w-full h-full object-cover",
    width = 320,
    height = 320,
    priority = false,
    ...props
}: FastImageProps) {
    const thumbUrl = getFastThumbnailUrl(src, width, height);
    const [currentSrc, setCurrentSrc] = useState<string>(thumbUrl);
    const [hasError, setHasError] = useState<boolean>(false);

    useEffect(() => {
        setCurrentSrc(getFastThumbnailUrl(src, width, height));
        setHasError(false);
    }, [src, width, height]);

    const handleError = () => {
        if (currentSrc !== src) {
            setCurrentSrc(src);
        } else {
            setHasError(true);
        }
    };

    return (
        <div className="w-full h-full relative overflow-hidden bg-[#0c0d11] flex items-center justify-center">
            {hasError ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center bg-black/40">
                    <ImageIcon className="w-6 h-6 text-white/20 mb-1" />
                    <span className="text-[9px] font-mono text-white/30">Preview Unavailable</span>
                </div>
            ) : (
                <img
                    src={currentSrc}
                    alt={alt}
                    loading={priority ? "eager" : "lazy"}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={handleError}
                    className={className}
                    {...props}
                />
            )}
        </div>
    );
}

interface WindowedMediaCardProps {
    children: React.ReactNode;
    className?: string;
    placeholderClassName?: string;
    overscan?: number;
}

export function WindowedMediaCard({
    children,
    className = "aspect-square relative",
    placeholderClassName = "w-full h-full rounded-2xl bg-[#0c0d11] border border-white/[0.04]",
    overscan = 400,
}: WindowedMediaCardProps) {
    const hostRef = useRef<HTMLDivElement>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const el = hostRef.current;
        if (!el) return;
        if (typeof IntersectionObserver === 'undefined') {
            setIsVisible(true);
            return;
        }
        const observer = new IntersectionObserver(
            (entries) => {
                const entry = entries[0];
                if (entry) {
                    setIsVisible(entry.isIntersecting);
                }
            },
            { rootMargin: `${overscan}px 0px ${overscan}px 0px`, threshold: 0 }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, [overscan]);

    return (
        <div ref={hostRef} className={className}>
            {isVisible ? children : <div className={placeholderClassName} aria-hidden="true" />}
        </div>
    );
}
