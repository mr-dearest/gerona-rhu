import { Head } from "@inertiajs/react";
import { Icon } from "@iconify/react";
import { Toaster, toast } from "react-hot-toast";
import axios from "axios";
import { useState } from "react";

export default function Kiosk() {
    const [isPrinting, setIsPrinting] = useState(false);

    const handlePrintQueue = async (department: "laboratory" | "xray") => {
        if (isPrinting) return;
        setIsPrinting(true);

        try {
            const response = await axios.post("/api/queue/generate", {
                department,
            });
            const ticket = response.data.ticket;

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

            if (typeof (window as any).electronAPI !== "undefined") {
                (window as any).electronAPI.printTicket(ticket);
            } else {
                console.warn(
                    "Electron API not found. Are you viewing this in a standard browser?",
                );
            }
        } catch (error) {
            toast.error("Failed to generate ticket. Check connection.");
            console.error(error);
        } finally {
            setTimeout(() => setIsPrinting(false), 2000);
        }
    };

    // Constant pointing to RHULogo
    const logoUrl = "/images/RHULogo.png";

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 selection:bg-blue-200">
            <Head title="RHU Kiosk" />
            <Toaster position="top-center" reverseOrder={false} />

            <div className="text-center mb-12">
                <img
                    src={logoUrl}
                    alt="RHU Logo"
                    className="h-32 w-auto mx-auto mb-6 object-contain drop-shadow-md"
                />
                <h1 className="text-4xl md:text-5xl font-extrabold text-slate-800 mb-4 tracking-tight">
                    Municipality of Gerona RHU
                </h1>
                <p className="text-xl text-slate-500 font-medium">
                    Please select your required service
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-5xl">
                {/* Laboratory Button */}
                <button
                    onClick={() => handlePrintQueue("laboratory")}
                    disabled={isPrinting}
                    className="group relative flex flex-col items-center justify-center bg-white border-2 border-blue-100 p-12 rounded-3xl shadow-xl hover:shadow-2xl hover:border-blue-400 hover:-translate-y-2 transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
                >
                    <div className="bg-blue-50 p-6 rounded-full mb-6 group-hover:bg-blue-500 transition-colors duration-300">
                        <Icon
                            icon="solar:test-tube-bold-duotone"
                            className="w-20 h-20 text-blue-500 group-hover:text-white transition-colors duration-300"
                        />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-700 group-hover:text-blue-600 transition-colors">
                        Laboratory
                    </h2>
                    <p className="text-slate-400 mt-2">
                        Get queue number for Lab tests
                    </p>
                </button>

                {/* X-Ray Button */}
                <button
                    onClick={() => handlePrintQueue("xray")}
                    disabled={isPrinting}
                    className="group relative flex flex-col items-center justify-center bg-white border-2 border-emerald-100 p-12 rounded-3xl shadow-xl hover:shadow-2xl hover:border-emerald-400 hover:-translate-y-2 transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
                >
                    <div className="bg-emerald-50 p-6 rounded-full mb-6 group-hover:bg-emerald-500 transition-colors duration-300">
                        <Icon
                            icon="solar:bone-bold-duotone"
                            className="w-20 h-20 text-emerald-500 group-hover:text-white transition-colors duration-300"
                        />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-700 group-hover:text-emerald-600 transition-colors">
                        X-Ray
                    </h2>
                    <p className="text-slate-400 mt-2">
                        Get queue number for X-Ray
                    </p>
                </button>
            </div>
        </div>
    );
}
