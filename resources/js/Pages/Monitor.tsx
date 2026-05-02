import React, { useEffect, useRef, useState } from "react";
import { Head } from "@inertiajs/react";
import { Icon } from "@iconify/react";
import { useMonitorStore } from "@/store/useMonitorStore";
// Fix for Vite ESM/CJS interop issues with lottie-react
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

    const previousTimestamps = useRef<Record<number, number | null>>({});
    const chimeRef = useRef<HTMLAudioElement | null>(null);

    // Fetch the bell.json animation on mount
    useEffect(() => {
        fetch("/animations/bell.json")
            .then((res) => res.json())
            .then((data) => setBellAnimation(data))
            .catch((err) =>
                console.error("Failed to load bell animation", err),
            );
    }, []);

    // Text-to-Speech Engine
    const announceTicket = (ticketNumber: string, departmentName: string) => {
        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();

            const spokenTicket = ticketNumber.split("").join(" ");

            const text = `Calling, ticket number, ${spokenTicket}, at the ${departmentName}`;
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

        const dataInterval = setInterval(() => {
            fetchMonitorData();
        }, 3000);

        const clockInterval = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);

        return () => {
            clearInterval(dataInterval);
            clearInterval(clockInterval);
        };
    }, []);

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
            <div className="min-h-screen bg-slate-100 flex items-center justify-center text-4xl font-black text-slate-900 animate-pulse">
                Loading Monitor...
            </div>
        );
    }

    const gridCols =
        services.length === 1
            ? "grid-cols-1"
            : services.length === 2
              ? "grid-cols-2"
              : "grid-cols-3";

    const logoUrl = settings?.logo_path
        ? `/storage/${settings.logo_path}`
        : "/images/RHULogo.png";

    return (
        <div className="min-h-screen bg-slate-100 text-slate-900 p-6 flex flex-col overflow-hidden">
            <Head title="Queue Monitor" />

            <header className="bg-white border border-slate-200 rounded-2xl shadow-sm px-8 py-5 mb-6">
                <div className="flex items-center justify-between gap-6">
                    <div className="flex items-center gap-5">
                        <img
                            src={logoUrl}
                            alt="Logo"
                            className="h-16 w-auto object-contain"
                        />
                        <div>
                            <h1 className="text-3xl font-black tracking-wide text-slate-950 uppercase">
                                {settings?.kiosk_title || "Gerona RHU"}
                            </h1>
                            <p className="text-lg font-bold uppercase tracking-wider text-emerald-700 mt-1">
                                {settings?.monitor_title || "Now Serving"}
                            </p>
                        </div>
                    </div>

                    <div className="text-right">
                        <div className="text-4xl font-black tabular-nums text-slate-950">
                            {currentTime.toLocaleTimeString("en-US", {
                                hour: "2-digit",
                                minute: "2-digit",
                                timeZone: "Asia/Manila",
                            })}
                        </div>
                        <div className="text-lg font-bold uppercase tracking-wide text-slate-500 mt-1">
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

            <div className={`flex-1 grid ${gridCols} gap-6`}>
                {services.map((service) => {
                    const isFlashing = flashingServiceId === service.id;

                    return (
                        <div
                            key={service.id}
                            className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col"
                        >
                            <div
                                className={`flex-1 px-8 py-8 flex flex-col items-center justify-center transition-colors duration-500 ${
                                    isFlashing ? "bg-amber-100" : "bg-white"
                                }`}
                            >
                                <div
                                    className={`mb-5 flex items-center justify-center rounded-full shadow-sm transition-all duration-300 ${
                                        isFlashing
                                            ? "bg-transparent p-0"
                                            : `${service.color_theme} p-5 text-white`
                                    }`}
                                >
                                    {/* INCREASING ANIMATION SIZE HERE */}
                                    {isFlashing && bellAnimation ? (
                                        <Lottie
                                            animationData={bellAnimation}
                                            loop={true}
                                            className="w-48 h-48 drop-shadow-xl"
                                        />
                                    ) : (
                                        <Icon
                                            icon={service.icon_string}
                                            width="64"
                                        />
                                    )}
                                </div>

                                <h2 className="text-3xl font-black uppercase tracking-wide text-slate-900 text-center leading-tight">
                                    {service.service_name}
                                </h2>

                                <p className="text-lg font-bold uppercase tracking-wide text-slate-500 mt-2">
                                    {settings?.monitor_subtitle ||
                                        "Proceed to desk"}
                                </p>

                                <div
                                    className={`mt-6 text-[8rem] lg:text-[9rem] leading-none font-black tabular-nums tracking-tight transition-transform duration-300 ${
                                        isFlashing
                                            ? "text-amber-600 scale-110"
                                            : "text-slate-950"
                                    }`}
                                >
                                    {service.current_ticket}
                                </div>
                            </div>

                            <div className="border-t border-slate-200 px-6 py-5 bg-slate-50">
                                <h3 className="text-center text-base font-black uppercase tracking-widest text-slate-500 mb-4">
                                    {settings?.monitor_waiting_title ||
                                        "Next in Line"}
                                </h3>

                                {service.next_tickets &&
                                service.next_tickets.length > 0 ? (
                                    <div className="flex flex-wrap justify-center gap-3">
                                        {service.next_tickets
                                            .slice(0, 4)
                                            .map((ticket, i) => (
                                                <div
                                                    key={i}
                                                    className="px-5 py-3 rounded-xl bg-white border border-slate-300 text-3xl font-black tabular-nums text-slate-800 shadow-sm"
                                                >
                                                    {ticket}
                                                </div>
                                            ))}
                                    </div>
                                ) : (
                                    <div className="text-center text-xl font-bold uppercase text-slate-400 py-2">
                                        No one waiting
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
