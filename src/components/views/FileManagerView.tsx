"use client";

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { 
    Folder, FileText, Image as ImageIcon, Video, Music, Archive, 
    FileCode, Package, File as FileIcon, ArrowUp, RefreshCw, 
    Download, Trash2, Edit3, Eye, Search, Grid, List, 
    CheckSquare, Square, Smartphone, HardDrive, DownloadCloud, 
    UploadCloud, X, AlertTriangle, ShieldAlert, Check, Shield,
    FolderPlus, Sparkles, Database, Clock, ChevronRight, FileCheck,
    MessageCircle, Film, Camera, Send, MoreVertical, Copy, Share2,
    Info, ChevronDown, Play, FileImage, ArrowLeft, Home, Plus,
    SlidersHorizontal, Layers, CheckCircle2, CornerDownRight, ExternalLink
} from 'lucide-react';
import { FileRowSkeleton, SpynoxSyncBar } from '@/components/ui/MotionPrimitives';
import { FeatureGuideModal, FeatureGuideTrigger, useFeatureGuide } from '@/components/FeatureGuideModal';

interface FileEntry {
    name: string;
    path: string;
    isDirectory: boolean;
    size: number;
    lastModified: number;
    extension: string;
    mimeType: string;
    isHidden?: boolean;
    canRead?: boolean;
    canWrite?: boolean;
    itemCount?: number;
}

interface ShortcutRoot {
    label: string;
    path: string;
    icon: string;
    exists: boolean;
}

interface FileManagerViewProps {
    socket: any;
    userUuid?: string;
    selectedDeviceId: string | null;
    isOnline: boolean;
    onTriggerOffline?: () => void;
}

const MIME_MAP: Record<string, string> = {
    jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp',
    gif: 'image/gif', bmp: 'image/bmp', svg: 'image/svg+xml', heic: 'image/heic',
    mp4: 'video/mp4', webm: 'video/webm', ogg: 'video/ogg', mov: 'video/quicktime',
    mkv: 'video/x-matroska', avi: 'video/x-msvideo', '3gp': 'video/3gpp',
    mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/mp4', aac: 'audio/aac',
    flac: 'audio/flac', opus: 'audio/ogg; codecs=opus',
    pdf: 'application/pdf', zip: 'application/zip', apk: 'application/vnd.android.package-archive',
    json: 'application/json', txt: 'text/plain; charset=utf-8', csv: 'text/csv; charset=utf-8',
    html: 'text/html; charset=utf-8', xml: 'application/xml',
};

function inferMimeType(fileName: string, fallback = 'application/octet-stream'): string {
    const ext = (fileName || '').split('.').pop()?.toLowerCase() || '';
    return MIME_MAP[ext] || fallback;
}

export default function FileManagerView({
    socket,
    userUuid,
    selectedDeviceId,
    isOnline,
    onTriggerOffline
}: FileManagerViewProps) {
    const [currentPath, setCurrentPath] = useState<string>('/storage/emulated/0');
    const [parentPath, setParentPath] = useState<string>('');
    const [entries, setEntries] = useState<FileEntry[]>([]);
    const [roots, setRoots] = useState<ShortcutRoot[]>([]);
    const fmGuide = useFeatureGuide('file_manager');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [activeFilter, setActiveFilter] = useState<string>('all');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
    const [totalSpace, setTotalSpace] = useState<number>(0);
    const [freeSpace, setFreeSpace] = useState<number>(0);
    const [isAllFilesManager, setIsAllFilesManager] = useState<boolean>(true);
    const [showSearch, setShowSearch] = useState<boolean>(false);
    const [showQuickAccess, setShowQuickAccess] = useState<boolean>(false);

    // Multi-Selection State
    const [selectedPaths, setSelectedPaths] = useState<Set<string>>(new Set());
    const [isSelectMode, setIsSelectMode] = useState<boolean>(false);

    // Modals
    const [showNewFolderModal, setShowNewFolderModal] = useState<boolean>(false);
    const [newFolderName, setNewFolderName] = useState<string>('');
    const [showRenameModal, setShowRenameModal] = useState<boolean>(false);
    const [itemToRename, setItemToRename] = useState<FileEntry | null>(null);
    const [renameValue, setRenameValue] = useState<string>('');
    const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false);
    const [itemsToDelete, setItemsToDelete] = useState<string[]>([]);
    const [activeActionItem, setActiveActionItem] = useState<FileEntry | null>(null);

    // Live Preview State (Image, Video, Audio, Text/Code)
    const [previewItem, setPreviewItem] = useState<{
        entry: FileEntry;
        type: 'image' | 'video' | 'audio' | 'text';
        loading: boolean;
        blobUrl?: string;
        textContent?: string;
        fileSizeStr: string;
        progress: number;
        error?: string;
    } | null>(null);
    const [copiedText, setCopiedText] = useState(false);
    const [isMounted, setIsMounted] = useState(false);
    const previewChunksRef = useRef<Map<string, string[]>>(new Map());
    const previewDownloadIdRef = useRef<string>('');

    useEffect(() => {
        setIsMounted(true);
    }, []);

    // Download Streaming state
    const [activeDownload, setActiveDownload] = useState<{
        downloadId: string;
        fileName: string;
        progress: number;
        receivedChunks: number;
        totalChunks: number;
    } | null>(null);
    const downloadChunksRef = useRef<Map<string, string[]>>(new Map());

    // Upload Streaming state
    const [activeUpload, setActiveUpload] = useState<{
        fileName: string;
        progress: number;
        chunkIndex: number;
        totalChunks: number;
        isUploading: boolean;
    } | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Long press detection for mobile
    const longPressTimer = useRef<NodeJS.Timeout | null>(null);
    const isLongPressActive = useRef<boolean>(false);

    // ─── Socket & Directory Fetching ──────────────────────────────────────────

    const fetchDirectory = (targetPath?: string) => {
        const effectiveUuid = userUuid || (typeof window !== 'undefined' ? (localStorage.getItem('galleryeye_user_uuid') || localStorage.getItem('galleryeye_last_uuid')) : '');
        const effectiveDev = selectedDeviceId || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
        if (!socket || !effectiveUuid || !effectiveDev) return;
        setIsLoading(true);
        const pathToSend = targetPath !== undefined ? targetPath : currentPath;
        socket.emit('fm_list_dir', {
            uuid: effectiveUuid,
            targetDeviceId: effectiveDev,
            path: pathToSend,
            search: searchQuery
        });
    };

    // Isolate state per device, load cached snapshot, and query if online
    useEffect(() => {
        if (!selectedDeviceId) {
            setEntries([]);
            setRoots([]);
            setCurrentPath('/storage/emulated/0');
            setParentPath('');
            return;
        }

        // 1. Immediately reset state and restore this device's cached directory snapshot
        const effectiveUuid = userUuid || (typeof window !== 'undefined' ? (localStorage.getItem('galleryeye_user_uuid') || localStorage.getItem('galleryeye_last_uuid')) : '');
        const cacheKey = `fm_cache_${effectiveUuid}_${selectedDeviceId}`;
        try {
            const cached = localStorage.getItem(cacheKey);
            if (cached) {
                const parsed = JSON.parse(cached);
                setCurrentPath(parsed.currentPath || '/storage/emulated/0');
                setParentPath(parsed.parentPath || '');
                setEntries(parsed.entries || []);
                setRoots(parsed.roots || []);
                setTotalSpace(parsed.totalSpace || 0);
                setFreeSpace(parsed.freeSpace || 0);
                setIsAllFilesManager(parsed.isAllFilesManager ?? true);
            } else {
                setEntries([]);
                setRoots([]);
                setCurrentPath('/storage/emulated/0');
                setParentPath('');
            }
        } catch {
            setEntries([]);
            setRoots([]);
        }

        if (isOnline) {
            fetchDirectory('/storage/emulated/0');
        } else {
            setIsLoading(false);
        }
    }, [selectedDeviceId, isOnline, userUuid]);

    // Handle ESC key to close preview and modals
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                closePreview();
                setActiveActionItem(null);
                setShowNewFolderModal(false);
                setShowRenameModal(false);
                setShowDeleteModal(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    useEffect(() => {
        if (!socket) return;

        const handleDirContents = (data: any) => {
            setIsLoading(false);
            if (data.error) {
                const msg = String(data.error);
                const lower = msg.toLowerCase();
                if (lower.includes('permission') || lower.includes('denied') || lower.includes('eacces') || lower.includes('security')) {
                    setIsAllFilesManager(false);
                }
                alert(`File Manager error: ${msg}`);
                return;
            }

            // Strict Device Isolation: reject directory response if meant for a different device!
            if (data.deviceId && selectedDeviceId) {
                const d1 = String(data.deviceId).trim().toLowerCase();
                const d2 = String(selectedDeviceId).trim().toLowerCase();
                if (d1 !== d2) return;
            }

            const newCurrent = data.currentPath || '/storage/emulated/0';
            const newParent = data.parentPath || '';
            const newEntries = data.entries || [];
            const newRoots = data.roots || [];
            const newTotal = data.totalSpace || 0;
            const newFree = data.freeSpace || 0;
            const newIsAllFiles = data.isAllFilesManager ?? true;

            setCurrentPath(newCurrent);
            setParentPath(newParent);
            setEntries(newEntries);
            setRoots(newRoots);
            setTotalSpace(newTotal);
            setFreeSpace(newFree);
            setIsAllFilesManager(newIsAllFiles);
            setSelectedPaths(new Set());
            setIsSelectMode(false);

            // Persist per-device cache
            if (selectedDeviceId && userUuid) {
                try {
                    localStorage.setItem(`fm_cache_${userUuid}_${selectedDeviceId}`, JSON.stringify({
                        currentPath: newCurrent,
                        parentPath: newParent,
                        entries: newEntries,
                        roots: newRoots,
                        totalSpace: newTotal,
                        freeSpace: newFree,
                        isAllFilesManager: newIsAllFiles
                    }));
                } catch {}
            }
        };

        const handleDownloadChunk = (data: any) => {
            if (!data || !data.downloadId) return;
            const { downloadId, chunkIndex, totalChunks, chunkData, complete, name, error } = data;

            // Check if this chunk belongs to Live Preview
            if (downloadId === previewDownloadIdRef.current) {
                if (error) {
                    setPreviewItem(prev => prev ? { ...prev, loading: false, error: String(error) } : null);
                    previewChunksRef.current.delete(downloadId);
                    return;
                }

                if (!previewChunksRef.current.has(downloadId)) {
                    previewChunksRef.current.set(downloadId, []);
                }
                const pChunks = previewChunksRef.current.get(downloadId)!;
                pChunks[chunkIndex] = chunkData;

                const progress = Math.min(100, Math.round(((chunkIndex + 1) / Math.max(1, totalChunks)) * 100));
                setPreviewItem(prev => prev ? { ...prev, progress } : null);

                if (complete || chunkIndex >= totalChunks - 1) {
                    try {
                        const byteArrays: BlobPart[] = [];
                        for (let i = 0; i < totalChunks; i++) {
                            const b64 = pChunks[i];
                            if (b64) {
                                const byteChars = atob(b64);
                                const byteNums = new Uint8Array(byteChars.length);
                                for (let j = 0; j < byteChars.length; j++) {
                                    byteNums[j] = byteChars.charCodeAt(j);
                                }
                                byteArrays.push(byteNums.buffer as ArrayBuffer);
                            }
                        }
                        if (byteArrays.length === 0) {
                            throw new Error('Empty file data received');
                        }
                        const ext = name.split('.').pop()?.toLowerCase() || '';
                        const isText = ['txt', 'log', 'json', 'xml', 'html', 'css', 'js', 'ts', 'tsx', 'jsx', 'kt', 'java', 'py', 'md', 'cfg', 'ini', 'sh', 'bat', 'yaml', 'yml', 'toml', 'csv', 'env', 'properties', 'sql'].includes(ext);
                        const mimeType = inferMimeType(name, isText ? 'text/plain; charset=utf-8' : 'application/octet-stream');
                        const blob = new Blob(byteArrays, { type: mimeType });

                        if (isText) {
                            blob.text().then(text => {
                                setPreviewItem(prev => prev ? { ...prev, loading: false, textContent: text } : null);
                            });
                        } else {
                            const blobUrl = URL.createObjectURL(blob);
                            setPreviewItem(prev => prev ? { ...prev, loading: false, blobUrl } : null);
                        }
                    } catch (err: any) {
                        console.error('Preview decode failed', err);
                        setPreviewItem(prev => prev ? { ...prev, loading: false, error: err?.message || 'Could not decode file for preview.' } : null);
                    }
                    previewChunksRef.current.delete(downloadId);
                }
                return;
            }

            // Normal file or ZIP download handler
            if (error) {
                alert(`Download error: ${error}`);
                setActiveDownload(null);
                downloadChunksRef.current.delete(downloadId);
                return;
            }

            if (!downloadChunksRef.current.has(downloadId)) {
                downloadChunksRef.current.set(downloadId, []);
            }
            const chunks = downloadChunksRef.current.get(downloadId)!;
            chunks[chunkIndex] = chunkData;

            const progress = Math.min(100, Math.round(((chunkIndex + 1) / totalChunks) * 100));
            setActiveDownload({
                downloadId,
                fileName: name,
                progress,
                receivedChunks: chunkIndex + 1,
                totalChunks
            });

            if (complete || chunkIndex >= totalChunks - 1) {
                try {
                    const byteArrays: BlobPart[] = [];
                    for (let i = 0; i < totalChunks; i++) {
                        const b64 = chunks[i];
                        if (b64) {
                            const byteChars = atob(b64);
                            const byteNums = new Uint8Array(byteChars.length);
                            for (let j = 0; j < byteChars.length; j++) {
                                byteNums[j] = byteChars.charCodeAt(j);
                            }
                            byteArrays.push(byteNums.buffer as ArrayBuffer);
                        }
                    }
                    const blob = new Blob(byteArrays, { type: inferMimeType(name) });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = name;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    setTimeout(() => URL.revokeObjectURL(url), 1000);
                } catch (err: any) {
                    console.error('Download assembly failed', err);
                }
                setTimeout(() => {
                    setActiveDownload(null);
                    downloadChunksRef.current.delete(downloadId);
                }, 1200);
            }
        };

        const handleUploadStatus = (data: any) => {
            if (data.complete) {
                setActiveUpload(null);
                fetchDirectory(currentPath);
            }
        };

        const handleOpStatus = (data: any) => {
            if (data.success) {
                fetchDirectory(currentPath);
            } else if (data.message) {
                alert(`Operation Failed: ${data.message}`);
            }
        };

        const handleDeleteStatus = (data: any) => {
            fetchDirectory(currentPath);
        };

        socket.on('fm_dir_contents', handleDirContents);
        socket.on('fm_download_chunk', handleDownloadChunk);
        socket.on('fm_upload_status', handleUploadStatus);
        socket.on('fm_op_status', handleOpStatus);
        socket.on('fm_delete_status', handleDeleteStatus);

        return () => {
            socket.off('fm_dir_contents', handleDirContents);
            socket.off('fm_download_chunk', handleDownloadChunk);
            socket.off('fm_upload_status', handleUploadStatus);
            socket.off('fm_op_status', handleOpStatus);
            socket.off('fm_delete_status', handleDeleteStatus);
        };
    }, [socket, currentPath, selectedDeviceId, userUuid]);

    // ─── Helpers ──────────────────────────────────────────────────────────────

    const formatBytes = (bytes: number) => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    };

    const formatDate = (ms: number) => {
        if (!ms) return '';
        const d = new Date(ms);
        const now = new Date();
        const diff = now.getTime() - ms;
        if (diff < 86400000) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        if (diff < 604800000) return d.toLocaleDateString([], { weekday: 'short' });
        return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    };

    // Extension & Filter Matching
    const filteredEntries = useMemo(() => {
        return entries.filter(item => {
            if (searchQuery.trim() !== '') {
                if (!item.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
            }
            if (activeFilter === 'all') return true;
            if (activeFilter === 'folders') return item.isDirectory;
            if (activeFilter === 'images') return ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'heic', 'svg'].includes(item.extension.toLowerCase());
            if (activeFilter === 'videos') return ['mp4', 'mkv', 'avi', 'mov', '3gp', 'webm', 'flv'].includes(item.extension.toLowerCase());
            if (activeFilter === 'audio') return ['mp3', 'm4a', 'wav', 'aac', 'ogg', 'flac', 'opus'].includes(item.extension.toLowerCase());
            if (activeFilter === 'docs') return ['pdf', 'doc', 'docx', 'txt', 'rtf', 'xls', 'xlsx', 'ppt', 'pptx', 'csv'].includes(item.extension.toLowerCase());
            if (activeFilter === 'apks') return item.extension.toLowerCase() === 'apk';
            if (activeFilter === 'archives') return ['zip', 'rar', '7z', 'tar', 'gz'].includes(item.extension.toLowerCase());
            return true;
        });
    }, [entries, searchQuery, activeFilter]);

    // Pagination for Large Directories (smooth rendering for 100+ files)
    const PAGE_SIZE = 60;
    const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

    useEffect(() => {
        setVisibleCount(PAGE_SIZE);
    }, [currentPath, searchQuery, activeFilter]);

    const visibleEntries = useMemo(() => {
        return filteredEntries.slice(0, visibleCount);
    }, [filteredEntries, visibleCount]);

    // Clamping: check if user is at Internal Storage root
    const isAtStorageRoot = useMemo(() => {
        if (!currentPath) return true;
        const norm = currentPath.replace(/\/+$/, '');
        return norm === '/storage/emulated/0' || norm === '/storage/emulated' || norm === '/storage' || norm === '';
    }, [currentPath]);

    // Current Folder name
    const currentFolderName = useMemo(() => {
        if (isAtStorageRoot) return 'Internal Storage';
        const parts = currentPath.split('/').filter(Boolean);
        const last = parts[parts.length - 1];
        return last === '0' ? 'Internal Storage' : last || 'Storage';
    }, [currentPath, isAtStorageRoot]);

    // Path Breadcrumbs (strictly relative from Internal Storage down)
    const breadcrumbs = useMemo(() => {
        if (!currentPath || isAtStorageRoot) return [];
        const norm = currentPath.replace(/\/+$/, '');
        const relative = norm.replace(/^\/storage\/emulated\/0\/?/, '');
        if (!relative) return [];

        const parts = relative.split('/').filter(Boolean);
        const crumbs: { label: string; path: string }[] = [];
        let accumulated = '/storage/emulated/0';
        parts.forEach((p) => {
            accumulated += '/' + p;
            crumbs.push({ label: p, path: accumulated });
        });
        return crumbs;
    }, [currentPath, isAtStorageRoot]);

    // ─── Actions ──────────────────────────────────────────────────────────────

    const handleNavigate = (path: string) => {
        if (searchQuery) setSearchQuery('');
        fetchDirectory(path);
    };

    const handleGoUp = () => {
        if (isAtStorageRoot) return; // Clamped! Never go behind Internal Storage
        if (!parentPath || parentPath === '/storage/emulated' || parentPath === '/storage' || parentPath === '/') {
            fetchDirectory('/storage/emulated/0');
            return;
        }
        fetchDirectory(parentPath);
    };

    // Single File Download
    const handleStartDownload = (file: FileEntry) => {
        if (!socket || !userUuid || !selectedDeviceId) return;
        const downloadId = 'dl_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
        setActiveDownload({
            downloadId,
            fileName: file.name,
            progress: 0,
            receivedChunks: 0,
            totalChunks: 1
        });
        socket.emit('fm_download_file', {
            uuid: userUuid,
            targetDeviceId: selectedDeviceId,
            path: file.path,
            downloadId
        });
    };

    // Folder ZIP Download
    const handleFolderDownload = (folder: FileEntry) => {
        if (!socket || !userUuid || !selectedDeviceId || !folder.isDirectory) return;
        const downloadId = 'dl_zip_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
        setActiveDownload({
            downloadId,
            fileName: folder.name + '.zip',
            progress: 0,
            receivedChunks: 0,
            totalChunks: 1
        });
        socket.emit('fm_zip_download', {
            uuid: userUuid,
            targetDeviceId: selectedDeviceId,
            path: folder.path,
            downloadId
        });
    };

    // Multi-select / ZIP Download
    const handleMultiDownload = () => {
        if (!socket || !userUuid || !selectedDeviceId || selectedPaths.size === 0) return;
        const paths = Array.from(selectedPaths);
        
        if (paths.length === 1) {
            const item = entries.find(e => e.path === paths[0]);
            if (item && !item.isDirectory) {
                handleStartDownload(item);
                return;
            }
            if (item && item.isDirectory) {
                handleFolderDownload(item);
                return;
            }
        }
        
        const downloadId = 'dl_multi_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
        setActiveDownload({
            downloadId,
            fileName: 'selected_files.zip',
            progress: 0,
            receivedChunks: 0,
            totalChunks: 1
        });
        socket.emit('fm_zip_download_multi', {
            uuid: userUuid,
            targetDeviceId: selectedDeviceId,
            paths,
            downloadId
        });
    };

    // Upload
    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || !selectedDeviceId) return;
        if (!isOnline) {
            onTriggerOffline?.();
            if (fileInputRef.current) fileInputRef.current.value = '';
            return;
        }
        if (!socket || !userUuid) return;

        const CHUNK_SIZE = 128 * 1024;
        const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
        setActiveUpload({
            fileName: file.name,
            progress: 0,
            chunkIndex: 0,
            totalChunks,
            isUploading: true
        });

        for (let i = 0; i < totalChunks; i++) {
            const start = i * CHUNK_SIZE;
            const end = Math.min(file.size, start + CHUNK_SIZE);
            const blobChunk = file.slice(start, end);
            
            const base64Data = await new Promise<string>((resolve) => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    const result = reader.result as string;
                    const b64 = result.substring(result.indexOf(',') + 1);
                    resolve(b64);
                };
                reader.readAsDataURL(blobChunk);
            });

            socket.emit('fm_upload_chunk', {
                uuid: userUuid,
                targetDeviceId: selectedDeviceId,
                targetPath: currentPath,
                name: file.name,
                chunkIndex: i,
                totalChunks,
                chunkData: base64Data
            });

            const progress = Math.round(((i + 1) / totalChunks) * 100);
            setActiveUpload(prev => prev ? { ...prev, progress, chunkIndex: i + 1 } : null);
            await new Promise(r => setTimeout(r, 40));
        }

        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    // Multi-Select Delete
    const handleDeleteSelected = () => {
        if (selectedPaths.size === 0) return;
        setItemsToDelete(Array.from(selectedPaths));
        setShowDeleteModal(true);
    };

    const handleConfirmDelete = () => {
        if (!selectedDeviceId) return;
        if (!isOnline) {
            onTriggerOffline?.();
            setShowDeleteModal(false);
            return;
        }
        if (!socket || !userUuid || itemsToDelete.length === 0) return;
        socket.emit('fm_delete', {
            uuid: userUuid,
            targetDeviceId: selectedDeviceId,
            paths: itemsToDelete
        });
        setShowDeleteModal(false);
        setItemsToDelete([]);
        setSelectedPaths(new Set());
        setIsSelectMode(false);
    };

    // Create Folder
    const handleCreateFolder = () => {
        if (!selectedDeviceId) return;
        if (!isOnline) {
            onTriggerOffline?.();
            setShowNewFolderModal(false);
            return;
        }
        if (!socket || !userUuid || !newFolderName.trim()) return;
        socket.emit('fm_create_folder', {
            uuid: userUuid,
            targetDeviceId: selectedDeviceId,
            parentPath: currentPath,
            folderName: newFolderName.trim()
        });
        setNewFolderName('');
        setShowNewFolderModal(false);
    };

    // Rename
    const handleConfirmRename = () => {
        if (!selectedDeviceId) return;
        if (!isOnline) {
            onTriggerOffline?.();
            setShowRenameModal(false);
            return;
        }
        if (!socket || !userUuid || !itemToRename || !renameValue.trim()) return;
        socket.emit('fm_rename', {
            uuid: userUuid,
            targetDeviceId: selectedDeviceId,
            oldPath: itemToRename.path,
            newName: renameValue.trim()
        });
        setItemToRename(null);
        setRenameValue('');
        setShowRenameModal(false);
    };

    // Permission Prompt
    const handleRequestAllFilesPermission = () => {
        if (!socket || !userUuid || !selectedDeviceId) return;
        socket.emit('fm_request_permission', {
            uuid: userUuid,
            targetDeviceId: selectedDeviceId
        });
    };

    // ─── Live Preview Handling ────────────────────────────────────────────────

    const canPreview = (item: FileEntry): 'image' | 'video' | 'audio' | 'text' | null => {
        if (item.isDirectory) return null;
        const ext = item.extension.toLowerCase();
        if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'svg'].includes(ext)) return 'image';
        if (['mp4', 'webm', 'ogg', 'mov', 'mkv', '3gp'].includes(ext)) return 'video';
        if (['mp3', 'wav', 'm4a', 'aac', 'flac', 'opus'].includes(ext)) return 'audio';
        if (['txt', 'log', 'json', 'xml', 'html', 'css', 'js', 'ts', 'tsx', 'jsx', 'kt', 'java', 'py', 'md', 'cfg', 'ini', 'sh', 'bat', 'yaml', 'yml', 'toml', 'csv', 'env', 'properties', 'sql'].includes(ext)) return 'text';
        return null;
    };

    const handlePreview = (item: FileEntry) => {
        const previewType = canPreview(item);
        if (!previewType || !socket || !userUuid || !selectedDeviceId) return;

        const downloadId = 'preview_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
        previewDownloadIdRef.current = downloadId;

        setPreviewItem({
            entry: item,
            type: previewType,
            loading: true,
            fileSizeStr: formatBytes(item.size),
            progress: 0
        });

        socket.emit('fm_download_file', {
            uuid: userUuid,
            targetDeviceId: selectedDeviceId,
            path: item.path,
            downloadId
        });
    };

    const closePreview = () => {
        if (previewItem?.blobUrl) {
            URL.revokeObjectURL(previewItem.blobUrl);
        }
        setPreviewItem(null);
        previewDownloadIdRef.current = '';
    };

    // Close preview on Escape key press
    useEffect(() => {
        if (!previewItem) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                closePreview();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [previewItem]);

    // ─── Touch & Selection Logic ──────────────────────────────────────────────

    const toggleSelectPath = (path: string) => {
        const next = new Set(selectedPaths);
        if (next.has(path)) {
            next.delete(path);
        } else {
            next.add(path);
        }
        setSelectedPaths(next);
        if (next.size === 0) {
            setIsSelectMode(false);
        }
    };

    const handleItemClick = (item: FileEntry) => {
        if (isLongPressActive.current) {
            isLongPressActive.current = false;
            return;
        }

        if (isSelectMode) {
            toggleSelectPath(item.path);
            return;
        }

        if (item.isDirectory) {
            handleNavigate(item.path);
        } else if (canPreview(item)) {
            handlePreview(item);
        } else {
            // Open action sheet
            setActiveActionItem(item);
        }
    };

    const handleTouchStart = (item: FileEntry) => {
        isLongPressActive.current = false;
        longPressTimer.current = setTimeout(() => {
            isLongPressActive.current = true;
            setIsSelectMode(true);
            toggleSelectPath(item.path);
            if (navigator.vibrate) navigator.vibrate(40);
        }, 950);
    };

    const handleTouchEnd = () => {
        if (longPressTimer.current) {
            clearTimeout(longPressTimer.current);
            longPressTimer.current = null;
        }
    };

    // ─── Icons ────────────────────────────────────────────────────────────────

    const getFileIcon = (item: FileEntry, size = 20) => {
        if (item.isDirectory) return <Folder className="text-amber-400 fill-amber-400/25" style={{ width: size, height: size }} />;
        const ext = item.extension.toLowerCase();
        if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'svg'].includes(ext)) return <ImageIcon className="text-emerald-400" style={{ width: size, height: size }} />;
        if (['mp4', 'mkv', 'avi', 'mov', '3gp', 'webm'].includes(ext)) return <Video className="text-cyan-400" style={{ width: size, height: size }} />;
        if (['mp3', 'm4a', 'wav', 'aac', 'ogg', 'flac'].includes(ext)) return <Music className="text-purple-400" style={{ width: size, height: size }} />;
        if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) return <Archive className="text-orange-400" style={{ width: size, height: size }} />;
        if (['apk'].includes(ext)) return <Package className="text-lime-400" style={{ width: size, height: size }} />;
        if (['json', 'js', 'ts', 'html', 'css', 'kt', 'java', 'xml', 'py'].includes(ext)) return <FileCode className="text-sky-400" style={{ width: size, height: size }} />;
        if (['pdf', 'doc', 'docx', 'txt', 'rtf'].includes(ext)) return <FileText className="text-blue-400" style={{ width: size, height: size }} />;
        return <FileIcon className="text-zinc-400" style={{ width: size, height: size }} />;
    };

    const getShortcutIcon = (iconName: string, size = 15) => {
        const s = { width: size, height: size };
        switch (iconName) {
            case 'camera': return <Camera className="text-emerald-400 shrink-0" style={s} />;
            case 'download': return <Download className="text-blue-400 shrink-0" style={s} />;
            case 'image': return <ImageIcon className="text-teal-400 shrink-0" style={s} />;
            case 'file-text': return <FileText className="text-indigo-400 shrink-0" style={s} />;
            case 'music': return <Music className="text-purple-400 shrink-0" style={s} />;
            case 'film': return <Film className="text-cyan-400 shrink-0" style={s} />;
            case 'message-circle': return <MessageCircle className="text-green-400 shrink-0" style={s} />;
            case 'send': return <Send className="text-sky-400 shrink-0" style={s} />;
            case 'hard-drive': return <HardDrive className="text-amber-400 shrink-0" style={s} />;
            default: return <Smartphone className="text-orange-400 shrink-0" style={s} />;
        }
    };

    const usedSpace = totalSpace > 0 ? totalSpace - freeSpace : 0;
    const usedPercentage = totalSpace > 0 ? Math.round((usedSpace / totalSpace) * 100) : 0;

    return (
        <div className="w-full max-w-7xl mx-auto flex flex-col h-full select-none pb-24 sm:pb-8 animate-in fade-in duration-200">
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                className="hidden"
            />
            
            {/* ── TOP MOBILE-FIRST OBSIDIAN HEADER ── */}
            <div className="bg-[#09090b]/92 backdrop-blur-xl sticky top-0 z-30 border-b border-zinc-800/80 shadow-[0_8px_30px_rgba(0,0,0,0.45)] rounded-t-2xl sm:rounded-2xl sm:mb-3 sm:border">
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between px-3 sm:px-4 py-2.5 sm:py-3 gap-2.5">
                    <div className="flex items-center justify-between gap-2 min-w-0 flex-1">
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            {!isAtStorageRoot ? (
                                <button 
                                    onClick={handleGoUp}
                                    className="w-9 h-9 rounded-xl flex items-center justify-center bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 active:scale-95 text-zinc-200 hover:text-white transition-all shrink-0 cursor-pointer"
                                    title="Go Back"
                                >
                                    <ArrowLeft size={17} />
                                </button>
                            ) : (
                                <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-orange-500/12 border border-orange-500/25 text-orange-400 shrink-0">
                                    <Folder size={18} className="fill-orange-400/20" />
                                </div>
                            )}

                            <div className="min-w-0 flex-1">
                                <h2 className="font-display text-sm sm:text-[15px] font-semibold text-zinc-100 truncate tracking-tight flex items-center gap-1.5">
                                    <span className="truncate">{currentFolderName}</span>
                                    {entries.length > 0 && (
                                        <span className="px-1.5 py-0.5 rounded-md bg-zinc-800/90 text-[10px] font-mono text-zinc-400 font-medium shrink-0">
                                            {filteredEntries.length}
                                        </span>
                                    )}
                                </h2>
                                <div className="text-[10px] text-zinc-500 font-mono truncate">
                                    {currentPath.replace('/storage/emulated/0', 'Internal Storage')}
                                </div>
                            </div>
                        </div>

                        <div className="flex sm:hidden items-center gap-1.5 shrink-0">
                            <FeatureGuideTrigger
                                onClick={fmGuide.openGuide}
                                title="Watch File Manager Guide"
                                compact
                                iconOnlyOnMobile
                                className="w-9 h-9 justify-center px-0"
                            />
                            <button
                                onClick={() => setShowSearch(!showSearch)}
                                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer border ${
                                    showSearch || searchQuery ? 'bg-orange-500/15 text-orange-300 border-orange-500/35' : 'text-zinc-400 hover:text-zinc-100 bg-zinc-900 border-zinc-800'
                                }`}
                                title="Search"
                            >
                                <Search size={15} />
                            </button>
                            <button
                                onClick={() => {
                                    if (isOnline) fetchDirectory(currentPath);
                                }}
                                disabled={isLoading || !isOnline}
                                className={`w-9 h-9 rounded-xl flex items-center justify-center text-zinc-400 hover:text-zinc-100 bg-zinc-900 border border-zinc-800 transition-all cursor-pointer ${
                                    isLoading ? 'animate-spin text-orange-400' : !isOnline ? 'opacity-40 cursor-not-allowed' : ''
                                }`}
                                title={isOnline ? "Refresh" : "Device offline"}
                            >
                                <RefreshCw size={15} />
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-1.5 shrink-0">
                        <div className="flex items-center gap-1.5 flex-1 sm:flex-initial">
                            <button
                                onClick={() => {
                                    if (!isOnline) {
                                        alert('Device is currently offline. Creating folders requires an active connection.');
                                        return;
                                    }
                                    setShowNewFolderModal(true);
                                }}
                                className={`flex-1 sm:flex-initial h-9 px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold transition-all cursor-pointer shrink-0 border ${
                                    isOnline 
                                        ? 'bg-zinc-900 hover:bg-zinc-800 border-zinc-700/80 text-zinc-200' 
                                        : 'bg-zinc-900/50 text-zinc-600 border-zinc-800/60'
                                }`}
                                title={isOnline ? "New Folder" : "Device offline"}
                            >
                                <FolderPlus size={14} className={isOnline ? 'text-orange-400' : ''} />
                                <span className="text-[11px]">New Folder</span>
                            </button>

                            <button
                                onClick={() => {
                                    if (!isOnline) {
                                        alert('Device is currently offline. File upload requires an active connection.');
                                        return;
                                    }
                                    fileInputRef.current?.click();
                                }}
                                className={`flex-1 sm:flex-initial h-9 px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                                    isOnline 
                                        ? 'bg-orange-500 hover:bg-orange-400 text-zinc-950 shadow-[0_0_16px_rgba(249,115,22,0.22)] active:scale-[0.98]' 
                                        : 'bg-zinc-900/50 text-zinc-600 border border-zinc-800/60'
                                }`}
                                title={isOnline ? "Upload File" : "Device offline"}
                            >
                                <UploadCloud size={14} />
                                <span className="text-[11px]">Upload</span>
                            </button>
                        </div>

                        <div className="flex items-center gap-1 shrink-0 pl-0.5">
                            <FeatureGuideTrigger
                                onClick={fmGuide.openGuide}
                                title="Watch File Manager Guide"
                                className="hidden sm:inline-flex h-9 px-2.5 mr-0.5"
                            />
                            <button
                                onClick={() => setShowSearch(!showSearch)}
                                className={`hidden sm:flex w-9 h-9 rounded-xl items-center justify-center transition-all cursor-pointer border ${
                                    showSearch || searchQuery ? 'bg-orange-500/15 text-orange-300 border-orange-500/35' : 'text-zinc-400 hover:text-zinc-100 border-transparent hover:bg-zinc-900'
                                }`}
                                title="Search"
                            >
                                <Search size={15} />
                            </button>

                            <button
                                onClick={() => {
                                    setIsSelectMode(!isSelectMode);
                                    if (isSelectMode) setSelectedPaths(new Set());
                                }}
                                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer border ${
                                    isSelectMode ? 'bg-orange-500/20 text-orange-300 border-orange-500/40' : 'text-zinc-400 hover:text-zinc-100 bg-zinc-900 sm:bg-transparent border-zinc-800 sm:border-transparent hover:bg-zinc-900'
                                }`}
                                title="Multi-select"
                            >
                                <CheckSquare size={15} />
                            </button>

                            <button
                                onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
                                className="w-9 h-9 rounded-xl flex items-center justify-center text-zinc-400 hover:text-zinc-100 bg-zinc-900 sm:bg-transparent border border-zinc-800 sm:border-transparent hover:bg-zinc-900 transition-all cursor-pointer"
                                title="Toggle Grid/List"
                            >
                                {viewMode === 'grid' ? <List size={15} /> : <Grid size={15} />}
                            </button>

                            <button
                                onClick={() => {
                                    if (isOnline) fetchDirectory(currentPath);
                                }}
                                disabled={isLoading || !isOnline}
                                className={`hidden sm:flex w-9 h-9 rounded-xl items-center justify-center text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 transition-all cursor-pointer ${
                                    isLoading ? 'animate-spin text-orange-400' : !isOnline ? 'opacity-40 cursor-not-allowed' : ''
                                }`}
                                title={isOnline ? "Refresh" : "Device offline"}
                            >
                                <RefreshCw size={15} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Offline Device Notice Banner */}
                {!isOnline && (
                    <div className="mx-3 sm:mx-4 mb-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-between gap-2 text-[11px] font-mono text-amber-300 animate-in fade-in">
                        <div className="flex items-center gap-2 min-w-0">
                            <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                            <span className="truncate">Device Offline — Displaying cached directory snapshot</span>
                        </div>
                        {entries.length > 0 && (
                            <span className="text-white/40 shrink-0 text-[10px]">{entries.length} items saved</span>
                        )}
                    </div>
                )}

                {/* Search Bar Input (Expandable) */}
                {showSearch && (
                    <div className="px-3 sm:px-4 pb-2.5 animate-in slide-in-from-top-1 duration-150">
                        <div className="relative flex items-center">
                            <Search className="w-4 h-4 text-white/40 absolute left-3 pointer-events-none" />
                            <input
                                type="text"
                                placeholder="Search files and folders..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                autoFocus
                                className="w-full bg-[#16181e] border border-white/[0.1] rounded-xl pl-9 pr-9 py-2 text-xs text-white placeholder-white/30 focus:outline-none focus:border-amber-500/50"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-2.5 text-white/40 hover:text-white p-1"
                                >
                                    <X size={14} />
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {/* Horizontal Scrollable Breadcrumbs Navigation */}
                <div className="flex items-center gap-1.5 px-3 sm:px-4 pb-2 overflow-x-auto scrollbar-none text-[11px] font-medium">
                    <button
                        onClick={() => handleNavigate('/storage/emulated/0')}
                        className="text-white/40 hover:text-white flex items-center gap-1 shrink-0 px-2 py-0.5 rounded-md hover:bg-white/[0.05]"
                    >
                        <Home size={12} />
                        <span>Storage</span>
                    </button>

                    {breadcrumbs.slice(3).map((crumb, idx, arr) => (
                        <React.Fragment key={crumb.path}>
                            <ChevronRight size={11} className="text-white/20 shrink-0" />
                            <button
                                onClick={() => handleNavigate(crumb.path)}
                                className={`shrink-0 px-2 py-0.5 rounded-md transition-colors truncate max-w-[120px] ${
                                    idx === arr.length - 1 
                                        ? 'text-amber-400 font-bold bg-amber-500/10' 
                                        : 'text-white/50 hover:text-white hover:bg-white/[0.05]'
                                }`}
                            >
                                {crumb.label}
                            </button>
                        </React.Fragment>
                    ))}
                </div>

                {/* Filter Tabs / Quick Categories */}
                <div className="flex items-center gap-1.5 px-3 sm:px-4 pb-2.5 overflow-x-auto scrollbar-none border-t border-zinc-800/70 pt-2">
                    {[
                        { id: 'all', label: 'All Files' },
                        { id: 'folders', label: 'Folders' },
                        { id: 'images', label: 'Images' },
                        { id: 'videos', label: 'Videos' },
                        { id: 'audio', label: 'Audio' },
                        { id: 'docs', label: 'Documents' },
                        { id: 'apks', label: 'APKs' },
                        { id: 'archives', label: 'Archives' }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveFilter(tab.id)}
                            className={`px-3 py-1 rounded-full text-[11px] font-semibold tracking-tight shrink-0 transition-all cursor-pointer border ${
                                activeFilter === tab.id
                                    ? 'bg-orange-500 border-orange-500 text-zinc-950 shadow-[0_0_12px_rgba(249,115,22,0.28)]'
                                    : 'bg-zinc-900/90 border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:border-zinc-700'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* ── ALL FILES PERMISSION WARNING BANNER ── */}
            {!isAllFilesManager && (
                <div className="mx-3 sm:mx-4 mt-3 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-3 shadow-md animate-in fade-in">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0">
                            <ShieldAlert size={18} />
                        </div>
                        <div className="min-w-0">
                            <div className="text-xs font-bold text-amber-200">Limited Storage Access</div>
                            <div className="text-[10px] text-white/50 truncate">Enable "All Files Access" on device for full control</div>
                        </div>
                    </div>
                    <button
                        onClick={handleRequestAllFilesPermission}
                        className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-black font-bold text-xs shrink-0 cursor-pointer shadow-sm active:scale-95 transition-all"
                    >
                        Grant
                    </button>
                </div>
            )}

            {/* ── QUICK ACCESS ROOT SHORTCUTS (Collapsible) ── */}
            {roots.length > 0 && (
                <div className="px-3 sm:px-4 mt-3">
                    <button 
                        onClick={() => setShowQuickAccess(!showQuickAccess)}
                        className="flex items-center justify-between w-full py-1 text-[11px] font-bold text-white/40 uppercase tracking-wider cursor-pointer hover:text-white/60"
                    >
                        <span className="flex items-center gap-1.5">
                            <SlidersHorizontal size={12} />
                            <span>Quick Folders</span>
                        </span>
                        <ChevronDown size={14} className={`transition-transform duration-200 ${showQuickAccess ? 'rotate-180 text-amber-400' : ''}`} />
                    </button>

                    {showQuickAccess && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 animate-in fade-in slide-in-from-top-2 duration-150">
                            {roots.filter(r => r.exists).map((r, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handleNavigate(r.path)}
                                    className={`p-2.5 rounded-xl flex items-center gap-2.5 text-left transition-all cursor-pointer ${
                                        currentPath === r.path
                                            ? 'bg-amber-500/20 border border-amber-500/50 shadow-sm'
                                            : 'bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06]'
                                    }`}
                                >
                                    <div className="w-7 h-7 rounded-lg bg-black/40 flex items-center justify-center shrink-0">
                                        {getShortcutIcon(r.icon, 14)}
                                    </div>
                                    <span className="text-xs font-medium text-white/80 truncate">{r.label}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* ── STORAGE GAUGE ── */}
            {totalSpace > 0 && (
                <div className="px-3 sm:px-4 mt-2.5">
                    <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.05] flex items-center gap-3">
                        <HardDrive size={14} className="text-white/30 shrink-0" />
                        <div className="flex-1 h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                            <div 
                                className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full transition-all duration-300"
                                style={{ width: `${usedPercentage}%` }}
                            />
                        </div>
                        <div className="text-[10px] font-mono text-white/40 shrink-0">
                            {formatBytes(freeSpace)} free / {formatBytes(totalSpace)}
                        </div>
                    </div>
                </div>
            )}

            {/* ── TRANSFER STATUS BANNER (Downloads / Uploads) ── */}
            {(activeDownload || activeUpload) && (
                <div className="mx-3 sm:mx-4 mt-3 p-3 rounded-2xl bg-[#13151b] border border-white/[0.08] shadow-lg space-y-2 animate-in fade-in">
                    {activeDownload && (
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs">
                                <span className="font-bold text-white/90 flex items-center gap-2 truncate">
                                    <DownloadCloud size={14} className="text-amber-400 animate-bounce shrink-0" />
                                    <span className="truncate">{activeDownload.fileName}</span>
                                </span>
                                <span className="font-mono text-amber-400 font-bold ml-2 shrink-0">{activeDownload.progress}%</span>
                            </div>
                            <div className="w-full h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-amber-500 rounded-full transition-all duration-150"
                                    style={{ width: `${activeDownload.progress}%` }}
                                />
                            </div>
                        </div>
                    )}

                    {activeUpload && (
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs">
                                <span className="font-bold text-white/90 flex items-center gap-2 truncate">
                                    <UploadCloud size={14} className="text-emerald-400 animate-pulse shrink-0" />
                                    <span className="truncate">{activeUpload.fileName}</span>
                                </span>
                                <span className="font-mono text-emerald-400 font-bold ml-2 shrink-0">{activeUpload.progress}%</span>
                            </div>
                            <div className="w-full h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-emerald-500 rounded-full transition-all duration-150"
                                    style={{ width: `${activeUpload.progress}%` }}
                                />
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* ── MULTI-SELECT FLOATING ACTION BAR ── */}
            {isSelectMode && (
                <div className="sticky top-[108px] z-20 mx-3 sm:mx-4 mt-3 p-2.5 rounded-2xl bg-amber-500/15 border border-amber-500/40 backdrop-blur-md flex items-center justify-between gap-2 shadow-lg animate-in slide-in-from-top-2 duration-150">
                    <div className="flex items-center gap-2 min-w-0">
                        <button
                            onClick={() => {
                                setIsSelectMode(false);
                                setSelectedPaths(new Set());
                            }}
                            className="w-8 h-8 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] text-white flex items-center justify-center cursor-pointer shrink-0"
                        >
                            <X size={16} />
                        </button>
                        <span className="text-xs font-black text-amber-200 truncate">
                            {selectedPaths.size} selected
                        </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                        <button
                            onClick={() => {
                                if (selectedPaths.size === filteredEntries.length) {
                                    setSelectedPaths(new Set());
                                } else {
                                    setSelectedPaths(new Set(filteredEntries.map(e => e.path)));
                                }
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] text-[11px] font-bold text-white cursor-pointer"
                        >
                            {selectedPaths.size === filteredEntries.length ? 'Deselect' : 'Select All'}
                        </button>

                        {selectedPaths.size > 0 && (
                            <>
                                <button
                                    onClick={handleMultiDownload}
                                    className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-black font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
                                    title="Download selected"
                                >
                                    <Download size={14} />
                                    <span>ZIP</span>
                                </button>
                                <button
                                    onClick={handleDeleteSelected}
                                    className="px-3 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
                                    title="Delete selected"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* ── FILE / FOLDER BROWSER CONTENT ── */}
            <div className="flex-1 mt-3 px-2 sm:px-0">
                {isLoading ? (
                    <div className="space-y-2.5">
                        <SpynoxSyncBar />
                        <FileRowSkeleton viewMode={viewMode} count={8} />
                    </div>
                ) : filteredEntries.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-24 gap-3 text-center rounded-2xl bg-[#111114] border border-zinc-800/80">
                        <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-600">
                            <Folder size={28} />
                        </div>
                        <div className="text-sm font-semibold text-zinc-300">Folder is empty</div>
                        <div className="text-xs text-zinc-500">Upload a file or create a folder to begin</div>
                    </div>
                ) : viewMode === 'list' ? (
                    /* ── Mobile-Optimized List View ── */
                    <div className="divide-y divide-zinc-800/70 bg-[#111114] border border-zinc-800/80 rounded-2xl overflow-hidden">
                        {visibleEntries.map((item) => {
                            const isSelected = selectedPaths.has(item.path);
                            const previewType = canPreview(item);

                            return (
                                <div
                                    key={item.path}
                                    onClick={() => handleItemClick(item)}
                                    onTouchStart={() => handleTouchStart(item)}
                                    onTouchMove={handleTouchEnd}
                                    onTouchEnd={handleTouchEnd}
                                    onTouchCancel={handleTouchEnd}
                                    className={`flex items-center gap-3 px-3.5 py-3 transition-colors cursor-pointer active:bg-zinc-800/80 ${
                                        isSelected 
                                            ? 'bg-orange-500/12' 
                                            : 'hover:bg-[#18181b]'
                                    }`}
                                >
                                    {/* Selection or Icon */}
                                    {isSelectMode ? (
                                        <div className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all ${
                                            isSelected 
                                                ? 'bg-amber-500 border-amber-500 text-black' 
                                                : 'border-white/30 bg-black/20'
                                        }`}>
                                            {isSelected && <Check size={12} strokeWidth={3} />}
                                        </div>
                                    ) : (
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                            item.isDirectory ? 'bg-amber-500/10' : 'bg-white/[0.04]'
                                        }`}>
                                            {getFileIcon(item, 20)}
                                        </div>
                                    )}

                                    {/* Name & Details */}
                                    <div className="flex-1 min-w-0">
                                        <div className="text-xs sm:text-sm font-semibold text-white truncate">
                                            {item.name}
                                        </div>
                                        <div className="flex items-center gap-2 mt-0.5 text-[11px] text-white/35 font-mono">
                                            <span>
                                                {item.isDirectory 
                                                    ? `${item.itemCount || 0} items` 
                                                    : formatBytes(item.size)}
                                            </span>
                                            {item.lastModified > 0 && (
                                                <>
                                                    <span>•</span>
                                                    <span>{formatDate(item.lastModified)}</span>
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    {/* Preview badge if media */}
                                    {!isSelectMode && previewType && (
                                        <span className="hidden sm:inline-flex px-2 py-0.5 rounded-md bg-white/[0.05] text-[10px] text-white/40 font-mono">
                                            {previewType}
                                        </span>
                                    )}

                                    {/* Quick 3-Dots Action Button */}
                                    {!isSelectMode && (
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setActiveActionItem(item);
                                            }}
                                            className="w-8 h-8 rounded-lg flex items-center justify-center text-white/30 hover:text-white hover:bg-white/[0.08] shrink-0 cursor-pointer"
                                            title="Actions"
                                        >
                                            <MoreVertical size={16} />
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    /* ── Mobile-Optimized Grid View ── */
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2.5 sm:gap-3">
                        {visibleEntries.map((item) => {
                            const isSelected = selectedPaths.has(item.path);
                            return (
                                <div
                                    key={item.path}
                                    onClick={() => handleItemClick(item)}
                                    onTouchStart={() => handleTouchStart(item)}
                                    onTouchMove={handleTouchEnd}
                                    onTouchEnd={handleTouchEnd}
                                    onTouchCancel={handleTouchEnd}
                                    className={`relative p-3 rounded-2xl flex flex-col items-center text-center gap-2 transition-all cursor-pointer active:scale-[0.97] border ${
                                        isSelected 
                                            ? 'bg-orange-500/12 border-orange-500/45 shadow-[0_0_18px_rgba(249,115,22,0.12)]' 
                                            : 'bg-[#111114] hover:bg-[#18181b] border-zinc-800/80 hover:border-zinc-700/90'
                                    }`}
                                >
                                    {isSelectMode && (
                                        <div className={`absolute top-2 right-2 w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                                            isSelected ? 'bg-amber-500 border-amber-500 text-black' : 'border-white/30 bg-black/40'
                                        }`}>
                                            {isSelected && <Check size={10} strokeWidth={3} />}
                                        </div>
                                    )}

                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mt-1 ${
                                        item.isDirectory ? 'bg-amber-500/10' : 'bg-white/[0.04]'
                                    }`}>
                                        {getFileIcon(item, 26)}
                                    </div>

                                    <div className="w-full">
                                        <div className="text-xs font-semibold text-white truncate leading-tight">
                                            {item.name}
                                        </div>
                                        <div className="text-[10px] text-white/35 font-mono mt-0.5">
                                            {item.isDirectory ? `${item.itemCount || 0} items` : formatBytes(item.size)}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* ── Pagination / Load More Bar ── */}
                {filteredEntries.length > visibleCount && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 pb-2 px-3 bg-[#111318]/40 border border-white/[0.05] rounded-2xl mt-3">
                        <span className="text-xs text-white/50 font-mono">
                            Showing <strong className="text-amber-400">{visibleEntries.length}</strong> of <strong className="text-white">{filteredEntries.length}</strong> items
                        </span>
                        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                            <button
                                type="button"
                                onClick={() => setVisibleCount(prev => Math.min(prev + PAGE_SIZE, filteredEntries.length))}
                                className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/40 text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-sm"
                            >
                                <ChevronDown size={14} />
                                Load More (+{Math.min(PAGE_SIZE, filteredEntries.length - visibleCount)})
                            </button>
                            <button
                                type="button"
                                onClick={() => setVisibleCount(filteredEntries.length)}
                                className="px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-white/70 hover:text-white border border-white/10 text-xs font-mono transition-all cursor-pointer active:scale-95"
                            >
                                Show All
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Floating FABs removed to prevent overlap with bottom-right assistant; Upload & New Folder remain pinned in header toolbar. */}

            {/* ── ACTION SHEET / CONTEXT MENU (Portaled Mobile Bottom Sheet) ── */}
            {isMounted && activeActionItem && createPortal(
                <div 
                    className="fixed inset-0 z-[9990] flex items-end sm:items-center justify-center p-0 sm:p-4"
                    onClick={() => setActiveActionItem(null)}
                >
                    <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
                    
                    <div 
                        className="relative bg-[#111114] border border-zinc-800 rounded-t-3xl sm:rounded-2xl w-full sm:max-w-sm p-1.5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pb-2.5 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="w-10 h-1 rounded-full bg-zinc-700 mx-auto mt-1.5 mb-1 sm:hidden" />
                        {/* Header preview */}
                        <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-800/80">
                            <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0">
                                {getFileIcon(activeActionItem, 20)}
                            </div>
                            <div className="min-w-0 flex-1">
                                <div className="text-sm font-semibold text-zinc-100 truncate">
                                    {activeActionItem.name}
                                </div>
                                <div className="text-[11px] text-zinc-500 font-mono">
                                    {activeActionItem.isDirectory ? `${activeActionItem.itemCount || 0} items` : formatBytes(activeActionItem.size)}
                                    {activeActionItem.lastModified > 0 && ` • ${formatDate(activeActionItem.lastModified)}`}
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setActiveActionItem(null)}
                                className="w-8 h-8 rounded-lg flex items-center justify-center bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white cursor-pointer shrink-0"
                                aria-label="Close menu"
                            >
                                <X size={15} />
                            </button>
                        </div>

                        {/* Menu Options */}
                        <div className="py-1">
                            {canPreview(activeActionItem) && (
                                <button
                                    onClick={() => {
                                        handlePreview(activeActionItem);
                                        setActiveActionItem(null);
                                    }}
                                    className="w-full flex items-center gap-3.5 px-4 py-3 text-left hover:bg-zinc-800/70 active:bg-zinc-800 text-xs font-semibold text-zinc-100 rounded-xl cursor-pointer"
                                >
                                    <Eye size={17} className="text-cyan-400 shrink-0" />
                                    <span>Live Preview</span>
                                </button>
                            )}

                            <button
                                onClick={() => {
                                    if (activeActionItem.isDirectory) {
                                        handleFolderDownload(activeActionItem);
                                    } else {
                                        handleStartDownload(activeActionItem);
                                    }
                                    setActiveActionItem(null);
                                }}
                                className="w-full flex items-center gap-3.5 px-4 py-3 text-left hover:bg-zinc-800/70 active:bg-zinc-800 text-xs font-semibold text-zinc-100 rounded-xl cursor-pointer"
                            >
                                <Download size={17} className="text-orange-400 shrink-0" />
                                <span>{activeActionItem.isDirectory ? 'Download as ZIP' : 'Download File'}</span>
                            </button>

                            <button
                                onClick={() => {
                                    setItemToRename(activeActionItem);
                                    setRenameValue(activeActionItem.name);
                                    setShowRenameModal(true);
                                    setActiveActionItem(null);
                                }}
                                className="w-full flex items-center gap-3.5 px-4 py-3 text-left hover:bg-zinc-800/70 active:bg-zinc-800 text-xs font-semibold text-zinc-100 rounded-xl cursor-pointer"
                            >
                                <Edit3 size={17} className="text-zinc-400 shrink-0" />
                                <span>Rename</span>
                            </button>

                            <button
                                onClick={() => {
                                    setIsSelectMode(true);
                                    setSelectedPaths(new Set([activeActionItem.path]));
                                    setActiveActionItem(null);
                                }}
                                className="w-full flex items-center gap-3.5 px-4 py-3 text-left hover:bg-zinc-800/70 active:bg-zinc-800 text-xs font-semibold text-zinc-100 rounded-xl cursor-pointer"
                            >
                                <CheckSquare size={17} className="text-zinc-400 shrink-0" />
                                <span>Select</span>
                            </button>

                            <button
                                onClick={() => {
                                    setItemsToDelete([activeActionItem.path]);
                                    setShowDeleteModal(true);
                                    setActiveActionItem(null);
                                }}
                                className="w-full flex items-center gap-3.5 px-4 py-3 text-left hover:bg-rose-500/12 active:bg-rose-500/20 text-xs font-semibold text-rose-400 rounded-xl cursor-pointer"
                            >
                                <Trash2 size={17} className="text-rose-400 shrink-0" />
                                <span>Delete</span>
                            </button>
                        </div>

                        {/* Dismiss */}
                        <div className="px-2 pt-1">
                            <button
                                onClick={() => setActiveActionItem(null)}
                                className="w-full py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-semibold text-zinc-400 hover:text-zinc-100 cursor-pointer"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {/* ── LIVE PREVIEW MODAL (Portaled — Pinned Close Button on Mobile & Desktop) ── */}
            {isMounted && previewItem && createPortal(
                <div 
                    className="fixed inset-0 z-[10000] h-[100dvh] w-screen bg-[#050507]/96 backdrop-blur-md flex flex-col select-none"
                    onClick={closePreview}
                >
                    {/* Always-Visible Pinned Top Header */}
                    <div 
                        className="flex items-center justify-between gap-2 px-3 sm:px-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 bg-[#09090b] border-b border-zinc-800/90 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <div className="w-9 h-9 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0">
                                {getFileIcon(previewItem.entry, 18)}
                            </div>
                            <div className="min-w-0 flex-1">
                                <div className="text-xs sm:text-sm font-semibold text-zinc-100 truncate">
                                    {previewItem.entry.name}
                                </div>
                                <div className="text-[10px] text-zinc-500 font-mono">
                                    {previewItem.fileSizeStr} • {previewItem.type.toUpperCase()}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                            <button
                                type="button"
                                onClick={() => handleStartDownload(previewItem.entry)}
                                className="h-9 px-3 sm:px-3.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-zinc-950 font-semibold text-xs flex items-center gap-1.5 cursor-pointer shrink-0 active:scale-95 transition-all"
                                title="Download file"
                            >
                                <Download size={14} />
                                <span className="hidden sm:inline">Download</span>
                            </button>

                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    closePreview();
                                }}
                                className="h-9 px-3 rounded-xl bg-zinc-800 hover:bg-rose-600 text-zinc-100 hover:text-white border border-zinc-700 hover:border-rose-500 font-semibold text-xs flex items-center gap-1.5 cursor-pointer shrink-0 active:scale-95 transition-all"
                                title="Close Preview (Esc)"
                                aria-label="Close Preview"
                            >
                                <X size={16} strokeWidth={2.5} />
                                <span>Close</span>
                            </button>
                        </div>
                    </div>

                    {/* Preview Viewport */}
                    <div 
                        className="flex-1 min-h-0 flex items-center justify-center p-3 sm:p-6 pb-[max(1rem,env(safe-area-inset-bottom))] overflow-auto"
                        onClick={(e) => {
                            if (e.target === e.currentTarget) closePreview();
                        }}
                    >
                        {previewItem.loading ? (
                            <div className="flex flex-col items-center gap-3.5 bg-[#111114] border border-zinc-800 rounded-2xl px-8 py-7" onClick={(e) => e.stopPropagation()}>
                                <RefreshCw className="w-8 h-8 text-orange-400 animate-spin" />
                                <div className="text-xs text-zinc-300 font-mono">
                                    Loading preview... {previewItem.progress}%
                                </div>
                                <div className="w-48 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-orange-500 rounded-full transition-all duration-150"
                                        style={{ width: `${previewItem.progress}%` }}
                                    />
                                </div>
                            </div>
                        ) : previewItem.error ? (
                            <div className="flex flex-col items-center gap-4 bg-[#111114] border border-zinc-800 rounded-2xl p-6 max-w-sm w-full text-center" onClick={(e) => e.stopPropagation()}>
                                <div className="w-12 h-12 rounded-2xl bg-rose-500/12 border border-rose-500/25 flex items-center justify-center text-rose-400">
                                    <AlertTriangle size={22} />
                                </div>
                                <div className="space-y-1">
                                    <h4 className="text-sm font-semibold text-zinc-100">Preview Unavailable</h4>
                                    <p className="text-xs text-zinc-400 break-words">{previewItem.error}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => handleStartDownload(previewItem.entry)}
                                    className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-zinc-950 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                    <Download size={14} />
                                    <span>Download File</span>
                                </button>
                            </div>
                        ) : previewItem.type === 'image' && previewItem.blobUrl ? (
                            <div className="relative max-w-full max-h-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
                                <img
                                    src={previewItem.blobUrl}
                                    alt={previewItem.entry.name}
                                    onError={() => setPreviewItem(prev => prev ? { ...prev, error: 'Image format is not supported by this browser. Download to view.' } : null)}
                                    className="max-w-full max-h-[calc(100dvh-6.5rem)] object-contain rounded-xl shadow-2xl border border-zinc-800/60"
                                />
                            </div>
                        ) : previewItem.type === 'video' && previewItem.blobUrl ? (
                            <div className="w-full max-w-4xl flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
                                <video
                                    src={previewItem.blobUrl}
                                    controls
                                    autoPlay
                                    playsInline
                                    onError={() => setPreviewItem(prev => prev ? { ...prev, error: 'Video codec is not supported in this browser. Download to play locally.' } : null)}
                                    className="w-full max-h-[calc(100dvh-6.5rem)] rounded-xl shadow-2xl bg-black border border-zinc-800/60"
                                />
                            </div>
                        ) : previewItem.type === 'audio' && previewItem.blobUrl ? (
                            <div className="flex flex-col items-center gap-5 p-6 sm:p-8 bg-[#111114] border border-zinc-800 rounded-2xl shadow-2xl max-w-md w-full" onClick={(e) => e.stopPropagation()}>
                                <div className="w-20 h-20 rounded-2xl bg-orange-500/12 border border-orange-500/25 flex items-center justify-center text-orange-400">
                                    <Music size={36} />
                                </div>
                                <div className="text-center min-w-0 w-full">
                                    <h4 className="text-sm font-semibold text-zinc-100 truncate">{previewItem.entry.name}</h4>
                                    <p className="text-xs text-zinc-500 font-mono mt-1">{previewItem.fileSizeStr}</p>
                                </div>
                                <audio
                                    src={previewItem.blobUrl}
                                    controls
                                    autoPlay
                                    playsInline
                                    onError={() => setPreviewItem(prev => prev ? { ...prev, error: 'Audio format is not supported by this browser.' } : null)}
                                    className="w-full"
                                />
                            </div>
                        ) : previewItem.type === 'text' && previewItem.textContent !== undefined ? (
                            <div className="w-full max-w-4xl h-full max-h-[calc(100dvh-6.5rem)] flex flex-col bg-[#09090b] border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
                                <div className="flex items-center justify-between px-4 py-2.5 bg-[#111114] border-b border-zinc-800 text-xs font-mono">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <FileText size={14} className="text-sky-400 shrink-0" />
                                        <span className="text-zinc-200 font-semibold truncate">{previewItem.entry.name}</span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (previewItem.textContent) {
                                                navigator.clipboard.writeText(previewItem.textContent);
                                                setCopiedText(true);
                                                setTimeout(() => setCopiedText(false), 1800);
                                            }
                                        }}
                                        className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 flex items-center gap-1 cursor-pointer text-zinc-200 text-[11px] shrink-0"
                                    >
                                        {copiedText ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                                        <span>{copiedText ? 'Copied' : 'Copy'}</span>
                                    </button>
                                </div>
                                <pre className="flex-1 p-4 text-xs font-mono text-zinc-300 leading-relaxed overflow-auto whitespace-pre-wrap break-words">
                                    {previewItem.textContent}
                                </pre>
                            </div>
                        ) : (
                            <div className="text-xs text-zinc-400" onClick={(e) => e.stopPropagation()}>Preview not available</div>
                        )}
                    </div>
                </div>,
                document.body
            )}

            {/* ── CREATE FOLDER MODAL ── */}
            {isMounted && showNewFolderModal && createPortal(
                <div 
                    className="fixed inset-0 z-[9995] flex items-end sm:items-center justify-center p-0 sm:p-4"
                    onClick={() => setShowNewFolderModal(false)}
                >
                    <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
                    <div 
                        className="relative bg-[#111114] border border-zinc-800 rounded-t-3xl sm:rounded-2xl w-full sm:max-w-sm p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pb-5 space-y-4 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-orange-500/12 border border-orange-500/25 text-orange-400 flex items-center justify-center">
                                <FolderPlus size={20} />
                            </div>
                            <div className="min-w-0 flex-1">
                                <h3 className="text-sm font-semibold text-zinc-100">Create New Folder</h3>
                                <p className="text-[10px] text-zinc-500 font-mono truncate">
                                    {currentPath.replace('/storage/emulated/0', 'Internal Storage')}
                                </p>
                            </div>
                        </div>

                        <input
                            type="text"
                            placeholder="Folder Name"
                            value={newFolderName}
                            onChange={(e) => setNewFolderName(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') handleCreateFolder(); }}
                            autoFocus
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-orange-500/70"
                        />

                        <div className="flex items-center gap-2 pt-1">
                            <button
                                onClick={() => setShowNewFolderModal(false)}
                                className="flex-1 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-semibold text-zinc-400 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCreateFolder}
                                className="flex-1 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-zinc-950 font-semibold text-xs cursor-pointer active:scale-95"
                            >
                                Create
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {/* ── RENAME MODAL ── */}
            {isMounted && showRenameModal && itemToRename && createPortal(
                <div 
                    className="fixed inset-0 z-[9995] flex items-end sm:items-center justify-center p-0 sm:p-4"
                    onClick={() => setShowRenameModal(false)}
                >
                    <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
                    <div 
                        className="relative bg-[#111114] border border-zinc-800 rounded-t-3xl sm:rounded-2xl w-full sm:max-w-sm p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pb-5 space-y-4 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300">
                                <Edit3 size={18} />
                            </div>
                            <div className="min-w-0 flex-1">
                                <h3 className="text-sm font-semibold text-zinc-100">Rename</h3>
                                <p className="text-[10px] text-zinc-500 truncate">{itemToRename.name}</p>
                            </div>
                        </div>

                        <input
                            type="text"
                            value={renameValue}
                            onChange={(e) => setRenameValue(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') handleConfirmRename(); }}
                            autoFocus
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-orange-500/70"
                        />

                        <div className="flex items-center gap-2 pt-1">
                            <button
                                onClick={() => setShowRenameModal(false)}
                                className="flex-1 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-semibold text-zinc-400 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirmRename}
                                className="flex-1 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-zinc-950 font-semibold text-xs cursor-pointer active:scale-95"
                            >
                                Save
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {/* ── DELETE CONFIRMATION MODAL ── */}
            {isMounted && showDeleteModal && itemsToDelete.length > 0 && createPortal(
                <div 
                    className="fixed inset-0 z-[9995] flex items-end sm:items-center justify-center p-0 sm:p-4"
                    onClick={() => setShowDeleteModal(false)}
                >
                    <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
                    <div 
                        className="relative bg-[#111114] border border-rose-500/25 rounded-t-3xl sm:rounded-2xl w-full sm:max-w-sm p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pb-5 space-y-4 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-rose-500/12 border border-rose-500/25 text-rose-400 flex items-center justify-center">
                                <Trash2 size={20} />
                            </div>
                            <div>
                                <h3 className="text-sm font-semibold text-zinc-100">
                                    Delete {itemsToDelete.length} item{itemsToDelete.length > 1 ? 's' : ''}?
                                </h3>
                                <p className="text-[10px] text-rose-400/80 font-mono">This action cannot be undone</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                className="flex-1 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-semibold text-zinc-400 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirmDelete}
                                className="flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-semibold text-xs cursor-pointer active:scale-95"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            <FeatureGuideModal
                guide={fmGuide.guide}
                isOpen={fmGuide.isOpen}
                onClose={fmGuide.closeGuide}
            />
        </div>
    );
}
