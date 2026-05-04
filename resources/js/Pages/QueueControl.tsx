//resources\js\Pages\QueueControl.tsx
import React, { useState, useEffect } from "react";
import { Head, router } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { PageProps, ServiceSetting } from "@/types";
import { Icon } from "@iconify/react";
import toast from "react-hot-toast";

interface Ticket {
    id: number;
    ticket_number: string;
    department: string;
    status: "waiting" | "called" | "completed" | "skipped";
    created_at: string;
}

interface Props extends PageProps {
    services: ServiceSetting[];
    tickets: Ticket[];
    errors: any;
}

export default function QueueControl({
    services = [],
    tickets = [],
    errors = {},
}: Props) {
    const [activeService, setActiveService] = useState<string>("");

    useEffect(() => {
        if (services.length > 0 && !activeService) {
            setActiveService(services[0].name);
        }
    }, [services, activeService]);

    useEffect(() => {
        const echo = (window as any).Echo;

        if (echo) {
            const channel = echo.channel("queue").listen("QueueUpdated", () => {
                console.log(
                    "WebSocket Event Received! Fetching new tickets...",
                );

                router.reload({
                    only: ["tickets"],
                });
            });

            return () => {
                channel.stopListening("QueueUpdated");
            };
        }
    }, []);

    if (services.length === 0) {
        return (
            <AuthenticatedLayout>
                <Head title="Queue Control" />

                <div className="py-10">
                    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-10 text-center">
                            <Icon
                                icon="solar:shield-warning-bold-duotone"
                                width="72"
                                className="mx-auto text-amber-500 mb-5"
                            />

                            <h2 className="text-2xl font-black text-slate-900">
                                No Active Department
                            </h2>

                            <p className="text-slate-600 mt-2 font-medium">
                                Your account currently has no assigned service.
                            </p>
                        </div>
                    </div>
                </div>
            </AuthenticatedLayout>
        );
    }

    const serviceTickets = tickets.filter(
        (t) => t.department === activeService,
    );

    const currentlyServing = serviceTickets.find((t) => t.status === "called");

    const waitingList = serviceTickets.filter((t) => t.status === "waiting");

    const activeServiceData = services.find((s) => s.name === activeService);

    const handleCallNext = () => {
        if (currentlyServing) {
            toast.error(
                "Please complete or skip the current patient before calling the next one.",
            );
            return;
        }

        router.post(
            route("queue.callNext"),
            { service_name: activeService },
            { preserveScroll: true },
        );
    };

    const handleComplete = (id: number) => {
        router.post(route("queue.complete"), { id }, { preserveScroll: true });
    };

    const handleSkip = (id: number) => {
        if (confirm("Are you sure you want to skip this patient?")) {
            router.post(route("queue.skip"), { id }, { preserveScroll: true });
        }
    };

    const handleRecall = (id: number) => {
        router.post(route("queue.recall"), { id }, { preserveScroll: true });
    };

    const openMonitorWindow = (allDepartments: boolean = false) => {
        const url = allDepartments
            ? route("monitor")
            : `${route("monitor")}?dept=${encodeURIComponent(activeService)}`;

        window.open(
            url,
            "RHUMonitor",
            "width=1280,height=720,menubar=no,toolbar=no,status=no",
        );
    };

    return (
        <AuthenticatedLayout>
            <Head title="Queue Control" />

            <div className="py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {errors.error && (
                        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-red-800 font-semibold flex items-center gap-3">
                            <Icon icon="solar:danger-circle-bold" width="22" />
                            {errors.error}
                        </div>
                    )}

                    {services.length > 1 && (
                        <div className="flex flex-wrap justify-center gap-3 mb-6">
                            {services.map((service) => {
                                const active = activeService === service.name;

                                return (
                                    <button
                                        key={service.id}
                                        onClick={() =>
                                            setActiveService(service.name)
                                        }
                                        className={`px-5 py-3 rounded-xl font-bold transition-all border flex items-center gap-2 ${
                                            active
                                                ? "bg-emerald-700 text-white border-emerald-700 shadow-sm"
                                                : "bg-white text-slate-700 border-slate-200 hover:border-emerald-300"
                                        }`}
                                    >
                                        <Icon
                                            icon={service.icon_string}
                                            width="20"
                                        />
                                        {service.name}
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
                        <div className="xl:col-span-1 self-start">
                            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                                <div className="bg-emerald-700 text-white px-6 py-4">
                                    <div className="flex items-center justify-center gap-3">
                                        {activeServiceData && (
                                            <Icon
                                                icon={
                                                    activeServiceData.icon_string
                                                }
                                                width="22"
                                            />
                                        )}

                                        <span className="font-black uppercase tracking-wide">
                                            Currently Serving
                                        </span>
                                    </div>
                                </div>

                                <div className="p-8 bg-emerald-50 text-center">
                                    {currentlyServing ? (
                                        <>
                                            <div className="text-xs font-black uppercase tracking-[0.18em] text-emerald-700 mb-2">
                                                Active Ticket
                                            </div>

                                            <div className="text-6xl font-black tabular-nums text-emerald-900 leading-none">
                                                {currentlyServing.ticket_number}
                                            </div>

                                            <div className="mt-8 space-y-3">
                                                <button
                                                    onClick={() =>
                                                        handleComplete(
                                                            currentlyServing.id,
                                                        )
                                                    }
                                                    className="w-full h-12 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold flex items-center justify-center gap-2"
                                                >
                                                    <Icon
                                                        icon="solar:check-circle-bold"
                                                        width="20"
                                                    />
                                                    Complete
                                                </button>

                                                <div className="grid grid-cols-2 gap-3">
                                                    <button
                                                        onClick={() =>
                                                            handleRecall(
                                                                currentlyServing.id,
                                                            )
                                                        }
                                                        className="h-11 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold flex items-center justify-center gap-2"
                                                    >
                                                        <Icon
                                                            icon="solar:bell-bing-bold"
                                                            width="18"
                                                        />
                                                        Recall
                                                    </button>

                                                    <button
                                                        onClick={() =>
                                                            handleSkip(
                                                                currentlyServing.id,
                                                            )
                                                        }
                                                        className="h-11 rounded-xl bg-white border border-slate-300 hover:border-red-300 hover:text-red-700 text-slate-700 font-semibold flex items-center justify-center gap-2"
                                                    >
                                                        <Icon
                                                            icon="solar:skip-next-bold"
                                                            width="18"
                                                        />
                                                        Skip
                                                    </button>
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="py-8">
                                            {activeServiceData && (
                                                <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-white border border-emerald-200 flex items-center justify-center text-emerald-700">
                                                    <Icon
                                                        icon={
                                                            activeServiceData.icon_string
                                                        }
                                                        width="30"
                                                    />
                                                </div>
                                            )}

                                            <div className="text-lg font-black text-emerald-900 uppercase">
                                                Desk Idle
                                            </div>

                                            <div className="text-sm text-emerald-700 font-medium mt-1">
                                                No patient currently called
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="xl:col-span-2">
                            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                                <div className="px-6 py-5 border-b border-slate-200 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
                                    <div className="flex items-center gap-3">
                                        {activeServiceData && (
                                            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                                                <Icon
                                                    icon={
                                                        activeServiceData.icon_string
                                                    }
                                                    width="20"
                                                />
                                            </div>
                                        )}

                                        <div>
                                            <div className="font-black text-slate-900 leading-tight">
                                                {activeService}
                                            </div>

                                            <div className="text-sm text-slate-500 font-medium leading-tight">
                                                Waiting List
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col sm:flex-row gap-3 w-full xl:w-auto">
                                        <div className="flex bg-blue-50 rounded-xl p-1 border border-blue-100 shadow-sm w-full sm:w-auto">
                                            <button
                                                onClick={() =>
                                                    openMonitorWindow(false)
                                                }
                                                className="flex-1 sm:flex-none px-4 py-2 text-xs sm:text-sm font-bold text-blue-700 hover:bg-blue-100 rounded-lg transition-colors flex items-center justify-center gap-2"
                                                title="Cast this department only"
                                            >
                                                <Icon
                                                    icon="solar:monitor-smartphone-bold"
                                                    width="18"
                                                />
                                                <span className="truncate max-w-[80px] sm:max-w-none">
                                                    Cast {activeService}
                                                </span>
                                            </button>
                                            <div className="w-px bg-blue-200 my-2 mx-1 shrink-0"></div>
                                            <button
                                                onClick={() =>
                                                    openMonitorWindow(true)
                                                }
                                                className="flex-1 sm:flex-none px-4 py-2 text-xs sm:text-sm font-bold text-blue-700 hover:bg-blue-100 rounded-lg transition-colors flex items-center justify-center gap-2"
                                                title="Cast all active departments"
                                            >
                                                <Icon
                                                    icon="solar:display-bold"
                                                    width="18"
                                                />
                                                Cast All
                                            </button>
                                        </div>

                                        <button
                                            onClick={handleCallNext}
                                            disabled={
                                                waitingList.length === 0 ||
                                                currentlyServing !== undefined
                                            }
                                            className="h-11 px-6 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold flex items-center justify-center gap-2 w-full sm:w-auto"
                                        >
                                            <Icon
                                                icon="solar:volume-loud-bold"
                                                width="18"
                                            />
                                            Call Next
                                        </button>
                                    </div>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[520px]">
                                        <thead className="bg-slate-50 border-b border-slate-200">
                                            <tr className="text-xs font-black uppercase tracking-wider text-slate-500">
                                                <th className="px-6 py-4 text-center">
                                                    Order
                                                </th>
                                                <th className="px-6 py-4 text-center">
                                                    Ticket
                                                </th>
                                                <th className="px-6 py-4 text-center">
                                                    Issued
                                                </th>
                                            </tr>
                                        </thead>

                                        <tbody className="divide-y divide-slate-100">
                                            {waitingList.length > 0 ? (
                                                waitingList.map(
                                                    (ticket, index) => (
                                                        <tr
                                                            key={ticket.id}
                                                            className="hover:bg-slate-50"
                                                        >
                                                            <td className="px-6 py-4 text-center font-bold text-slate-400">
                                                                #{index + 1}
                                                            </td>

                                                            <td className="px-6 py-4 text-center">
                                                                <span className="font-black text-lg tabular-nums text-slate-900">
                                                                    {
                                                                        ticket.ticket_number
                                                                    }
                                                                </span>
                                                            </td>

                                                            <td className="px-6 py-4 text-center text-slate-600 font-medium tabular-nums">
                                                                {new Date(
                                                                    ticket.created_at,
                                                                ).toLocaleTimeString(
                                                                    "en-US",
                                                                    {
                                                                        hour: "2-digit",
                                                                        minute: "2-digit",
                                                                    },
                                                                )}
                                                            </td>
                                                        </tr>
                                                    ),
                                                )
                                            ) : (
                                                <tr>
                                                    <td
                                                        colSpan={3}
                                                        className="px-6 py-10 text-center text-slate-400 font-semibold"
                                                    >
                                                        No patients waiting.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
