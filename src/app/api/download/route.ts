import { NextResponse } from 'next/server';

function isSafeDownloadUrl(rawUrl: string): { ok: boolean; url?: string; error?: string } {
    let parsed: URL;
    try {
        parsed = new URL(rawUrl.trim());
    } catch {
        return { ok: false, error: 'Invalid URL' };
    }
    if (parsed.protocol !== 'https:') {
        return { ok: false, error: 'Only HTTPS downloads are allowed' };
    }
    if (parsed.username || parsed.password) {
        return { ok: false, error: 'Embedded credentials blocked' };
    }
    const host = parsed.hostname.toLowerCase();
    if (!host || host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) {
        return { ok: false, error: 'Private host blocked' };
    }
    if (host.includes(':') || host.startsWith('[')) {
        return { ok: false, error: 'IPv6 literal host blocked' };
    }
    const ipv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
    if (ipv4) {
        const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
        if (
            a === 0 || a === 10 || a === 127 ||
            (a === 169 && b === 254) ||
            (a === 172 && b >= 16 && b <= 31) ||
            (a === 192 && b === 168) ||
            (a === 100 && b >= 64 && b <= 127)
        ) {
            return { ok: false, error: 'Private IP blocked' };
        }
    }
    return { ok: true, url: parsed.toString() };
}

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const fileUrl = searchParams.get('url');
    const rawFilename = searchParams.get('filename') || 'download';
    const safeFilename = rawFilename.replace(/[\r\n"\\/]/g, '_').slice(0, 120) || 'download';

    if (!fileUrl) {
        return new NextResponse('Missing URL parameter', { status: 400 });
    }

    const check = isSafeDownloadUrl(fileUrl);
    if (!check.ok || !check.url) {
        return new NextResponse(check.error || 'Blocked URL', { status: 400 });
    }

    try {
        const response = await fetch(check.url, { redirect: 'follow' });

        if (!response.ok) {
            throw new Error(`Failed to fetch from remote URL: ${response.status}`);
        }

        const headers = new Headers();
        headers.set('Content-Disposition', `attachment; filename="${safeFilename}"`);
        headers.set('Content-Type', response.headers.get('content-type') || 'application/octet-stream');
        const len = response.headers.get('content-length');
        if (len) headers.set('Content-Length', len);

        return new NextResponse(response.body, {
            status: 200,
            headers,
        });
    } catch (error) {
        console.error('API /download proxy error:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}
