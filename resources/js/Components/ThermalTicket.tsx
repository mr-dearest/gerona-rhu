import React from "react";

interface TicketProps {
    rhuName?: string;
    serviceName: string;
    queueNumber: string;
    date: string;
    time: string;
}

export default function ThermalTicket({
    rhuName = "GERONA RURAL HEALTH UNIT",
    serviceName,
    queueNumber,
    date,
    time,
}: TicketProps) {
    return (
        <div className="w-[80mm] bg-white text-black font-sans p-4 mx-auto print:m-0 print:p-2 print:w-[80mm]">
            {/* Strictly 80mm width. Print modifiers ensure it renders perfectly on the hardware */}

            {/* Header Area */}
            <div className="text-center border-b-[3px] border-black pb-4 mb-4">
                {/* Optional: Place an <img> tag here for the RHU Logo in pure black/white */}
                <h1 className="text-xl font-black uppercase tracking-tighter leading-tight">
                    {rhuName}
                </h1>
                <p className="text-base font-bold uppercase mt-2 tracking-widest">
                    {serviceName}
                </p>
            </div>

            {/* Main Queue Number Area */}
            <div className="text-center my-8">
                <p className="text-sm font-bold uppercase tracking-widest">
                    Your Number
                </p>
                <h2 className="text-[5rem] leading-none font-black tabular-nums my-4">
                    {queueNumber}
                </h2>
            </div>

            {/* Footer Area */}
            <div className="text-center text-xs font-bold border-t-[3px] border-black pt-4 mt-4">
                <div className="flex justify-between px-2 mb-2">
                    <span>{date}</span>
                    <span>{time}</span>
                </div>
                <p className="mt-4 text-sm uppercase">
                    Please wait for your
                    <br />
                    number to be called.
                </p>
            </div>

            {/* Cut Outline */}
            <div className="mt-12 border-t-[2px] border-dashed border-black relative">
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-white px-2 text-[10px] font-bold uppercase tracking-widest">
                    ✂ Cut Here ✂
                </span>
            </div>
        </div>
    );
}
