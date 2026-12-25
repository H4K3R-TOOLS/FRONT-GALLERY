import Image from 'next/image';

export default function Loading() {
    return (
        <div className="min-h-screen w-full bg-[#131417] text-[#f1f3f5] flex flex-col items-center justify-center p-6">
            <div className="w-full max-w-md space-y-6">
                {/* Branded Spinning Logo Pod */}
                <div className="flex flex-col items-center gap-4">
                    <div className="relative flex items-center justify-center">
                        <div className="w-20 h-20 rounded-full border-2 border-orange-500/20 border-t-orange-500 animate-spin" />
                        <div className="clay-icon-pod w-12 h-12 rounded-2xl p-2 flex items-center justify-center absolute">
                            <Image
                                src="/spynox-logo.png"
                                alt="Spynox"
                                width={36}
                                height={36}
                                className="w-full h-full object-contain"
                                priority
                            />
                        </div>
                    </div>
                    <div className="text-center space-y-1">
                        <p className="text-xs font-mono font-bold uppercase tracking-[0.22em] text-orange-400">
                            Loading Spynox
                        </p>
                        <p className="text-[11px] font-mono text-white/40">
                            Preparing workspace &amp; modules...
                        </p>
                    </div>
                </div>

                {/* Subtle Skeleton Preview */}
                <div className="space-y-2.5 opacity-70">
                    <div className="h-12 rounded-2xl bg-white/[0.04] border border-white/[0.06] animate-pulse" />
                    <div className="grid grid-cols-2 gap-2.5">
                        <div className="h-20 rounded-2xl bg-white/[0.03] border border-white/[0.05] animate-pulse" />
                        <div className="h-20 rounded-2xl bg-white/[0.03] border border-white/[0.05] animate-pulse" />
                    </div>
                </div>
            </div>
        </div>
    );
}
