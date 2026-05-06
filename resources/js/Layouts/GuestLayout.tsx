//resources/js/Layouts/GuestLayout.tsx
import { Link, usePage } from "@inertiajs/react";
import { PropsWithChildren } from "react";

export default function GuestLayout({ children }: PropsWithChildren) {
    const { system_settings } = usePage<any>().props;

    const logoUrl = system_settings?.logo_path
        ? `/storage/${system_settings.logo_path}`
        : "/images/RHULogo.png";

    const mainTitle = system_settings?.kiosk_title || "RHU Queue System";

    return (
        <div className="min-h-svh flex flex-col justify-center items-center pt-6 sm:pt-0 bg-gradient-to-br from-emerald-900 via-teal-800 to-cyan-900 px-4 relative overflow-hidden">
            <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] pointer-events-none"></div>

            <div className="text-center mb-2 relative z-10">
                <Link href="/" className="flex flex-col items-center group">
                    <div className="flex items-center justify-center gap-4 sm:gap-6 mb-6">
                        <img
                            src="/images/MunicipalityLogo.png"
                            alt="Municipality Logo"
                            className="h-12 sm:h-16 md:h-20 w-auto object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-105"
                        />
                        <img
                            src={logoUrl}
                            alt="System Logo"
                            className="h-16 sm:h-24 md:h-28 w-auto object-contain drop-shadow-xl -translate-y-2 sm:-translate-y-4 transition-transform duration-300 group-hover:scale-110 bg-white/10 rounded-full p-2"
                        />
                        <img
                            src="/images/TSULogo.png"
                            alt="TSU Logo"
                            className="h-12 sm:h-16 md:h-20 w-auto object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-105"
                        />
                    </div>

                    <h1 className="text-white font-bold text-xl sm:text-2xl uppercase tracking-widest drop-shadow-md">
                        {mainTitle}
                    </h1>
                    <p className="text-teal-100 text-xs sm:text-sm tracking-wide uppercase font-semibold mt-1">
                        Queue Management System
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
