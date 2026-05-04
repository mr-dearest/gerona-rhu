//resources\js\Pages\Admin\Reports.tsx
import React, { useState, useEffect, useMemo, useRef } from "react";
import { Head, useForm, usePage, router } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { PageProps, ServiceSetting } from "@/types";
import CustomSelect from "@/Components/CustomSelect";
import PortalModal from "@/Components/PortalModal";
import Pagination from "@/Components/Pagination";
import { Icon } from "@iconify/react";
import toast from "react-hot-toast";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from "recharts";

interface Ticket {
    id: number;
    ticket_number: string;
    department: string;
    status: string;
    created_at: string;
    updated_at: string;
}

interface ChartDataRow {
    date: string;
    department: string;
    total: number;
}

interface Props extends PageProps {
    services: ServiceSetting[];
    chartData: ChartDataRow[];
    totalSystemRecords: number;
    tickets: {
        data: Ticket[];
        links: any[];
        total: number;
    };
    filters: {
        department?: string;
        year?: string;
        month?: string;
        day?: string;
    };
}

export default function Reports({
    services = [],
    chartData = [],
    tickets,
    totalSystemRecords = 0,
    filters,
}: Props) {
    const { errors } = usePage<any>().props;

    const [filterDept, setFilterDept] = useState(filters?.department || "all");
    const [filterYear, setFilterYear] = useState(filters?.year || "all");
    const [filterMonth, setFilterMonth] = useState(filters?.month || "all");
    const [filterDay, setFilterDay] = useState(filters?.day || "");

    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [isChartOpen, setIsChartOpen] = useState(false);
    const initialRender = useRef(true);

    const {
        data: importData,
        setData: setImportData,
        post: postImport,
        processing: importProcessing,
        errors: importErrors,
        reset: resetImport,
    } = useForm({ file: null as File | null });

    const formattedChartData = useMemo(() => {
        const groupedData: Record<string, any> = {};
        chartData.forEach((row) => {
            if (!groupedData[row.date])
                groupedData[row.date] = {
                    rawDate: row.date,
                    displayDate: new Date(row.date).toLocaleDateString(
                        "en-US",
                        {
                            month: "short",
                            day: "numeric",
                        },
                    ),
                };
            groupedData[row.date][row.department] = row.total;
        });
        return Object.values(groupedData).sort(
            (a, b) =>
                new Date(a.rawDate).getTime() - new Date(b.rawDate).getTime(),
        );
    }, [chartData]);

    const departmentOptions = [
        { value: "all", label: "All Departments" },
        ...services.map((s) => ({ value: s.name, label: s.name })),
    ];

    const currentYear = new Date().getFullYear();
    const yearOptions = [{ value: "all", label: "All Years" }];
    for (let y = 2025; y <= currentYear; y++) {
        yearOptions.push({ value: y.toString(), label: y.toString() });
    }

    const monthOptions = [
        { value: "all", label: "All Months" },
        { value: "01", label: "January" },
        { value: "02", label: "February" },
        { value: "03", label: "March" },
        { value: "04", label: "April" },
        { value: "05", label: "May" },
        { value: "06", label: "June" },
        { value: "07", label: "July" },
        { value: "08", label: "August" },
        { value: "09", label: "September" },
        { value: "10", label: "October" },
        { value: "11", label: "November" },
        { value: "12", label: "December" },
    ];

    useEffect(() => {
        if (initialRender.current) {
            initialRender.current = false;
            return;
        }

        const timer = setTimeout(() => {
            router.get(
                route("admin.reports"),
                {
                    department: filterDept,
                    year: filterYear,
                    month: filterMonth,
                    day: filterDay,
                },
                { preserveState: true, replace: true },
            );
        }, 300);

        return () => clearTimeout(timer);
    }, [filterDept, filterYear, filterMonth, filterDay]);

    const handleExport = () => {
        window.location.href = route("admin.reports.export", {
            department: filterDept,
            year: filterYear,
            month: filterMonth,
            day: filterDay,
        });

        toast.success("Queue report downloaded successfully!", {
            icon: (
                <Icon
                    icon="solar:file-download-bold"
                    className="text-emerald-600 text-xl"
                />
            ),
        });
    };

    const handleImportSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        postImport(route("admin.reports.import"), {
            preserveScroll: true,
            onSuccess: () => {
                setIsImportModalOpen(false);
                resetImport();
            },
        });
    };

    // Determine if any filter is currently active
    const isFiltered =
        filterDept !== "all" ||
        filterYear !== "all" ||
        filterMonth !== "all" ||
        filterDay !== "";

    return (
        <AuthenticatedLayout>
            <Head title="Database Queue Records" />

            <div className="py-4 max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-4">
                {errors.error && (
                    <div className="flex items-center gap-2 bg-rose-100 border border-rose-300 text-rose-800 px-4 py-2 rounded-lg shadow-sm text-sm font-bold">
                        <Icon
                            icon="solar:danger-triangle-bold-duotone"
                            width="20"
                        />
                        {errors.error}
                    </div>
                )}

                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 px-4 sm:px-0">
                    <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                        <Icon
                            icon="solar:folder-with-files-bold-duotone"
                            className="text-emerald-600"
                            width="24"
                        />
                        Database Queue Records
                        <span
                            className="bg-emerald-100 border border-emerald-200 text-emerald-800 text-[11px] px-2 py-0.5 rounded flex items-center gap-1.5 font-black tabular-nums tracking-widest shadow-sm ml-3"
                            title={
                                isFiltered
                                    ? "Total Filtered Records"
                                    : "Total Database Records"
                            }
                        >
                            <Icon
                                icon="solar:database-bold-duotone"
                                width="14"
                            />
                            {/* Updated to dynamically show the filtered total */}
                            {(tickets?.total || 0).toLocaleString()}
                        </span>
                    </h1>

                    <div className="flex gap-2 w-full sm:w-auto">
                        <button
                            onClick={() => setIsImportModalOpen(true)}
                            className="flex-1 sm:flex-none bg-white border-2 border-slate-300 hover:border-blue-500 text-slate-700 hover:text-blue-700 px-4 py-2 rounded-lg font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-sm"
                        >
                            <Icon icon="solar:import-bold-duotone" width="16" />{" "}
                            Import
                        </button>
                        <button
                            onClick={handleExport}
                            className="flex-1 sm:flex-none bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 rounded-lg font-black text-xs uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center gap-2 shadow-sm"
                        >
                            <Icon icon="solar:file-download-bold" width="16" />{" "}
                            Export
                        </button>
                    </div>
                </div>

                <div className="bg-white shadow-sm sm:rounded-xl border border-slate-200 overflow-hidden">
                    <div className="bg-slate-50 p-4 border-b border-slate-200">
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
                                    Department
                                </label>
                                <CustomSelect
                                    value={filterDept}
                                    onChange={setFilterDept}
                                    options={departmentOptions}
                                    theme="emerald"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
                                    Year
                                </label>
                                <CustomSelect
                                    value={filterYear}
                                    onChange={setFilterYear}
                                    options={yearOptions}
                                    theme="emerald"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
                                    Month
                                </label>
                                <CustomSelect
                                    value={filterMonth}
                                    onChange={setFilterMonth}
                                    options={monthOptions}
                                    theme="emerald"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
                                    Specific Day
                                </label>
                                <input
                                    type="date"
                                    value={filterDay}
                                    onChange={(e) =>
                                        setFilterDay(e.target.value)
                                    }
                                    className="w-full bg-white border-2 border-slate-300 rounded-lg px-3 py-2 text-sm font-bold text-slate-700 focus:border-emerald-600 focus:ring-emerald-600 transition-colors h-[42px]"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-center whitespace-nowrap">
                            <thead className="bg-white border-b-2 border-slate-200 text-[11px] text-slate-500 uppercase font-black tracking-widest">
                                <tr>
                                    <th className="px-6 py-4 text-center">
                                        Ticket Number
                                    </th>
                                    <th className="px-6 py-4 text-center">
                                        Department/Service
                                    </th>
                                    <th className="px-6 py-4 text-center">
                                        Status
                                    </th>
                                    <th className="px-6 py-4 text-center">
                                        Date & Time Generated
                                    </th>
                                    <th className="px-6 py-4 text-center">
                                        Date & Time Completed
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {tickets.data && tickets.data.length > 0 ? (
                                    tickets.data.map((ticket) => (
                                        <tr
                                            key={ticket.id}
                                            className="hover:bg-slate-50 transition-colors"
                                        >
                                            <td className="px-6 py-3 text-center font-black text-slate-800 text-base tabular-nums">
                                                {ticket.ticket_number}
                                            </td>
                                            <td className="px-6 py-3 text-center font-bold text-slate-600 uppercase text-xs tracking-wider">
                                                {ticket.department}
                                            </td>
                                            <td className="px-6 py-3 text-center">
                                                <span
                                                    className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest ${
                                                        ticket.status ===
                                                        "completed"
                                                            ? "bg-emerald-100 text-emerald-700"
                                                            : ticket.status ===
                                                                "called"
                                                              ? "bg-blue-100 text-blue-700"
                                                              : ticket.status ===
                                                                  "skipped"
                                                                ? "bg-rose-100 text-rose-700"
                                                                : "bg-amber-100 text-amber-700"
                                                    }`}
                                                >
                                                    {ticket.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3 text-center font-bold text-slate-500 tabular-nums text-xs">
                                                {new Date(
                                                    ticket.created_at,
                                                ).toLocaleString("en-US", {
                                                    timeZone: "Asia/Manila",
                                                    year: "numeric",
                                                    month: "short",
                                                    day: "2-digit",
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                })}
                                            </td>
                                            <td className="px-6 py-3 text-center font-bold text-slate-500 tabular-nums text-xs">
                                                {ticket.status ===
                                                "completed" ? (
                                                    new Date(
                                                        ticket.updated_at,
                                                    ).toLocaleString("en-US", {
                                                        timeZone: "Asia/Manila",
                                                        year: "numeric",
                                                        month: "short",
                                                        day: "2-digit",
                                                        hour: "2-digit",
                                                        minute: "2-digit",
                                                    })
                                                ) : (
                                                    <span className="text-slate-300">
                                                        -
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-6 py-8 text-center text-slate-400 font-bold"
                                        >
                                            <Icon
                                                icon="solar:folder-error-bold-duotone"
                                                width="32"
                                                className="mx-auto mb-2 opacity-50"
                                            />
                                            No records found for the selected
                                            filters.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {tickets.links && tickets.links.length > 3 && (
                    <div className="mt-4">
                        <Pagination links={tickets.links} />
                    </div>
                )}
            </div>

            <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end">
                <div
                    className={`transition-all duration-300 origin-bottom-right overflow-hidden bg-white shadow-2xl rounded-2xl border-2 border-slate-200 mb-4 ${
                        isChartOpen
                            ? "scale-100 opacity-100 w-[90vw] md:w-[500px] h-[350px]"
                            : "scale-0 opacity-0 w-0 h-0"
                    }`}
                >
                    <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between">
                        <h3 className="font-black uppercase tracking-widest text-[10px] flex items-center gap-2">
                            <Icon
                                icon="solar:chart-square-bold-duotone"
                                width="16"
                            />
                            Volume Trends (Recent)
                        </h3>
                        <button
                            onClick={() => setIsChartOpen(false)}
                            className="text-slate-400 hover:text-white transition-colors"
                        >
                            <Icon icon="solar:close-circle-bold" width="20" />
                        </button>
                    </div>
                    <div className="p-4 h-[290px] w-full">
                        {formattedChartData.length > 0 ? (
                            isChartOpen && (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart
                                        data={formattedChartData}
                                        margin={{
                                            top: 10,
                                            right: 10,
                                            left: -20,
                                            bottom: 0,
                                        }}
                                    >
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            vertical={false}
                                            stroke="#e2e8f0"
                                        />
                                        <XAxis
                                            dataKey="displayDate"
                                            tick={{
                                                fill: "#64748b",
                                                fontSize: 10,
                                                fontWeight: "bold",
                                            }}
                                            axisLine={false}
                                            tickLine={false}
                                        />
                                        <YAxis
                                            tick={{
                                                fill: "#64748b",
                                                fontSize: 10,
                                                fontWeight: "bold",
                                            }}
                                            axisLine={false}
                                            tickLine={false}
                                        />
                                        <Tooltip
                                            cursor={{ fill: "#f8fafc" }}
                                            contentStyle={{
                                                borderRadius: "8px",
                                                fontWeight: "bold",
                                                border: "none",
                                                fontSize: "12px",
                                                boxShadow:
                                                    "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                                            }}
                                        />
                                        <Legend
                                            wrapperStyle={{
                                                fontWeight: "black",
                                                fontSize: "10px",
                                                textTransform: "uppercase",
                                            }}
                                        />
                                        {services.map((service, index) => {
                                            const fillColors = [
                                                "#047857",
                                                "#1e3a8a",
                                                "#9f1239",
                                                "#4c1d95",
                                            ];
                                            return (
                                                <Bar
                                                    key={service.id}
                                                    dataKey={service.name}
                                                    stackId="a"
                                                    fill={
                                                        fillColors[
                                                            index %
                                                                fillColors.length
                                                        ]
                                                    }
                                                    radius={[2, 2, 0, 0]}
                                                />
                                            );
                                        })}
                                    </BarChart>
                                </ResponsiveContainer>
                            )
                        ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 font-bold text-sm">
                                <Icon
                                    icon="solar:chart-square-linear"
                                    width="32"
                                    className="mb-2 opacity-50"
                                />
                                No trend data available.
                            </div>
                        )}
                    </div>
                </div>

                <button
                    onClick={() => setIsChartOpen(!isChartOpen)}
                    className="bg-slate-900 hover:bg-slate-800 text-white rounded-full p-3.5 shadow-xl hover:shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-2 group border-2 border-slate-700"
                >
                    <Icon
                        icon={
                            isChartOpen
                                ? "solar:minimize-square-3-bold"
                                : "solar:chart-square-bold-duotone"
                        }
                        width="24"
                        className={
                            isChartOpen
                                ? ""
                                : "group-hover:scale-110 transition-transform"
                        }
                    />
                    {!isChartOpen && (
                        <span className="font-black uppercase tracking-widest text-[10px] pr-2">
                            View Trends
                        </span>
                    )}
                </button>
            </div>

            <PortalModal
                isOpen={isImportModalOpen}
                onClose={() => {
                    setIsImportModalOpen(false);
                    resetImport();
                }}
                title="Import Data Backup"
                type="default"
            >
                <form onSubmit={handleImportSubmit} className="p-2">
                    <p className="text-xs text-slate-600 mb-4 font-bold">
                        Upload a previously exported Excel (.xlsx) file to
                        restore historical queue data.
                    </p>

                    {importErrors.file && (
                        <div className="mb-4 text-xs font-bold text-rose-600 bg-rose-50 p-3 rounded-lg border border-rose-200">
                            {importErrors.file}
                        </div>
                    )}

                    <label className="block w-full border-2 border-dashed border-slate-300 hover:border-blue-500 bg-slate-50 hover:bg-blue-50 p-6 rounded-xl text-center cursor-pointer transition-colors mb-6 group">
                        <Icon
                            icon="solar:file-excel-bold-duotone"
                            width="40"
                            className="mx-auto text-slate-400 group-hover:text-blue-500 mb-2 transition-colors"
                        />
                        <span className="block font-black text-slate-700 group-hover:text-blue-700 uppercase tracking-widest text-xs">
                            Select Excel File
                        </span>
                        <span className="block text-[10px] text-slate-500 mt-1 font-bold">
                            {importData.file
                                ? (importData.file as File).name
                                : "No file chosen"}
                        </span>
                        <input
                            type="file"
                            accept=".xlsx, .xls, .csv"
                            className="hidden"
                            onChange={(e) =>
                                setImportData(
                                    "file",
                                    e.target.files ? e.target.files[0] : null,
                                )
                            }
                        />
                    </label>

                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => setIsImportModalOpen(false)}
                            className="px-5 py-2.5 bg-slate-200 text-slate-800 font-black rounded-lg text-[10px] uppercase tracking-widest"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={!importData.file || importProcessing}
                            className="px-5 py-2.5 bg-blue-700 text-white font-black rounded-lg text-[10px] uppercase tracking-widest flex items-center gap-2 disabled:opacity-50"
                        >
                            <Icon
                                icon={
                                    importProcessing
                                        ? "solar:refresh-bold"
                                        : "solar:upload-bold"
                                }
                                className={
                                    importProcessing ? "animate-spin" : ""
                                }
                                width="14"
                            />
                            {importProcessing ? "Importing..." : "Run Import"}
                        </button>
                    </div>
                </form>
            </PortalModal>
        </AuthenticatedLayout>
    );
}
