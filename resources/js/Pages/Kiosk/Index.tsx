import React, { useState } from "react";
import { Head } from "@inertiajs/react";
import { Icon } from "@iconify/react";
import axios from "axios";
import { ServiceSetting, SystemSetting } from "@/types";
import PortalModal from "@/Components/PortalModal";

interface KioskProps {
    services: ServiceSetting[];
    system_settings?: SystemSetting;
}

export default function Kiosk({ services = [], system_settings }: KioskProps) {
    const [isProcessing, setIsProcessing] = useState(false);

    const handleQueueRequest = async (serviceId: number) => {
        if (isProcessing) return;
        setIsProcessing(true);

        try {
            const response = await axios.post("/api/queue/generate", {
                service_id: serviceId,
            });

            if (response.data.success) {
                // 1. Grab the ticket
                const ticket = response.data.ticket;

                // 2. Grab the dynamic title from the settings (with a fallback)
                const dynamicTitle =
                    response.data.settings?.kiosk_title || "Gerona RHU II";

                // @ts-ignore - Bypass TS warning for custom window object
                if (window.electronAPI && window.electronAPI.printTicket) {
                    // 3. Send BOTH the ticket data AND the rhu_name to Electron
                    // @ts-ignore
                    window.electronAPI.printTicket({
                        ...ticket,
                        rhu_name: dynamicTitle,
                    });
                } else {
                    console.warn("Electron API not found. Running in browser?");
                }
            }
        } catch (error) {
            console.error("Failed to generate ticket", error);
        } finally {
            setTimeout(() => {
                setIsProcessing(false);
            }, 2000);
        }
    };

    // Determine the logo path, falling back to a default if none is uploaded
    const logoUrl = system_settings?.logo_path
        ? `/storage/${system_settings.logo_path}`
        : "/images/RHULogo.png";

    return (
        <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-6">
            <Head title="RHU Kiosk" />

            {/* Header */}
            <div className="text-center mb-12">
                <img
                    src={logoUrl}
                    alt="RHU Logo"
                    className="h-32 w-auto mx-auto mb-6 object-contain drop-shadow-md"
                />
                <h1 className="text-4xl md:text-6xl font-black text-slate-900 uppercase tracking-tighter">
                    {system_settings?.kiosk_title || "Gerona Rural Health Unit"}
                </h1>
                <p className="text-xl md:text-2xl font-bold text-slate-600 mt-4 uppercase tracking-widest">
                    {system_settings?.kiosk_subtitle ||
                        "Please select your service"}
                </p>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-5xl">
                {services.map((service) => (
                    <button
                        key={service.id}
                        onClick={() => handleQueueRequest(service.id)}
                        disabled={isProcessing}
                        className={`
                            relative overflow-hidden flex flex-col sm:flex-row items-center p-8 rounded-2xl shadow-xl transition-transform duration-200
                            ${service.color_theme} text-white
                            hover:scale-[1.02] active:scale-95
                            disabled:opacity-70 disabled:scale-100
                        `}
                    >
                        <div className="p-6 bg-white/20 rounded-full backdrop-blur-sm mb-4 sm:mb-0 sm:mr-6 shrink-0">
                            <Icon icon={service.icon_string} width="64" />
                        </div>
                        <div className="text-center sm:text-left w-full">
                            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-wide leading-tight">
                                {service.name}
                            </h2>
                            <p className="text-lg font-medium text-white/80 mt-2 uppercase">
                                Tap here to get number
                            </p>
                        </div>
                    </button>
                ))}
            </div>

            {/* Processing Modal */}
            <PortalModal
                isOpen={isProcessing}
                onClose={() => {}}
                title="Processing"
                type="default"
            >
                <div className="flex flex-col items-center justify-center py-8">
                    <Icon
                        icon="solar:printer-bold-duotone"
                        width="80"
                        className="text-blue-900 animate-pulse mb-6"
                    />
                    <h3 className="text-2xl font-black text-slate-900 uppercase text-center">
                        Printing your ticket...
                    </h3>
                    <p className="text-lg text-slate-600 mt-2 text-center">
                        Please take your number from the printer below.
                    </p>
                </div>
            </PortalModal>
        </div>
    );
}
