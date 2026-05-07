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
    const [selectingTypeFor, setSelectingTypeFor] = useState<number | null>(
        null,
    );

    const handleQueueRequest = async (
        serviceId: number,
        type: "Regular" | "Priority",
    ) => {
        // 1. Double-click prevention mechanism
        if (isProcessing) return;

        // 2. Lock the UI immediately
        setIsProcessing(true);

        try {
            const response = await axios.post("/api/queue/generate", {
                service_id: serviceId,
                type: type, // Pass the type to the backend
            });

            if (response.data.success) {
                const ticket = response.data.ticket;
                const targetService = services.find((s) => s.id === serviceId);
                const deptName = targetService?.name || "Department";
                const rhuName =
                    system_settings?.kiosk_title || "Gerona Rural Health Unit";

                // Close the selection modal now that the request was successful
                setSelectingTypeFor(null);

                // @ts-ignore
                if (window.electronAPI && window.electronAPI.printTicket) {
                    // @ts-ignore
                    window.electronAPI.printTicket({
                        ticket_number: ticket.ticket_number,
                        department: deptName,
                        rhu_name: rhuName,
                        type: type, // Pass the type to the electron printer
                    });
                } else {
                    console.warn("Electron API not found. Running in browser?");
                }
            }
        } catch (error) {
            console.error("Failed to generate ticket", error);
            // If it fails, close the modal so they can try again
            setSelectingTypeFor(null);
        } finally {
            // Keep the "Printing" state active for 2 seconds to allow the animation to play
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

            <div className="text-center mb-8 sm:mb-12 z-10">
                <button
                    onClick={() => window.location.reload()}
                    className="focus:outline-none transition-transform active:scale-95 cursor-default"
                    title="Reload Kiosk"
                >
                    <img
                        src={logoUrl}
                        alt="RHU Logo"
                        className="h-24 sm:h-32 w-auto mx-auto mb-4 sm:mb-6 object-contain drop-shadow-md"
                    />
                </button>
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-slate-900 uppercase tracking-tighter px-4">
                    {system_settings?.kiosk_title || "Gerona Rural Health Unit"}
                </h1>
                <p className="text-xl sm:text-2xl font-bold text-slate-600 mt-3 uppercase tracking-widest">
                    {system_settings?.kiosk_subtitle ||
                        "Please select your service"}
                </p>
            </div>

            <div className="flex flex-wrap justify-center gap-4 sm:gap-6 w-full max-w-7xl px-4 z-10 mb-10">
                {services.map((service) => (
                    <button
                        key={service.id}
                        // Open the selection modal instead of generating instantly
                        onClick={() => setSelectingTypeFor(service.id)}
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

            <div className="absolute bottom-6 text-slate-300 font-black tracking-widest text-sm select-none pointer-events-none z-0">
                ⊂⁠(⁠≽^•⩊•^≼⁠)⁠つ
            </div>

            {/* SELECTION MODAL: Priority vs Regular */}
            <PortalModal
                isOpen={selectingTypeFor !== null && !isProcessing}
                onClose={() => setSelectingTypeFor(null)}
                title="Select Ticket Type"
                type="default"
            >
                <div className="flex flex-col gap-5 p-4 sm:p-6 pt-2">
                    <button
                        onClick={() =>
                            selectingTypeFor &&
                            handleQueueRequest(selectingTypeFor, "Regular")
                        }
                        disabled={isProcessing}
                        className="w-full py-8 sm:py-10 rounded-[2rem] bg-slate-100 border-2 border-slate-200 hover:border-blue-400 hover:bg-blue-50 text-slate-700 hover:text-blue-700 flex flex-col items-center justify-center gap-2 transition-all disabled:opacity-50 active:scale-95 shadow-sm"
                    >
                        <Icon
                            icon="solar:user-bold-duotone"
                            className="w-12 h-12 sm:w-16 sm:h-16 mb-2"
                        />
                        <span className="font-black text-3xl sm:text-4xl tracking-tight uppercase">
                            REGULAR
                        </span>
                        <span className="font-bold text-sm sm:text-base uppercase tracking-widest opacity-60">
                            Standard Queue
                        </span>
                    </button>

                    <button
                        onClick={() =>
                            selectingTypeFor &&
                            handleQueueRequest(selectingTypeFor, "Priority")
                        }
                        disabled={isProcessing}
                        className="w-full py-8 sm:py-10 rounded-[2rem] bg-red-50 border-2 border-red-200 hover:border-red-500 hover:bg-red-100 text-red-700 flex flex-col items-center justify-center gap-2 transition-all disabled:opacity-50 active:scale-95 shadow-sm relative overflow-hidden"
                    >
                        <Icon
                            icon="solar:wheelchair-bold-duotone"
                            className="w-12 h-12 sm:w-16 sm:h-16 mb-2"
                        />
                        <span className="font-black text-3xl sm:text-4xl tracking-tight uppercase">
                            PRIORITY
                        </span>
                        <span className="font-bold text-sm sm:text-base uppercase tracking-widest opacity-70">
                            Senior Citizen / PWD / Pregnant
                        </span>
                    </button>

                    <button
                        onClick={() => setSelectingTypeFor(null)}
                        disabled={isProcessing}
                        className="mt-2 py-4 text-slate-400 font-bold uppercase tracking-widest hover:text-slate-600 disabled:opacity-50"
                    >
                        Cancel
                    </button>
                </div>
            </PortalModal>

            {/* PRINTING ANIMATION MODAL */}
            <PortalModal
                isOpen={isProcessing}
                onClose={() => {}} // Empty function prevents closing while loading
                title=""
                type="default"
            >
                <div className="flex flex-col items-center justify-center pb-8 pt-2">
                    <div className="bg-slate-100 rounded-[3rem] p-6 mb-6 relative -mt-8 sm:-mt-12">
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
