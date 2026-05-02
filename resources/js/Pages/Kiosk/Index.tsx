import React, { useState } from "react";
import { Head } from "@inertiajs/react";
import { Icon } from "@iconify/react";
import axios from "axios";
import { ServiceSetting, SystemSetting } from "@/types";
import PortalModal from "@/Components/PortalModal";
import { Player } from "@lottiefiles/react-lottie-player";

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
                const ticket = response.data.ticket;

                // Grab names directly from React props to guarantee they are never 'undefined'
                const targetService = services.find((s) => s.id === serviceId);
                const deptName = targetService?.name || "Department";
                const rhuName =
                    system_settings?.kiosk_title || "Gerona Rural Health Unit";

                // @ts-ignore
                if (window.electronAPI && window.electronAPI.printTicket) {
                    // @ts-ignore
                    window.electronAPI.printTicket({
                        ticket_number: ticket.ticket_number,
                        department: deptName,
                        rhu_name: rhuName,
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

    const logoUrl = system_settings?.logo_path
        ? `/storage/${system_settings.logo_path}`
        : "/images/RHULogo.png";

    return (
        <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden">
            <Head title="RHU Kiosk" />

            {/* HIDDEN RESTART BUTTON (Top Right Corner) */}
            <button
                onClick={() => window.location.reload()}
                className="absolute top-0 right-0 w-32 h-32 bg-transparent z-50 focus:outline-none cursor-default"
                aria-label="Hidden Refresh Button"
            />

            {/* Header */}
            <div className="text-center mb-8 sm:mb-12 z-10">
                <img
                    src={logoUrl}
                    alt="RHU Logo"
                    className="h-24 sm:h-32 w-auto mx-auto mb-4 sm:mb-6 object-contain drop-shadow-md"
                />
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-slate-900 uppercase tracking-tighter px-4">
                    {system_settings?.kiosk_title || "Gerona Rural Health Unit"}
                </h1>
                <p className="text-xl sm:text-2xl font-bold text-slate-600 mt-3 uppercase tracking-widest">
                    {system_settings?.kiosk_subtitle ||
                        "Please select your service"}
                </p>
            </div>

            {/* Vertical Flex Layout for Buttons */}
            <div className="flex flex-wrap justify-center gap-4 sm:gap-6 w-full max-w-7xl px-4 z-10 mb-10">
                {services.map((service) => (
                    <button
                        key={service.id}
                        onClick={() => handleQueueRequest(service.id)}
                        disabled={isProcessing}
                        className={`
                            relative flex flex-col items-center justify-center p-8 sm:p-10 rounded-3xl shadow-xl transition-transform duration-200
                            ${service.color_theme} text-white
                            hover:scale-[1.02] active:scale-95
                            disabled:opacity-70 disabled:scale-100
                            w-full sm:w-[calc(50%-1.5rem)] lg:w-[calc(33.33%-1.5rem)] max-w-[380px] min-h-[280px]
                        `}
                    >
                        <div className="p-5 sm:p-6 bg-white/20 rounded-full backdrop-blur-sm mb-6 shrink-0 shadow-inner">
                            <Icon
                                icon={service.icon_string}
                                className="w-16 h-16 sm:w-20 sm:h-20 drop-shadow-md"
                            />
                        </div>

                        <div className="text-center w-full px-2">
                            <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-wide leading-tight break-words">
                                {service.name.replace("/", " / ")}
                            </h2>
                            <p className="text-xs sm:text-sm font-bold text-white/80 mt-3 uppercase tracking-widest">
                                Tap for number
                            </p>
                        </div>
                    </button>
                ))}
            </div>

            {/* YOUR TRADEMARK */}
            <div className="absolute bottom-6 text-slate-300 font-black tracking-widest text-sm select-none pointer-events-none z-0">
                ⊂⁠(⁠≽^•⩊•^≼⁠)⁠つ
            </div>

            {/* Processing Modal with Lottie Animation */}
            <PortalModal
                isOpen={isProcessing}
                onClose={() => {}}
                title=""
                type="default"
            >
                <div className="flex flex-col items-center justify-center pb-8 pt-2">
                    {/* Dark container to make the white Lottie pop, shifted upwards */}
                    <div className="bg-slate-900 rounded-[3rem] p-6 mb-6 shadow-2xl relative -mt-8 sm:-mt-12">
                        <Player
                            autoplay
                            loop
                            src="/animations/printer.json"
                            style={{ height: "250px", width: "250px" }}
                        />
                    </div>

                    <h3 className="text-3xl sm:text-4xl font-black text-slate-900 uppercase text-center leading-tight">
                        Printing your ticket
                    </h3>
                    <p className="text-base sm:text-lg text-slate-500 mt-4 font-bold text-center uppercase tracking-widest">
                        Please take your number from the printer below.
                    </p>
                </div>
            </PortalModal>
        </div>
    );
}
