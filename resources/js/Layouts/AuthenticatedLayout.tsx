import ApplicationLogo from "@/Components/ApplicationLogo";
import Dropdown from "@/Components/Dropdown";
import NavLink from "@/Components/NavLink";
import ResponsiveNavLink from "@/Components/ResponsiveNavLink";
import { Link, usePage } from "@inertiajs/react";
import { PropsWithChildren, ReactNode, useState } from "react";
import { Icon } from "@iconify/react";

export default function Authenticated({
    header,
    children,
}: PropsWithChildren<{ header?: ReactNode }>) {
    const user = usePage().props.auth.user as any;

    const [showingNavigationDropdown, setShowingNavigationDropdown] =
        useState(false);

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Medical Theme Navbar */}
            <nav className="border-b border-emerald-800 bg-emerald-900 shadow-md">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 justify-between">
                        <div className="flex">
                            <div className="flex shrink-0 items-center">
                                <Link
                                    href="/"
                                    className="flex items-center gap-2"
                                >
                                    <Icon
                                        icon="solar:hospital-bold-duotone"
                                        className="w-8 h-8 text-emerald-400"
                                    />
                                    <span className="text-white font-bold tracking-widest text-sm hidden sm:block">
                                        RHU GERONA
                                    </span>
                                </Link>
                            </div>

                            <div className="hidden space-x-8 sm:-my-px sm:ms-10 sm:flex">
                                <NavLink
                                    href={route("dashboard")}
                                    active={route().current("dashboard")}
                                    className="text-emerald-100 hover:text-white focus:text-white border-transparent hover:border-emerald-400 focus:border-emerald-400"
                                >
                                    Dashboard
                                </NavLink>

                                <NavLink
                                    href={route("queue.control")}
                                    active={route().current("queue.control")}
                                    className="text-emerald-100 hover:text-white focus:text-white border-transparent hover:border-emerald-400 focus:border-emerald-400"
                                >
                                    Queue Control
                                </NavLink>

                                {/* ADMIN ONLY LINKS */}
                                {user.role === "admin" && (
                                    <>
                                        <NavLink
                                            href={route("users.index")}
                                            active={route().current("users.*")}
                                            className="text-emerald-100 hover:text-white focus:text-white border-transparent hover:border-emerald-400 focus:border-emerald-400"
                                        >
                                            System Users
                                        </NavLink>

                                        <NavLink
                                            href={route("admin.settings")}
                                            active={route().current(
                                                "admin.settings",
                                            )}
                                            className="text-emerald-100 hover:text-white focus:text-white border-transparent hover:border-emerald-400 focus:border-emerald-400"
                                        >
                                            Settings
                                        </NavLink>

                                        <NavLink
                                            href={route("admin.reports")}
                                            active={route().current(
                                                "admin.reports",
                                            )}
                                            className="text-emerald-100 hover:text-white focus:text-white border-transparent hover:border-emerald-400 focus:border-emerald-400"
                                        >
                                            Reports
                                        </NavLink>
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="hidden sm:ms-6 sm:flex sm:items-center">
                            <div className="relative ms-3">
                                <Dropdown>
                                    <Dropdown.Trigger>
                                        <span className="inline-flex rounded-md">
                                            <button
                                                type="button"
                                                className="inline-flex items-center rounded-md border border-transparent bg-emerald-800 px-3 py-2 text-sm font-medium leading-4 text-white transition duration-150 ease-in-out hover:bg-emerald-700 focus:outline-none shadow-sm"
                                            >
                                                <div className="flex flex-col items-start mr-2">
                                                    <span className="leading-none">
                                                        {user.name}
                                                    </span>
                                                    <span className="text-[10px] uppercase text-emerald-300 font-bold tracking-wider mt-1">
                                                        {user.role}
                                                    </span>
                                                </div>

                                                <Icon
                                                    icon="solar:alt-arrow-down-bold"
                                                    className="ml-1 w-4 h-4 text-emerald-300"
                                                />
                                            </button>
                                        </span>
                                    </Dropdown.Trigger>

                                    <Dropdown.Content>
                                        <Dropdown.Link
                                            href={route("profile.edit")}
                                        >
                                            Profile
                                        </Dropdown.Link>
                                        <Dropdown.Link
                                            href={route("logout")}
                                            method="post"
                                            as="button"
                                        >
                                            Log Out
                                        </Dropdown.Link>
                                    </Dropdown.Content>
                                </Dropdown>
                            </div>
                        </div>

                        {/* Mobile Hamburger Menu */}
                        <div className="-me-2 flex items-center sm:hidden">
                            <button
                                onClick={() =>
                                    setShowingNavigationDropdown(
                                        (previousState) => !previousState,
                                    )
                                }
                                className="inline-flex items-center justify-center rounded-md p-2 text-emerald-200 transition duration-150 ease-in-out hover:bg-emerald-800 hover:text-white focus:bg-emerald-800 focus:text-white focus:outline-none"
                            >
                                <svg
                                    className="h-6 w-6"
                                    stroke="currentColor"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        className={
                                            !showingNavigationDropdown
                                                ? "inline-flex"
                                                : "hidden"
                                        }
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M4 6h16M4 12h16M4 18h16"
                                    />
                                    <path
                                        className={
                                            showingNavigationDropdown
                                                ? "inline-flex"
                                                : "hidden"
                                        }
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Navigation Menu */}
                <div
                    className={
                        (showingNavigationDropdown ? "block" : "hidden") +
                        " sm:hidden bg-emerald-800 border-t border-emerald-700"
                    }
                >
                    <div className="space-y-1 pb-3 pt-2">
                        <ResponsiveNavLink
                            href={route("dashboard")}
                            active={route().current("dashboard")}
                            className="text-white hover:bg-emerald-700 focus:bg-emerald-700 border-l-4 border-transparent hover:border-emerald-400"
                        >
                            Dashboard
                        </ResponsiveNavLink>

                        <ResponsiveNavLink
                            href={route("queue.control")}
                            active={route().current("queue.control")}
                            className="text-white hover:bg-emerald-700 focus:bg-emerald-700 border-l-4 border-transparent hover:border-emerald-400"
                        >
                            Queue Control
                        </ResponsiveNavLink>

                        {user.role === "admin" && (
                            <>
                                <ResponsiveNavLink
                                    href={route("users.index")}
                                    active={route().current("users.*")}
                                    className="text-white hover:bg-emerald-700 focus:bg-emerald-700 border-l-4 border-transparent hover:border-emerald-400"
                                >
                                    System Users
                                </ResponsiveNavLink>
                                <ResponsiveNavLink
                                    href={route("admin.settings")}
                                    active={route().current("admin.settings")}
                                    className="text-white hover:bg-emerald-700 focus:bg-emerald-700 border-l-4 border-transparent hover:border-emerald-400"
                                >
                                    Settings
                                </ResponsiveNavLink>
                                <ResponsiveNavLink
                                    href={route("admin.reports")}
                                    active={route().current("admin.reports")}
                                    className="text-white hover:bg-emerald-700 focus:bg-emerald-700 border-l-4 border-transparent hover:border-emerald-400"
                                >
                                    Reports
                                </ResponsiveNavLink>
                            </>
                        )}
                    </div>

                    <div className="border-t border-emerald-700 pb-1 pt-4">
                        <div className="px-4">
                            <div className="text-base font-medium text-white">
                                {user.name}
                            </div>
                            <div className="text-sm font-medium text-emerald-300 uppercase">
                                {user.role}
                            </div>
                        </div>

                        <div className="mt-3 space-y-1">
                            <ResponsiveNavLink
                                href={route("profile.edit")}
                                className="text-emerald-200 hover:text-white hover:bg-emerald-700"
                            >
                                Profile
                            </ResponsiveNavLink>
                            <ResponsiveNavLink
                                method="post"
                                href={route("logout")}
                                as="button"
                                className="text-emerald-200 hover:text-white hover:bg-emerald-700"
                            >
                                Log Out
                            </ResponsiveNavLink>
                        </div>
                    </div>
                </div>
            </nav>

            {header && (
                <header className="bg-white shadow relative z-10">
                    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                        {header}
                    </div>
                </header>
            )}

            <main className="relative z-10">{children}</main>
        </div>
    );
}
