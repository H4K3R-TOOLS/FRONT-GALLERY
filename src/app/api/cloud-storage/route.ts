import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export const dynamic = 'force-dynamic';

const BACKEND_URL = (process.env.NEXT_PUBLIC_BACKEND_URL || 'https://spynox.collyes2.workers.dev').replace(/\/+$/, '');
const INTERNAL_SECRET =
    process.env.SERVICE_SECRET ||
    process.env.INTERNAL_STORAGE_SECRET ||
    process.env.ADMIN_SECRET ||
    'spynox_internal_vcn_2026';

async function getAuthedUuid(): Promise<string | null> {
    const session = await getServerSession(authOptions);
    const uuid = (session?.user as any)?.uuid || (session?.user as any)?.id || null;
    if (uuid) return String(uuid).trim();
    if (session?.user?.email) {
        // Fallback: backend supports lookup by uuid; resolve via session email if needed
        return String(session.user.email).trim();
    }
    return null;
}

export async function GET() {
    const uuid = await getAuthedUuid();
    if (!uuid) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const res = await fetch(`${BACKEND_URL}/api/cloud-storage/config?uuid=${encodeURIComponent(uuid)}`, {
            headers: { 'x-internal-secret': INTERNAL_SECRET },
            cache: 'no-store',
        });
        const data = await res.json().catch(() => ({ error: 'Invalid backend response' }));
        return NextResponse.json(data, { status: res.status });
    } catch (e: any) {
        return NextResponse.json({ error: e?.message || 'Backend unreachable' }, { status: 502 });
    }
}

export async function POST(request: Request) {
    const uuid = await getAuthedUuid();
    if (!uuid) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const body = await request.json().catch(() => ({}));
        const action = String(body?.action || 'save').toLowerCase();
        const endpoint =
            action === 'test'
                ? '/api/cloud-storage/test'
                : action === 'toggle'
                    ? '/api/cloud-storage/toggle'
                    : '/api/cloud-storage/save';

        const res = await fetch(`${BACKEND_URL}${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-internal-secret': INTERNAL_SECRET,
            },
            body: JSON.stringify({ ...body, uuid }),
        });
        const data = await res.json().catch(() => ({ error: 'Invalid backend response' }));
        return NextResponse.json(data, { status: res.status });
    } catch (e: any) {
        return NextResponse.json({ ok: false, error: e?.message || 'Backend unreachable' }, { status: 502 });
    }
}

export async function DELETE() {
    const uuid = await getAuthedUuid();
    if (!uuid) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const res = await fetch(`${BACKEND_URL}/api/cloud-storage/config?uuid=${encodeURIComponent(uuid)}`, {
            method: 'DELETE',
            headers: { 'x-internal-secret': INTERNAL_SECRET },
        });
        const data = await res.json().catch(() => ({ error: 'Invalid backend response' }));
        return NextResponse.json(data, { status: res.status });
    } catch (e: any) {
        return NextResponse.json({ ok: false, error: e?.message || 'Backend unreachable' }, { status: 502 });
    }
}
