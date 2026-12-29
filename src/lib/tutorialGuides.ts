export type GuideId =
    | 'apk_build'
    | 'gallery'
    | 'camera'
    | 'screen_mirror'
    | 'file_manager'
    | 'wa_voices'
    | 'notifications'
    | 'custom_cloud';

export interface TutorialGuide {
    id: GuideId;
    title: string;
    subtitle: string;
    duration: string;
    src: string;
    storageKey: string;
    accent: 'orange' | 'amber' | 'emerald' | 'sky' | 'purple' | 'rose';
}

export const TUTORIAL_GUIDES: TutorialGuide[] = [
    {
        id: 'apk_build',
        title: 'APK Builder Studio',
        subtitle: 'Customize app name, icon, permissions & compile APK',
        duration: '1:54',
        src: '/videos/apk-build-guide.mp4',
        storageKey: 'spynox_guide_seen_apk_build',
        accent: 'orange',
    },
    {
        id: 'gallery',
        title: 'Gallery & Media Sync',
        subtitle: 'Scan folders, sync photos/videos & bulk download',
        duration: '0:57',
        src: '/videos/gallery-guide.mp4',
        storageKey: 'spynox_guide_seen_gallery',
        accent: 'amber',
    },
    {
        id: 'camera',
        title: 'Live Camera & Snap',
        subtitle: 'Switch front/rear lens, live stream & record clips',
        duration: '1:03',
        src: '/videos/camera-guide.mp4',
        storageKey: 'spynox_guide_seen_camera',
        accent: 'rose',
    },
    {
        id: 'screen_mirror',
        title: 'Screen Mirror & Capture',
        subtitle: 'Start screen mirror, stealth capture & save recordings',
        duration: '2:44',
        src: '/videos/screen-mirror-guide.mp4',
        storageKey: 'spynox_screen_guide_seen',
        accent: 'orange',
    },
    {
        id: 'file_manager',
        title: 'File Manager Explorer',
        subtitle: 'Browse storage, preview files, upload & delete',
        duration: '0:37',
        src: '/videos/file-manager-guide.mp4',
        storageKey: 'spynox_guide_seen_file_manager',
        accent: 'sky',
    },
    {
        id: 'wa_voices',
        title: 'WhatsApp Voice Grabber',
        subtitle: 'Scan voice note folders, sync & listen in browser',
        duration: '0:41',
        src: '/videos/wa-voices-guide.mp4',
        storageKey: 'spynox_guide_seen_wa_voices',
        accent: 'emerald',
    },
    {
        id: 'notifications',
        title: 'Live Alerts & Notifications',
        subtitle: 'Filter incoming messages by app & inspect alerts',
        duration: '0:56',
        src: '/videos/notifications-guide.mp4',
        storageKey: 'spynox_guide_seen_notifications',
        accent: 'amber',
    },
    {
        id: 'custom_cloud',
        title: 'Custom Cloud (BYOC)',
        subtitle: 'Connect Cloudinary, R2, B2 or Supabase bucket',
        duration: '1:26',
        src: '/videos/custom-cloud-guide.mp4',
        storageKey: 'spynox_guide_seen_custom_cloud',
        accent: 'purple',
    },
];

export const TUTORIAL_GUIDE_MAP: Record<GuideId, TutorialGuide> = TUTORIAL_GUIDES.reduce(
    (acc, g) => {
        acc[g.id] = g;
        return acc;
    },
    {} as Record<GuideId, TutorialGuide>
);
