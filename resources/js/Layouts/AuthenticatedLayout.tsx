//resources/js/Layouts/AuthenticatedLayout.tsx
import { Link, usePage } from "@inertiajs/react";
import { PropsWithChildren, ReactNode } from "react";
import { PageProps } from "@/types";
import ToastListener from "@/Components/ToastListener";

export default function AuthenticatedLayout({
    header,
    children,
}: PropsWithChildren<{ header?: ReactNode }>) {
    const { auth, system_settings } = usePage<any>().props;
    const user = auth.user;

    const logoUrl = system_settings?.logo_path
        ? `/storage/${system_settings.logo_path}`
        : "/images/RHULogo.png";

    const mainTitle = system_settings?.kiosk_title || "GERONA RHU II";

    return (
        <div className="min-h-screen bg-slate-100">
            <ToastListener />

            <nav className="bg-emerald-900 border-b-4 border-emerald-500 shadow-md">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 items-center justify-between">
                        <Link href="/" className="flex items-center gap-3">
                            <img
                                src={logoUrl}
                                className="h-10 w-10 rounded-full bg-white object-contain border-2 border-white"
                                alt="System Logo"
                            />
                            <div className="leading-tight">
                                <p className="text-white font-bold text-sm tracking-wide uppercase">
                                    {mainTitle}
                                </p>
                                <p className="text-emerald-200 text-[10px] uppercase">
                                    Queue System
                                </p>
                            </div>
                        </Link>

                        <div className="hidden md:flex items-center gap-8">
                            <NavItem
                                href={route("dashboard")}
                                active={route().current("dashboard")}
                            >
                                Dashboard
                            </NavItem>

                            <NavItem
                                href={route("queue.control")}
                                active={route().current("queue.control")}
                            >
                                Queue Control
                            </NavItem>

                            {user.role === "admin" && (
                                <>
                                    <NavItem
                                        href={route("admin.reports")}
                                        active={route().current(
                                            "admin.reports",
                                        )}
                                    >
                                        Reports
                                    </NavItem>
                                    <NavItem
                                        href={route("admin.settings")}
                                        active={route().current(
                                            "admin.settings",
                                        )}
                                    >
                                        Settings
                                    </NavItem>

                                    <NavItem
                                        href={route("users.index")}
                                        active={route().current("users.*")}
                                    >
                                        Users
                                    </NavItem>
                                </>
                            )}
                        </div>

                        <div className="flex items-center gap-4">
                            <span className="text-white text-xs font-bold uppercase bg-emerald-700 px-2 py-1 rounded">
                                {user.role}
                            </span>

                            <Link
                                href={route("logout")}
                                method="post"
                                as="button"
                                className="bg-red-600 hover:bg-red-700 text-white text-sm font-bold px-4 py-2 rounded shadow-sm"
                            >
                                Logout
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {header && (
                <header className="bg-white border-b border-slate-300">
                    <div className="max-w-7xl mx-auto px-4 py-5 text-slate-900 font-bold">
                        {header}
                    </div>
                </header>
            )}

            <main className="max-w-7xl mx-auto px-4 py-6">{children}</main>
        </div>
    );
}

function NavItem({
    href,
    active,
    children,
}: {
    href: string;
    active: boolean;
    children: ReactNode;
}) {
    return (
        <Link
            href={href}
            className={`text-sm font-bold tracking-wide px-2 pb-1 border-b-2 transition
                ${
                    active
                        ? "text-white border-white"
                        : "text-emerald-200 border-transparent hover:text-white hover:border-emerald-300"
                }`}
        >
            {children}
        </Link>
    );
}
