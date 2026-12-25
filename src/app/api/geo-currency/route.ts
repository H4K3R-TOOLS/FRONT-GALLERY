import { NextResponse } from 'next/server';
import { getCurrencyByCountry } from '@/lib/currency';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    const country =
        request.headers.get('x-vercel-ip-country') ||
        request.headers.get('cf-ipcountry') ||
        request.headers.get('x-country-code') ||
        '';

    const currency = getCurrencyByCountry(country);

    return NextResponse.json(
        {
            country: country.toUpperCase() || null,
            code: currency.code,
            symbol: currency.symbol,
            rate: currency.rate,
            label: currency.label,
        },
        {
            headers: {
                'Cache-Control': 'private, max-age=3600',
            },
        }
    );
}
