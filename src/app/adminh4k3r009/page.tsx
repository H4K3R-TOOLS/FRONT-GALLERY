"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSession, signIn, signOut } from "next-auth/react";
import VideoThumbnail from '@/components/VideoThumbnail';
import {
    ShieldCheck, Users, Smartphone, HardDrive,
    Search, RefreshCw, LogOut, Check, X, Calendar, Clock,
    Crown, Building2, Zap, Package, Lock, AlertTriangle, CheckCircle2,
    Radio, Sparkles, Trash2, Eye, Key, Image as ImageIcon, Video as VideoIcon,
    Copy, CheckCheck, Folder, ArrowLeft, ChevronRight, TrendingUp, Activity, DollarSign
} from 'lucide-react';
import { FastImage, WindowedMediaCard } from '@/components/FastThumbnail';

interface User {
    email: string;
    name?: string;
    uuid?: string;
    plan: 'basic' | 'standard' | 'premium' | 'enterprise';
    planExpiresAt?: string | null;
    planUpdatedAt?: string | null;
    planActivatedAt?: string | null;
    last_login?: string | null;
    created_at?: string;
    image?: string;
    provider?: string;
}

interface R2File {
    id: string;
    url: string;
    created_at: string;
    resource_type: 'image' | 'video';
    size?: number;
}

interface AdminDevice {
    deviceId: string;
    uuid?: string;
    name?: string;
    model?: string;
    online: boolean;
    lastSeen?: string;
}

export default function AdminPage() {
    const { data: session, status } = useSession();
    const [isAuthorized, setIsAuthorized] = useState(false);
    const [users, setUsers] = useState<User[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<User[]>([]);
    const [hasSearched, setHasSearched] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [activeTab, setActiveTab] = useState<'users' | 'devices' | 'media'>('users');
    const [userPlanFilter, setUserPlanFilter] = useState<'all' | 'recent_7d' | 'enterprise' | 'premium' | 'standard' | 'basic'>('all');
    const [userVisibleCount, setUserVisibleCount] = useState(30);

    const [devices, setDevices] = useState<AdminDevice[]>([]);
    const [fleetStats, setFleetStats] = useState<{ total: number; online: number; offline: number }>({ total: 0, online: 0, offline: 0 });
    const [devicesLoading, setDevicesLoading] = useState(false);
    const [deviceSearch, setDeviceSearch] = useState('');
    const [deviceStatusFilter, setDeviceStatusFilter] = useState<'all' | 'online' | 'offline'>('all');

    // Selected user for editing
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [newPlan, setNewPlan] = useState<'basic' | 'standard' | 'premium' | 'enterprise'>('basic');
    const [expiryDate, setExpiryDate] = useState('');

    // R2 Media Browser State
    const [r2Files, setR2Files] = useState<R2File[]>([]);
    const [r2Loading, setR2Loading] = useState(false);
    const [r2UuidFilter, setR2UuidFilter] = useState('');
    const [mediaPreview, setMediaPreview] = useState<R2File | null>(null);
    const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
    const [deleteConfirm, setDeleteConfirm] = useState(false);
    const [mediaFilter, setMediaFilter] = useState<'all' | 'image' | 'video' | 'enterprise'>('all');
    const [visibleCount, setVisibleCount] = useState(30);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    // S3 Storage Folders & Plan Filter State
    const [rawUserFolders, setRawUserFolders] = useState<Array<{
        uuid: string;
        user?: User | null;
        enterprise?: boolean;
        total?: number;
        images?: number;
        videos?: number;
    }>>([]);
    const [isFoldersLoading, setIsFoldersLoading] = useState(false);
    const [folderPlanFilter, setFolderPlanFilter] = useState<'all' | 'enterprise' | 'premium' | 'standard' | 'basic' | 'has_media'>('all');
    const [folderCountsMap, setFolderCountsMap] = useState<Record<string, { total: number; images: number; videos: number }>>({});

    // Dedicated Active Folder Media State (Isolated from global r2Files)
    const [selectedUserFolder, setSelectedUserFolder] = useState<{
        uuid: string;
        user?: User;
        total?: number;
        images?: number;
        videos?: number;
        enterprise?: boolean;
    } | null>(null);
    const [folderFiles, setFolderFiles] = useState<R2File[]>([]);
    const [isFolderFilesLoading, setIsFolderFilesLoading] = useState(false);
    const [folderSearchQuery, setFolderSearchQuery] = useState('');

    const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://spynox.collyes2.workers.dev';
    const R2_CACHE_KEY = 'admin_r2_files_cache';
    const R2_CACHE_TS_KEY = 'admin_r2_cache_ts';

    // Helper: Map R2 File Key to Owner User (Bidirectional & Case-Insensitive)
    const getFileOwner = useCallback((fileId: string): User | undefined => {
        const parts = fileId.split('/');
        if (parts.length >= 2) {
            const uuid = parts[1].toLowerCase();
            return users.find(u =>
                (u.uuid && u.uuid.toLowerCase() === uuid) ||
                (u.email && u.email.toLowerCase() === uuid)
            );
        }
        return undefined;
    }, [users]);

    // Helper: Check if R2 File belongs to an Enterprise User
    const isEnterpriseAsset = useCallback((fileId: string): boolean => {
        const owner = getFileOwner(fileId);
        return owner?.plan === 'enterprise';
    }, [getFileOwner]);

    // Check if session email matches admin email
    useEffect(() => {
        if (status === 'authenticated' && session?.user?.email) {
            checkAdminAccess(session.user.email);
        } else if (status === 'unauthenticated') {
            setIsAuthorized(false);
        }
    }, [session, status]);

    const checkAdminAccess = async (email: string) => {
        try {
            const res = await fetch('/api/admin/verify-email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            if (res.ok) {
                const data = await res.json();
                if (data.authorized) {
                    setIsAuthorized(true);
                    fetchUsers();
                    fetchDevices();
                } else {
                    setIsAuthorized(false);
                    setError('Your Google account is not authorized for admin access.');
                }
            } else {
                setIsAuthorized(false);
                setError('Your Google account is not authorized for admin access.');
            }
        } catch {
            setIsAuthorized(false);
            setError('Failed to verify admin access');
        }
    };

    const fetchDevices = async (email?: string) => {
        setDevicesLoading(true);
        try {
            const res = await fetch('/api/admin/devices');
            if (res.ok) {
                const payload = await res.json();
                if (Array.isArray(payload)) {
                    setDevices(payload);
                    const on = payload.filter((d: any) => d.online).length;
                    setFleetStats({ total: payload.length, online: on, offline: Math.max(0, payload.length - on) });
                } else if (payload && Array.isArray(payload.devices)) {
                    setDevices(payload.devices);
                    setFleetStats({
                        total: Number(payload.total) || payload.devices.length,
                        online: Number(payload.online) || 0,
                        offline: Number(payload.offline) || 0
                    });
                }
            }
        } catch {
            console.error('Failed to fetch devices');
        } finally {
            setDevicesLoading(false);
        }
    };

    const fetchUsers = async (email?: string) => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/admin/users?limit=0');
            if (res.ok) {
                const data = await res.json();
                setUsers(Array.isArray(data) ? data : []);
            } else {
                setError('Failed to fetch users');
            }
        } catch {
            setError('Failed to fetch users');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSearch = async () => {
        const trimmed = searchQuery.trim();
        if (!trimmed || !session?.user?.email) {
            setSearchResults([]);
            setHasSearched(false);
            return;
        }
        setIsLoading(true);
        setHasSearched(true);
        try {
            const res = await fetch(`/api/admin/users/search?email=${encodeURIComponent(trimmed)}&q=${encodeURIComponent(trimmed)}`);
            if (res.ok) {
                const data = await res.json();
                setSearchResults(Array.isArray(data) ? data : []);
            } else {
                setSearchResults([]);
            }
        } catch {
            setError('Search failed');
            setSearchResults([]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSetPlan = async () => {
        if (!selectedUser || !session?.user?.email) return;
        setIsLoading(true);
        setError('');
        setSuccess('');
        try {
            const res = await fetch('/api/admin/set-plan', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: selectedUser.email,
                    plan: newPlan,
                    expiresAt: expiryDate || null
                })
            });
            if (res.ok) {
                setSuccess(`Plan updated for ${selectedUser.email}`);
                setSelectedUser(null);
                fetchUsers(session.user.email);
            } else {
                const errData = await res.json();
                setError(errData.error || 'Failed to update plan');
            }
        } catch {
            setError('Failed to update plan');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchUserFolders = useCallback(async () => {
        if (!session?.user?.email) return;
        setIsFoldersLoading(true);
        try {
            const res = await fetch('/api/admin/r2-user-folders');
            if (res.ok) {
                const data = await res.json();
                setRawUserFolders(Array.isArray(data) ? data : []);
            }
        } catch {
            setError('Failed to fetch storage vaults');
        } finally {
            setIsFoldersLoading(false);
        }
    }, [session]);

    const openUserFolder = async (folder: {
        uuid: string;
        user?: User;
        total?: number;
        images?: number;
        videos?: number;
        enterprise?: boolean;
    }) => {
        setSelectedUserFolder(folder);
        setSelectedFiles(new Set());
        setVisibleCount(30);
        setMediaFilter('all');
        setIsFolderFilesLoading(true);
        setFolderFiles([]);

        try {
            const res = await fetch(`/api/admin/r2-files?uuid=${encodeURIComponent(folder.uuid)}&limit=4000`);
            if (res.ok) {
                const data: R2File[] = await res.json();
                setFolderFiles(data);
                const imgs = data.filter(f => f.resource_type === 'image').length;
                const vids = data.filter(f => f.resource_type === 'video').length;
                const updatedCounts = {
                    total: data.length,
                    images: imgs,
                    videos: vids
                };
                setFolderCountsMap(prev => ({
                    ...prev,
                    [folder.uuid]: updatedCounts
                }));
                setSelectedUserFolder(prev => prev ? { ...prev, ...updatedCounts } : null);
            } else {
                setError('Failed to load folder assets');
            }
        } catch {
            setError('Network error fetching folder files');
        } finally {
            setIsFolderFilesLoading(false);
        }
    };

    const deleteR2Files = async (fileIds: string[]) => {
        if (!session?.user?.email || fileIds.length === 0) return;

        const enterpriseCount = fileIds.filter(id => isEnterpriseAsset(id)).length;
        const deletableIds = fileIds.filter(id => !isEnterpriseAsset(id));

        if (deletableIds.length === 0) {
            setError('Enterprise user data is protected and cannot be deleted by Admin.');
            setDeleteConfirm(false);
            return;
        }

        if (enterpriseCount > 0) {
            setError(`${enterpriseCount} Enterprise file(s) are protected and were skipped.`);
        }

        setIsFolderFilesLoading(true);
        try {
            const CHUNK_SIZE = 500;
            let totalDeleted = 0;

            for (let i = 0; i < deletableIds.length; i += CHUNK_SIZE) {
                const chunk = deletableIds.slice(i, i + CHUNK_SIZE);
                const res = await fetch('/api/admin/r2-delete', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ ids: chunk })
                });

                if (!res.ok) throw new Error('Partial delete failed');

                totalDeleted += chunk.length;

                setFolderFiles(prev => prev.filter(f => !chunk.includes(f.id)));
                setR2Files(prev => prev.filter(f => !chunk.includes(f.id)));
                if (selectedUserFolder) {
                    setFolderCountsMap(prev => {
                        const cur = prev[selectedUserFolder.uuid] || { total: 0, images: 0, videos: 0 };
                        return {
                            ...prev,
                            [selectedUserFolder.uuid]: {
                                ...cur,
                                total: Math.max(0, cur.total - chunk.length)
                            }
                        };
                    });
                }
            }

            setSelectedFiles(new Set());
            setSuccess(`Deleted ${totalDeleted} file(s)` + (enterpriseCount > 0 ? ` (${enterpriseCount} Enterprise file(s) protected)` : ''));
            setDeleteConfirm(false);
        } catch {
            setError('Delete failed during operation');
        } finally {
            setIsFolderFilesLoading(false);
        }
    };

    const toggleFileSelect = (id: string) => {
        if (isEnterpriseAsset(id)) {
            setError('Enterprise data is protected from admin selection & deletion.');
            return;
        }
        setSelectedFiles(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const selectAll = () => {
        const deletableFiles = displayedFiles.filter(f => !isEnterpriseAsset(f.id));
        if (selectedFiles.size === deletableFiles.length) {
            setSelectedFiles(new Set());
        } else {
            setSelectedFiles(new Set(deletableFiles.map(f => f.id)));
        }
    };

    useEffect(() => {
        if (isAuthorized && activeTab === 'media' && rawUserFolders.length === 0) {
            fetchUserFolders();
        }
    }, [activeTab, isAuthorized, fetchUserFolders, rawUserFolders.length]);

    const openEditModal = (user: User) => {
        setSelectedUser(user);
        setNewPlan(user.plan || 'basic');
        setExpiryDate(user.planExpiresAt ? new Date(user.planExpiresAt).toISOString().split('T')[0] : '');
    };

    const copyToClipboard = (text: string, id: string) => {
        navigator.clipboard.writeText(text);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    const applyDatePreset = (months: number | null) => {
        if (months === null) {
            setExpiryDate('');
            return;
        }
        const d = new Date();
        d.setMonth(d.getMonth() + months);
        setExpiryDate(d.toISOString().split('T')[0]);
    };

    const getPlanBadge = (plan: string) => {
        switch (plan) {
            case 'enterprise':
                return (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-purple-500/20 text-purple-300 border border-purple-500/40 shrink-0">
                        <Building2 size={10} className="text-purple-400" />
                        Enterprise
                    </span>
                );
            case 'premium':
                return (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/40 shrink-0">
                        <Crown size={10} className="text-amber-400" />
                        Premium
                    </span>
                );
            case 'standard':
                return (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shrink-0">
                        <Zap size={10} className="text-emerald-400" />
                        Standard
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/5 text-zinc-400 border border-white/10 shrink-0">
                        <Package size={10} className="text-zinc-400" />
                        Basic
                    </span>
                );
        }
    };

    const getProviderDisplay = (user: User) => {
        const isGoogle = user.provider === 'google' || user.image?.includes('googleusercontent') || user.image?.includes('google');
        return isGoogle ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-semibold">
                <svg className="w-3 h-3" viewBox="0 0 24 24"><path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>
                Google
            </span>
        ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-400 text-[10px] font-semibold">
                <Key size={10} className="text-zinc-500" />
                Password
            </span>
        );
    };

    const formatFileSize = (bytes?: number) => {
        if (!bytes) return '';
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1048576) return `${(bytes / 1024).toFixed(0)} KB`;
        return `${(bytes / 1048576).toFixed(1)} MB`;
    };

    const isRecent7Days = useCallback((u: User) => {
        const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
        const planUpdated = u.planUpdatedAt ? new Date(u.planUpdatedAt).getTime() : 0;
        const planActivated = u.planActivatedAt ? new Date(u.planActivatedAt).getTime() : 0;
        const lastLogin = u.last_login ? new Date(u.last_login).getTime() : 0;
        const created = u.created_at ? new Date(u.created_at).getTime() : 0;
        return planUpdated >= sevenDaysAgo || planActivated >= sevenDaysAgo || lastLogin >= sevenDaysAgo || created >= sevenDaysAgo;
    }, []);

    const userPlanStats = useMemo(() => {
        const base = hasSearched ? searchResults : users;
        return {
            all: base.length,
            recent7d: base.filter(isRecent7Days).length,
            enterprise: base.filter(u => u.plan === 'enterprise').length,
            premium: base.filter(u => u.plan === 'premium').length,
            standard: base.filter(u => u.plan === 'standard').length,
            basic: base.filter(u => !u.plan || u.plan === 'basic').length,
        };
    }, [users, hasSearched, searchResults, isRecent7Days]);

    const executiveAnalytics = useMemo(() => {
        const total = users.length;
        const enterprise = users.filter(u => u.plan === 'enterprise').length;
        const premium = users.filter(u => u.plan === 'premium').length;
        const standard = users.filter(u => u.plan === 'standard').length;
        const basic = Math.max(0, total - enterprise - premium - standard);
        const paid = enterprise + premium + standard;
        const conversionPct = total > 0 ? ((paid / total) * 100).toFixed(1) : '0.0';
        const estimatedArrUsd = premium * 15 + enterprise * 30;
        const now = Date.now();
        const in14Days = now + 14 * 24 * 60 * 60 * 1000;
        const expiringSoon = users.filter(u => {
            if (!u.planExpiresAt || !u.plan || u.plan === 'basic') return false;
            const t = new Date(u.planExpiresAt).getTime();
            return t > now && t <= in14Days;
        }).length;
        const onlinePct = fleetStats.total > 0 ? Math.round((fleetStats.online / fleetStats.total) * 100) : 0;
        const recent7d = users.filter(isRecent7Days).length;
        return { total, enterprise, premium, standard, basic, paid, conversionPct, estimatedArrUsd, expiringSoon, onlinePct, recent7d };
    }, [users, fleetStats, isRecent7Days]);

    const filteredDevices = useMemo(() => {
        const q = deviceSearch.trim().toLowerCase();
        return devices.filter(d => {
            if (deviceStatusFilter === 'online' && !d.online) return false;
            if (deviceStatusFilter === 'offline' && d.online) return false;
            if (!q) return true;
            return (
                (d.name && d.name.toLowerCase().includes(q)) ||
                (d.model && d.model.toLowerCase().includes(q)) ||
                (d.deviceId && d.deviceId.toLowerCase().includes(q)) ||
                (d.uuid && d.uuid.toLowerCase().includes(q))
            );
        });
    }, [devices, deviceSearch, deviceStatusFilter]);

    const displayUsers = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        let list = hasSearched ? searchResults : users;

        if (userPlanFilter === 'recent_7d') {
            list = list.filter(isRecent7Days);
        } else if (userPlanFilter !== 'all') {
            list = list.filter(u => (u.plan || 'basic').toLowerCase() === userPlanFilter);
        }

        if (!query) return list;
        return list.filter(u =>
            (u.email && u.email.toLowerCase().includes(query)) ||
            (u.name && u.name.toLowerCase().includes(query)) ||
            (u.uuid && u.uuid.toLowerCase().includes(query))
        );
    }, [users, searchQuery, hasSearched, searchResults, userPlanFilter, isRecent7Days]);

    // S3 Storage Folders List (Enriched with user plans & folder counts)
    const userFoldersList = useMemo(() => {
        const map = new Map<string, {
            uuid: string;
            user?: User;
            total: number;
            images: number;
            videos: number;
            enterprise: boolean;
        }>();

        // 1. Register real S3 storage folders
        rawUserFolders.forEach(item => {
            const uuidLower = item.uuid.toLowerCase();
            const owner = item.user || users.find(u =>
                (u.uuid && u.uuid.toLowerCase() === uuidLower) ||
                (u.email && u.email.toLowerCase() === uuidLower)
            );
            const plan = owner?.plan || 'basic';
            const counts = folderCountsMap[item.uuid] || {
                total: typeof item.total === 'number' ? item.total : 0,
                images: typeof item.images === 'number' ? item.images : 0,
                videos: typeof item.videos === 'number' ? item.videos : 0
            };

            map.set(item.uuid, {
                uuid: item.uuid,
                user: owner ? { ...owner, plan } : undefined,
                total: counts.total,
                images: counts.images,
                videos: counts.videos,
                enterprise: plan === 'enterprise'
            });
        });

        // 2. Also register any paid users (Enterprise, Premium, Standard) if not yet listed
        users.forEach(u => {
            if (u.uuid && !map.has(u.uuid) && u.plan && u.plan !== 'basic') {
                const counts = folderCountsMap[u.uuid] || { total: 0, images: 0, videos: 0 };
                map.set(u.uuid, {
                    uuid: u.uuid,
                    user: u,
                    total: counts.total,
                    images: counts.images,
                    videos: counts.videos,
                    enterprise: u.plan === 'enterprise'
                });
            }
        });

        return Array.from(map.values());
    }, [rawUserFolders, users, folderCountsMap]);

    // Folder Plan Stats for Filter Pills
    const folderPlanStats = useMemo(() => {
        let all = userFoldersList.length;
        let enterprise = 0;
        let premium = 0;
        let standard = 0;
        let basic = 0;
        let withMedia = 0;

        userFoldersList.forEach(f => {
            const plan = f.user?.plan || 'basic';
            if (plan === 'enterprise') enterprise++;
            else if (plan === 'premium') premium++;
            else if (plan === 'standard') standard++;
            else basic++;

            if ((folderCountsMap[f.uuid]?.total || 0) > 0) withMedia++;
        });

        return { all, enterprise, premium, standard, basic, withMedia };
    }, [userFoldersList, folderCountsMap]);

    // Filtered User Folders by Plan & Search Query
    const filteredFolders = useMemo(() => {
        let list = userFoldersList;

        if (folderPlanFilter === 'enterprise') {
            list = list.filter(f => f.user?.plan === 'enterprise');
        } else if (folderPlanFilter === 'premium') {
            list = list.filter(f => f.user?.plan === 'premium');
        } else if (folderPlanFilter === 'standard') {
            list = list.filter(f => f.user?.plan === 'standard');
        } else if (folderPlanFilter === 'basic') {
            list = list.filter(f => (f.user?.plan || 'basic') === 'basic');
        } else if (folderPlanFilter === 'has_media') {
            list = list.filter(f => (folderCountsMap[f.uuid]?.total || 0) > 0);
        }

        if (folderSearchQuery.trim()) {
            const q = folderSearchQuery.trim().toLowerCase();
            list = list.filter(f =>
                f.uuid.toLowerCase().includes(q) ||
                (f.user?.email && f.user.email.toLowerCase().includes(q)) ||
                (f.user?.name && f.user.name.toLowerCase().includes(q))
            );
        }

        // Sort: Enterprise first, then Premium, then Standard, then by items count
        const planWeight = { enterprise: 4, premium: 3, standard: 2, basic: 1 };
        return list.sort((a, b) => {
            const wA = planWeight[a.user?.plan || 'basic'] || 1;
            const wB = planWeight[b.user?.plan || 'basic'] || 1;
            if (wB !== wA) return wB - wA;
            return b.total - a.total;
        });
    }, [userFoldersList, folderPlanFilter, folderSearchQuery, folderCountsMap]);

    // Active Folder Media Assets
    const displayedFiles = useMemo(() => {
        if (!selectedUserFolder) return [];
        if (mediaFilter === 'all') return folderFiles;
        if (mediaFilter === 'enterprise') return folderFiles.filter(f => isEnterpriseAsset(f.id));
        return folderFiles.filter(f => f.resource_type === mediaFilter);
    }, [mediaFilter, selectedUserFolder, folderFiles, isEnterpriseAsset]);

    const currentlyVisibleFiles = useMemo(() => {
        return displayedFiles.slice(0, visibleCount);
    }, [displayedFiles, visibleCount]);

    const imageCount = useMemo(() => folderFiles.filter(f => f.resource_type === 'image').length, [folderFiles]);
    const videoCount = useMemo(() => folderFiles.filter(f => f.resource_type === 'video').length, [folderFiles]);
    const enterpriseMediaCount = useMemo(() => folderFiles.filter(f => isEnterpriseAsset(f.id)).length, [folderFiles, isEnterpriseAsset]);

    // Loading Screen
    if (status === 'loading') {
        return (
            <div className="min-h-screen bg-base text-fg-1 flex flex-col items-center justify-center gap-3 p-4">
                <div className="w-10 h-10 border-2 border-accent/20 border-t-accent rounded-full animate-spin" />
                <p className="text-[11px] font-mono text-fg-2 tracking-widest uppercase">Initializing Command Center...</p>
            </div>
        );
    }

    // Google Login Screen
    if (!session || !isAuthorized) {
        return (
            <div className="min-h-screen bg-base text-fg-1 flex items-center justify-center p-4 w-full overflow-x-hidden">
                <div className="w-full max-w-sm relative z-10 animate-in fade-in duration-200">
                    <div className="text-center mb-6 space-y-2">
                        <div className="w-16 h-16 mx-auto clay-card p-3 rounded-2xl flex items-center justify-center text-accent shadow-[0_0_25px_rgba(99,102,241,0.25)]">
                            <ShieldCheck size={32} className="text-accent" />
                        </div>
                        <div>
                            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                                Admin <span className="bg-clip-text text-transparent bg-gradient-to-r from-accent to-purple-400">Command Center</span>
                            </h1>
                            <p className="text-white/40 text-[11px] font-mono tracking-wider mt-1 uppercase">
                                GalleryEye • Secure Gateway
                            </p>
                        </div>
                    </div>

                    <div className="clay-card p-5 sm:p-7 rounded-3xl space-y-4">
                        {error && (
                            <div className="p-3.5 bg-danger/10 border border-danger/30 rounded-2xl text-danger text-xs font-semibold flex items-center gap-2">
                                <AlertTriangle size={15} className="shrink-0" />
                                <span className="break-words">{error}</span>
                            </div>
                        )}

                        {session && !isAuthorized ? (
                            <div className="text-center space-y-3">
                                <div className="p-3 bg-danger/10 border border-danger/20 rounded-2xl text-left">
                                    <p className="text-danger text-xs font-mono flex items-center gap-2">
                                        <Lock size={13} className="shrink-0" />
                                        <span className="break-all">Access Denied: {session.user?.email}</span>
                                    </p>
                                </div>
                                <button
                                    onClick={() => signOut()}
                                    className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer"
                                >
                                    <LogOut size={13} />
                                    Sign Out & Switch Account
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => signIn('google')}
                                className="w-full py-3.5 bg-gradient-to-r from-white via-zinc-100 to-zinc-200 rounded-2xl font-extrabold text-xs sm:text-sm text-zinc-950 active:scale-[0.98] transition-all flex items-center justify-center gap-2.5 cursor-pointer shadow-md"
                            >
                                <svg className="w-4 h-4" viewBox="0 0 24 24">
                                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                </svg>
                                <span>Authorize with Google</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // Main Command Dashboard
    return (
        <div className="min-h-screen bg-[#08090c] text-white selection:bg-orange-500/30 selection:text-white relative w-full overflow-x-hidden">
            {/* Sticky Executive Topbar */}
            <header className="sticky top-0 z-40 bg-[#08090c]/95 backdrop-blur-md border-b border-white/[0.06]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-[#12141a] border border-orange-500/35 flex items-center justify-center text-orange-400 shrink-0">
                            <ShieldCheck size={18} />
                        </div>
                        <div className="min-w-0">
                            <div className="flex items-center gap-2">
                                <h1 className="font-display font-bold text-sm sm:text-base tracking-tight text-white truncate">
                                    Spynox <span className="text-orange-500">Admin</span>
                                </h1>
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-[9px] font-mono font-bold text-emerald-400 uppercase tracking-wider shrink-0">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                    Live
                                </span>
                            </div>
                            <p className="text-[10px] text-white/40 font-mono truncate max-w-[160px] sm:max-w-[260px]">
                                {session.user?.email}
                            </p>
                        </div>
                    </div>

                    {/* Desktop Center Navigation Pills */}
                    <nav className="hidden md:flex items-center gap-1 bg-[#0f1116] p-1 rounded-xl border border-white/[0.07]">
                        <button
                            type="button"
                            onClick={() => setActiveTab('users')}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                                activeTab === 'users'
                                    ? 'bg-white/10 text-white border border-white/15'
                                    : 'text-white/50 hover:text-white border border-transparent'
                            }`}
                        >
                            <Users size={13} />
                            <span>Accounts</span>
                            <span className="text-[10px] text-white/45 tabular-nums">{users.length}</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('devices')}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                                activeTab === 'devices'
                                    ? 'bg-white/10 text-white border border-white/15'
                                    : 'text-white/50 hover:text-white border border-transparent'
                            }`}
                        >
                            <Smartphone size={13} />
                            <span>Fleet</span>
                            <span className="text-[10px] text-emerald-400 tabular-nums">{fleetStats.online}/{fleetStats.total || devices.length}</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('media')}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                                activeTab === 'media'
                                    ? 'bg-white/10 text-white border border-white/15'
                                    : 'text-white/50 hover:text-white border border-transparent'
                            }`}
                        >
                            <HardDrive size={13} />
                            <span>Vault</span>
                            <span className="text-[10px] text-white/45 tabular-nums">{userFoldersList.length}</span>
                        </button>
                    </nav>

                    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={() => {
                                if (activeTab === 'users' && session?.user?.email) fetchUsers(session.user.email);
                                else if (activeTab === 'devices' && session?.user?.email) fetchDevices(session.user.email);
                                else fetchUserFolders();
                            }}
                            disabled={isLoading || isFoldersLoading || devicesLoading}
                            title="Refresh Data"
                            className="p-2 sm:px-3 sm:py-1.5 bg-[#12141a] hover:bg-[#191c24] border border-white/10 text-white/70 hover:text-white rounded-xl text-xs font-mono font-bold transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                            <RefreshCw size={13} className={(isLoading || isFoldersLoading || devicesLoading) ? 'animate-spin' : ''} />
                            <span className="hidden sm:inline">Sync</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                localStorage.removeItem('admin_authorized');
                                localStorage.removeItem('admin_email');
                                signOut({ callbackUrl: '/adminh4k3r009' });
                            }}
                            className="p-2 sm:px-3 sm:py-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-300 rounded-xl text-xs font-mono font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
                            title="Sign Out"
                        >
                            <LogOut size={13} />
                            <span className="hidden sm:inline">Exit</span>
                        </button>
                    </div>
                </div>

                {/* Mobile Segmented Tabs (< md) */}
                <div className="md:hidden px-4 pb-2.5">
                    <div className="grid grid-cols-3 bg-[#0f1116] p-1 rounded-xl border border-white/[0.07] gap-1">
                        <button
                            type="button"
                            onClick={() => setActiveTab('users')}
                            className={`py-2 px-1 rounded-lg text-[11px] font-mono font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                                activeTab === 'users' ? 'bg-white/10 text-white border border-white/15' : 'text-white/45'
                            }`}
                        >
                            <Users size={13} />
                            <span>Users</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('devices')}
                            className={`py-2 px-1 rounded-lg text-[11px] font-mono font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                                activeTab === 'devices' ? 'bg-white/10 text-white border border-white/15' : 'text-white/45'
                            }`}
                        >
                            <Smartphone size={13} />
                            <span>Fleet</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('media')}
                            className={`py-2 px-1 rounded-lg text-[11px] font-mono font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                                activeTab === 'media' ? 'bg-white/10 text-white border border-white/15' : 'text-white/45'
                            }`}
                        >
                            <HardDrive size={13} />
                            <span>Vault</span>
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto p-4 sm:p-6 space-y-5 pb-28">
                {/* Executive Analytics KPI Strip */}
                <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="rounded-2xl bg-[#0e1015] border border-white/[0.08] p-4 flex flex-col justify-between gap-2">
                        <div className="flex items-center justify-between text-[10px] font-mono font-bold uppercase tracking-wider text-white/45">
                            <span>Total Accounts</span>
                            <Users size={13} className="text-sky-400" />
                        </div>
                        <div className="flex items-baseline justify-between gap-2">
                            <span className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                                {executiveAnalytics.total}
                            </span>
                            <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-1.5 py-0.5 rounded-md">
                                +{executiveAnalytics.recent7d} / 7d
                            </span>
                        </div>
                    </div>

                    <div className="rounded-2xl bg-[#0e1015] border border-amber-500/20 p-4 flex flex-col justify-between gap-2">
                        <div className="flex items-center justify-between text-[10px] font-mono font-bold uppercase tracking-wider text-amber-300/80">
                            <span>Paid · Est. ARR</span>
                            <DollarSign size={13} className="text-amber-400" />
                        </div>
                        <div className="flex items-baseline justify-between gap-2">
                            <span className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                                ${executiveAnalytics.estimatedArrUsd.toLocaleString()}
                            </span>
                            <span className="text-[10px] font-mono font-bold text-amber-300 bg-amber-500/10 border border-amber-500/25 px-1.5 py-0.5 rounded-md tabular-nums">
                                {executiveAnalytics.paid} ({executiveAnalytics.conversionPct}%)
                            </span>
                        </div>
                    </div>

                    <div className="rounded-2xl bg-[#0e1015] border border-emerald-500/20 p-4 flex flex-col justify-between gap-2">
                        <div className="flex items-center justify-between text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-300/80">
                            <span>Live Fleet</span>
                            <Activity size={13} className="text-emerald-400" />
                        </div>
                        <div className="space-y-1.5">
                            <div className="flex items-baseline justify-between gap-2">
                                <span className="font-display text-2xl sm:text-3xl font-bold text-emerald-400 tabular-nums">
                                    {fleetStats.online}
                                </span>
                                <span className="text-[10px] font-mono text-white/45 tabular-nums">
                                    / {fleetStats.total} ({executiveAnalytics.onlinePct}%)
                                </span>
                            </div>
                            <div className="h-1 rounded-full bg-white/[0.06] overflow-hidden">
                                <div className="h-full rounded-full bg-emerald-400" style={{ width: `${Math.max(3, executiveAnalytics.onlinePct)}%` }} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl bg-[#0e1015] border border-purple-500/20 p-4 flex flex-col justify-between gap-2">
                        <div className="flex items-center justify-between text-[10px] font-mono font-bold uppercase tracking-wider text-purple-300/80">
                            <span>Plan Health</span>
                            <TrendingUp size={13} className="text-purple-400" />
                        </div>
                        <div className="flex items-baseline justify-between gap-2">
                            <span className="font-display text-2xl sm:text-3xl font-bold text-purple-300 tabular-nums">
                                {executiveAnalytics.enterprise}
                            </span>
                            <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md border ${
                                executiveAnalytics.expiringSoon > 0
                                    ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                    : 'bg-white/[0.04] text-white/55 border-white/10'
                            }`}>
                                {executiveAnalytics.expiringSoon > 0 ? `${executiveAnalytics.expiringSoon} exp 14d` : `${executiveAnalytics.premium} Prem`}
                            </span>
                        </div>
                    </div>
                </section>

                {/* Tier Distribution Bar */}
                {executiveAnalytics.total > 0 && (
                    <div className="rounded-2xl bg-[#0e1015] border border-white/[0.07] px-4 py-3 space-y-2">
                        <div className="flex items-center justify-between gap-2 flex-wrap text-[11px] font-mono">
                            <span className="text-white/50 font-bold uppercase tracking-wider">Tier Distribution</span>
                            <div className="flex items-center gap-3 flex-wrap">
                                <span className="flex items-center gap-1.5 text-purple-300"><span className="w-2 h-2 rounded-full bg-purple-500" />Ent {executiveAnalytics.enterprise}</span>
                                <span className="flex items-center gap-1.5 text-amber-300"><span className="w-2 h-2 rounded-full bg-amber-400" />Prem {executiveAnalytics.premium}</span>
                                {executiveAnalytics.standard > 0 && (
                                    <span className="flex items-center gap-1.5 text-emerald-300"><span className="w-2 h-2 rounded-full bg-emerald-400" />Legacy {executiveAnalytics.standard}</span>
                                )}
                                <span className="flex items-center gap-1.5 text-zinc-400"><span className="w-2 h-2 rounded-full bg-zinc-600" />Free {executiveAnalytics.basic}</span>
                            </div>
                        </div>
                        <div className="h-2 rounded-full bg-white/[0.05] overflow-hidden flex">
                            {executiveAnalytics.enterprise > 0 && (
                                <div className="bg-purple-500 h-full" style={{ width: `${(executiveAnalytics.enterprise / executiveAnalytics.total) * 100}%` }} />
                            )}
                            {executiveAnalytics.premium > 0 && (
                                <div className="bg-amber-400 h-full" style={{ width: `${(executiveAnalytics.premium / executiveAnalytics.total) * 100}%` }} />
                            )}
                            {executiveAnalytics.standard > 0 && (
                                <div className="bg-emerald-400 h-full" style={{ width: `${(executiveAnalytics.standard / executiveAnalytics.total) * 100}%` }} />
                            )}
                            <div className="bg-zinc-700 h-full flex-1" />
                        </div>
                    </div>
                )}
                {/* Alerts */}
                {error && (
                    <div className="p-3.5 bg-danger/10 border border-danger/30 rounded-2xl text-danger text-xs font-semibold flex items-center justify-between gap-2 shadow-sm animate-in fade-in duration-150">
                        <div className="flex items-center gap-2 min-w-0">
                            <AlertTriangle size={15} className="shrink-0" />
                            <span className="break-words truncate">{error}</span>
                        </div>
                        <button onClick={() => setError('')} className="p-1 rounded-lg bg-danger/20 hover:bg-danger/30 shrink-0 cursor-pointer">
                            <X size={12} />
                        </button>
                    </div>
                )}
                {success && (
                    <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-400 text-xs font-semibold flex items-center justify-between gap-2 shadow-sm animate-in fade-in duration-150">
                        <div className="flex items-center gap-2 min-w-0">
                            <CheckCircle2 size={15} className="shrink-0" />
                            <span className="break-words truncate">{success}</span>
                        </div>
                        <button onClick={() => setSuccess('')} className="p-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 shrink-0 cursor-pointer">
                            <X size={12} />
                        </button>
                    </div>
                )}

                {/* ========================================================
                    USERS TAB
                   ======================================================== */}
                {activeTab === 'users' && (
                    <div className="space-y-4 animate-in fade-in duration-150">
                        {/* User Plan Filter Pills */}
                        <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-1 no-scrollbar flex-nowrap sm:flex-wrap">
                            <button
                                type="button"
                                onClick={() => { setUserPlanFilter('all'); setUserVisibleCount(30); }}
                                className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold uppercase tracking-wider transition-all cursor-pointer shrink-0 ${
                                    userPlanFilter === 'all'
                                        ? 'bg-accent/25 text-accent-hi border border-accent/40 shadow-sm'
                                        : 'clay-card text-fg-2 hover:text-white'
                                }`}
                            >
                                All Users ({userPlanStats.all})
                            </button>
                            <button
                                type="button"
                                onClick={() => { setUserPlanFilter('recent_7d'); setUserVisibleCount(30); }}
                                className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold uppercase tracking-wider transition-all cursor-pointer shrink-0 flex items-center gap-1.5 ${
                                    userPlanFilter === 'recent_7d'
                                        ? 'bg-orange-500/25 text-orange-200 border border-orange-500/50 shadow-[0_0_12px_rgba(249,115,22,0.25)]'
                                        : 'clay-card text-orange-400/80 hover:text-orange-300'
                                }`}
                            >
                                <Clock size={11} className="text-orange-400" />
                                <span>Recent 7 Days ({userPlanStats.recent7d})</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => { setUserPlanFilter('enterprise'); setUserVisibleCount(30); }}
                                className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold uppercase tracking-wider transition-all cursor-pointer shrink-0 flex items-center gap-1 ${
                                    userPlanFilter === 'enterprise'
                                        ? 'bg-purple-500/25 text-purple-200 border border-purple-500/50 shadow-[0_0_12px_rgba(168,85,247,0.2)]'
                                        : 'clay-card text-purple-400/80 hover:text-purple-300'
                                }`}
                            >
                                <Building2 size={11} className="text-purple-400" />
                                <span>Enterprise ({userPlanStats.enterprise})</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => { setUserPlanFilter('premium'); setUserVisibleCount(30); }}
                                className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold uppercase tracking-wider transition-all cursor-pointer shrink-0 flex items-center gap-1 ${
                                    userPlanFilter === 'premium'
                                        ? 'bg-amber-500/25 text-amber-200 border border-amber-500/50 shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                                        : 'clay-card text-amber-400/80 hover:text-amber-300'
                                }`}
                            >
                                <Crown size={11} className="text-amber-400" />
                                <span>Premium ({userPlanStats.premium})</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => { setUserPlanFilter('standard'); setUserVisibleCount(30); }}
                                className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold uppercase tracking-wider transition-all cursor-pointer shrink-0 flex items-center gap-1 ${
                                    userPlanFilter === 'standard'
                                        ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-500/50 shadow-[0_0_12px_rgba(16,185,129,0.2)]'
                                        : 'clay-card text-emerald-400/80 hover:text-emerald-300'
                                }`}
                            >
                                <Zap size={11} className="text-emerald-400" />
                                <span>Standard ({userPlanStats.standard})</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => { setUserPlanFilter('basic'); setUserVisibleCount(30); }}
                                className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold uppercase tracking-wider transition-all cursor-pointer shrink-0 flex items-center gap-1 ${
                                    userPlanFilter === 'basic'
                                        ? 'bg-white/15 text-white border border-white/30'
                                        : 'clay-card text-zinc-400 hover:text-white'
                                }`}
                            >
                                <Package size={11} className="text-zinc-400" />
                                <span>Basic ({userPlanStats.basic})</span>
                            </button>
                        </div>

                        {/* Search & Actions Bar */}
                        <div className="flex gap-2">
                            <div className="relative flex-1 min-w-0">
                                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-fg-3" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);
                                        setHasSearched(false);
                                        setSearchResults([]);
                                        setUserVisibleCount(30);
                                    }}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                    placeholder="Search email, UUID, or name..."
                                    className="w-full pl-10 pr-8 py-2.5 sm:py-3 bg-surface border border-white/10 rounded-2xl focus:outline-none focus:border-accent text-xs sm:text-sm font-medium text-white transition-all placeholder:text-fg-3"
                                />
                                {searchQuery && (
                                    <button
                                        onClick={() => { setSearchQuery(''); setSearchResults([]); setHasSearched(false); setUserVisibleCount(30); }}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-fg-3 hover:text-white"
                                    >
                                        <X size={14} />
                                    </button>
                                )}
                            </div>
                            <button
                                onClick={handleSearch}
                                className="clay-cta-button px-4 py-2.5 sm:px-5 sm:py-3 rounded-2xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shrink-0 transition-all active:scale-95 shadow-sm"
                            >
                                <Search size={13} />
                                <span className="hidden sm:inline">Search</span>
                            </button>
                        </div>

                        {/* Users List Grid (Windowed Slicing for Instant 60fps Performance) */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {displayUsers.slice(0, userVisibleCount).map((user, idx) => (
                                <div
                                    key={user.email || idx}
                                    className={`clay-card p-4 rounded-2xl transition-all flex flex-col justify-between relative ${
                                        user.plan === 'enterprise' ? 'border-purple-500/40 shadow-[0_0_15px_rgba(147,51,234,0.1)]' : 'hover:border-white/15'
                                    }`}
                                >
                                    <div className="space-y-3">
                                        <div className="flex items-start justify-between gap-2.5">
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                {user.image ? (
                                                    <img src={user.image} alt="" className="w-10 h-10 rounded-xl border border-white/10 shrink-0 object-cover" />
                                                ) : (
                                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent to-purple-600 flex items-center justify-center text-sm font-black shrink-0 text-white shadow-sm">
                                                        {user.name?.charAt(0) || user.email.charAt(0).toUpperCase()}
                                                    </div>
                                                )}
                                                <div className="min-w-0">
                                                    <h3 className="font-bold text-white text-xs sm:text-sm truncate">{user.name || 'Anonymous User'}</h3>
                                                    <p className="text-[11px] text-fg-2 font-mono truncate" title={user.email}>{user.email}</p>
                                                </div>
                                            </div>
                                            {getPlanBadge(user.plan || 'basic')}
                                        </div>

                                        <div className="flex items-center gap-1.5 flex-wrap">
                                            {getProviderDisplay(user)}
                                            {user.uuid && (
                                                <button
                                                    onClick={() => copyToClipboard(user.uuid || '', `u_${idx}`)}
                                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-fg-2 hover:text-white text-[10px] font-mono transition-colors cursor-pointer"
                                                    title="Copy User UUID"
                                                >
                                                    {copiedId === `u_${idx}` ? <CheckCheck size={10} className="text-emerald-400" /> : <Copy size={10} />}
                                                    <span>{user.uuid.substring(0, 8)}...</span>
                                                </button>
                                            )}
                                            {(user.planActivatedAt || user.planUpdatedAt) && (
                                                <span className="inline-flex items-center gap-1 text-[10px] text-amber-300 font-mono bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/25" title="Plan Activation/Update Timestamp">
                                                    <Sparkles size={10} className="text-amber-400" />
                                                    <span>Act: {new Date(user.planActivatedAt || user.planUpdatedAt!).toLocaleDateString()}</span>
                                                </span>
                                            )}
                                            {user.planExpiresAt && (
                                                <span className="inline-flex items-center gap-1 text-[10px] text-fg-2 font-mono bg-white/5 px-2 py-0.5 rounded-full border border-white/10" title="Plan Expiration">
                                                    <Calendar size={10} />
                                                    <span>Exp: {new Date(user.planExpiresAt).toLocaleDateString()}</span>
                                                </span>
                                            )}
                                            <span className="inline-flex items-center gap-1 text-[10px] text-zinc-400 font-mono bg-white/5 px-2 py-0.5 rounded-full border border-white/10" title={user.last_login ? `Last Login: ${new Date(user.last_login).toLocaleString()}` : `Registered: ${user.created_at ? new Date(user.created_at).toLocaleString() : 'N/A'}`}>
                                                <Clock size={10} className={user.last_login ? "text-cyan-400" : "text-zinc-500"} />
                                                <span>{user.last_login ? `Log: ${new Date(user.last_login).toLocaleDateString()}` : (user.created_at ? `Reg: ${new Date(user.created_at).toLocaleDateString()}` : 'Never')}</span>
                                            </span>
                                        </div>
                                    </div>

                                    <div className="pt-3 mt-3 border-t border-white/5">
                                        <button
                                            onClick={() => openEditModal(user)}
                                            className="w-full py-2 bg-accent/15 hover:bg-accent/25 border border-accent/40 rounded-xl text-xs font-bold uppercase tracking-wider text-accent-hi transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-98"
                                        >
                                            <Sparkles size={13} />
                                            <span>Manage Subscription</span>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Pagination / Load More Bar */}
                        {displayUsers.length > userVisibleCount && (
                            <div className="clay-card p-3 sm:p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono">
                                <span className="text-fg-3">
                                    Displaying <strong className="text-white">{Math.min(userVisibleCount, displayUsers.length)}</strong> of <strong className="text-cyan-400">{displayUsers.length}</strong> active accounts
                                </span>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setUserVisibleCount(prev => prev + 30)}
                                        className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white font-bold transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
                                    >
                                        <span>Load More (+30)</span>
                                    </button>
                                    {displayUsers.length > userVisibleCount + 30 && (
                                        <button
                                            type="button"
                                            onClick={() => setUserVisibleCount(displayUsers.length)}
                                            className="px-4 py-2 rounded-xl bg-accent/20 hover:bg-accent/30 border border-accent/40 text-accent-hi font-bold transition-all cursor-pointer active:scale-95"
                                        >
                                            <span>Show All ({displayUsers.length})</span>
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        {displayUsers.length === 0 && (
                            <div className="text-center py-12 clay-card rounded-3xl text-fg-2 space-y-3">
                                <Users size={28} className="mx-auto text-fg-3 mb-1" />
                                <p className="text-xs font-semibold text-white">
                                    {searchQuery ? `No active records matching "${searchQuery}"` : 'No registered users found'}
                                </p>
                                {searchQuery && searchQuery.includes('@') ? (
                                    <div className="pt-2">
                                        <button
                                            type="button"
                                            onClick={() => openEditModal({
                                                email: searchQuery.toLowerCase().trim(),
                                                name: searchQuery.split('@')[0],
                                                plan: 'basic',
                                                created_at: new Date()
                                            } as any)}
                                            className="px-5 py-2.5 bg-accent hover:bg-accent/80 text-white rounded-xl text-xs font-bold transition-all shadow-lg hover:scale-105 inline-flex items-center gap-2 cursor-pointer"
                                        >
                                            <Sparkles size={14} />
                                            <span>Provision & Upgrade Plan for {searchQuery.trim()}</span>
                                        </button>
                                        <p className="text-[10px] text-fg-3 font-mono mt-2">
                                            Assign plan now — user will automatically inherit this tier upon Google login
                                        </p>
                                    </div>
                                ) : searchQuery ? (
                                    <p className="text-[11px] text-fg-3 font-mono">Enter user's full email address (e.g. user@gmail.com) to provision</p>
                                ) : null}
                            </div>
                        )}
                    </div>
                )}

                {/* ========================================================
                    DEVICES TAB
                   ======================================================== */}
                {activeTab === 'devices' && (
                    <div className="space-y-4 sm:space-y-6 animate-in fade-in duration-150">
                        {/* Summary Pods */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3.5">
                            <div className="clay-card p-3 sm:p-4 rounded-2xl flex flex-col justify-between min-h-[85px]">
                                <div className="text-[10px] font-mono font-bold text-fg-2 uppercase tracking-widest flex items-center gap-1">
                                    <Smartphone size={12} className="text-accent" />
                                    <span>Total Fleet</span>
                                </div>
                                <div className="text-2xl sm:text-3xl font-black text-white mt-1">{fleetStats.total}</div>
                            </div>

                            <div className="clay-card p-3 sm:p-4 rounded-2xl flex flex-col justify-between min-h-[85px] border-emerald-500/30">
                                <div className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                    <span>Online Endpoints</span>
                                </div>
                                <div className="text-2xl sm:text-3xl font-black text-emerald-400 mt-1">{fleetStats.online}</div>
                            </div>

                            <div className="clay-card p-3 sm:p-4 rounded-2xl flex flex-col justify-between min-h-[85px]">
                                <div className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-zinc-500" />
                                    <span>Offline</span>
                                </div>
                                <div className="text-2xl sm:text-3xl font-black text-zinc-400 mt-1">{fleetStats.offline}</div>
                            </div>
                        </div>

                        {/* Controls & Search */}
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 rounded-2xl bg-[#0e1015] border border-white/[0.08] p-3">
                            <div className="relative flex-1 min-w-0">
                                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/35" />
                                <input
                                    type="text"
                                    value={deviceSearch}
                                    onChange={(e) => setDeviceSearch(e.target.value)}
                                    placeholder="Filter device model, ID, or user UUID..."
                                    className="w-full pl-9 pr-8 py-2 bg-[#08090c] border border-white/10 focus:border-orange-500/60 rounded-xl text-xs font-mono text-white placeholder-white/30 outline-none"
                                />
                                {deviceSearch && (
                                    <button type="button" onClick={() => setDeviceSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white">
                                        <X size={13} />
                                    </button>
                                )}
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                                {(['all', 'online', 'offline'] as const).map(st => (
                                    <button
                                        key={st}
                                        type="button"
                                        onClick={() => setDeviceStatusFilter(st)}
                                        className={`px-3 py-2 rounded-xl text-[11px] font-mono font-bold uppercase cursor-pointer transition-colors ${
                                            deviceStatusFilter === st
                                                ? 'bg-white/12 text-white border border-white/20'
                                                : 'bg-[#08090c] text-white/45 border border-white/[0.07] hover:text-white'
                                        }`}
                                    >
                                        {st}
                                    </button>
                                ))}
                                <button
                                    type="button"
                                    onClick={() => session?.user?.email && fetchDevices(session.user.email)}
                                    disabled={devicesLoading}
                                    className="px-3 py-2 rounded-xl bg-orange-500/15 hover:bg-orange-500/25 border border-orange-500/35 text-orange-300 text-[11px] font-mono font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                                >
                                    <RefreshCw size={12} className={devicesLoading ? 'animate-spin' : ''} />
                                    <span className="hidden sm:inline">Refresh</span>
                                </button>
                            </div>
                        </div>

                        {/* Live & Recent Fleet Endpoints Table */}
                        <div className="rounded-2xl bg-[#0e1015] overflow-hidden border border-white/[0.08]">
                            <div className="px-4 py-3 border-b border-white/[0.07] flex items-center justify-between text-xs font-mono text-white/50">
                                <span>Showing {Math.min(100, filteredDevices.length)} of {filteredDevices.length} matching endpoints</span>
                                <span>Online First</span>
                            </div>
                            <div className="divide-y divide-white/[0.05] max-h-[460px] overflow-y-auto custom-scrollbar">
                                {filteredDevices.slice(0, 100).map((d, idx) => (
                                    <div key={`${d.uuid || ''}_${d.deviceId}_${idx}`} className="px-4 py-3 flex items-center justify-between gap-3 text-xs font-mono hover:bg-white/[0.02]">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <span className={`w-2 h-2 rounded-full shrink-0 ${d.online ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-zinc-600'}`} />
                                            <div className="min-w-0">
                                                <div className="text-white font-bold truncate">{d.name || d.model || 'Android Device'}</div>
                                                <div className="text-[10px] text-white/40 truncate">{d.deviceId} · {d.uuid || 'no-uuid'}</div>
                                            </div>
                                        </div>
                                        <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold shrink-0 ${d.online ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30' : 'bg-white/[0.04] text-zinc-400 border border-white/[0.07]'}`}>
                                            {d.online ? 'ONLINE' : 'OFFLINE'}
                                        </span>
                                    </div>
                                ))}
                                {filteredDevices.length === 0 && (
                                    <div className="py-12 text-center text-xs font-mono text-white/40">No endpoints match this filter.</div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* ========================================================
                    MEDIA / S3 CLOUD VAULT TAB — USER FOLDERS SYSTEM
                   ======================================================== */}
                {activeTab === 'media' && (
                    <div className="space-y-4 sm:space-y-6 animate-in fade-in duration-150">
                        
                        {/* ── VIEW A: ALL USER FOLDERS GRID ── */}
                        {!selectedUserFolder ? (
                            <div className="space-y-4 sm:space-y-5">
                                {/* Media Metric Pods */}
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5">
                                    <div className="clay-card p-3 sm:p-4 rounded-2xl flex flex-col justify-between min-h-[85px] border-cyan-500/20">
                                        <div className="text-[10px] font-mono font-bold text-cyan-300 uppercase tracking-widest flex items-center gap-1.5">
                                            <Folder size={13} className="text-cyan-400" />
                                            <span>User Vaults</span>
                                        </div>
                                        <div className="text-2xl sm:text-3xl font-black text-white mt-1">
                                            {folderPlanStats.all}
                                        </div>
                                    </div>

                                    <div className="clay-card p-3 sm:p-4 rounded-2xl flex flex-col justify-between min-h-[85px] border-purple-500/30">
                                        <div className="text-[10px] font-mono font-bold text-purple-300 uppercase tracking-widest flex items-center gap-1.5">
                                            <Building2 size={13} className="text-purple-400" />
                                            <span>Enterprise</span>
                                        </div>
                                        <div className="text-2xl sm:text-3xl font-black text-purple-300 mt-1">
                                            {folderPlanStats.enterprise}
                                        </div>
                                    </div>

                                    <div className="clay-card p-3 sm:p-4 rounded-2xl flex flex-col justify-between min-h-[85px] border-amber-500/20">
                                        <div className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                                            <Crown size={13} className="text-amber-400" />
                                            <span>Premium</span>
                                        </div>
                                        <div className="text-2xl sm:text-3xl font-black text-amber-400 mt-1">
                                            {folderPlanStats.premium}
                                        </div>
                                    </div>

                                    <div className="clay-card p-3 sm:p-4 rounded-2xl flex flex-col justify-between min-h-[85px] border-emerald-500/20">
                                        <div className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
                                            <Zap size={13} className="text-emerald-400" />
                                            <span>Standard</span>
                                        </div>
                                        <div className="text-2xl sm:text-3xl font-black text-emerald-400 mt-1">
                                            {folderPlanStats.standard}
                                        </div>
                                    </div>
                                </div>

                                {/* Folder Plan Filter Pills */}
                                <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-1 no-scrollbar flex-nowrap sm:flex-wrap">
                                    <button
                                        type="button"
                                        onClick={() => setFolderPlanFilter('all')}
                                        className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold uppercase tracking-wider transition-all cursor-pointer shrink-0 ${
                                            folderPlanFilter === 'all'
                                                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                                                : 'clay-card text-fg-2 hover:text-white'
                                        }`}
                                    >
                                        All Vaults ({folderPlanStats.all})
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFolderPlanFilter('enterprise')}
                                        className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold uppercase tracking-wider transition-all cursor-pointer shrink-0 flex items-center gap-1 ${
                                            folderPlanFilter === 'enterprise'
                                                ? 'bg-purple-500/25 text-purple-200 border border-purple-500/50 shadow-[0_0_12px_rgba(168,85,247,0.2)]'
                                                : 'clay-card text-purple-400/80 hover:text-purple-300'
                                        }`}
                                    >
                                        <Building2 size={11} className="text-purple-400" />
                                        <span>Enterprise ({folderPlanStats.enterprise})</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFolderPlanFilter('premium')}
                                        className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold uppercase tracking-wider transition-all cursor-pointer shrink-0 flex items-center gap-1 ${
                                            folderPlanFilter === 'premium'
                                                ? 'bg-amber-500/25 text-amber-200 border border-amber-500/50 shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                                                : 'clay-card text-amber-400/80 hover:text-amber-300'
                                        }`}
                                    >
                                        <Crown size={11} className="text-amber-400" />
                                        <span>Premium ({folderPlanStats.premium})</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFolderPlanFilter('standard')}
                                        className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold uppercase tracking-wider transition-all cursor-pointer shrink-0 flex items-center gap-1 ${
                                            folderPlanFilter === 'standard'
                                                ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-500/50 shadow-[0_0_12px_rgba(16,185,129,0.2)]'
                                                : 'clay-card text-emerald-400/80 hover:text-emerald-300'
                                        }`}
                                    >
                                        <Zap size={11} className="text-emerald-400" />
                                        <span>Standard ({folderPlanStats.standard})</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFolderPlanFilter('basic')}
                                        className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold uppercase tracking-wider transition-all cursor-pointer shrink-0 flex items-center gap-1 ${
                                            folderPlanFilter === 'basic'
                                                ? 'bg-white/15 text-white border border-white/30'
                                                : 'clay-card text-zinc-400 hover:text-white'
                                        }`}
                                    >
                                        <Package size={11} className="text-zinc-400" />
                                        <span>Basic ({folderPlanStats.basic})</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFolderPlanFilter('has_media')}
                                        className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold uppercase tracking-wider transition-all cursor-pointer shrink-0 flex items-center gap-1 ${
                                            folderPlanFilter === 'has_media'
                                                ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-500/50'
                                                : 'clay-card text-cyan-400/70 hover:text-cyan-300'
                                        }`}
                                    >
                                        <HardDrive size={11} className="text-cyan-400" />
                                        <span>With Media ({folderPlanStats.withMedia})</span>
                                    </button>
                                </div>

                                {/* Folder Search Bar */}
                                <div className="flex gap-2">
                                    <div className="relative flex-1 min-w-0">
                                        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-fg-3" />
                                        <input
                                            type="text"
                                            value={folderSearchQuery}
                                            onChange={(e) => setFolderSearchQuery(e.target.value)}
                                            placeholder="Search user vaults by email, name, or UUID..."
                                            className="w-full pl-10 pr-8 py-2.5 sm:py-3 bg-surface border border-white/10 rounded-2xl focus:outline-none focus:border-cyan-500 text-xs sm:text-sm font-medium text-white transition-all placeholder:text-fg-3"
                                        />
                                        {folderSearchQuery && (
                                            <button
                                                onClick={() => setFolderSearchQuery('')}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-fg-3 hover:text-white"
                                            >
                                                <X size={14} />
                                            </button>
                                        )}
                                    </div>
                                    <button
                                        onClick={fetchUserFolders}
                                        disabled={isFoldersLoading}
                                        className="clay-cta-button px-4 py-2.5 sm:px-5 sm:py-3 rounded-2xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shrink-0 transition-all active:scale-95 disabled:opacity-50"
                                        title="Scan Cloud Storage"
                                    >
                                        <RefreshCw size={13} className={isFoldersLoading ? 'animate-spin' : ''} />
                                        <span className="hidden sm:inline">{isFoldersLoading ? 'Scanning...' : 'Scan Vaults'}</span>
                                    </button>
                                </div>

                                {/* User Folders Grid */}
                                {isFoldersLoading && filteredFolders.length === 0 ? (
                                    <div className="text-center py-16 clay-card rounded-3xl space-y-2">
                                        <div className="w-10 h-10 border-2 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin mx-auto" />
                                        <p className="text-fg-2 text-xs font-mono">Scanning user vaults from cloud storage...</p>
                                    </div>
                                ) : filteredFolders.length === 0 ? (
                                    <div className="text-center py-16 clay-card rounded-3xl text-fg-2 space-y-2">
                                        <Folder size={36} className="mx-auto text-cyan-500/40" />
                                        <p className="text-sm font-bold text-white">No user media folders match this filter</p>
                                        <p className="text-xs text-white/40 font-mono">Try switching filters or clearing your search query.</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
                                        {filteredFolders.map((folder) => {
                                            const owner = folder.user;
                                            const email = owner?.email || 'Unregistered UUID';
                                            const name = owner?.name || (email.includes('@') ? email.split('@')[0] : 'Device Node');
                                            const hasMedia = folder.total > 0;

                                            return (
                                                <div
                                                    key={folder.uuid}
                                                    onClick={() => openUserFolder(folder)}
                                                    className={`clay-card p-4 sm:p-5 rounded-2xl flex flex-col justify-between gap-3.5 transition-all hover:scale-[1.015] active:scale-[0.985] cursor-pointer group relative overflow-hidden shadow-lg ${
                                                        owner?.plan === 'enterprise'
                                                            ? 'border-purple-500/40 hover:border-purple-500/70'
                                                            : owner?.plan === 'premium'
                                                                ? 'border-amber-500/30 hover:border-amber-500/60'
                                                                : 'hover:border-cyan-500/40'
                                                    }`}
                                                >
                                                    {/* Top Row: Icon + Badges */}
                                                    <div className="flex items-center justify-between gap-2">
                                                        <div className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all shrink-0 ${
                                                            owner?.plan === 'enterprise'
                                                                ? 'bg-purple-500/15 border border-purple-500/30 text-purple-300'
                                                                : owner?.plan === 'premium'
                                                                    ? 'bg-amber-500/15 border border-amber-500/30 text-amber-300'
                                                                    : 'bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 group-hover:scale-105'
                                                        }`}>
                                                            <Folder className="w-5 h-5" />
                                                        </div>
                                                        <div className="flex items-center gap-1.5 flex-wrap justify-end">
                                                            {getPlanBadge(owner?.plan || 'basic')}
                                                            {hasMedia ? (
                                                                <span className="text-[10px] font-mono font-black px-2.5 py-0.5 rounded-lg border text-cyan-300 bg-cyan-500/15 border-cyan-500/30">
                                                                    {folder.total} {folder.total === 1 ? 'item' : 'items'}
                                                                </span>
                                                            ) : (
                                                                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg border text-cyan-300/80 bg-cyan-500/10 border-cyan-500/20 flex items-center gap-1">
                                                                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                                                                    <span>Vault Ready</span>
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* User Info */}
                                                    <div className="min-w-0 space-y-1">
                                                        <h4 className="text-sm sm:text-[16px] font-black text-white truncate group-hover:text-cyan-300 transition-colors">
                                                            {name}
                                                        </h4>
                                                        <p className="text-xs text-white/50 font-mono truncate">
                                                            {email}
                                                        </p>
                                                        <div className="flex items-center gap-1.5 text-[10px] text-zinc-500 font-mono pt-0.5">
                                                            <span>UUID:</span>
                                                            <span className="truncate">{folder.uuid}</span>
                                                        </div>
                                                    </div>

                                                    {/* Footer: Media Breakdown + Open Action */}
                                                    <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs font-mono">
                                                        <span className="text-[11px]">
                                                            {hasMedia ? (
                                                                <span className="text-white/50">{folder.images} imgs • {folder.videos} vids</span>
                                                            ) : (
                                                                <span className="text-cyan-400/60 font-semibold flex items-center gap-1">
                                                                    <HardDrive size={11} className="text-cyan-400/60" />
                                                                    <span>Cloud Storage Active</span>
                                                                </span>
                                                            )}
                                                        </span>
                                                        <span className="text-cyan-400 font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                                                            <span>Open Vault</span>
                                                            <ChevronRight size={13} />
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        ) : (
                            /* ── VIEW B: INSIDE SELECTED USER'S VAULT ── */
                            <div className="space-y-4 sm:space-y-5 animate-in fade-in duration-150">
                                {/* Navigation & User Header */}
                                <div className="clay-card p-3.5 sm:p-4 rounded-2xl flex items-center justify-between gap-3 flex-wrap">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <button
                                            type="button"
                                            onClick={() => setSelectedUserFolder(null)}
                                            className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/15 text-white/70 hover:text-white flex items-center justify-center transition-all cursor-pointer border border-white/10 active:scale-95 shrink-0"
                                            title="Back to All User Folders"
                                        >
                                            <ArrowLeft size={16} />
                                        </button>
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                                <h3 className="text-sm sm:text-[16px] font-black text-white truncate">
                                                    {selectedUserFolder.user?.name || (selectedUserFolder.user?.email && selectedUserFolder.user.email.includes('@') ? selectedUserFolder.user.email.split('@')[0] : 'User Vault')}
                                                </h3>
                                                {getPlanBadge(selectedUserFolder.user?.plan || 'basic')}
                                            </div>
                                            <p className="text-[11px] text-zinc-400 font-mono truncate">
                                                UUID: {selectedUserFolder.uuid} • {displayedFiles.length} assets visible
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setSelectedUserFolder(null)}
                                            className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white text-xs font-bold transition-all cursor-pointer"
                                        >
                                            All Folders
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => openUserFolder(selectedUserFolder)}
                                            disabled={isFolderFilesLoading}
                                            className="clay-cta-button px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer active:scale-95 disabled:opacity-50"
                                        >
                                            <RefreshCw size={12} className={isFolderFilesLoading ? 'animate-spin' : ''} />
                                            <span>{isFolderFilesLoading ? 'Syncing...' : 'Sync Vault'}</span>
                                        </button>
                                    </div>
                                </div>

                                {/* Filter Pills */}
                                <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-1 no-scrollbar flex-nowrap sm:flex-wrap">
                                    {(['all', 'image', 'video', 'enterprise'] as const).map(filter => (
                                        <button
                                            key={filter}
                                            onClick={() => { setMediaFilter(filter); setVisibleCount(30); }}
                                            className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold uppercase tracking-wider transition-all cursor-pointer shrink-0 ${
                                                mediaFilter === filter
                                                    ? filter === 'enterprise'
                                                        ? 'bg-purple-500/25 text-purple-200 border border-purple-500/50'
                                                        : filter === 'video'
                                                            ? 'bg-danger/20 text-danger border border-danger/40'
                                                            : filter === 'image'
                                                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                                                                : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40'
                                                    : 'clay-card text-fg-2 hover:text-white'
                                            }`}
                                        >
                                            {filter === 'all' && `All (${folderFiles.length})`}
                                            {filter === 'image' && `Images (${imageCount})`}
                                            {filter === 'video' && `Videos (${videoCount})`}
                                            {filter === 'enterprise' && `Enterprise (${enterpriseMediaCount})`}
                                        </button>
                                    ))}
                                </div>

                                {/* Bulk Action Bar */}
                                {displayedFiles.length > 0 && (
                                    <div className="flex items-center justify-between clay-card p-3 rounded-2xl flex-wrap gap-2">
                                        <button
                                            onClick={selectAll}
                                            className="text-xs font-bold text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer flex items-center gap-1.5"
                                        >
                                            <Check size={13} />
                                            <span>
                                                {selectedFiles.size === displayedFiles.filter(f => !isEnterpriseAsset(f.id)).length && selectedFiles.size > 0
                                                    ? 'Deselect All'
                                                    : `Select All Non-Enterprise (${displayedFiles.filter(f => !isEnterpriseAsset(f.id)).length})`}
                                            </span>
                                        </button>
                                        {selectedFiles.size > 0 && (
                                            <button
                                                onClick={() => setDeleteConfirm(true)}
                                                className="px-3.5 py-1.5 bg-danger/20 hover:bg-danger/30 border border-danger/40 text-danger rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer active:scale-95 flex items-center gap-1.5"
                                            >
                                                <Trash2 size={12} />
                                                <span>Delete ({selectedFiles.size})</span>
                                            </button>
                                        )}
                                    </div>
                                )}

                                {/* Media Grid with FastImage & WindowedMediaCard Virtualization */}
                                {isFolderFilesLoading ? (
                                    <div className="text-center py-16 clay-card rounded-3xl space-y-2">
                                        <div className="w-10 h-10 border-2 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin mx-auto" />
                                        <p className="text-fg-2 text-xs font-mono">Loading user media assets directly from cloud storage...</p>
                                    </div>
                                ) : displayedFiles.length === 0 ? (
                                    <div className="text-center py-16 clay-card rounded-3xl text-fg-2 space-y-2">
                                        <HardDrive size={32} className="mx-auto text-fg-3" />
                                        <p className="text-xs font-semibold text-white">No media assets found in this folder</p>
                                        <p className="text-[11px] text-white/40 font-mono">No synchronized photos or videos match your active filter.</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-3">
                                        {currentlyVisibleFiles.map((file, idx) => {
                                            const isEnterprise = isEnterpriseAsset(file.id);
                                            const isSelected = selectedFiles.has(file.id);
                                            const owner = getFileOwner(file.id);

                                            return (
                                                <WindowedMediaCard key={file.id} overscan={350} className="w-full aspect-square">
                                                    <div
                                                        className={`relative w-full h-full group rounded-2xl overflow-hidden border-2 transition-all cursor-pointer bg-surface ${
                                                            isEnterprise
                                                                ? 'border-purple-500/40'
                                                                : isSelected
                                                                    ? 'border-cyan-400 scale-[0.98]'
                                                                    : 'border-white/5 hover:border-white/20'
                                                        }`}
                                                    >
                                                        {/* Select Checkbox / Enterprise Protection Lock */}
                                                        {isEnterprise ? (
                                                            <div
                                                                title="Protected Enterprise Asset"
                                                                className="absolute top-1.5 left-1.5 z-10 w-6 h-6 rounded-lg bg-purple-950/90 text-purple-300 border border-purple-500/50 flex items-center justify-center text-xs font-black shadow-md"
                                                            >
                                                                <Lock size={11} />
                                                            </div>
                                                        ) : (
                                                            <button
                                                                onClick={(e) => { e.stopPropagation(); toggleFileSelect(file.id); }}
                                                                className={`absolute top-1.5 left-1.5 z-10 w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black transition-all cursor-pointer ${
                                                                    isSelected
                                                                        ? 'bg-cyan-500 text-zinc-950 shadow-md'
                                                                        : 'bg-black/70 text-white/60 opacity-90 border border-white/20'
                                                                }`}
                                                            >
                                                                {isSelected && <Check size={12} strokeWidth={3} />}
                                                            </button>
                                                        )}

                                                        {/* Type Badge */}
                                                        <div className="absolute top-1.5 right-1.5 z-10 flex flex-col items-end gap-1 pointer-events-none">
                                                            <span className={`px-1.5 py-0.2 rounded text-[9px] font-black uppercase tracking-wider flex items-center gap-0.5 ${
                                                                file.resource_type === 'video' ? 'bg-danger/90 text-white' : 'bg-emerald-500/90 text-white'
                                                            }`}>
                                                                {file.resource_type === 'video' ? <VideoIcon size={9} /> : <ImageIcon size={9} />}
                                                                <span>{file.resource_type === 'video' ? 'VID' : 'IMG'}</span>
                                                            </span>
                                                        </div>

                                                        {/* Thumbnail Container with FastImage & Video Frame */}
                                                        <div onClick={() => setMediaPreview(file)} className="w-full h-full bg-[#0c0d10] relative overflow-hidden">
                                                            {file.resource_type === 'video' ? (
                                                                <VideoThumbnail src={file.url} />
                                                            ) : (
                                                                <FastImage
                                                                    src={file.url}
                                                                    alt=""
                                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                                                                    priority={idx < 12}
                                                                />
                                                            )}
                                                        </div>

                                                        {/* Metadata Overlay */}
                                                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/95 via-black/70 to-transparent p-1.5 pointer-events-none">
                                                            <p className="text-[9px] text-zinc-300 font-mono truncate">
                                                                {new Date(file.created_at).toLocaleDateString()}
                                                                {file.size ? ` • ${formatFileSize(file.size)}` : ''}
                                                            </p>
                                                            {owner && (
                                                                <p className="text-[8px] text-purple-300/80 font-mono truncate">
                                                                    {owner.email.split('@')[0]}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </WindowedMediaCard>
                                            );
                                        })}
                                    </div>
                                )}

                                {/* Load More Button */}
                                {!isFolderFilesLoading && visibleCount < displayedFiles.length && (
                                    <div className="mt-6 text-center pb-6">
                                        <button
                                            onClick={() => setVisibleCount(prev => prev + 30)}
                                            className="clay-card px-5 py-2.5 rounded-2xl text-xs font-bold tracking-wider uppercase transition-all active:scale-95 cursor-pointer text-white"
                                        >
                                            Load More ({displayedFiles.length - visibleCount} remaining)
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </main>

            {/* ========================================================
                MEDIA PREVIEW MODAL
               ======================================================== */}
            {mediaPreview && (
                <div
                    className="fixed inset-0 bg-black/95 backdrop-blur-md flex items-center justify-center z-50 p-3 sm:p-4"
                    onClick={() => setMediaPreview(null)}
                >
                    <div className="relative max-w-4xl w-full max-h-[92vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between pb-2">
                            {isEnterpriseAsset(mediaPreview.id) ? (
                                <div className="px-3 py-1 bg-purple-500/20 border border-purple-500/40 text-purple-300 rounded-full text-[11px] font-bold flex items-center gap-1.5">
                                    <Lock size={11} />
                                    <span>Enterprise Protected</span>
                                </div>
                            ) : (
                                <button
                                    onClick={() => { deleteR2Files([mediaPreview.id]); setMediaPreview(null); }}
                                    className="px-3 py-1 bg-danger/20 hover:bg-danger/30 border border-danger/40 text-danger rounded-full text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5"
                                >
                                    <Trash2 size={11} />
                                    <span>Delete</span>
                                </button>
                            )}

                            <button
                                onClick={() => setMediaPreview(null)}
                                className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors cursor-pointer"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <div className="rounded-2xl overflow-hidden clay-card border border-white/10 shadow-2xl flex-1 flex items-center justify-center bg-black">
                            {mediaPreview.resource_type === 'video' ? (
                                <video
                                    src={mediaPreview.url}
                                    controls
                                    autoPlay
                                    playsInline
                                    className="w-full max-h-[75vh] object-contain"
                                />
                            ) : (
                                <img
                                    src={mediaPreview.url}
                                    alt=""
                                    className="w-full max-h-[75vh] object-contain"
                                />
                            )}
                        </div>

                        <p className="text-center text-fg-2 text-[10px] font-mono mt-2 truncate">{mediaPreview.id}</p>
                    </div>
                </div>
            )}

            {/* ========================================================
                DELETE CONFIRMATION MODAL
               ======================================================== */}
            {deleteConfirm && (
                <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center z-50 p-4">
                    <div className="clay-card p-5 sm:p-6 w-full max-w-sm rounded-3xl shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
                        <div className="text-center space-y-1.5">
                            <div className="w-10 h-10 rounded-2xl bg-danger/20 text-danger flex items-center justify-center mx-auto mb-2">
                                <AlertTriangle size={20} />
                            </div>
                            <h2 className="text-[16px] font-extrabold text-white">Permanently Delete?</h2>
                            <p className="text-xs text-fg-2">
                                Delete <span className="text-white font-bold">{selectedFiles.size} asset(s)</span> from Cloudflare R2 storage. This action cannot be undone.
                            </p>
                        </div>
                        <div className="flex gap-2.5">
                            <button
                                onClick={() => setDeleteConfirm(false)}
                                className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 rounded-2xl text-xs font-bold transition-colors cursor-pointer text-white"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => deleteR2Files(Array.from(selectedFiles))}
                                disabled={r2Loading}
                                className="flex-1 py-2.5 bg-danger hover:bg-danger/80 text-white rounded-2xl text-xs font-extrabold transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
                            >
                                {r2Loading ? <RefreshCw size={12} className="animate-spin" /> : <Trash2 size={12} />}
                                <span>{r2Loading ? 'Deleting...' : 'Delete'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ========================================================
                MANAGE USER SUBSCRIPTION TIER MODAL
               ======================================================== */}
            {selectedUser && (
                <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 z-50 animate-in fade-in duration-150">
                    <div className="clay-card p-5 sm:p-7 w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
                        <div className="w-10 h-1 bg-white/20 rounded-full mx-auto sm:hidden" />
                        <div>
                            <div className="flex items-center justify-between">
                                <h2 className="text-[16px] sm:text-lg font-extrabold text-white flex items-center gap-1.5">
                                    <Sparkles size={16} className="text-accent" />
                                    <span>Manage Tier</span>
                                </h2>
                                <button onClick={() => setSelectedUser(null)} className="text-fg-3 hover:text-white p-1">
                                    <X size={15} />
                                </button>
                            </div>
                            <p className="text-xs text-purple-300 font-mono mt-0.5 truncate">{selectedUser.email}</p>
                            <div className="flex items-center gap-2 mt-2 flex-wrap text-[10px] font-mono text-zinc-400">
                                {(selectedUser.planActivatedAt || selectedUser.planUpdatedAt) && (
                                    <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-300 border border-amber-500/20">
                                        Active: {new Date(selectedUser.planActivatedAt || selectedUser.planUpdatedAt!).toLocaleDateString()}
                                    </span>
                                )}
                                {selectedUser.last_login && (
                                    <span className="px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                                        Login: {new Date(selectedUser.last_login).toLocaleDateString()}
                                    </span>
                                )}
                                {selectedUser.created_at && (
                                    <span className="px-2 py-0.5 rounded-md bg-white/5 text-zinc-400 border border-white/10">
                                        Reg: {new Date(selectedUser.created_at).toLocaleDateString()}
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="space-y-3.5">
                            <div>
                                <label className="block text-[11px] font-bold uppercase tracking-wider text-fg-2 mb-2">Select Tier</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {(['basic', 'premium', 'enterprise'] as const).map(plan => (
                                        <button
                                            key={plan}
                                            onClick={() => setNewPlan(plan)}
                                            className={`py-2.5 px-2 rounded-2xl text-xs font-black capitalize transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                                                newPlan === plan
                                                    ? plan === 'enterprise'
                                                        ? 'bg-purple-600/30 text-purple-200 border-2 border-purple-500'
                                                        : plan === 'premium'
                                                            ? 'bg-amber-500/30 text-amber-200 border-2 border-amber-500'
                                                            : 'bg-white/10 text-white border-2 border-white/40'
                                                    : 'bg-surface text-fg-2 border border-white/5 hover:bg-white/5'
                                            }`}
                                        >
                                            {plan === 'enterprise' && <Building2 size={12} />}
                                            {plan === 'premium' && <Crown size={12} />}
                                            {plan === 'basic' && <Package size={12} />}
                                            <span>{plan === 'enterprise' ? 'Ent. (40)' : plan}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {newPlan !== 'basic' && (
                                <div className="space-y-2.5">
                                    <div className="flex items-center justify-between">
                                        <label className="text-[11px] font-bold uppercase tracking-wider text-fg-2">Expiry Date</label>
                                        {expiryDate && (
                                            <button onClick={() => applyDatePreset(null)} className="text-[10px] text-accent hover:underline">
                                                Set Lifetime
                                            </button>
                                        )}
                                    </div>

                                    {/* Quick Preset Buttons */}
                                    <div className="grid grid-cols-5 gap-1">
                                        {[
                                            { label: '+1M', months: 1 },
                                            { label: '+3M', months: 3 },
                                            { label: '+6M', months: 6 },
                                            { label: '+1Y', months: 12 },
                                            { label: 'Life', months: null }
                                        ].map((preset, pIdx) => (
                                            <button
                                                key={pIdx}
                                                type="button"
                                                onClick={() => applyDatePreset(preset.months)}
                                                className="py-1 rounded-xl text-[10px] font-bold bg-white/5 hover:bg-white/10 border border-white/5 text-fg-2 hover:text-white transition-colors cursor-pointer text-center"
                                            >
                                                {preset.label}
                                            </button>
                                        ))}
                                    </div>

                                    <input
                                        type="date"
                                        value={expiryDate}
                                        onChange={(e) => setExpiryDate(e.target.value)}
                                        className="w-full px-3.5 py-2.5 bg-surface border border-white/10 rounded-2xl focus:outline-none focus:border-accent text-xs sm:text-sm font-medium text-white"
                                    />
                                    <p className="text-[10px] text-fg-3 font-mono">
                                        {expiryDate ? `Expires on ${new Date(expiryDate).toLocaleDateString()}` : 'Permanent Lifetime Subscription'}
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-2.5 pt-1">
                            <button
                                onClick={() => setSelectedUser(null)}
                                className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 rounded-2xl text-xs font-bold transition-colors cursor-pointer text-white"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSetPlan}
                                disabled={isLoading}
                                className="flex-1 py-2.5 clay-cta-button rounded-2xl font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
                            >
                                {isLoading ? <RefreshCw size={12} className="animate-spin" /> : <Check size={12} />}
                                <span>{isLoading ? 'Saving...' : 'Save'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
