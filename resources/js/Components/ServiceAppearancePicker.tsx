import React from "react";
import { Icon } from "@iconify/react";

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
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-3">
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
                                    relative h-14 w-full rounded-xl transition-all duration-200
                                    ${color.class}
                                    ${
                                        isSelected
                                            ? "ring-4 ring-offset-2 ring-emerald-500 scale-105 shadow-lg"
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
                                            width="28"
                                            className="drop-shadow-md"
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
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-3">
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
                                            ? "border-emerald-600 bg-emerald-50 text-emerald-900 shadow-inner scale-105"
                                            : "border-slate-200 bg-white text-slate-500 hover:border-emerald-400 hover:bg-slate-50 hover:text-slate-800"
                                    }
                                `}
                                title={item.name}
                            >
                                <Icon
                                    icon={item.icon}
                                    width="40"
                                    className={`mb-2 ${isSelected ? selectedColor.replace("bg-", "text-") : ""}`}
                                />
                                <span className="text-[10px] font-black uppercase tracking-wider text-center leading-tight">
                                    {item.name}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
