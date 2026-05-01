import React, { useEffect, useRef, useState } from "react";
import { Head } from "@inertiajs/react";
import { Icon } from "@iconify/react";
import { useMonitorStore } from "@/store/useMonitorStore";

export default function Monitor() {
    // FIX 1: Default services to an empty array to prevent .length crashes
    const {
        services = [],
        settings,
        isLoading,
        fetchMonitorData,
    } = useMonitorStore();

    const [flashingServiceId, setFlashingServiceId] = useState<number | null>(
        null,
    );

    const previousTimestamps = useRef<Record<number, number | null>>({});
    const chimeRef = useRef<HTMLAudioElement | null>(null);

    useEffect(() => {
        chimeRef.current = new Audio("/audio/chime.mp3");
        fetchMonitorData();

        const interval = setInterval(() => {
            fetchMonitorData();
        }, 3000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        // We also add a safe check here just in case services isn't an array yet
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
                        .catch((e) => console.log("Audio play blocked", e));
                }

                setTimeout(() => setFlashingServiceId(null), 5000);
            }

            previousTimestamps.current[service.id] = currTime;
        });
    }, [services]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-800 text-3xl font-black animate-pulse">
                Loading Monitor...
            </div>
        );
    }

    // Now this is completely safe!
    const gridCols =
        services.length === 1
            ? "grid-cols-1"
            : services.length === 2
              ? "grid-cols-2"
              : "grid-cols-3";

    // Fallback logo if none is uploaded
    const logoUrl = settings?.logo_path
        ? `/storage/${settings.logo_path}`
        : "/images/RHULogo.png";

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 p-6 flex flex-col overflow-hidden">
            <Head title="Queue Monitor" />

            {/* Header - Light Theme */}
            <header className="flex justify-between items-center py-4 px-8 bg-white rounded-2xl shadow-sm border border-slate-200 mb-8">
                <div className="flex items-center gap-6">
                    <img
                        src={logoUrl}
                        alt="Logo"
                        className="h-20 w-auto object-contain"
                    />
                    <div>
                        <h1 className="text-4xl font-black tracking-widest uppercase text-slate-900">
                            {settings?.kiosk_title || "Gerona RHU"}
                        </h1>
                        <p className="text-2xl font-bold text-blue-700 tracking-widest uppercase mt-1">
                            {settings?.monitor_title || "Now Serving"}
                        </p>
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-4xl font-black tabular-nums tracking-widest text-slate-800">
                        {new Date().toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                        })}
                    </div>
                    <div className="text-xl font-bold text-slate-500 uppercase mt-1">
                        {new Date().toLocaleDateString("en-US", {
                            weekday: "long",
                            month: "short",
                            day: "numeric",
                        })}
                    </div>
                </div>
            </header>

            {/* Dynamic Grid */}
            <div className={`flex-1 grid ${gridCols} gap-8`}>
                {services.map((service) => {
                    const isFlashing = flashingServiceId === service.id;

                    return (
                        <div
                            key={service.id}
                            className="flex flex-col h-full gap-6"
                        >
                            {/* CURRENT TICKET BLOCK - Light Theme */}
                            <div
                                className={`
                                flex-1 rounded-3xl p-8 flex flex-col items-center justify-center border-4 transition-all duration-300
                                ${isFlashing ? "border-amber-400 bg-amber-50 scale-[1.02] shadow-[0_0_50px_rgba(251,191,36,0.5)]" : "border-slate-200 bg-white shadow-xl"}
                            `}
                            >
                                <div
                                    className={`p-6 rounded-full mb-6 ${service.color_theme} text-white shadow-md`}
                                >
                                    <Icon
                                        icon={service.icon_string}
                                        width="80"
                                    />
                                </div>
                                <h2 className="text-4xl font-black uppercase tracking-widest mb-2 text-center leading-tight text-slate-800">
                                    {service.service_name}
                                </h2>
                                <p className="text-2xl font-bold text-slate-500 uppercase tracking-widest mb-8">
                                    {settings?.monitor_subtitle ||
                                        "Proceed to desk"}
                                </p>

                                <div
                                    className={`
                                    text-[9rem] leading-none font-black tabular-nums tracking-tighter
                                    ${isFlashing ? "text-amber-500 animate-pulse" : "text-slate-900"}
                                `}
                                >
                                    {service.current_ticket}
                                </div>
                            </div>

                            {/* WAITING LIST BLOCK - Light Theme */}
                            <div className="bg-white rounded-3xl p-8 border-2 border-slate-200 shadow-md">
                                <h3 className="text-2xl font-black text-slate-400 uppercase tracking-widest mb-6 border-b-2 border-slate-100 pb-4">
                                    {settings?.monitor_waiting_title ||
                                        "Next in line"}
                                </h3>
                                <div className="flex flex-wrap gap-4">
                                    {service.next_tickets &&
                                    service.next_tickets.length > 0 ? (
                                        service.next_tickets.map(
                                            (ticket, i) => (
                                                <div
                                                    key={i}
                                                    className="bg-slate-100 border border-slate-300 px-6 py-4 rounded-xl text-4xl font-black tabular-nums text-slate-700 shadow-sm"
                                                >
                                                    {ticket}
                                                </div>
                                            ),
                                        )
                                    ) : (
                                        <div className="text-2xl font-bold text-slate-400 uppercase py-4">
                                            No one waiting
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
