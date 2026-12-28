"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSession, signIn, signOut } from "next-auth/react";
import { motion, AnimatePresence } from 'framer-motion';
import VideoThumbnail from '@/components/VideoThumbnail';
import {
    ShieldCheck, Users, Smartphone, HardDrive,
    Search, RefreshCw, LogOut, Check, X, Calendar, Clock,
    Crown, Building2, Zap, Package, Lock, AlertTriangle, CheckCircle2,
    Sparkles, Trash2, Key, Image as ImageIcon, Video as VideoIcon,
    Copy, CheckCheck, Folder, ArrowLeft, ChevronRight, TrendingUp, Activity, DollarSign,
    SlidersHorizontal
} from 'lucide-react';
import { FastImage, WindowedMediaCard } from '@/components/FastThumbnail';
import {
    AdminNotificationBell,
    ResellersAdminTab,
    type AdminResellerItem
} from '@/components/admin/ResellerAdminPanel';

interface User {
    email: string;
    name?: string;
    uuid?: string;
    plan: 'basic' | 'standard' | 'premium' | 'enterprise';
    planExpiresAt?: string | null;
    planUpdatedAt?: string | null;
    planActivatedAt?: string | null;
    customMaxDevices?: number | null;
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
    const [activeTab, setActiveTab] = useState<'users' | 'devices' | 'media' | 'resellers'>('users');
    const [resellers, setResellers] = useState<AdminResellerItem[]>([]);
    const [resellersLoading, setResellersLoading] = useState(false);
    const [pendingResellersCount, setPendingResellersCount] = useState(0);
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
    const [customMaxDevicesInput, setCustomMaxDevicesInput] = useState('');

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

    const fetchDevices = async () => {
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

    const fetchUsers = async () => {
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
            const parsedMax = newPlan === 'enterprise' && customMaxDevicesInput.trim() !== ''
                ? Math.floor(Number(customMaxDevicesInput))
                : null;
            if (newPlan === 'enterprise' && parsedMax !== null && (!Number.isFinite(parsedMax) || parsedMax < 1 || parsedMax > 1000)) {
                setError('Custom Enterprise device limit must be between 1 and 1000.');
                setIsLoading(false);
                return;
            }
            const res = await fetch('/api/admin/set-plan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: selectedUser.email,
                    plan: newPlan,
                    expiresAt: expiryDate || null,
                    customMaxDevices: parsedMax
                })
            });
            if (res.ok) {
                const limitNote = newPlan === 'enterprise' && parsedMax && parsedMax !== 40 ? ` (${parsedMax} devices)` : '';
                setSuccess(`Plan updated to ${newPlan.toUpperCase()}${limitNote} for ${selectedUser.email}`);
                setSelectedUser(null);
                fetchUsers();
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
                const updatedCounts = { total: data.length, images: imgs, videos: vids };
                setFolderCountsMap(prev => ({ ...prev, [folder.uuid]: updatedCounts }));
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
        setR2Loading(true);
        try {
            const CHUNK_SIZE = 500;
            let totalDeleted = 0;

            for (let i = 0; i < deletableIds.length; i += CHUNK_SIZE) {
                const chunk = deletableIds.slice(i, i + CHUNK_SIZE);
                const res = await fetch('/api/admin/r2-delete', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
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
            setSuccess(`Deleted ${totalDeleted} file(s)` + (enterpriseCount > 0 ? ` (${enterpriseCount} Enterprise protected)` : ''));
            setDeleteConfirm(false);
        } catch {
            setError('Delete failed during operation');
        } finally {
            setIsFolderFilesLoading(false);
            setR2Loading(false);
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
        setCustomMaxDevicesInput(user.customMaxDevices && user.customMaxDevices > 0 ? String(user.customMaxDevices) : '');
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

    const fetchResellers = useCallback(async () => {
        if (!session?.user?.email) return;
        setResellersLoading(true);
        try {
            const res = await fetch('/api/admin/resellers', { cache: 'no-store' });
            if (res.ok) {
                const data = await res.json();
                setResellers(Array.isArray(data.resellers) ? data.resellers : []);
                setPendingResellersCount(Number(data.pendingCount) || 0);
            }
        } catch {}
        finally {
            setResellersLoading(false);
        }
    }, [session?.user?.email]);

    useEffect(() => {
        if (isAuthorized) {
            fetchResellers();
        }
    }, [isAuthorized, fetchResellers]);

    useEffect(() => {
        if (isAuthorized && activeTab === 'resellers') {
            fetchResellers();
        }
    }, [activeTab, isAuthorized, fetchResellers]);

    const handleSyncActive = () => {
        if (activeTab === 'users') fetchUsers();
        else if (activeTab === 'devices') fetchDevices();
        else if (activeTab === 'resellers') fetchResellers();
        else fetchUserFolders();
    };

    const handleExit = () => {
        try {
            localStorage.removeItem('admin_authorized');
            localStorage.removeItem('admin_email');
        } catch {}
        signOut({ callbackUrl: '/adminh4k3r009' });
    };

    const getPlanBadge = (plan: string) => {
        switch (plan) {
            case 'enterprise':
                return (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase tracking-wider bg-purple-500/10 text-purple-300 border border-purple-500/25 shrink-0">
                        <Building2 size={10} />
                        Enterprise
                    </span>
                );
            case 'premium':
                return (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase tracking-wider bg-amber-500/10 text-amber-300 border border-amber-500/25 shrink-0">
                        <Crown size={10} />
                        Premium
                    </span>
                );
            case 'standard':
                return (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-300 border border-emerald-500/25 shrink-0">
                        <Zap size={10} />
                        Legacy
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase tracking-wider bg-zinc-800/80 text-zinc-400 border border-zinc-700/60 shrink-0">
                        <Package size={10} />
                        Basic
                    </span>
                );
        }
    };

    const getProviderDisplay = (user: User) => {
        const isGoogle = user.provider === 'google' || user.image?.includes('googleusercontent') || user.image?.includes('google');
        return isGoogle ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-300 text-[10px] font-medium">
                <svg className="w-2.5 h-2.5 shrink-0" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>
                Google
            </span>
        ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-500 text-[10px] font-medium">
                <Key size={9} />
                Pass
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
        const estimatedArrUsd = premium * 12 + enterprise * 22;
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
        if (userPlanFilter === 'recent_7d') list = list.filter(isRecent7Days);
        else if (userPlanFilter !== 'all') list = list.filter(u => (u.plan || 'basic').toLowerCase() === userPlanFilter);
        if (!query) return list;
        return list.filter(u =>
            (u.email && u.email.toLowerCase().includes(query)) ||
            (u.name && u.name.toLowerCase().includes(query)) ||
            (u.uuid && u.uuid.toLowerCase().includes(query))
        );
    }, [users, searchQuery, hasSearched, searchResults, userPlanFilter, isRecent7Days]);

    const userFoldersList = useMemo(() => {
        const map = new Map<string, {
            uuid: string;
            user?: User;
            total: number;
            images: number;
            videos: number;
            enterprise: boolean;
        }>();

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

    const filteredFolders = useMemo(() => {
        let list = userFoldersList;
        if (folderPlanFilter === 'enterprise') list = list.filter(f => f.user?.plan === 'enterprise');
        else if (folderPlanFilter === 'premium') list = list.filter(f => f.user?.plan === 'premium');
        else if (folderPlanFilter === 'standard') list = list.filter(f => f.user?.plan === 'standard');
        else if (folderPlanFilter === 'basic') list = list.filter(f => (f.user?.plan || 'basic') === 'basic');
        else if (folderPlanFilter === 'has_media') list = list.filter(f => (folderCountsMap[f.uuid]?.total || 0) > 0);
        if (folderSearchQuery.trim()) {
            const q = folderSearchQuery.trim().toLowerCase();
            list = list.filter(f =>
                f.uuid.toLowerCase().includes(q) ||
                (f.user?.email && f.user.email.toLowerCase().includes(q)) ||
                (f.user?.name && f.user.name.toLowerCase().includes(q))
            );
        }
        const planWeight = { enterprise: 4, premium: 3, standard: 2, basic: 1 };
        return list.sort((a, b) => {
            const wA = planWeight[a.user?.plan || 'basic'] || 1;
            const wB = planWeight[b.user?.plan || 'basic'] || 1;
            if (wB !== wA) return wB - wA;
            return b.total - a.total;
        });
    }, [userFoldersList, folderPlanFilter, folderSearchQuery, folderCountsMap]);

    const displayedFiles = useMemo(() => {
        if (!selectedUserFolder) return [];
        if (mediaFilter === 'all') return folderFiles;
        if (mediaFilter === 'enterprise') return folderFiles.filter(f => isEnterpriseAsset(f.id));
        return folderFiles.filter(f => f.resource_type === mediaFilter);
    }, [mediaFilter, selectedUserFolder, folderFiles, isEnterpriseAsset]);

    const currentlyVisibleFiles = useMemo(() => displayedFiles.slice(0, visibleCount), [displayedFiles, visibleCount]);
    const imageCount = useMemo(() => folderFiles.filter(f => f.resource_type === 'image').length, [folderFiles]);
    const videoCount = useMemo(() => folderFiles.filter(f => f.resource_type === 'video').length, [folderFiles]);
    const enterpriseMediaCount = useMemo(() => folderFiles.filter(f => isEnterpriseAsset(f.id)).length, [folderFiles, isEnterpriseAsset]);

    const isAnyLoading = isLoading || isFoldersLoading || devicesLoading || resellersLoading;
    const sectionTitle = activeTab === 'users' ? 'Accounts' : activeTab === 'devices' ? 'Fleet Monitor' : activeTab === 'resellers' ? 'Resellers' : 'Cloud Vault';

    // ── Loading Screen ──
    if (status === 'loading') {
        return (
            <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col items-center justify-center gap-3 p-4">
                <div className="w-8 h-8 border-2 border-zinc-800 border-t-orange-500 rounded-full animate-spin" />
                <p className="text-[11px] font-mono text-zinc-500 tracking-widest uppercase">Verifying Session...</p>
            </div>
        );
    }

    // ── Auth Gate ──
    if (!session || !isAuthorized) {
        return (
            <div className="min-h-screen bg-[#09090b] text-zinc-100 flex items-center justify-center p-4">
                <div className="w-full max-w-sm space-y-6">
                    <div className="flex flex-col items-center text-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-[#111114] border border-zinc-800 flex items-center justify-center text-orange-500">
                            <ShieldCheck size={24} />
                        </div>
                        <div>
                            <h1 className="font-display text-xl font-bold tracking-tight text-zinc-100">
                                Spynox <span className="text-orange-500">Admin</span>
                            </h1>
                            <p className="text-xs font-mono text-zinc-500 mt-0.5">Restricted Control Console</p>
                        </div>
                    </div>

                    <div className="rounded-2xl bg-[#111114] border border-zinc-800/90 p-5 space-y-4">
                        {error && (
                            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-start gap-2">
                                <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                                <span className="break-words">{error}</span>
                            </div>
                        )}

                        {session && !isAuthorized ? (
                            <div className="space-y-3">
                                <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono text-zinc-400 flex items-center gap-2">
                                    <Lock size={13} className="text-rose-400 shrink-0" />
                                    <span className="truncate">{session.user?.email}</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => signOut()}
                                    className="w-full py-2.5 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-xs font-semibold text-zinc-200 flex items-center justify-center gap-2 cursor-pointer transition-colors"
                                >
                                    <LogOut size={13} />
                                    <span>Switch Account</span>
                                </button>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => signIn('google')}
                                className="w-full py-2.5 px-4 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-sm flex items-center justify-center gap-2.5 cursor-pointer transition-colors active:scale-[0.98]"
                            >
                                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                </svg>
                                <span>Continue with Google</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    const navItems = [
        { id: 'users' as const, label: 'Accounts', icon: Users, count: String(users.length), accent: 'text-zinc-400' },
        { id: 'devices' as const, label: 'Fleet', icon: Smartphone, count: `${fleetStats.online}/${fleetStats.total || devices.length}`, accent: 'text-emerald-400' },
        { id: 'resellers' as const, label: 'Resellers', icon: Building2, count: pendingResellersCount > 0 ? `${pendingResellersCount} new` : String(resellers.length), accent: pendingResellersCount > 0 ? 'text-orange-400' : 'text-zinc-400' },
        { id: 'media' as const, label: 'Cloud Vault', icon: HardDrive, count: String(userFoldersList.length), accent: 'text-zinc-400' },
    ];

    return (
        <div className="min-h-screen bg-[#09090b] text-zinc-100 flex selection:bg-orange-500/30 selection:text-white overflow-x-hidden">
            {/* ── DESKTOP FIXED LEFT SIDEBAR (lg+) ── */}
            <aside className="hidden lg:flex lg:flex-col w-60 shrink-0 bg-[#0c0c0f] border-r border-zinc-800/80 h-screen sticky top-0">
                {/* Brand */}
                <div className="h-14 px-5 border-b border-zinc-800/80 flex items-center justify-between">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-lg bg-[#18181b] border border-zinc-700/80 flex items-center justify-center text-orange-500 shrink-0">
                            <ShieldCheck size={15} />
                        </div>
                        <span className="font-display font-bold text-sm tracking-tight text-zinc-100 truncate">
                            Spynox <span className="text-orange-500">Admin</span>
                        </span>
                    </div>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" title="Live" />
                </div>

                {/* Vertical Navigation */}
                <nav className="p-3 space-y-1 flex-1">
                    <div className="px-2.5 pb-1.5 text-[10px] font-mono font-semibold uppercase tracking-widest text-zinc-600">
                        Console
                    </div>
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const active = activeTab === item.id;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setActiveTab(item.id)}
                                className={`w-full px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                                    active
                                        ? 'bg-zinc-800/80 text-zinc-100 border border-zinc-700/60'
                                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/70 border border-transparent'
                                }`}
                            >
                                <span className="flex items-center gap-2.5 min-w-0">
                                    <Icon size={15} className={active ? 'text-orange-400' : 'text-zinc-500'} />
                                    <span className="truncate">{item.label}</span>
                                </span>
                                <span className={`font-mono text-[10px] tabular-nums px-1.5 py-0.5 rounded bg-zinc-900/90 border border-zinc-800 ${active ? 'text-zinc-200' : item.accent}`}>
                                    {item.count}
                                </span>
                            </button>
                        );
                    })}
                </nav>

                {/* Quick Health Summary Footer */}
                <div className="p-3 border-t border-zinc-800/80 space-y-3">
                    <div className="rounded-xl bg-[#111114] border border-zinc-800/80 p-3 space-y-2">
                        <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
                            <span>Snapshot</span>
                            <span className="text-emerald-400">Live</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 pt-0.5">
                            <div>
                                <div className="text-xs font-mono font-bold text-zinc-100 tabular-nums">${executiveAnalytics.estimatedArrUsd}</div>
                                <div className="text-[9px] text-zinc-500">ARR</div>
                            </div>
                            <div>
                                <div className="text-xs font-mono font-bold text-amber-300 tabular-nums">{executiveAnalytics.conversionPct}%</div>
                                <div className="text-[9px] text-zinc-500">Paid</div>
                            </div>
                            <div>
                                <div className="text-xs font-mono font-bold text-emerald-400 tabular-nums">{executiveAnalytics.onlinePct}%</div>
                                <div className="text-[9px] text-zinc-500">Online</div>
                            </div>
                        </div>
                    </div>

                    <div className="px-1">
                        <p className="text-[11px] font-mono text-zinc-400 truncate" title={session.user?.email || ''}>
                            {session.user?.email}
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                        <button
                            type="button"
                            onClick={handleSyncActive}
                            disabled={isAnyLoading}
                            className="py-1.5 px-2 rounded-lg bg-[#18181b] hover:bg-zinc-800 border border-zinc-800 text-[11px] font-medium text-zinc-300 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors"
                        >
                            <RefreshCw size={12} className={isAnyLoading ? 'animate-spin' : ''} />
                            <span>Sync</span>
                        </button>
                        <button
                            type="button"
                            onClick={handleExit}
                            className="py-1.5 px-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-[11px] font-medium text-rose-400 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                        >
                            <LogOut size={12} />
                            <span>Exit</span>
                        </button>
                    </div>
                </div>
            </aside>

            {/* ── MAIN WORKSPACE ── */}
            <div className="flex-1 min-w-0 flex flex-col">
                {/* Slim Sticky Top Header */}
                <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 bg-[#09090b]/90 backdrop-blur-md border-b border-zinc-800/80 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <div className="lg:hidden w-7 h-7 rounded-lg bg-[#18181b] border border-zinc-800 flex items-center justify-center text-orange-500 shrink-0">
                            <ShieldCheck size={15} />
                        </div>
                        <h1 className="font-display font-bold text-sm sm:text-base tracking-tight text-zinc-100 truncate">
                            <span className="lg:hidden">Spynox Admin · </span>
                            {sectionTitle}
                        </h1>
                        <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-mono text-emerald-400 shrink-0">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            Connected
                        </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        <AdminNotificationBell
                            isAuthorized={isAuthorized}
                            onOpenResellers={() => setActiveTab('resellers')}
                        />
                        <button
                            type="button"
                            onClick={handleSyncActive}
                            disabled={isAnyLoading}
                            className="h-8 px-3 rounded-lg bg-[#111114] hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-300 flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors"
                        >
                            <RefreshCw size={12} className={isAnyLoading ? 'animate-spin' : ''} />
                            <span className="hidden sm:inline">Refresh</span>
                        </button>
                        <button
                            type="button"
                            onClick={handleExit}
                            className="lg:hidden h-8 w-8 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center cursor-pointer"
                            title="Sign Out"
                        >
                            <LogOut size={13} />
                        </button>
                    </div>
                </header>

                {/* Main Content Container */}
                <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 space-y-5 pb-28 lg:pb-12">
                    {/* Feedback Banners */}
                    {error && (
                        <div className="px-4 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs flex items-center justify-between gap-2">
                            <span className="flex items-center gap-2 min-w-0">
                                <AlertTriangle size={14} className="text-rose-400 shrink-0" />
                                <span className="truncate">{error}</span>
                            </span>
                            <button type="button" onClick={() => setError('')} className="text-rose-400 hover:text-white cursor-pointer shrink-0">
                                <X size={13} />
                            </button>
                        </div>
                    )}
                    {success && (
                        <div className="px-4 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs flex items-center justify-between gap-2">
                            <span className="flex items-center gap-2 min-w-0">
                                <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                                <span className="truncate">{success}</span>
                            </span>
                            <button type="button" onClick={() => setSuccess('')} className="text-emerald-400 hover:text-white cursor-pointer shrink-0">
                                <X size={13} />
                            </button>
                        </div>
                    )}

                    {/* Executive 4-Column KPI Row */}
                    <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        <div className="rounded-xl bg-[#111114] border border-zinc-800/80 p-4 space-y-2">
                            <div className="flex items-center justify-between text-[11px] font-medium text-zinc-400">
                                <span>Total Accounts</span>
                                <Users size={13} className="text-zinc-500" />
                            </div>
                            <div className="flex items-baseline justify-between gap-2">
                                <span className="font-mono text-2xl font-bold text-zinc-100 tabular-nums">{executiveAnalytics.total}</span>
                                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded">
                                    +{executiveAnalytics.recent7d} 7d
                                </span>
                            </div>
                        </div>

                        <div className="rounded-xl bg-[#111114] border border-zinc-800/80 p-4 space-y-2">
                            <div className="flex items-center justify-between text-[11px] font-medium text-zinc-400">
                                <span>Estimated ARR</span>
                                <DollarSign size={13} className="text-zinc-500" />
                            </div>
                            <div className="flex items-baseline justify-between gap-2">
                                <span className="font-mono text-2xl font-bold text-zinc-100 tabular-nums">${executiveAnalytics.estimatedArrUsd.toLocaleString()}</span>
                                <span className="text-[10px] font-mono text-amber-300 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded tabular-nums">
                                    {executiveAnalytics.paid} paid
                                </span>
                            </div>
                        </div>

                        <div className="rounded-xl bg-[#111114] border border-zinc-800/80 p-4 space-y-2">
                            <div className="flex items-center justify-between text-[11px] font-medium text-zinc-400">
                                <span>Live Fleet</span>
                                <Activity size={13} className="text-zinc-500" />
                            </div>
                            <div className="space-y-1.5">
                                <div className="flex items-baseline justify-between gap-2">
                                    <span className="font-mono text-2xl font-bold text-emerald-400 tabular-nums">{fleetStats.online}</span>
                                    <span className="text-[10px] font-mono text-zinc-500 tabular-nums">/ {fleetStats.total}</span>
                                </div>
                                <div className="h-1 rounded-full bg-zinc-800 overflow-hidden">
                                    <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.max(2, executiveAnalytics.onlinePct)}%` }} />
                                </div>
                            </div>
                        </div>

                        <div className="rounded-xl bg-[#111114] border border-zinc-800/80 p-4 space-y-2">
                            <div className="flex items-center justify-between text-[11px] font-medium text-zinc-400">
                                <span>Enterprise</span>
                                <TrendingUp size={13} className="text-zinc-500" />
                            </div>
                            <div className="flex items-baseline justify-between gap-2">
                                <span className="font-mono text-2xl font-bold text-purple-300 tabular-nums">{executiveAnalytics.enterprise}</span>
                                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                                    executiveAnalytics.expiringSoon > 0
                                        ? 'bg-amber-500/10 text-amber-300 border-amber-500/25'
                                        : 'bg-zinc-900 text-zinc-400 border-zinc-800'
                                }`}>
                                    {executiveAnalytics.expiringSoon > 0 ? `${executiveAnalytics.expiringSoon} exp 14d` : `${executiveAnalytics.premium} Prem`}
                                </span>
                            </div>
                        </div>
                    </section>

                    {/* Sleek Tier Mix Bar */}
                    {executiveAnalytics.total > 0 && (
                        <div className="rounded-xl bg-[#111114] border border-zinc-800/80 px-4 py-3 space-y-2">
                            <div className="flex items-center justify-between gap-2 flex-wrap text-[11px] font-mono">
                                <span className="text-zinc-500 uppercase tracking-wider font-semibold">Tier Mix</span>
                                <div className="flex items-center gap-3.5 flex-wrap tabular-nums">
                                    <span className="flex items-center gap-1.5 text-zinc-300"><span className="w-2 h-2 rounded-sm bg-purple-500" />Enterprise {executiveAnalytics.enterprise}</span>
                                    <span className="flex items-center gap-1.5 text-zinc-300"><span className="w-2 h-2 rounded-sm bg-amber-400" />Premium {executiveAnalytics.premium}</span>
                                    {executiveAnalytics.standard > 0 && (
                                        <span className="flex items-center gap-1.5 text-zinc-300"><span className="w-2 h-2 rounded-sm bg-emerald-400" />Legacy {executiveAnalytics.standard}</span>
                                    )}
                                    <span className="flex items-center gap-1.5 text-zinc-500"><span className="w-2 h-2 rounded-sm bg-zinc-700" />Free {executiveAnalytics.basic}</span>
                                </div>
                            </div>
                            <div className="h-1.5 rounded-full bg-zinc-900 overflow-hidden flex gap-px">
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

                    {/* ========================================================
                        ACCOUNTS TAB
                       ======================================================== */}
                    {activeTab === 'users' && (
                        <div className="space-y-4">
                            {/* Toolbar: Filter Pills + Search */}
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                                <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                                    {[
                                        { id: 'all' as const, label: `All (${userPlanStats.all})` },
                                        { id: 'recent_7d' as const, label: `7d (${userPlanStats.recent7d})` },
                                        { id: 'enterprise' as const, label: `Enterprise (${userPlanStats.enterprise})` },
                                        { id: 'premium' as const, label: `Premium (${userPlanStats.premium})` },
                                        ...(userPlanStats.standard > 0 ? [{ id: 'standard' as const, label: `Legacy (${userPlanStats.standard})` }] : []),
                                        { id: 'basic' as const, label: `Basic (${userPlanStats.basic})` },
                                    ].map(pill => (
                                        <button
                                            key={pill.id}
                                            type="button"
                                            onClick={() => { setUserPlanFilter(pill.id); setUserVisibleCount(30); }}
                                            className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-semibold whitespace-nowrap cursor-pointer transition-colors border ${
                                                userPlanFilter === pill.id
                                                    ? 'bg-zinc-100 text-zinc-950 border-zinc-100'
                                                    : 'bg-[#111114] text-zinc-400 border-zinc-800 hover:text-zinc-200 hover:border-zinc-700'
                                            }`}
                                        >
                                            {pill.label}
                                        </button>
                                    ))}
                                </div>

                                <div className="flex gap-2 w-full md:w-80 shrink-0">
                                    <div className="relative flex-1 min-w-0">
                                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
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
                                            placeholder="Search email, UUID..."
                                            className="w-full h-9 pl-9 pr-8 rounded-lg bg-[#111114] border border-zinc-800 focus:border-zinc-600 text-xs text-zinc-100 placeholder:text-zinc-600 outline-none transition-colors"
                                        />
                                        {searchQuery && (
                                            <button
                                                type="button"
                                                onClick={() => { setSearchQuery(''); setSearchResults([]); setHasSearched(false); setUserVisibleCount(30); }}
                                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200 cursor-pointer"
                                            >
                                                <X size={13} />
                                            </button>
                                        )}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleSearch}
                                        className="h-9 px-3 rounded-lg bg-[#18181b] hover:bg-zinc-800 border border-zinc-700/80 text-xs font-medium text-zinc-200 cursor-pointer transition-colors shrink-0"
                                    >
                                        Find
                                    </button>
                                </div>
                            </div>

                            {/* Desktop High-Density Table (md+) */}
                            <div className="hidden md:block rounded-xl bg-[#111114] border border-zinc-800/80 overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="border-b border-zinc-800/80 bg-[#0c0c0f] text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                                                <th className="py-3 px-4 font-semibold">User</th>
                                                <th className="py-3 px-4 font-semibold">Plan</th>
                                                <th className="py-3 px-4 font-semibold">Auth</th>
                                                <th className="py-3 px-4 font-semibold">Activity / Expiry</th>
                                                <th className="py-3 px-4 font-semibold text-right">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-zinc-800/60">
                                            {displayUsers.slice(0, userVisibleCount).map((user, idx) => (
                                                <tr key={user.email || idx} className="hover:bg-zinc-900/50 transition-colors">
                                                    <td className="py-3 px-4">
                                                        <div className="flex items-center gap-3 min-w-0">
                                                            {user.image ? (
                                                                <img src={user.image} alt="" className="w-8 h-8 rounded-full border border-zinc-800 shrink-0 object-cover" />
                                                            ) : (
                                                                <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-xs font-bold text-zinc-200 shrink-0">
                                                                    {(user.name?.charAt(0) || user.email.charAt(0)).toUpperCase()}
                                                                </div>
                                                            )}
                                                            <div className="min-w-0">
                                                                <div className="text-xs font-semibold text-zinc-100 truncate max-w-[240px]">
                                                                    {user.name || 'Unnamed User'}
                                                                </div>
                                                                <div className="flex items-center gap-2 mt-0.5">
                                                                    <span className="text-[11px] font-mono text-zinc-400 truncate max-w-[220px]" title={user.email}>
                                                                        {user.email}
                                                                    </span>
                                                                    {user.uuid && (
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => copyToClipboard(user.uuid || '', `ut_${idx}`)}
                                                                            className="text-[10px] font-mono text-zinc-600 hover:text-zinc-300 inline-flex items-center gap-0.5 cursor-pointer"
                                                                            title="Copy UUID"
                                                                        >
                                                                            {copiedId === `ut_${idx}` ? <CheckCheck size={10} className="text-emerald-400" /> : <Copy size={10} />}
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        <div className="flex items-center gap-1.5 flex-wrap">
                                                            {getPlanBadge(user.plan || 'basic')}
                                                            {user.plan === 'enterprise' && user.customMaxDevices && user.customMaxDevices !== 40 && (
                                                                <span className="px-1.5 py-0.5 rounded bg-purple-500/15 border border-purple-500/30 text-[9px] font-mono font-bold text-purple-300">
                                                                    {user.customMaxDevices} devs
                                                                </span>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-4">{getProviderDisplay(user)}</td>
                                                    <td className="py-3 px-4 font-mono text-[11px] text-zinc-400 tabular-nums">
                                                        <div className="flex flex-col gap-0.5">
                                                            <span>{user.last_login ? `Log ${new Date(user.last_login).toLocaleDateString()}` : (user.created_at ? `Reg ${new Date(user.created_at).toLocaleDateString()}` : '—')}</span>
                                                            {user.planExpiresAt && (
                                                                <span className="text-[10px] text-amber-400/90">Exp {new Date(user.planExpiresAt).toLocaleDateString()}</span>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-4 text-right">
                                                        <button
                                                            type="button"
                                                            onClick={() => openEditModal(user)}
                                                            className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-[11px] font-medium text-zinc-200 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                                                        >
                                                            <SlidersHorizontal size={11} />
                                                            <span>Manage</span>
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* Mobile Compact Stacked Cards (< md) */}
                            <div className="md:hidden space-y-2.5">
                                {displayUsers.slice(0, userVisibleCount).map((user, idx) => (
                                    <div key={user.email || idx} className="rounded-xl bg-[#111114] border border-zinc-800/80 p-3.5 space-y-3">
                                        <div className="flex items-start justify-between gap-2.5">
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                {user.image ? (
                                                    <img src={user.image} alt="" className="w-9 h-9 rounded-full border border-zinc-800 shrink-0 object-cover" />
                                                ) : (
                                                    <div className="w-9 h-9 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-xs font-bold text-zinc-200 shrink-0">
                                                        {(user.name?.charAt(0) || user.email.charAt(0)).toUpperCase()}
                                                    </div>
                                                )}
                                                <div className="min-w-0">
                                                    <div className="text-xs font-semibold text-zinc-100 truncate">{user.name || 'Unnamed User'}</div>
                                                    <div className="text-[11px] font-mono text-zinc-400 truncate">{user.email}</div>
                                                </div>
                                            </div>
                                            {getPlanBadge(user.plan || 'basic')}
                                        </div>

                                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-800/70">
                                            <div className="flex items-center gap-2 text-[10px] font-mono text-zinc-500 min-w-0 truncate">
                                                {user.uuid && (
                                                    <button
                                                        type="button"
                                                        onClick={() => copyToClipboard(user.uuid || '', `um_${idx}`)}
                                                        className="inline-flex items-center gap-1 text-zinc-400 hover:text-zinc-200 cursor-pointer"
                                                    >
                                                        {copiedId === `um_${idx}` ? <CheckCheck size={10} className="text-emerald-400" /> : <Copy size={10} />}
                                                        <span>{user.uuid.slice(0, 8)}</span>
                                                    </button>
                                                )}
                                                {user.planExpiresAt && (
                                                    <span className="text-amber-400/90 flex items-center gap-1">
                                                        <Calendar size={10} />
                                                        {new Date(user.planExpiresAt).toLocaleDateString()}
                                                    </span>
                                                )}
                                                {!user.planExpiresAt && (
                                                    <span className="flex items-center gap-1">
                                                        <Clock size={10} />
                                                        {user.last_login ? new Date(user.last_login).toLocaleDateString() : 'New'}
                                                    </span>
                                                )}
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => openEditModal(user)}
                                                className="px-3 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-[11px] font-medium text-zinc-200 cursor-pointer shrink-0"
                                            >
                                                Manage
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Pagination Bar */}
                            {displayUsers.length > userVisibleCount && (
                                <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#111114] border border-zinc-800/80 text-xs font-mono">
                                    <span className="text-zinc-500 tabular-nums">
                                        {Math.min(userVisibleCount, displayUsers.length)} / {displayUsers.length}
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setUserVisibleCount(prev => prev + 30)}
                                            className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-200 cursor-pointer"
                                        >
                                            Load +30
                                        </button>
                                        {displayUsers.length > userVisibleCount + 30 && (
                                            <button
                                                type="button"
                                                onClick={() => setUserVisibleCount(displayUsers.length)}
                                                className="px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-bold cursor-pointer"
                                            >
                                                Show All
                                            </button>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Empty / Quick Provision State */}
                            {displayUsers.length === 0 && (
                                <div className="rounded-xl bg-[#111114] border border-zinc-800/80 py-14 px-4 text-center space-y-3">
                                    <Users size={24} className="mx-auto text-zinc-600" />
                                    <p className="text-xs font-medium text-zinc-300">
                                        {searchQuery ? `No account matching "${searchQuery}"` : 'No accounts found'}
                                    </p>
                                    {searchQuery && searchQuery.includes('@') && (
                                        <button
                                            type="button"
                                            onClick={() => openEditModal({
                                                email: searchQuery.toLowerCase().trim(),
                                                name: searchQuery.split('@')[0],
                                                plan: 'basic',
                                                created_at: new Date().toISOString()
                                            })}
                                            className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-400 text-zinc-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                                        >
                                            <Sparkles size={13} />
                                            <span>Provision {searchQuery.trim()}</span>
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/* ========================================================
                        FLEET TAB
                       ======================================================== */}
                    {activeTab === 'devices' && (
                        <div className="space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                                <div className="relative flex-1 min-w-0">
                                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                                    <input
                                        type="text"
                                        value={deviceSearch}
                                        onChange={(e) => setDeviceSearch(e.target.value)}
                                        placeholder="Filter model, device ID, or user UUID..."
                                        className="w-full h-9 pl-9 pr-8 rounded-lg bg-[#111114] border border-zinc-800 focus:border-zinc-600 text-xs font-mono text-zinc-100 placeholder:text-zinc-600 outline-none"
                                    />
                                    {deviceSearch && (
                                        <button type="button" onClick={() => setDeviceSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200 cursor-pointer">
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
                                            className={`h-9 px-3 rounded-lg text-[11px] font-mono font-semibold uppercase cursor-pointer transition-colors border ${
                                                deviceStatusFilter === st
                                                    ? 'bg-zinc-100 text-zinc-950 border-zinc-100'
                                                    : 'bg-[#111114] text-zinc-400 border-zinc-800 hover:text-zinc-200'
                                            }`}
                                        >
                                            {st}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="rounded-xl bg-[#111114] border border-zinc-800/80 overflow-hidden">
                                <div className="px-4 py-2.5 border-b border-zinc-800/80 bg-[#0c0c0f] flex items-center justify-between text-[11px] font-mono text-zinc-500">
                                    <span>{Math.min(100, filteredDevices.length)} of {filteredDevices.length} endpoints</span>
                                    <span>Online First</span>
                                </div>
                                <div className="divide-y divide-zinc-800/60 max-h-[520px] overflow-y-auto">
                                    {filteredDevices.slice(0, 100).map((d, idx) => (
                                        <div key={`${d.uuid || ''}_${d.deviceId}_${idx}`} className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-zinc-900/50 transition-colors">
                                            <div className="flex items-center gap-3 min-w-0">
                                                <span className={`w-2 h-2 rounded-full shrink-0 ${d.online ? 'bg-emerald-400' : 'bg-zinc-700'}`} />
                                                <div className="min-w-0">
                                                    <div className="text-xs font-semibold text-zinc-100 truncate">{d.name || d.model || 'Android Device'}</div>
                                                    <div className="text-[10px] font-mono text-zinc-500 truncate">{d.deviceId} · {d.uuid || 'unlinked'}</div>
                                                </div>
                                            </div>
                                            <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md border shrink-0 ${
                                                d.online
                                                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                                    : 'bg-zinc-900 text-zinc-500 border-zinc-800'
                                            }`}>
                                                {d.online ? 'ONLINE' : 'OFFLINE'}
                                            </span>
                                        </div>
                                    ))}
                                    {filteredDevices.length === 0 && (
                                        <div className="py-12 text-center text-xs font-mono text-zinc-500">No endpoints match this filter.</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ========================================================
                        CLOUD VAULT TAB
                       ======================================================== */}
                    {activeTab === 'media' && (
                        <div className="space-y-4">
                            {!selectedUserFolder ? (
                                <>
                                    {/* Folder Filters + Search */}
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                                        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                                            {[
                                                { id: 'all' as const, label: `All (${folderPlanStats.all})` },
                                                { id: 'enterprise' as const, label: `Enterprise (${folderPlanStats.enterprise})` },
                                                { id: 'premium' as const, label: `Premium (${folderPlanStats.premium})` },
                                                { id: 'basic' as const, label: `Basic (${folderPlanStats.basic})` },
                                                { id: 'has_media' as const, label: `With Media (${folderPlanStats.withMedia})` },
                                            ].map(pill => (
                                                <button
                                                    key={pill.id}
                                                    type="button"
                                                    onClick={() => setFolderPlanFilter(pill.id)}
                                                    className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-semibold whitespace-nowrap cursor-pointer transition-colors border ${
                                                        folderPlanFilter === pill.id
                                                            ? 'bg-zinc-100 text-zinc-950 border-zinc-100'
                                                            : 'bg-[#111114] text-zinc-400 border-zinc-800 hover:text-zinc-200'
                                                    }`}
                                                >
                                                    {pill.label}
                                                </button>
                                            ))}
                                        </div>

                                        <div className="flex gap-2 w-full md:w-80 shrink-0">
                                            <div className="relative flex-1 min-w-0">
                                                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                                                <input
                                                    type="text"
                                                    value={folderSearchQuery}
                                                    onChange={(e) => setFolderSearchQuery(e.target.value)}
                                                    placeholder="Search vaults..."
                                                    className="w-full h-9 pl-9 pr-8 rounded-lg bg-[#111114] border border-zinc-800 focus:border-zinc-600 text-xs text-zinc-100 placeholder:text-zinc-600 outline-none"
                                                />
                                            </div>
                                            <button
                                                type="button"
                                                onClick={fetchUserFolders}
                                                disabled={isFoldersLoading}
                                                className="h-9 px-3 rounded-lg bg-[#18181b] hover:bg-zinc-800 border border-zinc-700/80 text-xs font-medium text-zinc-200 flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
                                            >
                                                <RefreshCw size={12} className={isFoldersLoading ? 'animate-spin' : ''} />
                                                <span className="hidden sm:inline">Scan</span>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Vault Grid */}
                                    {isFoldersLoading && filteredFolders.length === 0 ? (
                                        <div className="rounded-xl bg-[#111114] border border-zinc-800/80 py-16 text-center space-y-2">
                                            <div className="w-7 h-7 border-2 border-zinc-800 border-t-orange-500 rounded-full animate-spin mx-auto" />
                                            <p className="text-xs font-mono text-zinc-500">Scanning vaults...</p>
                                        </div>
                                    ) : filteredFolders.length === 0 ? (
                                        <div className="rounded-xl bg-[#111114] border border-zinc-800/80 py-14 text-center space-y-2">
                                            <Folder size={28} className="mx-auto text-zinc-700" />
                                            <p className="text-xs text-zinc-400">No vaults match this filter.</p>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                            {filteredFolders.map(folder => {
                                                const owner = folder.user;
                                                const email = owner?.email || 'Unregistered UUID';
                                                const name = owner?.name || (email.includes('@') ? email.split('@')[0] : 'Device Node');
                                                const dotColor = owner?.plan === 'enterprise' ? 'bg-purple-500' : owner?.plan === 'premium' ? 'bg-amber-400' : 'bg-zinc-600';
                                                return (
                                                    <button
                                                        key={folder.uuid}
                                                        type="button"
                                                        onClick={() => openUserFolder(folder)}
                                                        className="rounded-xl bg-[#111114] hover:bg-[#15151a] border border-zinc-800/80 hover:border-zinc-700 p-4 text-left transition-colors cursor-pointer group flex flex-col justify-between gap-3"
                                                    >
                                                        <div className="flex items-start justify-between gap-2">
                                                            <div className="flex items-center gap-2.5 min-w-0">
                                                                <div className="w-9 h-9 rounded-lg bg-[#18181b] border border-zinc-800 flex items-center justify-center text-zinc-300 shrink-0">
                                                                    <Folder size={16} />
                                                                </div>
                                                                <div className="min-w-0">
                                                                    <div className="flex items-center gap-1.5">
                                                                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} />
                                                                        <span className="text-xs font-semibold text-zinc-100 truncate">{name}</span>
                                                                    </div>
                                                                    <div className="text-[11px] font-mono text-zinc-500 truncate">{email}</div>
                                                                </div>
                                                            </div>
                                                            {getPlanBadge(owner?.plan || 'basic')}
                                                        </div>
                                                        <div className="pt-2.5 border-t border-zinc-800/70 flex items-center justify-between text-[11px] font-mono">
                                                            <span className="text-zinc-500 tabular-nums">
                                                                {folder.total > 0 ? `${folder.images} img · ${folder.videos} vid` : folder.uuid.slice(0, 12)}
                                                            </span>
                                                            <span className="text-zinc-300 group-hover:text-orange-400 inline-flex items-center gap-0.5 transition-colors">
                                                                Open <ChevronRight size={13} />
                                                            </span>
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </>
                            ) : (
                                /* Inside Selected Vault */
                                <div className="space-y-4">
                                    <div className="rounded-xl bg-[#111114] border border-zinc-800/80 p-3.5 flex items-center justify-between gap-3 flex-wrap">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <button
                                                type="button"
                                                onClick={() => setSelectedUserFolder(null)}
                                                className="w-8 h-8 rounded-lg bg-[#18181b] hover:bg-zinc-800 border border-zinc-700/80 flex items-center justify-center text-zinc-300 cursor-pointer shrink-0"
                                            >
                                                <ArrowLeft size={15} />
                                            </button>
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <h3 className="text-sm font-semibold text-zinc-100 truncate">
                                                        {selectedUserFolder.user?.name || selectedUserFolder.user?.email?.split('@')[0] || 'User Vault'}
                                                    </h3>
                                                    {getPlanBadge(selectedUserFolder.user?.plan || 'basic')}
                                                </div>
                                                <p className="text-[10px] font-mono text-zinc-500 truncate">{selectedUserFolder.uuid} · {displayedFiles.length} items</p>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => openUserFolder(selectedUserFolder)}
                                            disabled={isFolderFilesLoading}
                                            className="px-3 py-1.5 rounded-lg bg-[#18181b] hover:bg-zinc-800 border border-zinc-700/80 text-xs font-medium text-zinc-200 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                                        >
                                            <RefreshCw size={12} className={isFolderFilesLoading ? 'animate-spin' : ''} />
                                            <span>Sync</span>
                                        </button>
                                    </div>

                                    <div className="flex items-center justify-between gap-3 flex-wrap">
                                        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                                            {(['all', 'image', 'video', 'enterprise'] as const).map(filter => (
                                                <button
                                                    key={filter}
                                                    type="button"
                                                    onClick={() => { setMediaFilter(filter); setVisibleCount(30); }}
                                                    className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-semibold whitespace-nowrap cursor-pointer border transition-colors ${
                                                        mediaFilter === filter
                                                            ? 'bg-zinc-100 text-zinc-950 border-zinc-100'
                                                            : 'bg-[#111114] text-zinc-400 border-zinc-800 hover:text-zinc-200'
                                                    }`}
                                                >
                                                    {filter === 'all' && `All (${folderFiles.length})`}
                                                    {filter === 'image' && `Images (${imageCount})`}
                                                    {filter === 'video' && `Videos (${videoCount})`}
                                                    {filter === 'enterprise' && `Enterprise (${enterpriseMediaCount})`}
                                                </button>
                                            ))}
                                        </div>

                                        {displayedFiles.length > 0 && (
                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={selectAll}
                                                    className="px-3 py-1.5 rounded-lg bg-[#111114] border border-zinc-800 text-[11px] font-mono text-zinc-300 hover:text-white cursor-pointer"
                                                >
                                                    {selectedFiles.size > 0 && selectedFiles.size === displayedFiles.filter(f => !isEnterpriseAsset(f.id)).length ? 'Clear' : 'Select All'}
                                                </button>
                                                {selectedFiles.size > 0 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setDeleteConfirm(true)}
                                                        className="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-[11px] font-mono font-bold flex items-center gap-1 cursor-pointer"
                                                    >
                                                        <Trash2 size={12} />
                                                        Delete ({selectedFiles.size})
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {isFolderFilesLoading ? (
                                        <div className="rounded-xl bg-[#111114] border border-zinc-800/80 py-16 text-center space-y-2">
                                            <div className="w-7 h-7 border-2 border-zinc-800 border-t-orange-500 rounded-full animate-spin mx-auto" />
                                            <p className="text-xs font-mono text-zinc-500">Loading vault media...</p>
                                        </div>
                                    ) : displayedFiles.length === 0 ? (
                                        <div className="rounded-xl bg-[#111114] border border-zinc-800/80 py-14 text-center text-xs text-zinc-500">
                                            No media assets in this vault.
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
                                            {currentlyVisibleFiles.map((file, idx) => {
                                                const isEnterprise = isEnterpriseAsset(file.id);
                                                const isSelected = selectedFiles.has(file.id);
                                                const owner = getFileOwner(file.id);
                                                return (
                                                    <WindowedMediaCard key={file.id} overscan={350} className="w-full aspect-square">
                                                        <div
                                                            className={`relative w-full h-full group rounded-xl overflow-hidden border transition-all cursor-pointer bg-[#111114] ${
                                                                isSelected
                                                                    ? 'border-orange-500 ring-1 ring-orange-500/50'
                                                                    : 'border-zinc-800/80 hover:border-zinc-600'
                                                            }`}
                                                        >
                                                            {isEnterprise ? (
                                                                <div
                                                                    title="Enterprise Protected"
                                                                    className="absolute top-1.5 left-1.5 z-10 w-6 h-6 rounded-md bg-zinc-950/90 text-purple-300 border border-purple-500/40 flex items-center justify-center"
                                                                >
                                                                    <Lock size={11} />
                                                                </div>
                                                            ) : (
                                                                <button
                                                                    type="button"
                                                                    onClick={(e) => { e.stopPropagation(); toggleFileSelect(file.id); }}
                                                                    className={`absolute top-1.5 left-1.5 z-10 w-6 h-6 rounded-md flex items-center justify-center cursor-pointer transition-colors ${
                                                                        isSelected
                                                                            ? 'bg-orange-500 text-zinc-950'
                                                                            : 'bg-zinc-950/75 text-zinc-400 border border-zinc-700/80'
                                                                    }`}
                                                                >
                                                                    {isSelected && <Check size={12} strokeWidth={3} />}
                                                                </button>
                                                            )}

                                                            <span className="absolute top-1.5 right-1.5 z-10 px-1.5 py-0.5 rounded bg-zinc-950/85 border border-zinc-800 text-[9px] font-mono text-zinc-300 inline-flex items-center gap-0.5 pointer-events-none">
                                                                {file.resource_type === 'video' ? <VideoIcon size={9} /> : <ImageIcon size={9} />}
                                                                {file.resource_type === 'video' ? 'VID' : 'IMG'}
                                                            </span>

                                                            <div onClick={() => setMediaPreview(file)} className="w-full h-full bg-[#0c0c0f]">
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

                                                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-1.5 pointer-events-none">
                                                                <p className="text-[9px] font-mono text-zinc-300 truncate">
                                                                    {new Date(file.created_at).toLocaleDateString()}
                                                                    {file.size ? ` · ${formatFileSize(file.size)}` : ''}
                                                                </p>
                                                                {owner && <p className="text-[8px] font-mono text-zinc-500 truncate">{owner.email.split('@')[0]}</p>}
                                                            </div>
                                                        </div>
                                                    </WindowedMediaCard>
                                                );
                                            })}
                                        </div>
                                    )}

                                    {!isFolderFilesLoading && visibleCount < displayedFiles.length && (
                                        <div className="text-center pt-2">
                                            <button
                                                type="button"
                                                onClick={() => setVisibleCount(prev => prev + 30)}
                                                className="px-4 py-2 rounded-lg bg-[#111114] hover:bg-zinc-800 border border-zinc-800 text-xs font-mono text-zinc-200 cursor-pointer"
                                            >
                                                Load More ({displayedFiles.length - visibleCount} left)
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                {activeTab === 'resellers' && (
                    <ResellersAdminTab
                        resellers={resellers}
                        loading={resellersLoading}
                        onRefresh={fetchResellers}
                        onNotifySuccess={(msg) => setSuccess(msg)}
                        onNotifyError={(msg) => setError(msg)}
                    />
                )}
                </main>
            </div>

            {/* ── MOBILE FLOATING BOTTOM DOCK (< lg) ── */}
            <nav className="lg:hidden fixed bottom-4 inset-x-4 z-40 rounded-2xl bg-[#111114]/95 backdrop-blur-md border border-zinc-800/90 shadow-[0_14px_40px_rgba(0,0,0,0.9)] p-1.5 grid grid-cols-4 gap-1">
                {navItems.map(item => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => setActiveTab(item.id)}
                            className={`py-2 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                                active ? 'bg-zinc-800/90 text-orange-400' : 'text-zinc-500 hover:text-zinc-300'
                            }`}
                        >
                            <Icon size={16} />
                            <span className="text-[10px] font-mono font-semibold">{item.label === 'Cloud Vault' ? 'Vault' : item.label}</span>
                        </button>
                    );
                })}
            </nav>

            {/* ── MEDIA PREVIEW MODAL ── */}
            {mediaPreview && (
                <div
                    className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                    onClick={() => setMediaPreview(null)}
                >
                    <div className="relative max-w-4xl w-full max-h-[90vh] flex flex-col gap-3" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between">
                            {isEnterpriseAsset(mediaPreview.id) ? (
                                <span className="px-2.5 py-1 rounded-lg bg-purple-500/15 border border-purple-500/30 text-purple-300 text-[11px] font-mono flex items-center gap-1.5">
                                    <Lock size={11} /> Enterprise Protected
                                </span>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => { deleteR2Files([mediaPreview.id]); setMediaPreview(null); }}
                                    className="px-3 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-[11px] font-mono flex items-center gap-1.5 cursor-pointer"
                                >
                                    <Trash2 size={11} /> Delete
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => setMediaPreview(null)}
                                className="w-8 h-8 rounded-lg bg-[#18181b] hover:bg-zinc-800 border border-zinc-700 text-zinc-200 flex items-center justify-center cursor-pointer"
                            >
                                <X size={15} />
                            </button>
                        </div>
                        <div className="rounded-2xl overflow-hidden bg-black border border-zinc-800 flex items-center justify-center">
                            {mediaPreview.resource_type === 'video' ? (
                                <video src={mediaPreview.url} controls autoPlay playsInline className="w-full max-h-[75vh] object-contain" />
                            ) : (
                                <img src={mediaPreview.url} alt="" className="w-full max-h-[75vh] object-contain" />
                            )}
                        </div>
                        <p className="text-center text-zinc-500 text-[10px] font-mono truncate">{mediaPreview.id}</p>
                    </div>
                </div>
            )}

            {/* ── DELETE CONFIRMATION MODAL ── */}
            {deleteConfirm && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="w-full max-w-sm rounded-2xl bg-[#111114] border border-zinc-800 p-5 space-y-4 shadow-2xl">
                        <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-400 flex items-center justify-center shrink-0">
                                <AlertTriangle size={18} />
                            </div>
                            <div>
                                <h2 className="text-sm font-bold text-zinc-100">Delete {selectedFiles.size} file(s)?</h2>
                                <p className="text-xs text-zinc-400 mt-1">This permanently removes the selected media from storage.</p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => setDeleteConfirm(false)}
                                className="flex-1 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-300 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={() => deleteR2Files(Array.from(selectedFiles))}
                                disabled={r2Loading}
                                className="flex-1 py-2 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                            >
                                {r2Loading ? <RefreshCw size={12} className="animate-spin" /> : <Trash2 size={12} />}
                                <span>{r2Loading ? 'Deleting...' : 'Delete'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── MANAGE USER TIER: DESKTOP RIGHT SLIDE-OVER DRAWER / MOBILE BOTTOM SHEET ── */}
            <AnimatePresence>
                {selectedUser && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.16 }}
                        className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-end sm:items-stretch sm:justify-end z-50"
                        onClick={() => setSelectedUser(null)}
                    >
                        <motion.div
                            initial={{ y: 40, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 40, opacity: 0 }}
                            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full sm:w-[400px] sm:h-full rounded-t-2xl sm:rounded-none bg-[#111114] border-t sm:border-t-0 sm:border-l border-zinc-800 p-5 sm:p-6 flex flex-col justify-between gap-6 max-h-[90vh] sm:max-h-full overflow-y-auto shadow-2xl"
                        >
                            <div className="space-y-6">
                                <div className="w-10 h-1 bg-zinc-700 rounded-full mx-auto sm:hidden" />

                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <h2 className="font-display text-base font-bold text-zinc-100">Manage Subscription</h2>
                                        <p className="text-xs font-mono text-zinc-400 truncate mt-0.5">{selectedUser.email}</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setSelectedUser(null)}
                                        className="w-8 h-8 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-zinc-100 flex items-center justify-center cursor-pointer shrink-0"
                                    >
                                        <X size={15} />
                                    </button>
                                </div>

                                {/* Metadata strip */}
                                <div className="flex flex-wrap gap-1.5 text-[10px] font-mono text-zinc-400">
                                    {getPlanBadge(selectedUser.plan || 'basic')}
                                    {selectedUser.last_login && (
                                        <span className="px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-800">
                                            Login {new Date(selectedUser.last_login).toLocaleDateString()}
                                        </span>
                                    )}
                                    {selectedUser.created_at && (
                                        <span className="px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-800">
                                            Joined {new Date(selectedUser.created_at).toLocaleDateString()}
                                        </span>
                                    )}
                                </div>

                                {/* 3-Tier Selector */}
                                <div className="space-y-2">
                                    <label className="block text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-400">
                                        Subscription Tier
                                    </label>
                                    <div className="space-y-2">
                                        {[
                                            { id: 'basic' as const, name: 'Basic (Free)', meta: '1 device · 600 photos', icon: Package, activeClass: 'border-zinc-500 bg-zinc-800/70 text-zinc-100' },
                                            { id: 'premium' as const, name: 'Premium ($12 / 3M)', meta: '10 devices · Hardware + BYOC', icon: Crown, activeClass: 'border-amber-500/60 bg-amber-500/10 text-amber-200' },
                                            { id: 'enterprise' as const, name: 'Enterprise ($22 / 3M)', meta: '40 default devices · Full Suite + Screen/SMS/Alerts/WA', icon: Building2, activeClass: 'border-purple-500/60 bg-purple-500/10 text-purple-200' },
                                        ].map(tier => {
                                            const Icon = tier.icon;
                                            const active = newPlan === tier.id;
                                            return (
                                                <button
                                                    key={tier.id}
                                                    type="button"
                                                    onClick={() => {
                                                        setNewPlan(tier.id);
                                                        // Auto-default new paid plan upgrades to 3 months if switching tier
                                                        if (tier.id !== 'basic' && tier.id !== selectedUser.plan && !expiryDate) {
                                                            applyDatePreset(3);
                                                        }
                                                    }}
                                                    className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                                                        active
                                                            ? tier.activeClass
                                                            : 'bg-[#18181b]/60 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                                                    }`}
                                                >
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        <Icon size={16} className="shrink-0" />
                                                        <div className="min-w-0">
                                                            <div className="text-xs font-semibold truncate">{tier.name}</div>
                                                            <div className="text-[10px] font-mono opacity-70 truncate">{tier.meta}</div>
                                                        </div>
                                                    </div>
                                                    {active && <Check size={14} className="shrink-0" />}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Enterprise Admin-Only Custom Device Limit Override */}
                                {newPlan === 'enterprise' && (
                                    <div className="p-3.5 rounded-xl bg-purple-500/[0.06] border border-purple-500/25 space-y-2.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <label className="text-[11px] font-mono font-semibold uppercase tracking-wider text-purple-300">
                                                Device Limit Override
                                            </label>
                                            <span className="text-[10px] font-mono text-zinc-400">
                                                Default: 40
                                            </span>
                                        </div>
                                        <div className="grid grid-cols-5 gap-1.5">
                                            {[40, 60, 80, 100, 150].map(n => (
                                                <button
                                                    key={n}
                                                    type="button"
                                                    onClick={() => setCustomMaxDevicesInput(n === 40 ? '' : String(n))}
                                                    className={`py-1.5 rounded-lg border text-[10px] font-mono font-bold cursor-pointer transition-colors ${
                                                        (n === 40 && !customMaxDevicesInput) || customMaxDevicesInput === String(n)
                                                            ? 'bg-purple-500/25 border-purple-400/60 text-purple-200'
                                                            : 'bg-[#18181b] border-zinc-800 text-zinc-400 hover:text-zinc-200'
                                                    }`}
                                                >
                                                    {n}
                                                </button>
                                            ))}
                                        </div>
                                        <input
                                            type="number"
                                            min={1}
                                            max={1000}
                                            value={customMaxDevicesInput}
                                            onChange={(e) => setCustomMaxDevicesInput(e.target.value)}
                                            placeholder="40 (default)"
                                            className="w-full px-3 py-2 rounded-lg bg-[#09090b] border border-purple-500/30 focus:border-purple-400 text-xs font-mono text-zinc-100 placeholder:text-zinc-500 outline-none"
                                        />
                                        <p className="text-[10px] font-mono text-zinc-400">
                                            Admin-only. Leave empty to keep standard 40-device Enterprise cap.
                                        </p>
                                    </div>
                                )}

                                {/* Expiry Presets & Date Picker */}
                                {newPlan !== 'basic' && (
                                    <div className="space-y-2.5">
                                        <div className="flex items-center justify-between">
                                            <label className="text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-400">
                                                Expiry Date
                                            </label>
                                            {expiryDate && (
                                                <button
                                                    type="button"
                                                    onClick={() => applyDatePreset(null)}
                                                    className="text-[10px] font-mono text-orange-400 hover:underline cursor-pointer"
                                                >
                                                    Set Lifetime
                                                </button>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-5 gap-1.5">
                                            {[
                                                { label: '+1M', months: 1 },
                                                { label: '+3M', months: 3 },
                                                { label: '+6M', months: 6 },
                                                { label: '+1Y', months: 12 },
                                                { label: 'Life', months: null },
                                            ].map(p => (
                                                <button
                                                    key={p.label}
                                                    type="button"
                                                    onClick={() => applyDatePreset(p.months)}
                                                    className="py-1.5 rounded-lg bg-[#18181b] hover:bg-zinc-800 border border-zinc-800 text-[10px] font-mono font-semibold text-zinc-300 cursor-pointer transition-colors"
                                                >
                                                    {p.label}
                                                </button>
                                            ))}
                                        </div>

                                        <input
                                            type="date"
                                            value={expiryDate}
                                            onChange={(e) => setExpiryDate(e.target.value)}
                                            className="w-full px-3 py-2 rounded-lg bg-[#09090b] border border-zinc-800 focus:border-zinc-600 text-xs font-mono text-zinc-100 outline-none"
                                        />
                                        <p className="text-[10px] font-mono text-zinc-500">
                                            {expiryDate ? `Expires ${new Date(expiryDate).toLocaleDateString()}` : 'Lifetime access (no expiry)'}
                                        </p>
                                    </div>
                                )}
                            </div>

                            <div className="flex gap-2.5 pt-4 border-t border-zinc-800/80">
                                <button
                                    type="button"
                                    onClick={() => setSelectedUser(null)}
                                    className="flex-1 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-300 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={handleSetPlan}
                                    disabled={isLoading}
                                    className="flex-1 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-zinc-950 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors"
                                >
                                    {isLoading ? <RefreshCw size={13} className="animate-spin" /> : <Check size={13} />}
                                    <span>{isLoading ? 'Saving...' : 'Save Changes'}</span>
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
