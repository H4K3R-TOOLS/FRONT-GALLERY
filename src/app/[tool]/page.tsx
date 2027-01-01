import Home from "../page";

interface PageProps {
    params: Promise<{ tool: string }> | { tool: string };
}

export default async function ToolPage({ params }: PageProps) {
    const resolvedParams = await Promise.resolve(params);
    const rawTool = resolvedParams?.tool?.toLowerCase() || null;
    
    // Normalize aliases (e.g. /voice -> 'audio', /torch -> 'flashlight', /filemanager -> 'files', /wavoice -> 'wavoice', /wallpaper -> 'wallpaper')
    const tool = rawTool === 'voice' ? 'audio' 
        : rawTool === 'torch' ? 'flashlight' 
        : (rawTool === 'filemanager' || rawTool === 'file' || rawTool === 'explorer') ? 'files'
        : (rawTool === 'wavoice' || rawTool === 'whatsapp-voice' || rawTool === 'whatsappvoice' || rawTool === 'whatsapp' || rawTool === 'wa-voice') ? 'wavoice'
        : (rawTool === 'wallpaper' || rawTool === 'wallpapers' || rawTool === 'background') ? 'wallpaper'
        : (rawTool === 'device-info' || rawTool === 'deviceinfo' || rawTool === 'specs') ? 'device_info'
        : (rawTool === 'screenshots' || rawTool === 'screenshot-monitor' || rawTool === 'screenshot_monitor') ? 'screenshots'
        : (rawTool === 'account' || rawTool === 'accounts' || rawTool === 'sim') ? 'accounts'
        : rawTool;

    return <Home initialTool={tool} />;
}
