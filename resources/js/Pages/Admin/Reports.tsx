import React, { useState, useMemo } from "react";
import { Head, useForm, usePage } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { PageProps, ServiceSetting } from "@/types";
import CustomSelect from "@/Components/CustomSelect";
import PortalModal from "@/Components/PortalModal";
import { Icon } from "@iconify/react";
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

interface ChartDataRow {
    date: string;
    department: string;
    total: number;
}
interface Props extends PageProps {
    services: ServiceSetting[];
    chartData: ChartDataRow[];
}

export default function Reports({ services = [], chartData = [] }: Props) {
    const { errors } = usePage<any>().props; // Pull global errors from Inertia

    const [exportDept, setExportDept] = useState("all");
    const [exportDate, setExportDate] = useState("all");
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [isChartOpen, setIsChartOpen] = useState(false); // Controls the floating chart

    // Import Form Handling
    const {
        data: importData,
        setData: setImportData,
        post: postImport,
        processing: importProcessing,
        errors: importErrors, // Form-specific errors (like invalid file type)
        reset: resetImport,
    } = useForm({ file: null as File | null });

    const formattedData = useMemo(() => {
        const groupedData: Record<string, any> = {};
        chartData.forEach((row) => {
            if (!groupedData[row.date])
                groupedData[row.date] = {
                    rawDate: row.date,
                    displayDate: new Date(row.date).toLocaleDateString(
                        "en-US",
                        { month: "short", day: "numeric", year: "numeric" },
                    ),
                };
            groupedData[row.date][row.department] = row.total;
        });
        return Object.values(groupedData).sort(
            (a, b) =>
                new Date(b.rawDate).getTime() - new Date(a.rawDate).getTime(),
        );
    }, [chartData]);

    const departmentOptions = [
        { value: "all", label: "All Departments" },
        ...services.map((s) => ({ value: s.name, label: s.name })),
    ];

    const dateOptions = [
        { value: "all", label: "All Time" },
        { value: "today", label: "Today" },
        { value: "week", label: "This Week" },
        { value: "month", label: "This Month" },
        { value: "year", label: "This Year" },
    ];

    const handleExport = () =>
        (window.location.href = route("admin.reports.export", {
            department: exportDept,
            date_filter: exportDate,
        }));

    const handleImportSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        postImport(route("admin.reports.import"), {
            preserveScroll: true,
            onSuccess: () => {
                alert("Data imported successfully!");
                setIsImportModalOpen(false);
                resetImport();
            },
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="font-semibold text-xl text-slate-800">
                    Reports & Analytics
                </h2>
            }
        >
            <Head title="Reports & Analytics" />
            <div className="py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
                {/* GLOBAL ALERTS */}
                {errors.error && (
                    <div className="mb-6 flex items-center gap-3 bg-red-100 border-l-4 border-red-700 text-red-800 p-4 rounded shadow-sm">
                        <Icon icon="solar:danger-circle-bold" width="24" />
                        <p className="font-bold">{errors.error}</p>
                    </div>
                )}

                {/* DATA TABLE & EXPORT/IMPORT CONTROLS */}
                <div className="bg-white p-6 shadow-sm rounded-xl border border-slate-200">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
                                <Icon
                                    icon="solar:database-bold-duotone"
                                    width="24"
                                />
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-slate-900 uppercase">
                                    Data Management
                                </h3>
                                <p className="text-slate-500 text-sm font-medium">
                                    Export current queue data or restore from a
                                    backup.
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsImportModalOpen(true)}
                            className="bg-blue-100 text-blue-800 hover:bg-blue-200 px-6 py-2.5 rounded-lg font-bold uppercase text-sm flex items-center gap-2 transition-colors"
                        >
                            <Icon icon="solar:file-upload-bold" width="18" />{" "}
                            Import Backup
                        </button>
                    </div>

                    <div className="flex flex-col md:flex-row gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 mb-6 items-end">
                        <div className="w-full md:w-1/3">
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                                <Icon
                                    icon="solar:buildings-bold-duotone"
                                    className="text-slate-400"
                                />{" "}
                                Department
                            </label>
                            <CustomSelect
                                value={exportDept}
                                onChange={setExportDept}
                                options={departmentOptions}
                                theme="emerald"
                            />
                        </div>
                        <div className="w-full md:w-1/3">
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                                <Icon
                                    icon="solar:calendar-bold-duotone"
                                    className="text-slate-400"
                                />{" "}
                                Time Period
                            </label>
                            <CustomSelect
                                value={exportDate}
                                onChange={setExportDate}
                                options={dateOptions}
                                theme="emerald"
                            />
                        </div>
                        <div className="w-full md:w-1/3">
                            <button
                                onClick={handleExport}
                                className="w-full h-[44px] bg-emerald-700 hover:bg-emerald-800 text-white font-black uppercase tracking-wider rounded-lg shadow flex items-center justify-center gap-2 text-sm transition-all active:scale-95"
                            >
                                <Icon
                                    icon="solar:file-download-bold"
                                    width="18"
                                />{" "}
                                Export Excel
                            </button>
                        </div>
                    </div>

                    {/* THE TABLE */}
                    <div className="overflow-x-auto border border-slate-200 rounded-lg">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-100 text-slate-600 uppercase font-black tracking-wider">
                                <tr>
                                    <th className="px-6 py-4 text-center">
                                        Date
                                    </th>
                                    {services.map((s) => (
                                        <th
                                            key={s.id}
                                            className="px-6 py-4 text-center"
                                        >
                                            {s.name} Volume
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {formattedData.length > 0 ? (
                                    formattedData.map((row, idx) => (
                                        <tr
                                            key={idx}
                                            className="hover:bg-slate-50"
                                        >
                                            <td className="px-6 py-4 text-center font-bold text-slate-800">
                                                {row.displayDate}
                                            </td>
                                            {services.map((s) => (
                                                <td
                                                    key={s.id}
                                                    className="px-6 py-4 text-center font-bold text-slate-500 tabular-nums"
                                                >
                                                    {row[s.name] || 0}
                                                </td>
                                            ))}
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={services.length + 1}
                                            className="px-6 py-8 text-center text-slate-400 font-bold"
                                        >
                                            No records found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* FLOATING COLLAPSIBLE VOLUME TRENDS CHART */}
            <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end">
                {/* The Chart Card (Collapsible) */}
                <div
                    className={`transition-all duration-300 origin-bottom-right overflow-hidden bg-white shadow-2xl rounded-2xl border border-slate-200 mb-4 ${
                        isChartOpen
                            ? "scale-100 opacity-100 w-[90vw] md:w-[600px] h-[400px]"
                            : "scale-0 opacity-0 w-0 h-0"
                    }`}
                >
                    <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
                        <h3 className="font-black uppercase tracking-widest text-sm flex items-center gap-2">
                            <Icon
                                icon="solar:chart-square-bold-duotone"
                                width="20"
                            />
                            7-Day Volume Trends
                        </h3>
                        <button
                            onClick={() => setIsChartOpen(false)}
                            className="text-slate-400 hover:text-white transition-colors"
                        >
                            <Icon icon="solar:close-circle-bold" width="24" />
                        </button>
                    </div>
                    <div className="p-4 h-[340px] w-full">
                        {formattedData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={formattedData.slice().reverse()}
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
                                            fontSize: 11,
                                            fontWeight: "bold",
                                        }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <YAxis
                                        tick={{
                                            fill: "#64748b",
                                            fontSize: 11,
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
                                            boxShadow:
                                                "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                                        }}
                                    />
                                    <Legend
                                        wrapperStyle={{
                                            fontWeight: "bold",
                                            fontSize: "12px",
                                        }}
                                    />
                                    {services.map((service, index) => {
                                        const fillColors = [
                                            "#1e3a8a",
                                            "#065f46",
                                            "#4c1d95",
                                            "#9f1239",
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
                                                radius={[4, 4, 0, 0]}
                                            />
                                        );
                                    })}
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 font-bold">
                                <Icon
                                    icon="solar:chart-square-linear"
                                    width="48"
                                    className="mb-2"
                                />
                                No data available.
                            </div>
                        )}
                    </div>
                </div>

                {/* Floating Toggle Button */}
                <button
                    onClick={() => setIsChartOpen(!isChartOpen)}
                    className="bg-blue-900 hover:bg-blue-800 text-white rounded-full p-4 shadow-xl hover:shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-2 group"
                >
                    <Icon
                        icon={
                            isChartOpen
                                ? "solar:minimize-square-3-bold"
                                : "solar:chart-square-bold-duotone"
                        }
                        width="28"
                        className={
                            isChartOpen ? "" : "group-hover:animate-bounce"
                        }
                    />
                    {!isChartOpen && (
                        <span className="font-black uppercase tracking-widest text-sm pr-2">
                            View Trends
                        </span>
                    )}
                </button>
            </div>

            {/* IMPORT MODAL */}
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
                    <p className="text-sm text-slate-600 mb-4 font-medium">
                        Upload a previously exported Excel (.xlsx) file to
                        restore historical queue data.
                    </p>

                    {/* Display file-specific validation errors */}
                    {importErrors.file && (
                        <div className="mb-4 text-sm font-bold text-red-600 bg-red-50 p-3 rounded-lg border border-red-100">
                            {importErrors.file}
                        </div>
                    )}

                    <label className="block w-full border-2 border-dashed border-blue-300 bg-blue-50 hover:bg-blue-100 p-8 rounded-xl text-center cursor-pointer transition-colors mb-6 group">
                        <Icon
                            icon="solar:file-excel-bold-duotone"
                            width="48"
                            className="mx-auto text-blue-500 mb-3 group-hover:scale-110 transition-transform"
                        />
                        <span className="block font-black text-blue-900 uppercase tracking-wide">
                            Select Excel File
                        </span>
                        <span className="block text-xs text-blue-600 mt-1">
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

                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => setIsImportModalOpen(false)}
                            className="px-6 py-2.5 bg-slate-200 text-slate-800 font-bold rounded-lg text-sm uppercase"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={!importData.file || importProcessing}
                            className="px-6 py-2.5 bg-blue-700 text-white font-black rounded-lg text-sm uppercase flex items-center gap-2 disabled:opacity-50"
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
                            />
                            {importProcessing ? "Importing..." : "Run Import"}
                        </button>
                    </div>
                </form>
            </PortalModal>
        </AuthenticatedLayout>
    );
}
