import React, { useState } from "react";
import { router } from "@inertiajs/react";
import { Icon } from "@iconify/react";
import Pagination from "@/Components/Pagination";
import ConfirmDeleteModal from "@/Components/ConfirmDeleteModal";

interface AuditLog {
    id: number;
    action: string;
    details: string | null;
    created_at: string;
    user?: {
        id: number;
        name: string;
    };
}

interface Props {
    auditLogs: {
        data: AuditLog[];
        links: any[];
    };
}

export default function AuditLogTable({ auditLogs }: Props) {
    const [isFlushModalOpen, setIsFlushModalOpen] = useState(false);
    const [isFlushing, setIsFlushing] = useState(false);

    const handleFlushLogs = () => {
        setIsFlushing(true);
        router.delete(route("audit-logs.flush"), {
            preserveScroll: true,
            onFinish: () => {
                setIsFlushModalOpen(false);
                setIsFlushing(false);
            },
        });
    };

    const formatDateTime = (dateString: string) => {
        return new Date(dateString).toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    return (
        <div className="mt-12">
            {/* Header & Actions */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-4 gap-4">
                <div>
                    <h2 className="text-xl font-black text-slate-900 tracking-tight uppercase flex items-center gap-2">
                        <Icon
                            icon="solar:history-bold-duotone"
                            width="24"
                            className="text-emerald-600"
                        />
                        System Audit Logs
                    </h2>
                    <p className="text-xs text-slate-500 font-bold mt-0.5">
                        Track user actions and system changes
                    </p>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                    <a
                        href={route("audit-logs.export")}
                        className="flex-1 sm:flex-none justify-center bg-white border border-slate-300 text-slate-700 hover:border-emerald-500 hover:text-emerald-600 font-bold py-2 px-4 rounded-lg flex items-center gap-2 shadow-sm text-xs uppercase tracking-widest transition-all"
                    >
                        <Icon icon="solar:file-download-bold" width="16" />{" "}
                        Export
                    </a>
                    <button
                        onClick={() => setIsFlushModalOpen(true)}
                        className="flex-1 sm:flex-none justify-center bg-white border border-slate-300 text-rose-600 hover:bg-rose-50 hover:border-rose-300 font-bold py-2 px-4 rounded-lg flex items-center gap-2 shadow-sm text-xs uppercase tracking-widest transition-all"
                    >
                        <Icon icon="solar:trash-bin-trash-bold" width="16" />{" "}
                        Clear Logs
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white overflow-hidden shadow-sm sm:rounded-xl border border-slate-200">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left whitespace-nowrap">
                        <thead className="text-[11px] text-slate-500 uppercase bg-slate-50 border-b-2 border-slate-200 font-black tracking-widest">
                            <tr>
                                <th className="px-6 py-4">Timestamp</th>
                                <th className="px-6 py-4">User</th>
                                <th className="px-6 py-4">Action</th>
                                <th className="px-6 py-4 w-full">Details</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {auditLogs.data.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={4}
                                        className="px-6 py-8 text-center text-slate-400 font-bold"
                                    >
                                        No audit logs found.
                                    </td>
                                </tr>
                            ) : (
                                auditLogs.data.map((log) => (
                                    <tr
                                        key={log.id}
                                        className="bg-white hover:bg-slate-50 transition-colors"
                                    >
                                        <td className="px-6 py-4 font-mono text-xs text-slate-500">
                                            {formatDateTime(log.created_at)}
                                        </td>
                                        <td className="px-6 py-4 font-bold text-slate-800">
                                            {log.user ? (
                                                log.user.name
                                            ) : (
                                                <span className="text-rose-400 italic text-xs">
                                                    Deleted User
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest">
                                                {log.action}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600 font-medium text-xs truncate max-w-xs">
                                            {log.details || "-"}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Independent Pagination for Logs */}
            {auditLogs.links && auditLogs.links.length > 3 && (
                <div className="mt-4">
                    <Pagination links={auditLogs.links} />
                </div>
            )}

            {/* Independent Flush Confirmation Modal */}
            <ConfirmDeleteModal
                show={isFlushModalOpen}
                onClose={() => setIsFlushModalOpen(false)}
                onConfirm={handleFlushLogs}
                title="Clear All Audit Logs?"
                message="Are you sure you want to permanently delete ALL system audit logs? Make sure you have exported them to a CSV first."
                processing={isFlushing}
            />
        </div>
    );
}
