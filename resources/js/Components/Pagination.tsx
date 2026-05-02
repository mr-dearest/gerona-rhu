import { Link } from "@inertiajs/react";
import React from "react";

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginationProps {
    links: PaginationLink[];
}

// THIS LINE IS CRITICAL: It must say "export default"
export default function Pagination({ links }: PaginationProps) {
    if (links.length <= 3) return null;

    return (
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 mt-6">
            {links.map((link, index) => {
                if (link.url === null) {
                    return (
                        <div
                            key={index}
                            className="px-4 py-2.5 text-sm font-bold text-slate-400 bg-slate-50 border-2 border-slate-200 rounded-xl cursor-not-allowed select-none"
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    );
                }

                return (
                    <Link
                        key={index}
                        href={link.url}
                        className={`px-4 py-2.5 text-sm font-bold border-2 rounded-xl transition-all active:scale-95 ${
                            link.active
                                ? "bg-emerald-700 text-white border-emerald-700 shadow-md"
                                : "bg-white text-slate-700 border-slate-300 hover:border-emerald-500 hover:text-emerald-700 hover:bg-emerald-50 shadow-sm"
                        }`}
                        dangerouslySetInnerHTML={{ __html: link.label }}
                    />
                );
            })}
        </div>
    );
}
