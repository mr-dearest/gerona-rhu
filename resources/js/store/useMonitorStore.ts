import { create } from "zustand";
import axios from "axios";
import { SystemSetting } from "@/types";

export interface MonitorServiceData {
    id: number;
    service_name: string;
    color_theme: string;
    icon_string: string;
    current_ticket: string;
    last_updated: number | null;
    next_tickets: string[];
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
            // Grab the ?dept= parameter from the URL
            const urlParams = new URLSearchParams(window.location.search);
            const dept = urlParams.get("dept");

            // Append it to the API call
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
