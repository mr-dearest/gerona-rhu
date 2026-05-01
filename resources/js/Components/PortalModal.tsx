import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@iconify/react";

interface PortalModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    type?: "default" | "danger" | "warning";
}

export default function PortalModal({
    isOpen,
    onClose,
    title,
    children,
    type = "default",
}: PortalModalProps) {
    const [mounted, setMounted] = useState(false);

    // Only render on the client side to avoid SSR hydration issues
    useEffect(() => {
        setMounted(true);
        if (isOpen) {
            document.body.style.overflow = "hidden"; // Prevent background scrolling
        } else {
            document.body.style.overflow = "unset";
        }
        return () => {
            document.body.style.overflow = "unset";
        };
    }, [isOpen]);

    if (!isOpen || !mounted) return null;

    // High contrast header colors based on modal intent
    const headerColors = {
        default: "bg-blue-900 text-white",
        danger: "bg-red-800 text-white",
        warning: "bg-amber-500 text-slate-900",
    };

    const modalContent = (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6">
            {/* Dark, high-contrast backdrop */}
            <div
                className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm"
                onClick={onClose}
            ></div>

            {/* Modal Box */}
            <div className="relative w-full max-w-lg bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                {/* Header */}
                <div
                    className={`px-6 py-4 flex items-center justify-between ${headerColors[type]}`}
                >
                    <h2 className="text-xl font-black uppercase tracking-wide">
                        {title}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-1 hover:bg-black/20 rounded transition-colors"
                        aria-label="Close modal"
                    >
                        <Icon icon="solar:close-square-bold" width="28" />
                    </button>
                </div>

                {/* Body Content */}
                <div className="p-6 overflow-y-auto text-slate-900">
                    {children}
                </div>
            </div>
        </div>
    );

    // Render into the document body
    return createPortal(modalContent, document.body);
}
