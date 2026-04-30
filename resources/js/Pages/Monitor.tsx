import { Head } from "@inertiajs/react";
import { Icon } from "@iconify/react";
import Lottie from "lottie-react";
import { useState, useEffect } from "react";
// import bellAnimation from '../../../public/animations/bell.json';

export default function Monitor() {
    // 💡 FUTURE-PROOFING: These settings will soon come from your Admin Database!
    const [settings, setSettings] = useState({
        lab: {
            title: "Laboratory",
            icon: "solar:test-tube-bold-duotone",
            statusText: "Now Processing",
            footerMsg: "Please proceed to the Laboratory Counter",
            colorText: "text-blue-600",
            colorBg: "bg-blue-50",
            colorBorder: "border-blue-200",
        },
        xray: {
            title: "X-Ray Unit",
            icon: "solar:bone-bold-duotone",
            statusText: "Now Processing",
            footerMsg: "Please proceed to the X-Ray Room",
            colorText: "text-emerald-600",
            colorBg: "bg-emerald-50",
            colorBorder: "border-emerald-200",
        },
    });

    // Real data states
    const [labQueue, setLabQueue] = useState({ current: "---", next: "---" });
    const [xrayQueue, setXrayQueue] = useState({ current: "---", next: "---" });
    const [isAnimating, setIsAnimating] = useState(false);

    // Fetch logic
    const fetchQueueData = async () => {
        try {
            const response = await fetch("/api/queue/monitor");
            if (response.ok) {
                const data = await response.json();

                // Optional: You can trigger the Lottie animation here if the current ticket changes
                // if (data.lab.current !== labQueue.current || data.xray.current !== xrayQueue.current) {
                //     setIsAnimating(true);
                //     setTimeout(() => setIsAnimating(false), 3000); // Stop after 3s
                // }

                setLabQueue(data.lab);
                setXrayQueue(data.xray);
            }
        } catch (err) {
            console.error("Failed to fetch queue data:", err);
        }
    };

    // Polling setup
    useEffect(() => {
        fetchQueueData(); // Initial fetch
        const intervalId = setInterval(fetchQueueData, 3000); // Poll every 3 seconds
        return () => clearInterval(intervalId); // Cleanup on unmount
    }, []);

    return (
        <div className="h-screen w-screen bg-slate-100 flex overflow-hidden font-sans">
            <Head title="Queue Monitor" />

            {/* LABORATORY SECTION */}
            <div className="flex-1 flex flex-col relative bg-white border-r-2 border-slate-200 shadow-[10px_0_15px_-3px_rgba(0,0,0,0.05)] z-10">
                {/* Header */}
                <div
                    className={`p-8 flex items-center justify-center gap-4 ${settings.lab.colorBg} border-b ${settings.lab.colorBorder}`}
                >
                    <Icon
                        icon={settings.lab.icon}
                        className={`w-14 h-14 ${settings.lab.colorText}`}
                    />
                    <h2
                        className={`text-4xl font-extrabold ${settings.lab.colorText} uppercase tracking-wider`}
                    >
                        {settings.lab.title}
                    </h2>
                </div>

                {/* Main Display */}
                <div className="flex-1 flex flex-col items-center justify-center p-8">
                    <span className="text-slate-400 text-3xl font-bold uppercase tracking-widest mb-2">
                        {settings.lab.statusText}
                    </span>
                    <h1 className="text-[14rem] font-black text-slate-800 leading-none tracking-tighter drop-shadow-sm">
                        {labQueue.current}
                    </h1>

                    {/* Next in Line */}
                    <div className="mt-8 px-8 py-4 bg-slate-50 rounded-2xl border border-slate-100 shadow-inner flex items-center gap-4">
                        <span className="text-slate-500 text-2xl font-medium">
                            Next in line:
                        </span>
                        <span className="text-slate-800 text-4xl font-bold">
                            {labQueue.next}
                        </span>
                    </div>
                </div>

                {/* Footer Message */}
                <div className="p-6 bg-slate-800 text-center">
                    <p className="text-white text-2xl font-medium tracking-wide">
                        {settings.lab.footerMsg}
                    </p>
                </div>
            </div>

            {/* X-RAY SECTION */}
            <div className="flex-1 flex flex-col relative bg-white">
                {/* Header */}
                <div
                    className={`p-8 flex items-center justify-center gap-4 ${settings.xray.colorBg} border-b ${settings.xray.colorBorder}`}
                >
                    <Icon
                        icon={settings.xray.icon}
                        className={`w-14 h-14 ${settings.xray.colorText}`}
                    />
                    <h2
                        className={`text-4xl font-extrabold ${settings.xray.colorText} uppercase tracking-wider`}
                    >
                        {settings.xray.title}
                    </h2>
                </div>

                {/* Main Display */}
                <div className="flex-1 flex flex-col items-center justify-center p-8">
                    <span className="text-slate-400 text-3xl font-bold uppercase tracking-widest mb-2">
                        {settings.xray.statusText}
                    </span>
                    <h1 className="text-[14rem] font-black text-slate-800 leading-none tracking-tighter drop-shadow-sm">
                        {xrayQueue.current}
                    </h1>

                    {/* Next in Line */}
                    <div className="mt-8 px-8 py-4 bg-slate-50 rounded-2xl border border-slate-100 shadow-inner flex items-center gap-4">
                        <span className="text-slate-500 text-2xl font-medium">
                            Next in line:
                        </span>
                        <span className="text-slate-800 text-4xl font-bold">
                            {xrayQueue.next}
                        </span>
                    </div>
                </div>

                {/* Footer Message */}
                <div className="p-6 bg-slate-800 text-center">
                    <p className="text-white text-2xl font-medium tracking-wide">
                        {settings.xray.footerMsg}
                    </p>
                </div>
            </div>

            {/* Lottie Overlay */}
            {isAnimating && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-50 bg-white/50 backdrop-blur-sm transition-all duration-300">
                    {/* Lottie animation will go here */}
                </div>
            )}
        </div>
    );
}
