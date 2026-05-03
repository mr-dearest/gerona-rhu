import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, usePage, router } from "@inertiajs/react";
import { Icon } from "@iconify/react";
import { useState, useEffect } from "react";
import ConfirmDeleteModal from "@/Components/ConfirmDeleteModal";
import toast from "react-hot-toast";

/* =========================
   TYPES
========================= */

interface QueueInfo {
    waitingCount: number;
}

interface Queues {
    laboratory?: QueueInfo;
    xray?: QueueInfo;
}

interface User {
    id: number;
    role: "admin" | "staff" | string;
    name?: string;
    department?: string | null;
}

interface AuthProps {
    user: User;
}

interface DashboardProps {
    settings?: unknown;
    queues?: Queues;
    auth: AuthProps;
}

/* =========================
   COMPONENT
========================= */

export default function Dashboard({ queues, auth }: DashboardProps) {
    const user = auth.user;

    const [isResetModalOpen, setIsResetModalOpen] = useState(false);
    const [isResetting, setIsResetting] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());

    /* =========================
       LIVE CLOCK
    ========================= */
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    /* =========================
       RESET
    ========================= */
    const handleReset = () => {
        setIsResetting(true);

        // 1. Trigger the Laravel backend reset and Excel download
        window.location.href = route("admin.reset");

        // 2. Wait a moment for the download to initiate, then clean up the UI
        setTimeout(() => {
            setIsResetting(false);
            setIsResetModalOpen(false);

            // Manually trigger the toast since the file download bypassed Inertia
            toast.success("End of day reset successful! All queues cleared.", {
                icon: (
                    <Icon
                        icon="solar:check-circle-bold"
                        className="text-emerald-600 text-xl"
                    />
                ),
            });

            // Force Inertia to fetch fresh data so your dashboard counters instantly reset to 0
            router.reload({ only: ["queues"] });
        }, 1500);
    };

    /* =========================
       GREETING
    ========================= */
    const hour = currentTime.getHours();

    let greeting = "Good Evening";
    let greetingIcon = "solar:moon-stars-bold-duotone";
    let iconColor = "text-indigo-600 bg-indigo-50";

    if (hour < 12) {
        greeting = "Good Morning";
        greetingIcon = "solar:sunrise-bold-duotone";
        iconColor = "text-yellow-600 bg-yellow-50";
    } else if (hour < 18) {
        greeting = "Good Afternoon";
        greetingIcon = "solar:sun-bold-duotone";
        iconColor = "text-orange-600 bg-orange-50";
    }

    const staffLink = `${window.location.origin}/queue-control`;

    // -----------------------------------------------------------------
    // STAFF DASHBOARD VIEW
    // -----------------------------------------------------------------
    if (user.role === "staff") {
        return (
            <AuthenticatedLayout>
                <Head title="Staff Dashboard" />
                <div className="py-10 bg-slate-100 min-h-screen">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200 text-center p-10 relative">
                            {/* Decorative background element */}
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-32 bg-emerald-600/10 blur-3xl rounded-full pointer-events-none"></div>

                            <div
                                className={`mx-auto w-24 h-24 flex items-center justify-center rounded-full mb-6 ${iconColor} shadow-inner`}
                            >
                                <Icon icon={greetingIcon} width="48" />
                            </div>

                            <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">
                                {greeting}, {user.name}!
                            </h1>
                            <p className="text-lg text-slate-500 font-bold mb-8 uppercase tracking-widest">
                                Assigned Desk:{" "}
                                <span className="text-emerald-600">
                                    {user.department || "Unassigned"}
                                </span>
                            </p>

                            <Link
                                href={route("queue.control")}
                                className="inline-flex items-center justify-center gap-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xl font-black px-10 py-5 rounded-2xl shadow-lg hover:shadow-xl transition-all active:scale-95 uppercase tracking-widest"
                            >
                                <Icon
                                    icon="solar:play-circle-bold"
                                    width="28"
                                />
                                Start Calling Patients
                            </Link>
                        </div>
                    </div>
                </div>
            </AuthenticatedLayout>
        );
    }

    // -----------------------------------------------------------------
    // ADMIN DASHBOARD VIEW
    // -----------------------------------------------------------------
    return (
        <AuthenticatedLayout>
            <Head title="Dashboard - RHU Gerona" />

            <div className="py-6 sm:py-10 bg-slate-100 min-h-screen">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* =========================
                        SYSTEM STATUS BANNER
                    ========================= */}
                    <div className="bg-gradient-to-r from-emerald-900 to-emerald-800 text-white overflow-hidden shadow-lg rounded-xl mb-8">
                        <div className="p-6 flex flex-col sm:flex-row items-center justify-between gap-5">
                            <div className="flex items-center gap-4 w-full sm:w-auto text-center sm:text-left">
                                <div className="p-3 bg-white/10 rounded-full shrink-0 hidden sm:flex">
                                    <Icon
                                        icon="solar:hospital-bold"
                                        width="30"
                                    />
                                </div>

                                <div>
                                    <h3 className="text-lg font-bold flex items-center justify-center sm:justify-start gap-2">
                                        Queue System Online
                                        <span className="relative flex h-3 w-3">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                                        </span>
                                    </h3>

                                    <p className="text-emerald-100 text-sm mt-1">
                                        Staff Access Link:{" "}
                                        <span className="font-mono bg-black/20 px-2 py-1 rounded select-all font-bold text-yellow-300">
                                            {staffLink}
                                        </span>
                                    </p>
                                </div>
                            </div>

                            <div className="text-center sm:text-right">
                                <div className="text-xs sm:text-sm font-medium text-emerald-100 uppercase tracking-widest">
                                    {currentTime.toLocaleDateString("en-US", {
                                        weekday: "long",
                                        year: "numeric",
                                        month: "long",
                                        day: "numeric",
                                    })}
                                </div>

                                <div className="text-2xl sm:text-3xl font-black tabular-nums tracking-wide mt-1">
                                    {currentTime.toLocaleTimeString("en-US", {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* =========================
                        GREETING PANEL
                    ========================= */}
                    <div className="bg-white overflow-hidden shadow-sm rounded-xl mb-8 border-l-4 border-emerald-700">
                        <div className="p-6 flex items-center justify-between gap-6">
                            <div className="flex-1 text-center sm:text-left">
                                <h2 className="text-2xl font-black text-slate-900">
                                    {greeting}
                                    {user.name ? `, ${user.name}` : ""}!
                                </h2>

                                <p className="text-slate-600 mt-1 font-medium">
                                    Welcome to the RHU Queue Management System.
                                </p>
                            </div>

                            <div
                                className={`hidden sm:flex items-center justify-center p-4 rounded-full ${iconColor}`}
                            >
                                <Icon icon={greetingIcon} width="38" />
                            </div>
                        </div>
                    </div>

                    {/* =========================
                        QUICK ACTIONS
                    ========================= */}
                    <h3 className="text-lg font-bold text-slate-700 mb-4 text-center sm:text-left">
                        Quick Actions
                    </h3>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                        <Link
                            href={route("queue.control")}
                            className="group bg-white p-5 rounded-xl shadow-sm hover:shadow-md transition-all border border-slate-200 flex flex-col items-center text-center gap-3 hover:-translate-y-1"
                        >
                            <div className="p-3 rounded-full bg-emerald-50 text-emerald-700 group-hover:bg-emerald-700 group-hover:text-white transition-colors">
                                <Icon
                                    icon="solar:screencast-2-bold"
                                    width="26"
                                />
                            </div>

                            <span className="font-semibold text-slate-700">
                                Queue Control
                            </span>
                        </Link>

                        <Link
                            href={route("admin.reports")}
                            className="group bg-white p-5 rounded-xl shadow-sm hover:shadow-md transition-all border border-slate-200 flex flex-col items-center text-center gap-3 hover:-translate-y-1"
                        >
                            <div className="p-3 rounded-full bg-blue-50 text-blue-700 group-hover:bg-blue-700 group-hover:text-white transition-colors">
                                <Icon
                                    icon="solar:chart-square-bold"
                                    width="26"
                                />
                            </div>

                            <span className="font-semibold text-slate-700">
                                Reports
                            </span>
                        </Link>

                        <Link
                            href={route("admin.settings")}
                            className="group bg-white p-5 rounded-xl shadow-sm hover:shadow-md transition-all border border-slate-200 flex flex-col items-center text-center gap-3 hover:-translate-y-1"
                        >
                            <div className="p-3 rounded-full bg-slate-100 text-slate-700 group-hover:bg-slate-700 group-hover:text-white transition-colors">
                                <Icon icon="solar:settings-bold" width="26" />
                            </div>

                            <span className="font-semibold text-slate-700">
                                Settings
                            </span>
                        </Link>

                        <button
                            onClick={() => setIsResetModalOpen(true)}
                            className="group bg-white p-5 rounded-xl shadow-sm hover:shadow-md transition-all border border-slate-200 flex flex-col items-center text-center gap-3 hover:-translate-y-1"
                        >
                            <div className="p-3 rounded-full bg-red-50 text-red-700 group-hover:bg-red-700 group-hover:text-white transition-colors">
                                <Icon icon="solar:archive-bold" width="26" />
                            </div>

                            <span className="font-semibold text-slate-700">
                                Reset Day
                            </span>
                        </button>
                    </div>
                </div>
            </div>

            {/* =========================
                RESET MODAL
            ========================= */}
            <ConfirmDeleteModal
                show={isResetModalOpen}
                onClose={() => setIsResetModalOpen(false)}
                onConfirm={handleReset}
                title="End of Day Reset"
                message="This will download the report and clear all queues."
                processing={isResetting}
            />
        </AuthenticatedLayout>
    );
}
