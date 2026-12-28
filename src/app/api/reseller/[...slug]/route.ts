import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export const dynamic = 'force-dynamic';

const BACKEND_URL = (
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_BACKEND_URL ||
    'https://spynox.collyes2.workers.dev'
).replace(/\/+$/, '');

const INTERNAL_SECRET =
    process.env.SERVICE_SECRET ||
    process.env.INTERNAL_STORAGE_SECRET ||
    process.env.ADMIN_SECRET ||
    'spynox_internal_vcn_2026';

async function proxyReseller(request: NextRequest, { params }: { params: { slug: string[] } }) {
    try {
        const session = await getServerSession(authOptions);
        const user = session?.user as any;
        const email = user?.email ? String(user.email).trim().toLowerCase() : '';
        const uuid = user?.uuid || user?.id ? String(user.uuid || user.id).trim() : '';

        if (!email && !uuid) {
            return NextResponse.json({ error: 'Unauthorized: Please sign in first.' }, { status: 401 });
        }

        const slugPath = (params.slug || []).join('/');
        const { search } = new URL(request.url);
        const targetUrl = `${BACKEND_URL}/api/reseller/${slugPath}${search}`;

        const headers: Record<string, string> = {
            'x-internal-secret': INTERNAL_SECRET,
        };
        if (uuid) headers['x-user-uuid'] = uuid;
        if (email) headers['x-user-email'] = email;

        const contentType = request.headers.get('content-type');
        let body: ArrayBuffer | undefined = undefined;

        if (request.method !== 'GET' && request.method !== 'HEAD') {
            if (contentType) headers['Content-Type'] = contentType;
            // Preserve exact binary multipart/form-data bytes & boundary for image uploads
            const buf = await request.arrayBuffer();
            if (buf && buf.byteLength > 0) {
                body = buf;
            }
        }

        const backendRes = await fetch(targetUrl, {
            method: request.method,
            headers,
            body,
            cache: 'no-store',
        });

        const resText = await backendRes.text();
        const resContentType = backendRes.headers.get('content-type') || 'application/json';
        return new NextResponse(resText, {
            status: backendRes.status,
            headers: { 'Content-Type': resContentType },
        });
    } catch (err: any) {
        return NextResponse.json(
            { error: 'Reseller proxy unreachable', message: err?.message || 'Unknown error' },
            { status: 502 }
        );
    }
}

export async function GET(request: NextRequest, context: { params: { slug: string[] } }) {
    return proxyReseller(request, context);
}

export async function POST(request: NextRequest, context: { params: { slug: string[] } }) {
    return proxyReseller(request, context);
}
