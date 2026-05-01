import React from "react";
import { Icon } from "@iconify/react";

// 1. Pre-defined High-Contrast RHU Colors
const THEME_COLORS = [
    { name: "Navy", class: "bg-blue-900" },
    { name: "Emerald", class: "bg-emerald-900" },
    { name: "Indigo", class: "bg-indigo-900" },
    { name: "Crimson", class: "bg-rose-900" },
    { name: "Teal", class: "bg-teal-900" },
    { name: "Purple", class: "bg-purple-900" },
    { name: "Rust", class: "bg-red-900" },
    { name: "Slate", class: "bg-slate-900" },
];

// 2. Pre-defined Medical/RHU Icons (using Solar icons for consistency)
const SERVICE_ICONS = [
    { name: "General/Health", icon: "solar:health-bold-duotone" },
    { name: "Consultation", icon: "solar:stethoscope-bold-duotone" },
    { name: "Laboratory", icon: "solar:test-tube-bold-duotone" },
    { name: "X-Ray/Radiology", icon: "solar:bone-bold-duotone" },
    { name: "Pharmacy", icon: "solar:pills-3-bold-duotone" },
    { name: "Vitals/ECG", icon: "solar:heart-pulse-2-bold-duotone" },
    { name: "Vaccination", icon: "solar:syringe-bold-duotone" },
    { name: "Dental", icon: "solar:tooth-bold-duotone" },
    { name: "Maternity", icon: "solar:user-rounded-bold-duotone" },
    { name: "Pediatrics", icon: "solar:users-group-two-rounded-bold-duotone" },
    { name: "Sanitation", icon: "solar:bacteria-bold-duotone" },
    { name: "Records", icon: "solar:folder-with-files-bold-duotone" },
];

interface PickerProps {
    selectedColor: string;
    onColorChange: (colorClass: string) => void;
    selectedIcon: string;
    onIconChange: (iconString: string) => void;
}

export default function ServiceAppearancePicker({
    selectedColor,
    onColorChange,
    selectedIcon,
    onIconChange,
}: PickerProps) {
    return (
        <div className="space-y-8">
            {/* Color Picker Section */}
            <div>
                <label className="block text-sm font-bold text-slate-900 uppercase tracking-widest mb-3">
                    1. Select Service Color
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-4">
                    {THEME_COLORS.map((color) => {
                        const isSelected = selectedColor === color.class;
                        return (
                            <button
                                key={color.class}
                                type="button"
                                onClick={() => onColorChange(color.class)}
                                className={`
                                    relative h-12 w-full rounded-lg transition-all duration-200
                                    ${color.class}
                                    ${
                                        isSelected
                                            ? "ring-4 ring-offset-2 ring-blue-600 scale-105 shadow-md"
                                            : "hover:scale-105 hover:shadow-md border-2 border-transparent"
                                    }
                                `}
                                aria-label={`Select ${color.name} color`}
                                title={color.name}
                            >
                                {isSelected && (
                                    <div className="absolute inset-0 flex items-center justify-center text-white">
                                        <Icon
                                            icon="solar:check-circle-bold"
                                            width="24"
                                        />
                                    </div>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Icon Picker Section */}
            <div>
                <label className="block text-sm font-bold text-slate-900 uppercase tracking-widest mb-3">
                    2. Select Service Icon
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
                    {SERVICE_ICONS.map((item) => {
                        const isSelected = selectedIcon === item.icon;
                        return (
                            <button
                                key={item.icon}
                                type="button"
                                onClick={() => onIconChange(item.icon)}
                                className={`
                                    flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all duration-200
                                    ${
                                        isSelected
                                            ? "border-blue-700 bg-blue-50 text-blue-900 shadow-inner"
                                            : "border-slate-200 bg-white text-slate-500 hover:border-blue-400 hover:bg-slate-50 hover:text-slate-800"
                                    }
                                `}
                                title={item.name}
                            >
                                <Icon
                                    icon={item.icon}
                                    width="36"
                                    className={`mb-2 ${isSelected ? selectedColor.replace("bg-", "text-") : ""}`}
                                />
                                <span className="text-[10px] font-bold uppercase tracking-wider text-center leading-tight">
                                    {item.name}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Live Preview */}
            <div className="pt-6 border-t-2 border-slate-100">
                <label className="block text-sm font-bold text-slate-900 uppercase tracking-widest mb-3">
                    Live Preview (Kiosk Button)
                </label>
                <div
                    className={`p-6 rounded-2xl ${selectedColor} text-white shadow-lg flex items-center gap-4 max-w-sm`}
                >
                    <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                        <Icon icon={selectedIcon} width="42" />
                    </div>
                    <div>
                        <div className="text-2xl font-black uppercase tracking-wide">
                            Service Name
                        </div>
                        <div className="text-sm font-medium text-white/80">
                            Tap to get queue number
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
