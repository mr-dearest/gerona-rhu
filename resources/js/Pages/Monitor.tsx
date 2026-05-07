import React, { useEffect, useRef, useState } from "react";
import { Head } from "@inertiajs/react";
import { Icon } from "@iconify/react";
import { useMonitorStore } from "@/store/useMonitorStore";
import LottieDefault from "lottie-react";
const Lottie = (LottieDefault as any).default || LottieDefault;

export default function Monitor() {
    const {
        services = [],
        settings,
        isLoading,
        fetchMonitorData,
    } = useMonitorStore();

    const [flashingServiceId, setFlashingServiceId] = useState<number | null>(
        null,
    );
    const [currentTime, setCurrentTime] = useState(new Date());
    const [bellAnimation, setBellAnimation] = useState<any>(null);
    const [zoomLevel, setZoomLevel] = useState(100);

    const previousTimestamps = useRef<Record<number, number | null>>({});
    const chimeRef = useRef<HTMLAudioElement | null>(null);

    // Check if we are running inside the Electron Kiosk app
    const isElectron =
        typeof window !== "undefined" && !!(window as any).electronAPI;

    useEffect(() => {
        fetch("/animations/bell.json")
            .then((res) => res.json())
            .then((data) => setBellAnimation(data))
            .catch((err) =>
                console.error("Failed to load bell animation", err),
            );
    }, []);

    const announceTicket = (
        ticketNumber: string,
        departmentName: string,
        isPriority: boolean = false,
    ) => {
        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();

            const spokenTicket = ticketNumber.split("").join(" ");

            const text = `Calling, ${isPriority ? "Priority " : ""}ticket number, ${spokenTicket}, at the ${departmentName}`;
            const utterance = new SpeechSynthesisUtterance(text);

            utterance.rate = 0.85;
            utterance.pitch = 1;

            const voices = window.speechSynthesis.getVoices();
            const premiumVoice = voices.find(
                (v) =>
                    v.name.includes("Google UK English Female") ||
                    v.name.includes("Microsoft Zira") ||
                    v.name.includes("Samantha") ||
                    v.name.includes("Female"),
            );

            if (premiumVoice) {
                utterance.voice = premiumVoice;
            }

            window.speechSynthesis.speak(utterance);
        }
    };

    useEffect(() => {
        if ("speechSynthesis" in window) {
            window.speechSynthesis.onvoiceschanged = () => {
                window.speechSynthesis.getVoices();
            };
        }
    }, []);

    useEffect(() => {
        chimeRef.current = new Audio("/audio/chime.mp3");

        fetchMonitorData();

        const channel = (window as any).Echo.channel("queue").listen(
            "QueueUpdated",
            () => {
                fetchMonitorData();
            },
        );

        const clockInterval = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);

        return () => {
            channel.stopListening("QueueUpdated");
            clearInterval(clockInterval);
        };
    }, []);

    // --- ZOOM LOGIC HELPERS ---
    const handleZoomOut = () => {
        if (isElectron) (window as any).electronAPI.zoomOut();
        setZoomLevel((prev) => Math.max(prev - 10, 50));
    };

    const handleZoomIn = () => {
        if (isElectron) (window as any).electronAPI.zoomIn();
        setZoomLevel((prev) => Math.min(prev + 10, 300));
    };

    const handleZoomReset = () => {
        if (isElectron) (window as any).electronAPI.resetZoom();
        setZoomLevel(100);
    };

    // Listen for Ctrl + Scroll to update zoom (preventing double native browser zoom)
    useEffect(() => {
        const handleWheel = (e: WheelEvent) => {
            if (e.ctrlKey) {
                e.preventDefault(); // Stop native browser zoom so our custom zoom takes over cleanly
                if (e.deltaY > 0) {
                    handleZoomOut();
                } else {
                    handleZoomIn();
                }
            }
        };

        window.addEventListener("wheel", handleWheel, { passive: false });
        return () => window.removeEventListener("wheel", handleWheel);
    }, [isElectron]); // Added dependency

    useEffect(() => {
        if (!Array.isArray(services)) return;

        services.forEach((service) => {
            const prevTime = previousTimestamps.current[service.id];
            const currTime = service.last_updated;

            if (
                currTime !== null &&
                prevTime !== currTime &&
                prevTime !== undefined
            ) {
                setFlashingServiceId(service.id);

                if (chimeRef.current) {
                    chimeRef.current.currentTime = 0;
                    chimeRef.current
                        .play()
                        .catch((e) =>
                            console.log(
                                "Audio blocked by browser auto-play policy",
                                e,
                            ),
                        );
                }

                if (service.current_ticket) {
                    setTimeout(() => {
                        announceTicket(
                            service.current_ticket,
                            service.service_name,
                            service.current_type === "Priority",
                        );
                    }, 1500);
                }

                setTimeout(() => {
                    setFlashingServiceId(null);
                }, 5000);
            }

            previousTimestamps.current[service.id] = currTime;
        });
    }, [services]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center text-3xl sm:text-4xl font-black text-slate-900 animate-pulse p-6 text-center">
                Loading Monitor...
            </div>
        );
    }

    const getGridClass = (count: number) => {
        if (count === 1) return "grid-cols-1 max-w-4xl mx-auto w-full";
        if (count === 2)
            return "grid-cols-1 md:grid-cols-2 max-w-7xl mx-auto w-full";
        if (count === 3)
            return "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 w-full";
        return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 w-full";
    };

    const gridCols = getGridClass(services.length);

    const logoUrl = settings?.logo_path
        ? `/storage/${settings.logo_path}`
        : "/images/RHULogo.png";

    return (
        <div className="min-h-screen bg-slate-100 text-slate-900 relative overflow-hidden">
            <Head title="Queue Monitor" />

            {/* DISCREET FLOATING ZOOM CONTROLS (Placed outside the zoomed container so they stay normal size) */}
            <div className="fixed bottom-4 right-4 z-50 flex bg-white/60 backdrop-blur-md rounded-xl p-1 border border-slate-300 shadow-lg opacity-20 hover:opacity-100 transition-opacity duration-300">
                <button
                    onClick={handleZoomOut}
                    className="px-3 py-2 text-slate-700 hover:bg-white hover:text-emerald-700 rounded-lg transition-colors flex items-center justify-center shadow-sm hover:shadow"
                    title="Zoom Out TV Monitor"
                >
                    <Icon icon="solar:minus-circle-bold" width="22" />
                </button>
                <button
                    onClick={handleZoomReset}
                    className="px-3 py-2 text-sm font-black text-slate-700 hover:bg-white hover:text-emerald-700 rounded-lg transition-colors flex items-center justify-center shadow-sm hover:shadow mx-1 w-14"
                    title="Reset Zoom"
                >
                    {zoomLevel}%
                </button>
                <button
                    onClick={handleZoomIn}
                    className="px-3 py-2 text-slate-700 hover:bg-white hover:text-emerald-700 rounded-lg transition-colors flex items-center justify-center shadow-sm hover:shadow"
                    title="Zoom In TV Monitor"
                >
                    <Icon icon="solar:add-circle-bold" width="22" />
                </button>
            </div>

            {/* ZOOMABLE CONTAINER: Web Fallback uses CSS zoom if Electron is not detected */}
            <div
                className="flex-1 flex flex-col p-4 sm:p-6 pb-12 min-h-screen"
                style={
                    !isElectron
                        ? ({ zoom: `${zoomLevel}%` } as React.CSSProperties)
                        : {}
                }
            >
                <header className="bg-white border border-slate-200 rounded-2xl shadow-sm px-6 py-4 sm:px-8 sm:py-5 mb-6 z-10">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4 md:gap-6">
                        <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-5 text-center sm:text-left">
                            <img
                                src={logoUrl}
                                alt="Logo"
                                className="h-14 sm:h-16 w-auto object-contain"
                            />
                            <div>
                                <h1 className="text-2xl sm:text-3xl font-black tracking-wide text-slate-950 uppercase leading-tight">
                                    {settings?.kiosk_title || "Gerona RHU"}
                                </h1>
                                <p className="text-base sm:text-lg font-bold uppercase tracking-wider text-emerald-700 mt-0.5">
                                    {settings?.monitor_title || "Now Serving"}
                                </p>
                            </div>
                        </div>

                        <div className="text-center md:text-right w-full md:w-auto border-t md:border-t-0 pt-4 md:pt-0 border-slate-100">
                            <div className="text-3xl sm:text-4xl font-black tabular-nums text-slate-950 leading-none">
                                {currentTime.toLocaleTimeString("en-US", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                    timeZone: "Asia/Manila",
                                })}
                            </div>
                            <div className="text-sm sm:text-base lg:text-lg font-bold uppercase tracking-wide text-slate-500 mt-1">
                                {currentTime.toLocaleDateString("en-US", {
                                    weekday: "long",
                                    month: "short",
                                    day: "numeric",
                                    timeZone: "Asia/Manila",
                                })}
                            </div>
                        </div>
                    </div>
                </header>

                <div
                    className={`flex-1 grid ${gridCols} gap-4 sm:gap-6 z-10 items-stretch`}
                >
                    {services.map((service) => {
                        const isFlashing = flashingServiceId === service.id;

                        const priorityTickets =
                            service.next_tickets?.filter(
                                (t: any) => t.type === "Priority",
                            ) || [];
                        const regularTickets =
                            service.next_tickets?.filter(
                                (t: any) => t.type !== "Priority",
                            ) || [];

                        return (
                            <div
                                key={service.id}
                                className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full"
                            >
                                <div
                                    className={`flex-1 px-4 sm:px-6 md:px-8 py-6 sm:py-8 flex flex-col items-center justify-center transition-colors duration-500 ${
                                        isFlashing ? "bg-amber-100" : "bg-white"
                                    }`}
                                >
                                    <div
                                        className={`mb-4 sm:mb-5 flex items-center justify-center rounded-full shadow-sm transition-all duration-300 ${
                                            isFlashing
                                                ? "bg-transparent p-0"
                                                : `${service.color_theme} p-4 sm:p-5 text-white`
                                        }`}
                                    >
                                        {isFlashing && bellAnimation ? (
                                            <Lottie
                                                animationData={bellAnimation}
                                                loop={true}
                                                className="w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 lg:w-48 lg:h-48 drop-shadow-xl"
                                            />
                                        ) : (
                                            <Icon
                                                icon={service.icon_string}
                                                className="w-10 h-10 sm:w-14 sm:h-14 lg:w-16 lg:h-16"
                                            />
                                        )}
                                    </div>

                                    <h2 className="text-[clamp(1.5rem,3vw,2.25rem)] font-black uppercase tracking-wide text-slate-900 text-center leading-tight break-words px-2 w-full">
                                        {service.service_name}
                                    </h2>

                                    <p className="text-[clamp(0.875rem,1.5vw,1.125rem)] font-bold uppercase tracking-wide text-slate-500 mt-1 sm:mt-2 text-center">
                                        {settings?.monitor_subtitle ||
                                            "Proceed to desk"}
                                    </p>

                                    <div
                                        className={`mt-4 sm:mt-6 text-[clamp(4rem,10vw,9rem)] leading-none font-black tabular-nums tracking-tight transition-transform duration-300 flex flex-col items-center ${
                                            isFlashing
                                                ? "text-amber-600 scale-110"
                                                : "text-slate-950"
                                        }`}
                                    >
                                        {service.current_type ===
                                            "Priority" && (
                                            <div className="text-[clamp(1rem,2vw,1.5rem)] text-red-600 font-bold uppercase tracking-widest mb-[-10px] animate-pulse">
                                                Priority
                                            </div>
                                        )}
                                        {service.current_ticket || "-"}
                                    </div>
                                </div>

                                <div className="border-t border-slate-200 px-4 sm:px-6 py-4 sm:py-5 bg-slate-50 mt-auto">
                                    <h3 className="text-center text-xs sm:text-sm md:text-base font-black uppercase tracking-widest text-slate-500 mb-3 sm:mb-4">
                                        {settings?.monitor_waiting_title ||
                                            "Next in Line"}
                                    </h3>

                                    {priorityTickets.length > 0 ||
                                    regularTickets.length > 0 ? (
                                        <div className="flex flex-col gap-3">
                                            {priorityTickets.length > 0 && (
                                                <div className="flex flex-col items-center">
                                                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-red-600 mb-1.5">
                                                        Priority Queue
                                                    </span>
                                                    <div className="flex flex-wrap justify-center gap-2">
                                                        {priorityTickets
                                                            .slice(0, 3)
                                                            .map(
                                                                (
                                                                    ticket: any,
                                                                    i: number,
                                                                ) => (
                                                                    <div
                                                                        key={`p-${i}`}
                                                                        className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg bg-red-50 border border-red-300 text-lg sm:text-xl font-black tabular-nums text-red-800 shadow-sm"
                                                                    >
                                                                        {
                                                                            ticket.number
                                                                        }
                                                                    </div>
                                                                ),
                                                            )}
                                                    </div>
                                                </div>
                                            )}

                                            {regularTickets.length > 0 && (
                                                <div className="flex flex-col items-center mt-1">
                                                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-slate-400 mb-1.5">
                                                        Regular Queue
                                                    </span>
                                                    <div className="flex flex-wrap justify-center gap-2">
                                                        {regularTickets
                                                            .slice(0, 4)
                                                            .map(
                                                                (
                                                                    ticket: any,
                                                                    i: number,
                                                                ) => (
                                                                    <div
                                                                        key={`r-${i}`}
                                                                        className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg bg-white border border-slate-300 text-lg sm:text-xl font-black tabular-nums text-slate-700 shadow-sm"
                                                                    >
                                                                        {
                                                                            ticket.number
                                                                        }
                                                                    </div>
                                                                ),
                                                            )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="text-center text-base sm:text-lg lg:text-xl font-bold uppercase text-slate-400 py-1 sm:py-2">
                                            No one waiting
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="absolute bottom-1 left-0 w-full text-center text-slate-300 font-black tracking-widest text-xs sm:text-sm select-none pointer-events-none z-0">
                    ⊂⁠(⁠≽^•⩊•^≼⁠)⁠つ
                </div>
            </div>
        </div>
    );
}
