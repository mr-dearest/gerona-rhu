import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, router, usePage } from "@inertiajs/react";
import { Icon } from "@iconify/react";
import { Toaster, toast } from "react-hot-toast";

interface QueueProps {
    lab: { current: string; next: string; current_id: number | null };
    xray: { current: string; next: string; current_id: number | null };
}

export default function QueueControl() {
    const { lab, xray } = usePage<any>().props as unknown as QueueProps;

    // Action Handlers
    const handleCallNext = (department: string) => {
        router.post(
            route("queue.callNext"),
            { department },
            {
                preserveScroll: true,
                onSuccess: () =>
                    toast.success(`Next patient called for ${department}!`),
            },
        );
    };

    const handleSkip = (ticketId: number | null) => {
        if (!ticketId) return;
        if (
            confirm(
                "Are you sure you want to mark this patient as a No-Show/Skip?",
            )
        ) {
            router.post(
                route("queue.skip"),
                { ticket_id: ticketId },
                {
                    preserveScroll: true,
                    onSuccess: () =>
                        toast.success("Patient marked as skipped."),
                },
            );
        }
    };

    const handleRecall = (ticketId: number | null) => {
        if (!ticketId) return;
        router.post(
            route("queue.recall"),
            { ticket_id: ticketId },
            {
                preserveScroll: true,
                onSuccess: () =>
                    toast.success("Patient recalled. Monitor updated."),
            },
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold leading-tight text-slate-800 flex items-center gap-2">
                        <Icon
                            icon="solar:gamepad-bold-duotone"
                            className="text-emerald-600 w-6 h-6"
                        />
                        Queue Operations Panel
                    </h2>
                </div>
            }
        >
            <Head title="Queue Control - RHU Gerona" />
            <Toaster position="top-right" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* 🧪 LABORATORY CONTROL */}
                        <div className="bg-white overflow-hidden shadow-xl sm:rounded-2xl border-t-4 border-blue-500">
                            <div className="p-8 text-center bg-blue-50/50 border-b border-blue-100">
                                <Icon
                                    icon="solar:test-tube-bold-duotone"
                                    className="w-12 h-12 text-blue-600 mx-auto mb-2"
                                />
                                <h3 className="text-2xl font-black text-slate-800 uppercase tracking-wide">
                                    Laboratory
                                </h3>
                            </div>

                            <div className="p-8 text-center">
                                <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">
                                    Currently Serving
                                </p>
                                <h1 className="text-6xl font-black text-blue-600 mb-6 drop-shadow-sm">
                                    {lab.current}
                                </h1>

                                <div className="flex items-center justify-center gap-2 mb-8 text-slate-500 font-medium bg-slate-50 py-3 rounded-lg border border-slate-100">
                                    <span>Next in Line:</span>
                                    <span className="text-xl font-bold text-slate-800">
                                        {lab.next}
                                    </span>
                                </div>

                                <div className="space-y-4">
                                    <button
                                        onClick={() =>
                                            handleCallNext("laboratory")
                                        }
                                        disabled={lab.next === "---"}
                                        className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-md transition-all active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100"
                                    >
                                        <Icon
                                            icon="solar:volume-loud-bold-duotone"
                                            className="w-6 h-6"
                                        />
                                        CALL NEXT PATIENT
                                    </button>

                                    <div className="grid grid-cols-2 gap-4">
                                        <button
                                            onClick={() =>
                                                handleRecall(lab.current_id)
                                            }
                                            disabled={!lab.current_id}
                                            className="flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-xl transition-all disabled:opacity-50 active:scale-95"
                                        >
                                            <Icon
                                                icon="solar:refresh-circle-bold-duotone"
                                                className="w-5 h-5"
                                            />
                                            Recall
                                        </button>
                                        <button
                                            onClick={() =>
                                                handleSkip(lab.current_id)
                                            }
                                            disabled={!lab.current_id}
                                            className="flex items-center justify-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold py-3 rounded-xl transition-all disabled:opacity-50 active:scale-95"
                                        >
                                            <Icon
                                                icon="solar:skip-next-bold-duotone"
                                                className="w-5 h-5"
                                            />
                                            Skip
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 🦴 X-RAY CONTROL */}
                        <div className="bg-white overflow-hidden shadow-xl sm:rounded-2xl border-t-4 border-emerald-500">
                            <div className="p-8 text-center bg-emerald-50/50 border-b border-emerald-100">
                                <Icon
                                    icon="solar:bone-bold-duotone"
                                    className="w-12 h-12 text-emerald-600 mx-auto mb-2"
                                />
                                <h3 className="text-2xl font-black text-slate-800 uppercase tracking-wide">
                                    X-Ray Unit
                                </h3>
                            </div>

                            <div className="p-8 text-center">
                                <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">
                                    Currently Serving
                                </p>
                                <h1 className="text-6xl font-black text-emerald-600 mb-6 drop-shadow-sm">
                                    {xray.current}
                                </h1>

                                <div className="flex items-center justify-center gap-2 mb-8 text-slate-500 font-medium bg-slate-50 py-3 rounded-lg border border-slate-100">
                                    <span>Next in Line:</span>
                                    <span className="text-xl font-bold text-slate-800">
                                        {xray.next}
                                    </span>
                                </div>

                                <div className="space-y-4">
                                    <button
                                        onClick={() => handleCallNext("xray")}
                                        disabled={xray.next === "---"}
                                        className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl shadow-md transition-all active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100"
                                    >
                                        <Icon
                                            icon="solar:volume-loud-bold-duotone"
                                            className="w-6 h-6"
                                        />
                                        CALL NEXT PATIENT
                                    </button>

                                    <div className="grid grid-cols-2 gap-4">
                                        <button
                                            onClick={() =>
                                                handleRecall(xray.current_id)
                                            }
                                            disabled={!xray.current_id}
                                            className="flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-xl transition-all disabled:opacity-50 active:scale-95"
                                        >
                                            <Icon
                                                icon="solar:refresh-circle-bold-duotone"
                                                className="w-5 h-5"
                                            />
                                            Recall
                                        </button>
                                        <button
                                            onClick={() =>
                                                handleSkip(xray.current_id)
                                            }
                                            disabled={!xray.current_id}
                                            className="flex items-center justify-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold py-3 rounded-xl transition-all disabled:opacity-50 active:scale-95"
                                        >
                                            <Icon
                                                icon="solar:skip-next-bold-duotone"
                                                className="w-5 h-5"
                                            />
                                            Skip
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
