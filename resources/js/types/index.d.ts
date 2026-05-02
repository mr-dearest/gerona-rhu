// resources/js/types/index.ts

export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at?: string;

    // ✅ REQUIRED FIX
    role: "admin" | "staff" | string;
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User;
    };
};

export interface ServiceSetting {
    id: number;
    name: string;
    letter_prefix: string;
    icon_string: string;
    color_theme: string;
    is_active: boolean;
    created_at?: string;
    updated_at?: string;
}

export interface SystemSetting {
    id: number;
    kiosk_title: string;
    kiosk_subtitle: string;
    monitor_title: string;
    monitor_subtitle: string;
    monitor_waiting_title: string;
    logo_path: string | null;

    // optional but safe
    show_logo?: boolean;
}
