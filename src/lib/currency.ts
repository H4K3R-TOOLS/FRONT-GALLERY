export interface CurrencyInfo {
    code: string;
    symbol: string;
    rate: number; // Approximate conversion per 1 USD (display estimate)
    label: string;
    countryCodes: string[];
    timezones?: string[];
}

export const SUPPORTED_CURRENCIES: CurrencyInfo[] = [
    { code: 'USD', symbol: '$', rate: 1, label: 'US Dollar', countryCodes: ['US'], timezones: ['America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles'] },
    { code: 'PKR', symbol: 'Rs ', rate: 278, label: 'Pakistani Rupee', countryCodes: ['PK'], timezones: ['Asia/Karachi'] },
    { code: 'INR', symbol: '₹', rate: 84.5, label: 'Indian Rupee', countryCodes: ['IN'], timezones: ['Asia/Kolkata', 'Asia/Calcutta'] },
    { code: 'BDT', symbol: '৳', rate: 120, label: 'Bangladeshi Taka', countryCodes: ['BD'], timezones: ['Asia/Dhaka'] },
    { code: 'AED', symbol: 'AED ', rate: 3.67, label: 'UAE Dirham', countryCodes: ['AE'], timezones: ['Asia/Dubai'] },
    { code: 'SAR', symbol: 'SAR ', rate: 3.75, label: 'Saudi Riyal', countryCodes: ['SA'], timezones: ['Asia/Riyadh'] },
    { code: 'QAR', symbol: 'QAR ', rate: 3.64, label: 'Qatari Riyal', countryCodes: ['QA'], timezones: ['Asia/Qatar'] },
    { code: 'GBP', symbol: '£', rate: 0.79, label: 'British Pound', countryCodes: ['GB', 'UK'], timezones: ['Europe/London'] },
    { code: 'EUR', symbol: '€', rate: 0.92, label: 'Euro', countryCodes: ['DE', 'FR', 'IT', 'ES', 'NL', 'BE', 'AT', 'IE', 'PT', 'FI', 'GR', 'PL'], timezones: ['Europe/Berlin', 'Europe/Paris', 'Europe/Rome', 'Europe/Madrid', 'Europe/Amsterdam'] },
    { code: 'CAD', symbol: 'CA$', rate: 1.40, label: 'Canadian Dollar', countryCodes: ['CA'], timezones: ['America/Toronto', 'America/Vancouver'] },
    { code: 'AUD', symbol: 'A$', rate: 1.54, label: 'Australian Dollar', countryCodes: ['AU'], timezones: ['Australia/Sydney', 'Australia/Melbourne'] },
    { code: 'TRY', symbol: '₺', rate: 35, label: 'Turkish Lira', countryCodes: ['TR'], timezones: ['Europe/Istanbul'] },
    { code: 'IDR', symbol: 'Rp ', rate: 15900, label: 'Indonesian Rupiah', countryCodes: ['ID'], timezones: ['Asia/Jakarta', 'Asia/Makassar'] },
    { code: 'MYR', symbol: 'RM ', rate: 4.45, label: 'Malaysian Ringgit', countryCodes: ['MY'], timezones: ['Asia/Kuala_Lumpur'] },
    { code: 'PHP', symbol: '₱', rate: 58.5, label: 'Philippine Peso', countryCodes: ['PH'], timezones: ['Asia/Manila'] },
    { code: 'NGN', symbol: '₦', rate: 1550, label: 'Nigerian Naira', countryCodes: ['NG'], timezones: ['Africa/Lagos'] },
    { code: 'EGP', symbol: 'E£', rate: 50, label: 'Egyptian Pound', countryCodes: ['EG'], timezones: ['Africa/Cairo'] },
    { code: 'ZAR', symbol: 'R ', rate: 18.2, label: 'South African Rand', countryCodes: ['ZA'], timezones: ['Africa/Johannesburg'] },
    { code: 'BRL', symbol: 'R$', rate: 6.0, label: 'Brazilian Real', countryCodes: ['BR'], timezones: ['America/Sao_Paulo'] },
    { code: 'NPR', symbol: 'NPR ', rate: 135, label: 'Nepalese Rupee', countryCodes: ['NP'], timezones: ['Asia/Kathmandu'] },
    { code: 'LKR', symbol: 'LKR ', rate: 295, label: 'Sri Lankan Rupee', countryCodes: ['LK'], timezones: ['Asia/Colombo'] },
];

export function getCurrencyByCode(code?: string | null): CurrencyInfo {
    const clean = (code || '').toUpperCase().trim();
    return SUPPORTED_CURRENCIES.find(c => c.code === clean) || SUPPORTED_CURRENCIES[0];
}

export function getCurrencyByCountry(countryCode?: string | null): CurrencyInfo {
    const clean = (countryCode || '').toUpperCase().trim();
    if (!clean) return SUPPORTED_CURRENCIES[0];
    return SUPPORTED_CURRENCIES.find(c => c.countryCodes.includes(clean)) || SUPPORTED_CURRENCIES[0];
}

export function detectCurrencyFromBrowserTimezone(): CurrencyInfo {
    try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
        const match = SUPPORTED_CURRENCIES.find(c => c.timezones?.some(t => t === tz));
        if (match) return match;
    } catch {}
    return SUPPORTED_CURRENCIES[0];
}

export function formatUsdToLocal(usdAmount: number, currency: CurrencyInfo): string {
    if (usdAmount <= 0) {
        return `${currency.symbol}0`;
    }
    const raw = usdAmount * currency.rate;
    let rounded: number;
    if (raw >= 50000) rounded = Math.round(raw / 1000) * 1000;
    else if (raw >= 5000) rounded = Math.round(raw / 100) * 100;
    else if (raw >= 500) rounded = Math.round(raw / 50) * 50;
    else if (raw >= 50) rounded = Math.round(raw);
    else rounded = Math.round(raw * 10) / 10;

    return `${currency.symbol}${rounded.toLocaleString('en-US')}`;
}

export const PLAN_PRICES_USD = {
    basic: 0,
    premium: 15,
    enterprise: 30,
} as const;
