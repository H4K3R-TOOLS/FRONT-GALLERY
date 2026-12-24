"use client";

import React, { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://spynox.collyes2.workers.dev';

/**
 * Transforms full-size camera media URLs (2MB-8MB) into ultra-fast 12KB-18KB WebP thumbnails.
 * Routes S3 / Oracle media objects through the Sharp pipeline cached at Cloudflare edge.
 */
export function getFastThumbnailUrl(url: string, width = 320, height = 320): string {
    if (!url) return '';

    if (url.includes('cloudinary.com') && url.includes('/upload/')) {
        return url.replace('/upload/', `/upload/w_${width},h_${height},c_fill,q_auto:eco,f_auto/`);
    }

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

    if (url.startsWith('gallery_sync/') || url.startsWith('camera_sync/')) {
        return `${BACKEND_URL}/api/thumb?key=${encodeURIComponent(decodeURIComponent(url))}&w=${width}`;
    }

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
 * Ultra-Fast Direct Media Component with shimmer skeleton backdrop while loading.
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
    const [isLoaded, setIsLoaded] = useState<boolean>(false);

    React.useEffect(() => {
        setCurrentSrc(getFastThumbnailUrl(src, width, height));
        setHasError(false);
        setIsLoaded(false);
    }, [src, width, height]);

    const handleError = () => {
        if (currentSrc !== src) {
            setCurrentSrc(src);
        } else {
            setHasError(true);
            setIsLoaded(true);
        }
    };

    return (
        <div className="w-full h-full relative overflow-hidden bg-[#0c0d11] flex items-center justify-center">
            {!isLoaded && !hasError && (
                <div className="absolute inset-0 spynox-shimmer pointer-events-none" />
            )}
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
                    onLoad={() => setIsLoaded(true)}
                    onError={handleError}
                    className={`${className} transition-opacity duration-200 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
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
}: WindowedMediaCardProps) {
    return (
        <div className={className}>
            {children}
        </div>
    );
}
