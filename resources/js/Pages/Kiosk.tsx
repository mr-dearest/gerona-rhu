import { Head } from "@inertiajs/react";
import { Icon } from "@iconify/react";
import { Toaster, toast } from "react-hot-toast";
import axios from "axios";
import { useState } from "react";
import { ServiceSetting, SystemSetting } from "@/types";
import PortalModal from "@/Components/PortalModal";

interface KioskProps {
    services: ServiceSetting[];
    system_settings?: SystemSetting;
}

export default function Kiosk({ services = [], system_settings }: KioskProps) {
    const [isPrinting, setIsPrinting] = useState(false);

    const handlePrintQueue = async (serviceId: number) => {
        if (isPrinting) return; // Prevent double-clicking
        setIsPrinting(true);

        try {
            // 1. Tell the backend to generate the ticket in the database
            const response = await axios.post("/api/queue/generate", {
                service_id: serviceId,
            });

            if (response.data.success) {
                const ticket = response.data.ticket;
                const dynamicTitle =
                    response.data.settings?.kiosk_title || "Gerona RHU II";

                // 2. Show a toast notification
                toast.success(`Printing Ticket: ${ticket.ticket_number}`, {
                    style: {
                        borderRadius: "10px",
                        background: "#333",
                        color: "#fff",
                        fontSize: "1.2rem",
                    },
                    iconTheme: {
                        primary: "#4ade80",
                        secondary: "#fff",
                    },
                });

                // 3. Send the ticket and dynamic RHU Name to Electron for silent thermal printing
                if (typeof (window as any).electronAPI !== "undefined") {
                    (window as any).electronAPI.printTicket({
                        ...ticket,
                        rhu_name: dynamicTitle, // Passes the name from Admin Settings to the printer
                    });
                } else {
                    console.warn(
                        "Electron API not found. Are you viewing this in a standard browser?",
                    );
                }
            }
        } catch (error) {
            toast.error("Failed to generate ticket. Check connection.");
            console.error(error);
        } finally {
            // Short delay to show the "Printing" state in the UI
            setTimeout(() => setIsPrinting(false), 2000);
        }
    };

    // Phase 3: Constant pointing to the new RHULogo
    const logoUrl = "/images/RHULogo.png";

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 selection:bg-blue-200">
            <Head title="RHU Kiosk" />
            <Toaster position="top-center" reverseOrder={false} />

            {/* Header with Dynamic Title from Admin Settings */}
            <div className="text-center mb-12">
                <img
                    src={logoUrl}
                    alt="RHU Logo"
                    className="h-32 w-auto mx-auto mb-6 object-contain drop-shadow-md"
                />
                <h1 className="text-4xl md:text-6xl font-black text-slate-800 mb-4 tracking-tighter uppercase">
                    {system_settings?.kiosk_title ||
                        "Municipality of Gerona RHU"}
                </h1>
                <p className="text-xl md:text-2xl text-slate-500 font-medium uppercase tracking-widest">
                    {system_settings?.kiosk_subtitle ||
                        "Please select your required service"}
                </p>
            </div>

            {/* Dynamic Service Buttons Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-5xl">
                {services.map((service) => (
                    <button
                        key={service.id}
                        onClick={() => handlePrintQueue(service.id)}
                        disabled={isPrinting}
                        className={`group relative flex flex-col sm:flex-row items-center p-8 rounded-3xl shadow-xl transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:pointer-events-none ${service.color_theme} text-white hover:scale-[1.02]`}
                    >
                        <div className="bg-white/20 p-6 rounded-full mb-6 sm:mb-0 sm:mr-8 group-hover:scale-110 transition-transform duration-300">
                            <Icon
                                icon={service.icon_string}
                                className="w-16 h-16 md:w-20 md:h-20"
                            />
                        </div>
                        <div className="text-center sm:text-left">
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

            {/* Processing Modal using PortalModal for better overlay management */}
            <PortalModal
                isOpen={isPrinting}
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
                    <h3 className="text-2xl font-black text-slate-900 uppercase text-center leading-tight">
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
