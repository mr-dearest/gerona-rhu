import React, { useState, useEffect } from "react";
import { Head, router } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { PageProps, ServiceSetting } from "@/types";
import { Icon } from "@iconify/react";
import toast from "react-hot-toast";
import PortalModal from "@/Components/PortalModal";

interface Ticket {
    id: number;
    ticket_number: string;
    department: string;
    type: "Regular" | "Priority"; // Updated Interface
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

    // NEW STATE: Track the ID of the ticket being skipped to open the modal
    const [skippingTicketId, setSkippingTicketId] = useState<number | null>(
        null,
    );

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

    // Separate and sort the waiting lists
    const waitingList = serviceTickets.filter((t) => t.status === "waiting");
    const priorityList = waitingList
        .filter((t) => t.type === "Priority")
        .sort(
            (a, b) =>
                new Date(a.created_at).getTime() -
                new Date(b.created_at).getTime(),
        );
    const regularList = waitingList
        .filter((t) => t.type !== "Priority")
        .sort(
            (a, b) =>
                new Date(a.created_at).getTime() -
                new Date(b.created_at).getTime(),
        );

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

    const handleCallSpecific = (id: number) => {
        if (currentlyServing) {
            toast.error(
                "Please complete or skip the current patient before calling another.",
            );
            return;
        }
        router.post(
            route("queue.callSpecific"),
            { id },
            { preserveScroll: true },
        );
    };

    const handleComplete = (id: number) => {
        router.post(route("queue.complete"), { id }, { preserveScroll: true });
    };

    // NEW HANDLER: Opens the confirmation modal
    const handleSkipClick = (id: number) => {
        setSkippingTicketId(id);
    };

    // NEW HANDLER: Actually executes the skip from the modal
    const confirmSkip = () => {
        if (skippingTicketId !== null) {
            router.post(
                route("queue.skip"),
                { id: skippingTicketId },
                { preserveScroll: true },
            );
            setSkippingTicketId(null);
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
                        {/* LEFT COLUMN: ACTIVE DESK */}
                        <div className="xl:col-span-1 self-start">
                            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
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

                                <div className="p-8 bg-emerald-50 text-center flex-1">
                                    {currentlyServing ? (
                                        <>
                                            <div className="text-xs font-black uppercase tracking-[0.18em] text-emerald-700 mb-2 flex items-center justify-center gap-2">
                                                Active Ticket
                                                {currentlyServing.type ===
                                                    "Priority" && (
                                                    <span className="bg-red-100 border border-red-300 text-red-700 px-2 py-0.5 rounded text-[10px] tracking-widest">
                                                        PRIORITY
                                                    </span>
                                                )}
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
                                                    className="w-full h-12 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold flex items-center justify-center gap-2 transition-colors"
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
                                                        className="h-11 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold flex items-center justify-center gap-2 transition-colors"
                                                    >
                                                        <Icon
                                                            icon="solar:bell-bing-bold"
                                                            width="18"
                                                        />
                                                        Recall
                                                    </button>

                                                    <button
                                                        onClick={() =>
                                                            handleSkipClick(
                                                                currentlyServing.id,
                                                            )
                                                        }
                                                        className="h-11 rounded-xl bg-white border border-slate-300 hover:border-red-300 hover:bg-red-50 hover:text-red-700 text-slate-700 font-semibold flex items-center justify-center gap-2 transition-colors"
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
                                        <div className="py-8 flex flex-col items-center justify-center h-full">
                                            {activeServiceData && (
                                                <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-white border border-emerald-200 flex items-center justify-center text-emerald-700 shadow-sm">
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

                        {/* RIGHT COLUMN: LISTS */}
                        <div className="xl:col-span-2 flex flex-col gap-6">
                            {/* QUEUE HEADER & CONTROLS */}
                            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm px-6 py-5 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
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
                                        <div className="font-black text-slate-900 leading-tight text-lg">
                                            {activeService}
                                        </div>
                                        <div className="text-sm text-slate-500 font-bold leading-tight uppercase tracking-wider">
                                            {waitingList.length} Total Waiting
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
                                        className="h-11 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black uppercase tracking-wider flex items-center justify-center gap-2 w-full sm:w-auto transition-colors shadow-sm"
                                    >
                                        <Icon
                                            icon="solar:volume-loud-bold"
                                            width="18"
                                        />
                                        Call Next
                                    </button>
                                </div>
                            </div>

                            {/* PRIORITY TABLE */}
                            <div className="bg-white rounded-2xl border border-red-200 shadow-sm overflow-hidden">
                                <div className="bg-red-50 border-b border-red-200 px-6 py-3">
                                    <h3 className="font-black text-red-800 uppercase tracking-widest flex items-center gap-2">
                                        <Icon
                                            icon="solar:wheelchair-bold"
                                            width="18"
                                        />
                                        Priority Queue ({priorityList.length})
                                    </h3>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[520px]">
                                        <thead className="bg-white border-b border-slate-100">
                                            <tr className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                                <th className="px-6 py-3 text-center">
                                                    Order
                                                </th>
                                                <th className="px-6 py-3 text-center">
                                                    Ticket
                                                </th>
                                                <th className="px-6 py-3 text-center">
                                                    Issued At
                                                </th>
                                                <th className="px-6 py-3 text-center">
                                                    Action
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-50">
                                            {priorityList.length > 0 ? (
                                                priorityList.map(
                                                    (ticket, index) => (
                                                        <tr
                                                            key={ticket.id}
                                                            className="hover:bg-red-50/50 transition-colors"
                                                        >
                                                            <td className="px-6 py-3 text-center font-bold text-slate-400 text-sm">
                                                                #{index + 1}
                                                            </td>
                                                            <td className="px-6 py-3 text-center">
                                                                <span className="font-black text-lg tabular-nums text-red-700">
                                                                    {
                                                                        ticket.ticket_number
                                                                    }
                                                                </span>
                                                            </td>
                                                            <td className="px-6 py-3 text-center text-slate-500 font-medium tabular-nums text-sm">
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
                                                            <td className="px-6 py-3 text-center">
                                                                <button
                                                                    onClick={() =>
                                                                        handleCallSpecific(
                                                                            ticket.id,
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        currentlyServing !==
                                                                        undefined
                                                                    }
                                                                    className="px-3 py-1.5 rounded-lg bg-emerald-100 hover:bg-emerald-600 text-emerald-700 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed font-bold text-xs uppercase tracking-wider transition-colors flex items-center gap-1 mx-auto"
                                                                    title="Call this specific patient now"
                                                                >
                                                                    <Icon
                                                                        icon="solar:volume-loud-bold"
                                                                        width="14"
                                                                    />
                                                                    Call
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ),
                                                )
                                            ) : (
                                                <tr>
                                                    <td
                                                        colSpan={4}
                                                        className="px-6 py-8 text-center text-slate-400 font-medium text-sm"
                                                    >
                                                        No priority patients
                                                        waiting.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* REGULAR TABLE */}
                            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                                <div className="bg-slate-50 border-b border-slate-200 px-6 py-3">
                                    <h3 className="font-black text-slate-700 uppercase tracking-widest flex items-center gap-2">
                                        <Icon
                                            icon="solar:users-group-rounded-bold"
                                            width="18"
                                        />
                                        Regular Queue ({regularList.length})
                                    </h3>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[520px]">
                                        <thead className="bg-white border-b border-slate-100">
                                            <tr className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                                <th className="px-6 py-3 text-center">
                                                    Order
                                                </th>
                                                <th className="px-6 py-3 text-center">
                                                    Ticket
                                                </th>
                                                <th className="px-6 py-3 text-center">
                                                    Issued At
                                                </th>
                                                <th className="px-6 py-3 text-center">
                                                    Action
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-50">
                                            {regularList.length > 0 ? (
                                                regularList.map(
                                                    (ticket, index) => (
                                                        <tr
                                                            key={ticket.id}
                                                            className="hover:bg-slate-50 transition-colors"
                                                        >
                                                            <td className="px-6 py-3 text-center font-bold text-slate-400 text-sm">
                                                                #{index + 1}
                                                            </td>
                                                            <td className="px-6 py-3 text-center">
                                                                <span className="font-black text-lg tabular-nums text-slate-800">
                                                                    {
                                                                        ticket.ticket_number
                                                                    }
                                                                </span>
                                                            </td>
                                                            <td className="px-6 py-3 text-center text-slate-500 font-medium tabular-nums text-sm">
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
                                                            <td className="px-6 py-3 text-center">
                                                                <button
                                                                    onClick={() =>
                                                                        handleCallSpecific(
                                                                            ticket.id,
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        currentlyServing !==
                                                                        undefined
                                                                    }
                                                                    className="px-3 py-1.5 rounded-lg bg-emerald-100 hover:bg-emerald-600 text-emerald-700 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed font-bold text-xs uppercase tracking-wider transition-colors flex items-center gap-1 mx-auto"
                                                                    title="Call this specific patient now"
                                                                >
                                                                    <Icon
                                                                        icon="solar:volume-loud-bold"
                                                                        width="14"
                                                                    />
                                                                    Call
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ),
                                                )
                                            ) : (
                                                <tr>
                                                    <td
                                                        colSpan={4}
                                                        className="px-6 py-8 text-center text-slate-400 font-medium text-sm"
                                                    >
                                                        No regular patients
                                                        waiting.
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

            {/* NEW SKIP CONFIRMATION MODAL */}
            <PortalModal
                isOpen={skippingTicketId !== null}
                onClose={() => setSkippingTicketId(null)}
                title="Confirm Skip"
                type="default"
            >
                <div className="p-6 text-center">
                    <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-red-50 flex items-center justify-center text-red-500">
                        <Icon
                            icon="solar:danger-triangle-bold-duotone"
                            width="32"
                        />
                    </div>
                    <h3 className="text-xl font-black text-slate-900 uppercase tracking-wide mb-2">
                        Skip this patient?
                    </h3>
                    <p className="text-slate-500 font-medium mb-8">
                        Are you sure you want to skip this patient? They will be
                        marked as skipped and removed from the active desk.
                    </p>

                    <div className="flex gap-3">
                        <button
                            onClick={() => setSkippingTicketId(null)}
                            className="flex-1 py-3 px-4 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
                        >
                            CANCEL
                        </button>
                        <button
                            onClick={confirmSkip}
                            className="flex-1 py-3 px-4 rounded-xl font-bold text-white bg-red-600 hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                        >
                            <Icon icon="solar:skip-next-bold" width="18" />
                            YES, SKIP
                        </button>
                    </div>
                </div>
            </PortalModal>
        </AuthenticatedLayout>
    );
}
