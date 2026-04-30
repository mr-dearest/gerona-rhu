import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, router } from "@inertiajs/react";
import { Icon } from "@iconify/react";
import { Toaster, toast } from "react-hot-toast";

export default function Dashboard({ settings, queues }: any) {
    const handleCallNext = (department: string) => {
        router.post(
            "/admin/queue/call-next",
            { department },
            {
                preserveScroll: true,
                onSuccess: () =>
                    toast.success(`Next patient called for ${department}!`),
            },
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold leading-tight text-slate-800">
                        RHU Queue Control Center
                    </h2>
                    <button
                        onClick={() => {
                            if (
                                confirm(
                                    "Are you sure you want to end the day? This will download the report and wipe all current queues.",
                                )
                            ) {
                                window.location.href = "/admin/queue/reset";
                            }
                        }}
                        className="bg-red-50 text-red-600 px-4 py-2 rounded-lg font-bold border border-red-200 hover:bg-red-600 hover:text-white transition-colors flex items-center gap-2"
                    >
                        <Icon
                            icon="solar:archive-bold-duotone"
                            className="w-5 h-5"
                        />
                        End of Day Reset
                    </button>
                </div>
            }
        >
            <Head title="Admin Dashboard" />
            <Toaster position="top-right" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Laboratory Control Card */}
                        <div className="bg-white overflow-hidden shadow-sm sm:rounded-2xl border-t-4 border-blue-500 flex flex-col">
                            <div className="p-6 bg-blue-50/50 border-b border-slate-100 flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    <Icon
                                        icon={settings.laboratory.icon}
                                        className="w-8 h-8 text-blue-600"
                                    />
                                    <h3 className="text-2xl font-bold text-slate-800">
                                        {settings.laboratory.title}
                                    </h3>
                                </div>
                                <span className="bg-blue-100 text-blue-800 text-sm font-bold px-3 py-1 rounded-full">
                                    {queues.laboratory.waitingCount} Waiting
                                </span>
                            </div>

                            <div className="p-8 flex-1 flex flex-col items-center text-center">
                                <p className="text-slate-500 font-medium mb-2">
                                    Currently Serving
                                </p>
                                <h1 className="text-7xl font-black text-slate-800 mb-8">
                                    {queues.laboratory.current
                                        ? queues.laboratory.current
                                              .ticket_number
                                        : "---"}
                                </h1>

                                <button
                                    onClick={() => handleCallNext("laboratory")}
                                    disabled={!queues.laboratory.next}
                                    className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xl shadow-lg shadow-blue-600/20 transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100"
                                >
                                    Call Next:{" "}
                                    {queues.laboratory.next
                                        ? queues.laboratory.next.ticket_number
                                        : "None"}
                                </button>
                            </div>
                        </div>

                        {/* X-Ray Control Card */}
                        <div className="bg-white overflow-hidden shadow-sm sm:rounded-2xl border-t-4 border-emerald-500 flex flex-col">
                            <div className="p-6 bg-emerald-50/50 border-b border-slate-100 flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    <Icon
                                        icon={settings.xray.icon}
                                        className="w-8 h-8 text-emerald-600"
                                    />
                                    <h3 className="text-2xl font-bold text-slate-800">
                                        {settings.xray.title}
                                    </h3>
                                </div>
                                <span className="bg-emerald-100 text-emerald-800 text-sm font-bold px-3 py-1 rounded-full">
                                    {queues.xray.waitingCount} Waiting
                                </span>
                            </div>

                            <div className="p-8 flex-1 flex flex-col items-center text-center">
                                <p className="text-slate-500 font-medium mb-2">
                                    Currently Serving
                                </p>
                                <h1 className="text-7xl font-black text-slate-800 mb-8">
                                    {queues.xray.current
                                        ? queues.xray.current.ticket_number
                                        : "---"}
                                </h1>

                                <button
                                    onClick={() => handleCallNext("xray")}
                                    disabled={!queues.xray.next}
                                    className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xl shadow-lg shadow-emerald-600/20 transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100"
                                >
                                    Call Next:{" "}
                                    {queues.xray.next
                                        ? queues.xray.next.ticket_number
                                        : "None"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
