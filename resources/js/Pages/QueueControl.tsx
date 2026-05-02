import React, { useState, useEffect } from "react";
import { Head, router } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { PageProps, ServiceSetting } from "@/types";
import { Icon } from "@iconify/react";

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
    // Safely default to the first available service, if any exist
    const [activeService, setActiveService] = useState<string>("");

    useEffect(() => {
        if (services.length > 0 && !activeService) {
            setActiveService(services[0].name);
        }
    }, [services]);

    // Handle Unauthorized / Unassigned State
    if (services.length === 0) {
        return (
            <AuthenticatedLayout
                header={
                    <h2 className="font-semibold text-xl text-slate-800">
                        Queue Operations
                    </h2>
                }
            >
                <Head title="Queue Control - Unassigned" />
                <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 text-center">
                        <Icon
                            icon="solar:shield-warning-bold-duotone"
                            width="80"
                            className="mx-auto text-amber-500 mb-6"
                        />
                        <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">
                            No Active Department
                        </h2>
                        <p className="text-lg text-slate-500 font-medium mt-3">
                            You currently do not have a department assigned to
                            your account, or your department is closed for the
                            day. Please contact the administrator.
                        </p>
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

    const handleCallNext = () => {
        if (currentlyServing) {
            alert(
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
        if (
            confirm(
                "Are you sure you want to skip this patient? They will be removed from the active queue.",
            )
        ) {
            router.post(route("queue.skip"), { id }, { preserveScroll: true });
        }
    };

    const handleRecall = (id: number) => {
        router.post(route("queue.recall"), { id }, { preserveScroll: true });
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="font-semibold text-xl text-slate-800 leading-tight">
                    Queue Operations
                </h2>
            }
        >
            <Head title="Queue Control" />

            <div className="py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                    {errors.error && (
                        <div className="bg-red-100 border-l-4 border-red-700 text-red-800 p-4 rounded shadow-sm flex items-center gap-3">
                            <Icon icon="solar:danger-circle-bold" width="24" />
                            <p className="font-bold">{errors.error}</p>
                        </div>
                    )}

                    {/* Only show tabs if there is more than 1 service (Admin View) */}
                    {services.length > 1 && (
                        <div className="flex flex-wrap gap-2">
                            {services.map((service) => (
                                <button
                                    key={service.id}
                                    onClick={() =>
                                        setActiveService(service.name)
                                    }
                                    className={`
                                        px-6 py-3 rounded-t-lg font-black uppercase tracking-widest text-sm transition-colors border-b-4
                                        ${
                                            activeService === service.name
                                                ? "bg-blue-900 text-white border-blue-600 shadow-md"
                                                : "bg-white text-slate-500 border-transparent hover:bg-slate-100"
                                        }
                                    `}
                                >
                                    <div className="flex items-center gap-2">
                                        <Icon
                                            icon={service.icon_string}
                                            width="20"
                                        />
                                        {service.name}
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-1 space-y-6">
                            <div className="bg-white rounded-xl shadow-sm border-2 border-blue-900 overflow-hidden">
                                <div className="bg-blue-900 text-white p-4 text-center">
                                    <h3 className="font-black uppercase tracking-widest">
                                        Currently Serving
                                    </h3>
                                </div>

                                <div className="p-8 text-center bg-blue-50">
                                    {currentlyServing ? (
                                        <>
                                            <h1 className="text-6xl font-black text-blue-900 tabular-nums mb-6">
                                                {currentlyServing.ticket_number}
                                            </h1>

                                            <div className="flex flex-col gap-3">
                                                <button
                                                    onClick={() =>
                                                        handleComplete(
                                                            currentlyServing.id,
                                                        )
                                                    }
                                                    className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black uppercase tracking-widest shadow-md flex items-center justify-center gap-2 transition-transform active:scale-95"
                                                >
                                                    <Icon
                                                        icon="solar:check-circle-bold"
                                                        width="24"
                                                    />
                                                    Complete
                                                </button>

                                                <div className="flex gap-3">
                                                    <button
                                                        onClick={() =>
                                                            handleRecall(
                                                                currentlyServing.id,
                                                            )
                                                        }
                                                        className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold uppercase tracking-wide flex items-center justify-center gap-2 transition-transform active:scale-95"
                                                    >
                                                        <Icon
                                                            icon="solar:bell-bing-bold"
                                                            width="20"
                                                        />
                                                        Recall
                                                    </button>

                                                    <button
                                                        onClick={() =>
                                                            handleSkip(
                                                                currentlyServing.id,
                                                            )
                                                        }
                                                        className="flex-1 py-3 bg-slate-200 hover:bg-red-100 hover:text-red-800 text-slate-700 rounded-xl font-bold uppercase tracking-wide flex items-center justify-center gap-2 transition-all active:scale-95"
                                                    >
                                                        <Icon
                                                            icon="solar:skip-next-bold"
                                                            width="20"
                                                        />
                                                        No Show
                                                    </button>
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="py-12">
                                            <Icon
                                                icon="solar:user-id-linear"
                                                width="64"
                                                className="mx-auto text-blue-200 mb-4"
                                            />
                                            <p className="text-blue-900 font-bold uppercase tracking-widest text-xl">
                                                Desk is Idle
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-2">
                            <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
                                <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                                    <h3 className="text-xl font-black text-slate-800 uppercase tracking-wide">
                                        Waiting List{" "}
                                        <span className="bg-slate-200 text-slate-700 px-3 py-1 rounded-full text-sm ml-2">
                                            {waitingList.length}
                                        </span>
                                    </h3>

                                    <button
                                        onClick={handleCallNext}
                                        disabled={
                                            waitingList.length === 0 ||
                                            currentlyServing !== undefined
                                        }
                                        className="w-full sm:w-auto px-8 py-3 bg-slate-900 text-white font-black uppercase tracking-widest rounded-xl hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md flex items-center justify-center gap-2"
                                    >
                                        <Icon
                                            icon="solar:volume-loud-bold"
                                            width="20"
                                        />
                                        Call Next Patient
                                    </button>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm text-left">
                                        <thead className="bg-slate-100 text-slate-600 uppercase font-black tracking-wider">
                                            <tr>
                                                <th className="px-6 py-4 text-center w-24">
                                                    Order
                                                </th>
                                                <th className="px-6 py-4 text-center">
                                                    Ticket Number
                                                </th>
                                                <th className="px-6 py-4 text-center">
                                                    Time Issued
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {waitingList.length > 0 ? (
                                                waitingList.map(
                                                    (ticket, index) => (
                                                        <tr
                                                            key={ticket.id}
                                                            className="hover:bg-slate-50 transition-colors"
                                                        >
                                                            <td className="px-6 py-4 text-center font-bold text-slate-400">
                                                                #{index + 1}
                                                            </td>
                                                            <td className="px-6 py-4 text-center">
                                                                <span className="font-black text-lg text-slate-800 tracking-wide tabular-nums">
                                                                    {
                                                                        ticket.ticket_number
                                                                    }
                                                                </span>
                                                            </td>
                                                            <td className="px-6 py-4 text-center font-medium text-slate-500 tabular-nums">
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
                                                        className="px-6 py-8 text-center text-slate-400 font-bold"
                                                    >
                                                        No patients currently
                                                        waiting for{" "}
                                                        {activeService}.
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
