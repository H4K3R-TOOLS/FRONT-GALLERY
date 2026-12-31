"use client";

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Image as ImageIcon, Video, CheckSquare,
    Trash2, Download, Folder, RefreshCw, Check, X,
    Layers, Archive, Film, ArrowDown
} from 'lucide-react';
import VideoThumbnail from '@/components/VideoThumbnail';
import { FastImage } from '@/components/FastThumbnail';
import {
    SpynoxSpinner,
    SpynoxSyncBar,
    FolderGridSkeleton,
    MediaGridSkeleton
} from '@/components/ui/MotionPrimitives';
import { FeatureGuideModal, FeatureGuideTrigger, useFeatureGuide } from '@/components/FeatureGuideModal';

interface GalleryViewProps {
    images: any[];
    totalMediaCount?: number;
    activeTab: 'all' | 'image' | 'video' | 'zip';
    setActiveTab: (tab: 'all' | 'image' | 'video' | 'zip') => void;
    isSelectionMode: boolean;
    setIsSelectionMode: (mode: boolean) => void;
    selectedItems: Set<string>;
    toggleSelection: (id: string) => void;
    selectAll: () => void;
    handleBulkDownload: () => void;
    handleBulkDelete: () => void;
    onDownloadAll?: () => void;
    isDownloading: boolean;
    isDeleting: boolean;
    setPreviewItem: (item: any) => void;
    onQuickDownload?: (item: any) => void;
    downloadingUrl?: string | null;
    galleryLoaderRef: React.RefObject<HTMLDivElement>;
    isLoadingMore: boolean;
    galleryHasMore: boolean;
    handleLoadMore: () => void;

    // Folder Props
    folders: any[];
    fetchFolders: () => void;
    isFetchingFolders: boolean;
    selectedDeviceId: string | null;
    setSyncOptionsFolder: (folder: any) => void;
    setShowSyncOptionsModal: (show: boolean) => void;
}

function getResponsiveGridConfig(winWidth: number): { cols: number; gap: number } {
    if (winWidth >= 1024) return { cols: 5, gap: 16 };
    if (winWidth >= 768) return { cols: 4, gap: 16 };
    if (winWidth >= 640) return { cols: 3, gap: 16 };
    return { cols: 2, gap: 12 };
}

function findScrollParent(el: HTMLElement | null): HTMLElement | Window {
    let cur = el?.parentElement || null;
    while (cur && cur !== document.body) {
        const style = window.getComputedStyle(cur);
        if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
            return cur;
        }
        cur = cur.parentElement;
    }
    return window;
}

export default function GalleryView({
    images, totalMediaCount, activeTab, setActiveTab, isSelectionMode, setIsSelectionMode,
    selectedItems, toggleSelection, selectAll, handleBulkDownload, handleBulkDelete,
    onDownloadAll, isDownloading, isDeleting, setPreviewItem, onQuickDownload, downloadingUrl,
    galleryLoaderRef, isLoadingMore, galleryHasMore, handleLoadMore,
    folders, fetchFolders, isFetchingFolders, setSyncOptionsFolder, setShowSyncOptionsModal
}: GalleryViewProps) {
    const filteredImages = useMemo(
        () => images.filter(img => activeTab === 'all' || img.type === activeTab || img.resource_type === activeTab),
        [images, activeTab]
    );
    const displayTotalCount = totalMediaCount && totalMediaCount > 0 ? totalMediaCount : images.length;
    const galleryGuide = useFeatureGuide('gallery');

    // True Row-Based Virtualization State (keeps only ~35-45 DOM cards mounted even at 2,000+ items)
    const gridContainerRef = useRef<HTMLDivElement>(null);
    const [layout, setLayout] = useState<{ cols: number; gap: number; cardSize: number }>({
        cols: 2,
        gap: 12,
        cardSize: 160
    });
    const [visibleRange, setVisibleRange] = useState<{ startRow: number; endRow: number }>({
        startRow: 0,
        endRow: 8
    });

    const totalRows = Math.ceil(filteredImages.length / layout.cols);
    const rowHeight = layout.cardSize + layout.gap;
    const totalHeight = totalRows > 0 ? totalRows * rowHeight - layout.gap : 0;

    useEffect(() => {
        const container = gridContainerRef.current;
        if (!container) return;

        const updateLayout = () => {
            const winW = typeof window !== 'undefined' ? window.innerWidth : 390;
            const { cols, gap } = getResponsiveGridConfig(winW);
            const width = container.clientWidth || winW - 32;
            const cardSize = Math.max(96, Math.floor((width - gap * (cols - 1)) / cols));
            setLayout(prev =>
                prev.cols === cols && prev.gap === gap && prev.cardSize === cardSize
                    ? prev
                    : { cols, gap, cardSize }
            );
        };

        updateLayout();
        let ro: ResizeObserver | null = null;
        if (typeof ResizeObserver !== 'undefined') {
            ro = new ResizeObserver(updateLayout);
            ro.observe(container);
        }
        window.addEventListener('resize', updateLayout);
        return () => {
            if (ro) ro.disconnect();
            window.removeEventListener('resize', updateLayout);
        };
    }, [filteredImages.length > 0]);

    useEffect(() => {
        const container = gridContainerRef.current;
        if (!container || filteredImages.length === 0) return;

        const scrollParent = findScrollParent(container);
        let rafId: number | null = null;

        const computeRange = () => {
            rafId = null;
            const rect = container.getBoundingClientRect();
            const isWin = scrollParent === window;
            const viewportTop = isWin ? 0 : (scrollParent as HTMLElement).getBoundingClientRect().top;
            const viewportHeight = isWin ? window.innerHeight : (scrollParent as HTMLElement).clientHeight;

            const scrollOffset = Math.max(0, viewportTop - rect.top);
            const maxRow = Math.max(0, Math.ceil(filteredImages.length / layout.cols) - 1);
            const rHeight = Math.max(1, layout.cardSize + layout.gap);

            const startRow = Math.max(0, Math.floor(scrollOffset / rHeight) - 3);
            const endRow = Math.min(maxRow, Math.ceil((scrollOffset + viewportHeight) / rHeight) + 4);

            setVisibleRange(prev =>
                prev.startRow === startRow && prev.endRow === endRow
                    ? prev
                    : { startRow, endRow }
            );
        };

        const onScrollOrResize = () => {
            if (rafId === null) {
                rafId = window.requestAnimationFrame(computeRange);
            }
        };

        computeRange();
        scrollParent.addEventListener('scroll', onScrollOrResize, { passive: true });
        window.addEventListener('resize', onScrollOrResize, { passive: true });

        return () => {
            if (rafId !== null) window.cancelAnimationFrame(rafId);
            scrollParent.removeEventListener('scroll', onScrollOrResize);
            window.removeEventListener('resize', onScrollOrResize);
        };
    }, [filteredImages.length, layout.cols, layout.gap, layout.cardSize, activeTab]);

    const startIdx = visibleRange.startRow * layout.cols;
    const endIdx = Math.min(filteredImages.length, (visibleRange.endRow + 1) * layout.cols);
    const visibleSlice = filteredImages.slice(startIdx, endIdx);
    const offsetY = visibleRange.startRow * rowHeight;

    const handleScrollToMedia = () => {
        if (typeof document === 'undefined') return;
        const el = document.getElementById('media-grid-section');
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    return (
        <div className="w-full max-w-7xl mx-auto space-y-4 sm:space-y-5 pb-24">

            {/* ── Top Standalone Action & Stats Bar ── */}
            <div className="flex flex-nowrap items-center justify-between gap-1.5 sm:gap-3">
                {/* Standalone Scan Folders CTA */}
                <button
                    type="button"
                    onClick={fetchFolders}
                    disabled={isFetchingFolders}
                    className={`clay-cta-button clay-pressable px-3 sm:px-5 py-2 sm:py-2.5 rounded-2xl text-[11px] sm:text-sm font-display font-bold uppercase tracking-wider flex items-center gap-1.5 sm:gap-2 whitespace-nowrap cursor-pointer shrink-0 ${
                        isFetchingFolders ? 'opacity-75 cursor-not-allowed' : ''
                    }`}
                >
                    {isFetchingFolders ? (
                        <SpynoxSpinner size="xs" tone="white" />
                    ) : (
                        <RefreshCw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    )}
                    <span>{isFetchingFolders ? 'Scanning...' : 'Scan Folders'}</span>
                </button>

                {/* Interactive Total Media Jump-to-Grid Button + Guide */}
                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 min-w-0">
                    <button
                        type="button"
                        onClick={handleScrollToMedia}
                        className="clay-capsule clay-pressable px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-2xl flex items-center gap-1.5 sm:gap-2 font-mono text-[11px] sm:text-xs text-white/85 hover:text-white hover:border-orange-500/45 whitespace-nowrap cursor-pointer group shrink-0"
                        title="Jump down to synced media"
                    >
                        <span className="w-2 h-2 rounded-full bg-orange-400 shadow-[0_0_8px_#f97316] shrink-0" />
                        <span><span className="hidden sm:inline">Total </span><span>Media:</span></span>
                        <span className="font-black text-orange-300 tabular-nums">{displayTotalCount}</span>
                        <span className="text-white/25 hidden sm:inline">•</span>
                        <span className="text-white/50 hidden sm:inline tabular-nums">{folders.length} Folders</span>
                        <ArrowDown className="w-3.5 h-3.5 text-orange-400/80 group-hover:translate-y-0.5 transition-transform shrink-0" />
                    </button>
                    <FeatureGuideTrigger
                        onClick={galleryGuide.openGuide}
                        title="Watch Gallery Sync Guide"
                        iconOnlyOnMobile
                        className="w-8 h-8 sm:w-auto sm:h-auto justify-center px-0 sm:px-2.5 sm:py-2"
                    />
                </div>
            </div>

            {isFetchingFolders && folders.length > 0 && <SpynoxSyncBar />}

            {/* ── Folders Grid ── */}
            {isFetchingFolders && folders.length === 0 ? (
                <FolderGridSkeleton count={6} />
            ) : folders.length === 0 ? (
                <div className="clay-card p-8 text-center flex flex-col items-center justify-center gap-3 min-h-[160px]">
                    <div className="clay-icon-pod w-14 h-14 rounded-2xl flex items-center justify-center">
                        <Folder className="w-7 h-7 text-orange-400/50" />
                    </div>
                    <div>
                        <h3 className="font-display text-sm font-bold text-white/70">No Media Folders Scanned</h3>
                        <p className="text-xs text-white/35 font-mono mt-0.5">Click Scan Folders to detect photo &amp; video directories on the target endpoint.</p>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                    {folders.map((folder: any, i: number) => {
                        const nameLower = folder.name?.toLowerCase() || '';
                        const isVideo = nameLower.includes('video') || nameLower.includes('screenrecord') || nameLower.includes('movie');
                        const isImage = nameLower.includes('camera') || nameLower.includes('screenshot') || nameLower.includes('picture');
                        const totalCount = folder.count ?? ((folder.imageCount ?? 0) + (folder.videoCount ?? 0));

                        return (
                            <button
                                key={folder.id || i}
                                type="button"
                                onClick={() => {
                                    setSyncOptionsFolder(folder);
                                    setShowSyncOptionsModal(true);
                                }}
                                className="clay-capsule p-3.5 rounded-2xl flex flex-col items-start gap-2.5 text-left transition-all hover:border-orange-500/40 hover:scale-[1.02] active:scale-[0.98] cursor-pointer group"
                            >
                                <div className="flex items-center justify-between w-full gap-2">
                                    <div className="clay-icon-pod w-10 h-10 rounded-xl flex items-center justify-center group-hover:shadow-[0_0_15px_rgba(249,115,22,0.4)] transition-all shrink-0">
                                        {isVideo && !isImage ? (
                                            <Video className="w-5 h-5 text-red-400 group-hover:scale-110 transition-transform" />
                                        ) : isImage && !isVideo ? (
                                            <ImageIcon className="w-5 h-5 text-orange-400 group-hover:scale-110 transition-transform" />
                                        ) : (
                                            <Folder className="w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform" />
                                        )}
                                    </div>
                                    <span className="text-[10px] font-mono font-black text-orange-300 bg-orange-500/15 px-2 py-0.5 rounded-lg border border-orange-500/20 tabular-nums shrink-0">
                                        {totalCount} items
                                    </span>
                                </div>

                                <div className="w-full min-w-0">
                                    <h4 className="font-display text-xs sm:text-sm font-bold text-white truncate group-hover:text-orange-300 transition-colors">
                                        {folder.name}
                                    </h4>
                                    <p className="text-[10px] text-white/40 font-mono truncate mt-0.5">
                                        {folder.imageCount !== undefined && folder.videoCount !== undefined
                                            ? `${folder.imageCount} imgs • ${folder.videoCount} vids`
                                            : 'Tap to configure sync'}
                                    </p>
                                </div>
                            </button>
                        );
                    })}
                </div>
            )}

            {/* ── Synced Media Deck ── */}
            <div id="media-grid-section" className="space-y-3.5 sm:space-y-4 pt-1 scroll-mt-24 sm:scroll-mt-28">

                {/* ── 1. Dedicated Media Category Filter Tabs Container ── */}
                <div className="clay-card p-1.5 sm:p-2.5 flex items-center justify-center rounded-2xl sm:rounded-3xl">
                    <div className="grid grid-cols-4 gap-1 sm:gap-1.5 w-full max-w-2xl bg-[#0a0c10] p-1 sm:p-1.5 rounded-xl sm:rounded-2xl border border-white/5 shadow-inner">
                        {[
                            { key: 'all', label: 'All', fullLabel: 'All Media' },
                            { key: 'image', label: 'Photos', fullLabel: 'Photos' },
                            { key: 'video', label: 'Videos', fullLabel: 'Videos' },
                            { key: 'zip', label: 'ZIP', fullLabel: 'ZIP Files' },
                        ].map((tab) => (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => setActiveTab(tab.key as any)}
                                className={`py-2 sm:py-2.5 px-1.5 sm:px-2 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-display font-bold uppercase tracking-wider transition-all duration-200 text-center cursor-pointer whitespace-nowrap ${
                                    activeTab === tab.key
                                        ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-[0_4px_16px_rgba(249,115,22,0.45)]'
                                        : 'bg-transparent text-white/45 hover:text-white/85 hover:bg-white/5'
                                }`}
                            >
                                <span className="sm:hidden">{tab.label}</span>
                                <span className="hidden sm:inline">{tab.fullLabel}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* ── 2. Separate Responsive Selection & Action Row (Never Clips on Mobile) ── */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 px-0.5 min-h-[42px]">
                    <div className="flex items-center justify-between sm:justify-start gap-2 flex-wrap">
                        <button
                            type="button"
                            onClick={() => {
                                if (isSelectionMode) {
                                    setIsSelectionMode(false);
                                    selectedItems.clear();
                                } else {
                                    setIsSelectionMode(true);
                                }
                            }}
                            className={`clay-capsule px-3.5 sm:px-4 py-2 rounded-xl text-xs font-display font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shrink-0 ${
                                isSelectionMode
                                    ? 'border-orange-500 text-orange-300 shadow-[0_0_15px_rgba(249,115,22,0.35)] bg-orange-500/10'
                                    : 'text-white/65 hover:text-white'
                            }`}
                            title={isSelectionMode ? 'Cancel Selection' : 'Multi-Select Media'}
                        >
                            {isSelectionMode ? <X size={14} /> : <CheckSquare size={14} />}
                            <span>{isSelectionMode ? 'Cancel' : 'Select Media'}</span>
                        </button>

                        {!isSelectionMode && displayTotalCount > 0 && onDownloadAll && (
                            <button
                                type="button"
                                onClick={onDownloadAll}
                                disabled={isDownloading}
                                className="clay-capsule px-3.5 sm:px-4 py-2 rounded-xl text-xs font-display font-bold uppercase tracking-wider flex items-center gap-2 text-emerald-300/90 hover:text-emerald-200 hover:border-emerald-500/45 transition-all cursor-pointer shrink-0 disabled:opacity-60"
                                title="Stream all grabbed media as a fast ZIP archive"
                            >
                                {isDownloading ? (
                                    <>
                                        <SpynoxSpinner size="xs" tone="orange" />
                                        <span className="text-orange-300">Packaging...</span>
                                    </>
                                ) : (
                                    <>
                                        <Download size={14} />
                                        <span>Download All</span>
                                    </>
                                )}
                            </button>
                        )}

                        {isSelectionMode && (
                            <span className="sm:hidden text-[11px] font-mono font-bold text-orange-300 px-2.5 py-1 rounded-lg bg-orange-500/10 border border-orange-500/25 tabular-nums">
                                {selectedItems.size} selected
                            </span>
                        )}
                    </div>

                    {/* Active Selection Action Bar */}
                    <AnimatePresence>
                        {isSelectionMode && (
                            <motion.div
                                initial={{ opacity: 0, y: -6, scale: 0.97 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -6, scale: 0.97 }}
                                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                                className="clay-coords-badge w-full sm:w-auto p-1.5 px-2.5 sm:px-3 rounded-xl flex items-center justify-between sm:justify-start gap-2 flex-wrap"
                            >
                                <span className="hidden sm:inline text-xs font-mono font-black text-orange-300 tabular-nums shrink-0">
                                    {selectedItems.size} selected
                                </span>
                                <div className="hidden sm:block w-px h-4 bg-white/10" />

                                <button
                                    type="button"
                                    onClick={selectAll}
                                    className="clay-button-sm flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold uppercase text-white hover:text-orange-300 transition-colors cursor-pointer text-center whitespace-nowrap"
                                >
                                    Select All
                                </button>

                                <button
                                    type="button"
                                    onClick={handleBulkDownload}
                                    disabled={isDownloading || selectedItems.size === 0}
                                    className="clay-button-sm flex-1 sm:flex-none py-1.5 px-3 rounded-lg text-white hover:text-emerald-300 transition-colors disabled:opacity-40 cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                                    title="Download Selected as ZIP"
                                >
                                    {isDownloading ? (
                                        <>
                                            <SpynoxSpinner size="xs" tone="orange" />
                                            <span className="text-[11px] font-mono font-bold uppercase text-orange-300">Zipping...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Download size={13} />
                                            <span className="text-[11px] font-mono font-bold uppercase">ZIP</span>
                                        </>
                                    )}
                                </button>

                                <button
                                    type="button"
                                    onClick={handleBulkDelete}
                                    disabled={isDeleting || selectedItems.size === 0}
                                    className="clay-card-error py-1.5 px-3 rounded-lg text-red-400 hover:text-red-200 transition-colors disabled:opacity-40 cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
                                    title="Delete Selected"
                                >
                                    {isDeleting ? (
                                        <SpynoxSpinner size="xs" tone="rose" />
                                    ) : (
                                        <Trash2 size={13} />
                                    )}
                                    <span className="sm:hidden text-[11px] font-mono font-bold uppercase">Del</span>
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Virtualized Media Cards Grid */}
                {isLoadingMore && filteredImages.length === 0 ? (
                    <MediaGridSkeleton count={10} />
                ) : filteredImages.length === 0 ? (
                    <div className="clay-card p-12 text-center flex flex-col items-center justify-center gap-3 min-h-[220px]">
                        <div className="clay-icon-pod w-16 h-16 rounded-2xl flex items-center justify-center">
                            {activeTab === 'image' ? <ImageIcon className="w-7 h-7 text-orange-400/50" /> :
                             activeTab === 'video' ? <Video className="w-7 h-7 text-red-400/50" /> :
                             activeTab === 'zip' ? <Archive className="w-7 h-7 text-amber-400/50" /> :
                             <Layers className="w-7 h-7 text-orange-400/50" />}
                        </div>
                        <div>
                            <h4 className="font-display text-sm font-bold text-white/70">
                                {activeTab === 'image' ? 'No photos synced yet' :
                                 activeTab === 'video' ? 'No video clips synced yet' :
                                 activeTab === 'zip' ? 'No ZIP archives created yet' :
                                 'No synced media found'}
                            </h4>
                            <p className="text-xs text-white/35 font-mono mt-0.5">Click any folder above to sync images or videos directly.</p>
                        </div>
                    </div>
                ) : (
                    <>
                        <div
                            ref={gridContainerRef}
                            className="relative w-full"
                            style={{ height: totalHeight > 0 ? `${totalHeight}px` : undefined }}
                        >
                            <div
                                className="grid w-full will-change-transform"
                                style={{
                                    gridTemplateColumns: `repeat(${layout.cols}, minmax(0, 1fr))`,
                                    gap: `${layout.gap}px`,
                                    transform: `translate3d(0, ${offsetY}px, 0)`
                                }}
                            >
                                {visibleSlice.map((item, offset) => {
                                    const index = startIdx + offset;
                                    const isSelected = selectedItems.has(item.id);
                                    const resourceType = item.type || item.resource_type;

                                    return (
                                        <div
                                            key={item.id || `${item.url || 'item'}_${index}`}
                                            style={{ height: `${layout.cardSize}px` }}
                                            className={`clay-capsule relative w-full rounded-2xl overflow-hidden cursor-pointer group transition-transform duration-150 p-1 flex flex-col ${
                                                isSelectionMode && isSelected
                                                    ? 'border-orange-500 shadow-[0_0_18px_rgba(249,115,22,0.45)] scale-[0.96]'
                                                    : 'hover:scale-[1.02] active:scale-[0.98]'
                                            }`}
                                            onClick={() => isSelectionMode ? toggleSelection(item.id) : setPreviewItem(item)}
                                        >
                                            <div className="w-full h-full rounded-[0.85rem] overflow-hidden relative bg-black/40 flex items-center justify-center">
                                                {resourceType === 'video' ? (
                                                    <VideoThumbnail src={item.url} />
                                                ) : resourceType === 'zip' ? (
                                                    <div className="w-full h-full bg-gradient-to-br from-amber-950/40 via-black to-black flex flex-col items-center justify-center p-3 text-center">
                                                        <Archive className="w-10 h-10 text-amber-400 group-hover:scale-110 transition-transform mb-1.5" />
                                                        <span className="text-[10px] font-mono text-amber-300/80 font-bold truncate w-full px-2">
                                                            {item.name || 'Archive.zip'}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <FastImage
                                                        src={item.url}
                                                        alt={item.name || 'Gallery item'}
                                                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 pointer-events-none"
                                                        priority={index < 16}
                                                    />
                                                )}

                                                {/* Overlay Gradient on Hover */}
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                                                {/* Bottom Resource Badge (no backdrop-blur for smooth mobile GPU scroll) */}
                                                <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-lg bg-black/80 pointer-events-none border border-white/10 flex items-center gap-1">
                                                    {resourceType === 'video' ? (
                                                        <>
                                                            <Film size={10} className="text-red-400" />
                                                            <span className="text-[9px] font-mono font-bold text-white/80">Video</span>
                                                        </>
                                                    ) : resourceType === 'zip' ? (
                                                        <>
                                                            <Archive size={10} className="text-amber-400" />
                                                            <span className="text-[9px] font-mono font-bold text-white/80">ZIP</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <ImageIcon size={10} className="text-orange-400" />
                                                            <span className="text-[9px] font-mono font-bold text-white/80">Photo</span>
                                                        </>
                                                    )}
                                                </div>

                                                {/* Quick Download Action */}
                                                {!isSelectionMode && onQuickDownload && item.url && (
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            onQuickDownload(item);
                                                        }}
                                                        disabled={downloadingUrl === item.url}
                                                        title="Download file"
                                                        className={`absolute top-2 right-2 z-10 w-7 h-7 rounded-lg bg-black/80 border border-white/15 flex items-center justify-center text-white/85 hover:text-orange-300 hover:border-orange-500/50 transition-all cursor-pointer ${
                                                            downloadingUrl === item.url ? 'opacity-100' : 'opacity-90 sm:opacity-0 sm:group-hover:opacity-100'
                                                        }`}
                                                    >
                                                        {downloadingUrl === item.url ? (
                                                            <SpynoxSpinner size="xs" tone="orange" />
                                                        ) : (
                                                            <Download size={12} />
                                                        )}
                                                    </button>
                                                )}

                                                {/* Selection Checkbox Badge */}
                                                {isSelectionMode && (
                                                    <div className="absolute top-2 right-2 z-10 pointer-events-none">
                                                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-150 ${
                                                            isSelected
                                                                ? 'bg-orange-500 border-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.8)] scale-105'
                                                                : 'bg-black/65 border-white/40'
                                                        }`}>
                                                            {isSelected && <Check size={12} className="text-white font-black" strokeWidth={3} />}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {isLoadingMore && (
                            <div className="pt-2">
                                <MediaGridSkeleton count={5} />
                            </div>
                        )}
                    </>
                )}

                {/* Load More Button */}
                {galleryHasMore && filteredImages.length > 0 && (
                    <div ref={galleryLoaderRef} className="w-full flex flex-col items-center justify-center gap-2 pt-6 pb-4">
                        {displayTotalCount > filteredImages.length && (
                            <span className="text-[11px] font-mono text-white/40 tabular-nums">
                                Loaded {filteredImages.length} of {displayTotalCount}
                            </span>
                        )}
                        <button
                            type="button"
                            onClick={handleLoadMore}
                            disabled={isLoadingMore}
                            className="clay-cta-button clay-pressable px-8 py-3 rounded-2xl font-display font-bold text-xs sm:text-sm uppercase tracking-widest flex items-center gap-2.5 disabled:opacity-60 cursor-pointer"
                        >
                            {isLoadingMore ? (
                                <>
                                    <SpynoxSpinner size="xs" tone="white" />
                                    <span>Loading More...</span>
                                </>
                            ) : (
                                <span>Load More Media</span>
                            )}
                        </button>
                    </div>
                )}
            </div>

            <FeatureGuideModal
                guide={galleryGuide.guide}
                isOpen={galleryGuide.isOpen}
                onClose={galleryGuide.closeGuide}
            />
        </div>
    );
}
