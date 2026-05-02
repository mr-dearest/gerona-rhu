import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link } from "@inertiajs/react";
import { Icon } from "@iconify/react";
import { useState, useEffect } from "react";
import ConfirmDeleteModal from "@/Components/ConfirmDeleteModal";

/* =========================
   ✅ TYPES (IMPORTANT FIX)
========================= */

interface QueueInfo {
    waitingCount: number;
}

interface Queues {
    laboratory?: QueueInfo;
    xray?: QueueInfo;
}

interface User {
    role: "admin" | "staff" | string;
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

export default function Dashboard({ settings, queues, auth }: DashboardProps) {
    const [isResetModalOpen, setIsResetModalOpen] = useState(false);
    const [isResetting, setIsResetting] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());

    /* =========================
       Live Clock
    ========================= */
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    /* =========================
       Reset Handler
    ========================= */
    const handleReset = () => {
        setIsResetting(true);

        // triggers download + backend reset
        window.location.href = route("admin.reset");

        setTimeout(() => {
            setIsResetting(false);
            setIsResetModalOpen(false);
        }, 1000);
    };

    /* =========================
       Staff Link
    ========================= */
    const staffLink = `${window.location.origin}/queue-control`;

    /* =========================
       UI
    ========================= */
    return (
        <AuthenticatedLayout>
            <Head title="Admin Dashboard - RHU Gerona" />

            <div className="py-6 sm:py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* =========================
                        STATUS BANNER
                    ========================= */}
                    {auth.user.role === "admin" && (
                        <div className="bg-gradient-to-r from-blue-900 to-blue-800 text-white overflow-hidden shadow-lg rounded-xl mb-8">
                            <div className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                                <div className="flex items-center gap-4 w-full sm:w-auto text-center sm:text-left">
                                    <div className="p-3 bg-white/10 rounded-full shrink-0 hidden sm:block">
                                        <Icon
                                            icon="solar:hospital-bold"
                                            width="32"
                                        />
                                    </div>

                                    <div className="w-full">
                                        <h3 className="text-lg font-bold flex items-center justify-center sm:justify-start gap-2">
                                            RHU Queue System Online
                                            <span className="relative flex h-3 w-3">
                                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                                            </span>
                                        </h3>

                                        <p className="text-blue-100 text-sm mt-1">
                                            Staff Access Link:{" "}
                                            <span className="font-mono bg-black/20 px-2 py-1 rounded select-all font-bold text-yellow-300">
                                                {staffLink}
                                            </span>
                                        </p>
                                    </div>
                                </div>

                                <div className="text-center sm:text-right">
                                    <div className="text-xs sm:text-sm font-medium text-blue-200 uppercase tracking-widest mb-0.5">
                                        {currentTime.toLocaleDateString(
                                            "en-US",
                                            {
                                                weekday: "long",
                                                year: "numeric",
                                                month: "long",
                                                day: "numeric",
                                            },
                                        )}
                                    </div>

                                    <div className="text-2xl sm:text-3xl font-black tabular-nums tracking-wide">
                                        {currentTime.toLocaleTimeString(
                                            "en-US",
                                            {
                                                hour: "2-digit",
                                                minute: "2-digit",
                                            },
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* =========================
                        QUICK ACTIONS
                    ========================= */}
                    {auth.user.role === "admin" && (
                        <div className="mb-8">
                            <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-4">
                                Quick Actions
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                <Link
                                    href={route("queue.control")}
                                    className="bg-emerald-900 hover:bg-emerald-800 text-white p-5 rounded-xl shadow-md flex flex-col items-center gap-3"
                                >
                                    <Icon
                                        icon="solar:screencast-2-bold-duotone"
                                        width="32"
                                    />
                                    Queue Control
                                </Link>

                                <Link
                                    href={route("admin.reports")}
                                    className="bg-indigo-900 hover:bg-indigo-800 text-white p-5 rounded-xl shadow-md flex flex-col items-center gap-3"
                                >
                                    <Icon
                                        icon="solar:chart-square-bold-duotone"
                                        width="32"
                                    />
                                    Reports
                                </Link>

                                <Link
                                    href={route("admin.settings")}
                                    className="bg-slate-900 hover:bg-slate-800 text-white p-5 rounded-xl shadow-md flex flex-col items-center gap-3"
                                >
                                    <Icon
                                        icon="solar:settings-bold-duotone"
                                        width="32"
                                    />
                                    Settings
                                </Link>

                                <button
                                    onClick={() => setIsResetModalOpen(true)}
                                    className="bg-rose-900 hover:bg-rose-800 text-white p-5 rounded-xl shadow-md flex flex-col items-center gap-3"
                                >
                                    <Icon
                                        icon="solar:archive-bold-duotone"
                                        width="32"
                                    />
                                    Reset Day
                                </button>
                            </div>
                        </div>
                    )}

                    {/* =========================
                        STATS
                    ========================= */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border">
                            <p className="text-sm font-bold uppercase">
                                Lab Waiting
                            </p>
                            <h4 className="text-3xl font-black">
                                {queues?.laboratory?.waitingCount ?? 0}
                            </h4>
                        </div>

                        <div className="bg-white p-6 rounded-2xl shadow-sm border">
                            <p className="text-sm font-bold uppercase">
                                X-Ray Waiting
                            </p>
                            <h4 className="text-3xl font-black">
                                {queues?.xray?.waitingCount ?? 0}
                            </h4>
                        </div>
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
