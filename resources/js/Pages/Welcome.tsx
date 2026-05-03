//resources\js\Pages\Welcome.tsx
import GuestLayout from "@/Layouts/GuestLayout";
import { PageProps } from "@/types";
import { Head, Link } from "@inertiajs/react";
import { Icon } from "@iconify/react";

export default function Welcome({ auth }: PageProps) {
    return (
        <GuestLayout>
            <Head title="Welcome to RHU Queue System" />

            <div className="flex flex-col items-center text-center px-4 py-4 sm:px-10">
                <div className="w-24 h-24 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-6 shadow-inner border border-emerald-100">
                    <Icon icon="solar:hospital-bold-duotone" width="60" />
                </div>

                <div className="w-full max-w-sm space-y-4">
                    {auth.user ? (
                        <Link
                            href={route("dashboard")}
                            className="w-full flex items-center justify-center gap-2 rounded-xl border border-transparent bg-emerald-600 px-6 py-4 text-sm font-bold uppercase tracking-widest text-white shadow-md transition-all hover:bg-emerald-700 hover:shadow-lg hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 active:bg-emerald-800"
                        >
                            Enter Dashboard
                            <Icon icon="solar:arrow-right-bold" width="18" />
                        </Link>
                    ) : (
                        <>
                            <Link
                                href={route("login")}
                                className="w-full flex items-center justify-center gap-2 rounded-xl border border-transparent bg-emerald-600 px-6 py-4 text-sm font-bold uppercase tracking-widest text-white shadow-md transition-all hover:bg-emerald-700 hover:shadow-lg hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 active:bg-emerald-800"
                            >
                                Log in
                            </Link>

                            <p className="text-[11px] text-gray-400 mt-6 font-bold uppercase tracking-wider">
                                Authorized Healthcare Personnel Only
                            </p>
                        </>
                    )}
                </div>
            </div>
        </GuestLayout>
    );
}
