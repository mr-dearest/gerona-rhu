import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";
import { Icon } from "@iconify/react";

export default function Dashboard({ settings, queues }: any) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold leading-tight text-slate-800 flex items-center gap-2">
                        <Icon
                            icon="solar:pie-chart-bold-duotone"
                            className="text-emerald-600 w-6 h-6"
                        />
                        System Overview
                    </h2>
                    <button
                        onClick={() => {
                            if (
                                confirm(
                                    "Are you sure you want to end the day? This will download the report and wipe all current queues.",
                                )
                            ) {
                                window.location.href = route("admin.reset");
                            }
                        }}
                        className="bg-rose-50 text-rose-600 px-4 py-2 rounded-lg font-bold border border-rose-200 hover:bg-rose-600 hover:text-white transition-all shadow-sm active:scale-95 flex items-center gap-2"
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
            <Head title="Admin Dashboard - RHU Gerona" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    {/* High-Level Overview Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        {/* Laboratory Overview */}
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                                    <Icon
                                        icon="solar:users-group-two-rounded-bold-duotone"
                                        className="w-8 h-8"
                                    />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">
                                        Lab Patients Waiting
                                    </p>
                                    <h4 className="text-3xl font-black text-slate-800">
                                        {queues.laboratory.waitingCount}
                                    </h4>
                                </div>
                            </div>
                        </div>

                        {/* X-Ray Overview */}
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
                                    <Icon
                                        icon="solar:users-group-two-rounded-bold-duotone"
                                        className="w-8 h-8"
                                    />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">
                                        X-Ray Patients Waiting
                                    </p>
                                    <h4 className="text-3xl font-black text-slate-800">
                                        {queues.xray.waitingCount}
                                    </h4>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Quick Access or Future Charts can go here */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 text-center">
                        <Icon
                            icon="solar:graph-up-bold-duotone"
                            className="w-16 h-16 text-slate-200 mx-auto mb-4"
                        />
                        <h3 className="text-lg font-bold text-slate-700">
                            Analytics Dashboard
                        </h3>
                        <p className="text-slate-500">
                            Future updates will include daily patient flow
                            charts here.
                        </p>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
