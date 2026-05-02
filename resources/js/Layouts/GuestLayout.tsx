import { Link } from "@inertiajs/react";
import { PropsWithChildren } from "react";

export default function GuestLayout({ children }: PropsWithChildren) {
    return (
        <div className="min-h-svh flex flex-col justify-center items-center pt-6 sm:pt-0 bg-gradient-to-br from-emerald-900 via-teal-800 to-cyan-900 px-4 relative overflow-hidden">
            {/* Subtle background texture/pattern */}
            <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] pointer-events-none"></div>

            <div className="text-center mb-2 relative z-10">
                <Link href="/" className="flex flex-col items-center group">
                    {/* Unified RHULogo Container */}
                    <div className="flex items-center justify-center mb-6">
                        <img
                            src="/images/RHULogo.png"
                            alt="RHU Logo"
                            className="h-20 sm:h-28 md:h-32 w-auto object-contain drop-shadow-xl transition-transform duration-300 group-hover:scale-110"
                        />
                    </div>

                    <h1 className="text-white font-bold text-xl sm:text-2xl uppercase tracking-widest drop-shadow-md">
                        RHU Queue System
                    </h1>
                    <p className="text-teal-100 text-xs sm:text-sm tracking-wide uppercase font-semibold mt-1">
                        Rural Health Unit
                    </p>
                    <p className="text-teal-200 text-xs sm:text-sm tracking-wide uppercase">
                        Municipality of Gerona
                    </p>
                </Link>
            </div>

            <div className="w-full sm:max-w-md mt-4 px-6 py-8 bg-white shadow-2xl overflow-hidden rounded-xl border-t-4 border-emerald-400 relative z-10">
                {children}
            </div>

            <div className="mt-8 text-teal-100/70 text-[10px] sm:text-xs text-center relative z-10 tracking-wide">
                &copy; {new Date().getFullYear()} Municipal Government of
                Gerona. All rights reserved.
            </div>
        </div>
    );
}
