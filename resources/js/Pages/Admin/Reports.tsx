import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, usePage } from "@inertiajs/react";
import { Icon } from "@iconify/react";
import { useState } from "react";

export default function Reports() {
    const { flash } = usePage<any>().props;

    // Filter States
    const [department, setDepartment] = useState("all");
    const [dateFilter, setDateFilter] = useState("today");

    // Handle standard browser download
    const handleDownload = () => {
        // Build the query string based on state
        const queryParams = new URLSearchParams({
            department: department,
            date_filter: dateFilter,
        }).toString();

        // Trigger a standard browser navigation to force the file download
        window.location.href = `/admin/reports/export?${queryParams}`;
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="font-bold text-xl text-slate-800 leading-tight">
                    System Reports
                </h2>
            }
        >
            <Head title="Reports - RHU Gerona" />

            <div className="py-12 max-w-4xl mx-auto sm:px-6 lg:px-8">
                {/* Error Flash Message (If no records found) */}
                {flash?.error && (
                    <div className="mb-6 bg-rose-100 border border-rose-400 text-rose-700 px-4 py-3 rounded-xl flex items-center gap-3 shadow-sm">
                        <Icon
                            icon="solar:danger-triangle-bold-duotone"
                            className="w-6 h-6 shrink-0"
                        />
                        <span className="font-semibold">{flash.error}</span>
                    </div>
                )}

                <div className="bg-white shadow-xl sm:rounded-2xl overflow-hidden border border-slate-100">
                    {/* Header */}
                    <div className="p-8 border-b border-slate-100 bg-emerald-50/50 text-center">
                        <div className="bg-emerald-100 w-16 h-16 flex items-center justify-center rounded-full mx-auto mb-4">
                            <Icon
                                icon="solar:document-text-bold-duotone"
                                className="w-8 h-8 text-emerald-600"
                            />
                        </div>
                        <h3 className="text-2xl font-black text-slate-800 uppercase tracking-wide">
                            Export Queue Data
                        </h3>
                        <p className="text-sm text-slate-500 mt-2">
                            Filter and download historical queue records into an
                            Excel spreadsheet.
                        </p>
                    </div>

                    {/* Filter Form */}
                    <div className="p-8 space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Department Filter */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 uppercase tracking-wider mb-2">
                                    <Icon
                                        icon="solar:hospital-bold-duotone"
                                        className="inline w-5 h-5 mr-1 text-emerald-500"
                                    />
                                    Department
                                </label>
                                <select
                                    value={department}
                                    onChange={(e) =>
                                        setDepartment(e.target.value)
                                    }
                                    className="w-full bg-slate-50 border-slate-200 text-slate-700 rounded-xl focus:ring-emerald-500 focus:border-emerald-500 shadow-sm"
                                >
                                    <option value="all">All Departments</option>
                                    <option value="laboratory">
                                        Laboratory Only
                                    </option>
                                    <option value="xray">X-Ray Only</option>
                                </select>
                            </div>

                            {/* Date Filter */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 uppercase tracking-wider mb-2">
                                    <Icon
                                        icon="solar:calendar-bold-duotone"
                                        className="inline w-5 h-5 mr-1 text-emerald-500"
                                    />
                                    Time Period
                                </label>
                                <select
                                    value={dateFilter}
                                    onChange={(e) =>
                                        setDateFilter(e.target.value)
                                    }
                                    className="w-full bg-slate-50 border-slate-200 text-slate-700 rounded-xl focus:ring-emerald-500 focus:border-emerald-500 shadow-sm"
                                >
                                    <option value="today">Today</option>
                                    <option value="week">This Week</option>
                                    <option value="month">This Month</option>
                                    <option value="all">
                                        All Time (History)
                                    </option>
                                </select>
                            </div>
                        </div>

                        {/* Action Area */}
                        <div className="pt-6 border-t border-slate-100 flex justify-center">
                            <button
                                onClick={handleDownload}
                                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 px-10 rounded-xl shadow-md hover:shadow-lg transition-all active:scale-95"
                            >
                                <Icon
                                    icon="solar:export-bold-duotone"
                                    className="w-6 h-6"
                                />
                                Download Excel Report
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
