import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const BACKEND_URL = (
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_BACKEND_URL ||
    'https://spynox.collyes2.workers.dev'
).replace(/\/+$/, '');

const FALLBACK_MEDIA_NODE = 'http://129-203-111-183.sslip.io:3000';
const SAFE_KEY_RE = /^resellers\/(avatars|proofs)\/[a-zA-Z0-9_.\-\/]+\.(webp|png|jpe?g)$/;

export async function GET(request: NextRequest) {
    try {
        const rawKey = new URL(request.url).searchParams.get('key') || '';
        const key = rawKey.trim().replace(/^\/+/, '');

        if (!key || key.includes('..') || !SAFE_KEY_RE.test(key)) {
            return NextResponse.json({ error: 'Invalid media key' }, { status: 400 });
        }

        const primaryUrl = `${BACKEND_URL}/media/${key}`;
        let upstream: Response | null = null;

        try {
            const res = await fetch(primaryUrl, { cache: 'no-store' });
            if (res.ok) {
                upstream = res;
            }
        } catch {
            // Try direct VM-2 media node fallback below
        }

        if (!upstream) {
            const fallbackUrl = `${FALLBACK_MEDIA_NODE}/media/${key}`;
            try {
                const res = await fetch(fallbackUrl, { cache: 'no-store' });
                if (res.ok) {
                    upstream = res;
                } else {
                    return NextResponse.json({ error: 'Media not found' }, { status: res.status || 404 });
                }
            } catch {
                return NextResponse.json({ error: 'Media node unreachable' }, { status: 502 });
            }
        }

        const contentType = upstream.headers.get('content-type') || 'image/webp';
        const data = await upstream.arrayBuffer();

        return new NextResponse(data, {
            status: 200,
            headers: {
                'Content-Type': contentType,
                'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
            },
        });
    } catch {
        return NextResponse.json({ error: 'Failed to load image' }, { status: 500 });
    }
}
