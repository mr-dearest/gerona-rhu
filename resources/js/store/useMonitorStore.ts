import { create } from "zustand";
import axios from "axios";
import { SystemSetting } from "@/types";

// Update the interface to match the new backend data structure
export interface MonitorServiceData {
    id: number;
    service_name: string;
    color_theme: string;
    icon_string: string;
    current_ticket: string;
    current_type: "Priority" | "Regular" | null; // <-- ADDED THIS
    last_updated: number | null;
    next_tickets: { number: string; type: "Priority" | "Regular" }[]; // <-- UPDATED THIS to be an object instead of a string
}

interface MonitorStore {
    services: MonitorServiceData[];
    settings: SystemSetting | null;
    isLoading: boolean;
    fetchMonitorData: () => Promise<void>;
}

export const useMonitorStore = create<MonitorStore>((set) => ({
    services: [],
    settings: null,
    isLoading: true,

    fetchMonitorData: async () => {
        try {
            const urlParams = new URLSearchParams(window.location.search);
            const dept = urlParams.get("dept");

            const endpoint = dept
                ? `/api/queue/monitor?dept=${encodeURIComponent(dept)}`
                : "/api/queue/monitor";

            const response = await axios.get(endpoint);
            set({
                services: response.data.queues,
                settings: response.data.settings,
                isLoading: false,
            });
        } catch (error) {
            console.error("Failed to fetch monitor data", error);
            set({ isLoading: false });
        }
    },
}));
