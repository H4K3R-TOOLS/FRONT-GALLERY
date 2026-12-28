export function resolveResellerMediaUrl(rawUrl?: string | null): string {
    if (!rawUrl) return '';
    const trimmed = String(rawUrl).trim();
    if (!trimmed) return '';
    if (
        trimmed.startsWith('blob:') ||
        trimmed.startsWith('data:') ||
        trimmed.startsWith('/api/reseller/image')
    ) {
        return trimmed;
    }

    const mediaIdx = trimmed.indexOf('/media/');
    if (mediaIdx !== -1) {
        const afterMedia = trimmed.slice(mediaIdx + '/media/'.length).split('?')[0].replace(/^\/+/, '');
        if (/^resellers\/(avatars|proofs)\//.test(afterMedia)) {
            return `/api/reseller/image?key=${encodeURIComponent(afterMedia)}`;
        }
    }

    return trimmed;
}
