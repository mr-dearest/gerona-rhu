//resources\js\Pages\Dashboard.tsx
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, usePage, router } from "@inertiajs/react";
import { Icon } from "@iconify/react";
import { useState, useEffect } from "react";
import ConfirmDeleteModal from "@/Components/ConfirmDeleteModal";
import toast from "react-hot-toast";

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

export default function Dashboard({ queues, auth }: DashboardProps) {
    const user = auth.user;
    const { system_settings } = usePage<any>().props;
    const mainTitle = system_settings?.kiosk_title || "RHU Gerona";

    const [isResetModalOpen, setIsResetModalOpen] = useState(false);
    const [isResetting, setIsResetting] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    const handleReset = () => {
        setIsResetting(true);

        window.location.href = route("admin.reset");

        setTimeout(() => {
            setIsResetting(false);
            setIsResetModalOpen(false);

            toast.success("End of day reset successful! All queues cleared.", {
                icon: (
                    <Icon
                        icon="solar:check-circle-bold"
                        className="text-emerald-600 text-xl"
                    />
                ),
            });

            router.reload({ only: ["queues"] });
        }, 1500);
    };

    const handleExportToday = () => {
        window.location.href = route("admin.reports.summary");

        toast.success("Downloading today's summary report...", {
            icon: (
                <Icon
                    icon="solar:file-download-bold"
                    className="text-emerald-600 text-xl"
                />
            ),
        });
    };

    const handleExportDetailed = () => {
        window.location.href = route("admin.reports.export");

        toast.success("Downloading detailed tickets report...", {
            icon: (
                <Icon
                    icon="solar:file-download-bold"
                    className="text-blue-600 text-xl"
                />
            ),
        });
    };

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

    const staffLink = `${window.location.origin}`;

    if (user.role === "staff") {
        return (
            <AuthenticatedLayout>
                <Head title={`Staff Dashboard - ${mainTitle}`} />
                <div className="py-10 bg-slate-100 min-h-screen flex flex-col">
                    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200 text-center p-10 relative">
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-32 bg-emerald-600/10 blur-3xl rounded-full pointer-events-none"></div>

                            <div
                                className={`mx-auto w-24 h-24 flex items-center justify-center rounded-full mb-6 ${iconColor} shadow-inner`}
                            >
                                <Icon icon={greetingIcon} width="48" />
                            </div>

                            <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">
                                {greeting}, {user.name}!
                            </h1>
                            <p className="text-lg text-slate-500 font-bold mb-10 uppercase tracking-widest">
                                Assigned Desk:{" "}
                                <span className="text-emerald-600">
                                    {user.department || "Unassigned"}
                                </span>
                            </p>

                            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 flex-wrap">
                                <Link
                                    href={route("queue.control")}
                                    className="w-full sm:w-auto flex-1 md:flex-none inline-flex items-center justify-center gap-3 bg-emerald-600 hover:bg-emerald-700 text-white text-lg font-black px-6 py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all active:scale-95 uppercase tracking-widest"
                                >
                                    <Icon
                                        icon="solar:play-circle-bold"
                                        width="24"
                                    />
                                    Start Calling
                                </Link>

                                <button
                                    onClick={handleExportDetailed}
                                    className="w-full sm:w-auto flex-1 md:flex-none inline-flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 text-white text-lg font-black px-6 py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all active:scale-95 uppercase tracking-widest cursor-pointer"
                                >
                                    <Icon
                                        icon="solar:document-text-bold"
                                        width="24"
                                    />
                                    Detailed Report
                                </button>

                                <button
                                    onClick={handleExportToday}
                                    className="w-full sm:w-auto flex-1 md:flex-none inline-flex items-center justify-center gap-3 bg-white border-2 border-indigo-100 hover:border-indigo-300 text-indigo-700 text-lg font-black px-6 py-4 rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-95 uppercase tracking-widest cursor-pointer"
                                >
                                    <Icon
                                        icon="solar:chart-square-bold"
                                        width="24"
                                    />
                                    Summary Report
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </AuthenticatedLayout>
        );
    }

    return (
        <AuthenticatedLayout>
            <Head title={`Dashboard - ${mainTitle}`} />

            <div className="py-6 sm:py-10 bg-slate-100 min-h-screen">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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

                    <div className="bg-white overflow-hidden shadow-sm rounded-xl mb-8 border-l-4 border-emerald-700">
                        <div className="p-6 flex items-center justify-between gap-6">
                            <div className="flex-1 text-center sm:text-left">
                                <h2 className="text-2xl font-black text-slate-900">
                                    {greeting}
                                    {user.name ? `, ${user.name}` : ""}!
                                </h2>

                                <p className="text-slate-600 mt-1 font-medium">
                                    Welcome to the {mainTitle} Queue Management
                                    System.
                                </p>
                            </div>

                            <div
                                className={`hidden sm:flex items-center justify-center p-4 rounded-full ${iconColor}`}
                            >
                                <Icon icon={greetingIcon} width="38" />
                            </div>
                        </div>
                    </div>

                    <h3 className="text-lg font-bold text-slate-700 mb-4 text-center sm:text-left">
                        Quick Actions
                    </h3>

                    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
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

                        <button
                            onClick={handleExportDetailed}
                            className="group bg-white p-5 rounded-xl shadow-sm hover:shadow-md transition-all border border-slate-200 flex flex-col items-center text-center gap-3 hover:-translate-y-1 cursor-pointer"
                        >
                            <div className="p-3 rounded-full bg-blue-50 text-blue-700 group-hover:bg-blue-700 group-hover:text-white transition-colors">
                                <Icon
                                    icon="solar:document-text-bold"
                                    width="26"
                                />
                            </div>

                            <span className="font-semibold text-slate-700">
                                Detailed Export
                            </span>
                        </button>

                        <button
                            onClick={handleExportToday}
                            className="group bg-white p-5 rounded-xl shadow-sm hover:shadow-md transition-all border border-slate-200 flex flex-col items-center text-center gap-3 hover:-translate-y-1 cursor-pointer"
                        >
                            <div className="p-3 rounded-full bg-indigo-50 text-indigo-700 group-hover:bg-indigo-700 group-hover:text-white transition-colors">
                                <Icon
                                    icon="solar:chart-square-bold"
                                    width="26"
                                />
                            </div>

                            <span className="font-semibold text-slate-700">
                                Summary Export
                            </span>
                        </button>

                        <Link
                            href={route("admin.reports")}
                            className="group bg-white p-5 rounded-xl shadow-sm hover:shadow-md transition-all border border-slate-200 flex flex-col items-center text-center gap-3 hover:-translate-y-1"
                        >
                            <div className="p-3 rounded-full bg-amber-50 text-amber-700 group-hover:bg-amber-700 group-hover:text-white transition-colors">
                                <Icon
                                    icon="solar:folder-open-bold"
                                    width="26"
                                />
                            </div>

                            <span className="font-semibold text-slate-700">
                                View Reports
                            </span>
                        </Link>

                        <button
                            onClick={() => setIsResetModalOpen(true)}
                            className="group bg-white p-5 rounded-xl shadow-sm hover:shadow-md transition-all border border-slate-200 flex flex-col items-center text-center gap-3 hover:-translate-y-1 cursor-pointer"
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
