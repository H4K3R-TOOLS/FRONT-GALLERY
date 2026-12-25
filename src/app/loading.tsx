import Image from 'next/image';

export default function Loading() {
    return (
        <div className="min-h-screen w-full bg-[#131417] flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <div className="relative w-16 h-16 flex items-center justify-center">
                    {/* Soft ambient orange glow */}
                    <div className="absolute inset-0 rounded-full bg-orange-500/20 blur-xl animate-pulse" />
                    {/* Sleek smooth conic orbital arc */}
                    <div
                        className="absolute inset-0 rounded-full animate-spin"
                        style={{
                            animationDuration: '0.85s',
                            background: 'conic-gradient(from 0deg, transparent 0deg, transparent 220deg, #f97316 320deg, #fbbf24 360deg)',
                            WebkitMask: 'radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2px))',
                            mask: 'radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2px))',
                        }}
                    />
                    {/* Crisp Spynox emblem */}
                    <div className="w-11 h-11 rounded-2xl bg-[#18191e] border border-white/[0.08] p-2 flex items-center justify-center shadow-lg">
                        <Image
                            src="/spynox-logo.png"
                            alt="Spynox"
                            width={28}
                            height={28}
                            className="w-full h-full object-contain"
                            priority
                        />
                    </div>
                </div>
                <span className="text-[11px] font-mono tracking-[0.2em] uppercase text-white/45">
                    Loading
                </span>
            </div>
        </div>
    );
}
