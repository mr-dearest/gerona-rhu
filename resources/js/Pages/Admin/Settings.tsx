import React, { useState, useEffect } from "react";
import { Head, useForm, router } from "@inertiajs/react";
import { ServiceSetting } from "@/types";
import ServiceAppearancePicker from "@/Components/ServiceAppearancePicker";
import PortalModal from "@/Components/PortalModal";
import { Icon } from "@iconify/react";

interface Props {
    services: ServiceSetting[];
}

export default function Settings({ services }: Props) {
    // State to track which service we are currently editing
    const [activeServiceId, setActiveServiceId] = useState<number>(
        services[0]?.id || 0,
    );
    const [showUnsavedModal, setShowUnsavedModal] = useState(false);
    const [pendingServiceId, setPendingServiceId] = useState<number | null>(
        null,
    );

    // Inertia form helper
    const { data, setData, put, processing, isDirty, reset } = useForm({
        name: "",
        icon_string: "",
        color_theme: "",
        is_active: true,
    });

    // Load the selected service data into the form
    useEffect(() => {
        const service = services.find((s) => s.id === activeServiceId);
        if (service) {
            setData({
                name: service.name,
                icon_string: service.icon_string,
                color_theme: service.color_theme,
                is_active: service.is_active,
            });
        }
    }, [activeServiceId, services]);

    // Handle clicking a different service tab
    const handleTabClick = (id: number) => {
        if (isDirty) {
            setPendingServiceId(id);
            setShowUnsavedModal(true);
        } else {
            setActiveServiceId(id);
        }
    };

    // Confirm discarding unsaved changes
    const confirmDiscard = () => {
        setShowUnsavedModal(false);
        reset();
        if (pendingServiceId) setActiveServiceId(pendingServiceId);
        setPendingServiceId(null);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route("admin.settings.update", activeServiceId), {
            preserveScroll: true,
            onSuccess: () => {
                // In a real app, you might trigger a toast notification here
                alert("Settings saved successfully!");
            },
        });
    };

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-12">
            <Head title="Service Settings" />

            <div className="max-w-5xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">
                        Kiosk & Service Settings
                    </h1>
                    <p className="text-slate-600 font-medium mt-2">
                        Customize how services appear on the public Kiosk.
                    </p>
                </div>

                <div className="flex flex-col md:flex-row gap-8">
                    {/* LEFT SIDEBAR: Service Selector */}
                    <div className="w-full md:w-64 shrink-0 space-y-2">
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">
                            Select Service
                        </h3>
                        {services.map((service) => (
                            <button
                                key={service.id}
                                onClick={() => handleTabClick(service.id)}
                                className={`
                                    w-full text-left px-4 py-3 rounded-xl font-bold uppercase tracking-wide transition-all
                                    ${
                                        activeServiceId === service.id
                                            ? "bg-blue-900 text-white shadow-md"
                                            : "bg-white text-slate-600 hover:bg-slate-200 border-2 border-slate-200"
                                    }
                                `}
                            >
                                <div className="flex items-center justify-between">
                                    <span>{service.name}</span>
                                    {!service.is_active && (
                                        <span className="bg-red-100 text-red-800 text-[10px] px-2 py-1 rounded">
                                            Closed
                                        </span>
                                    )}
                                </div>
                            </button>
                        ))}
                    </div>

                    {/* RIGHT PANEL: Form */}
                    <div className="flex-1 bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
                        <form onSubmit={submit} className="space-y-8">
                            {/* Editable Service Name */}
                            <div>
                                <label className="block text-sm font-bold text-slate-900 uppercase tracking-widest mb-2">
                                    Display Name
                                </label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData("name", e.target.value)
                                    }
                                    className="w-full text-xl font-bold p-3 border-2 border-slate-300 rounded-xl focus:border-blue-900 focus:ring-0"
                                    required
                                />
                                <p className="text-sm text-slate-500 mt-1">
                                    This text appears on the Kiosk and printed
                                    tickets.
                                </p>
                            </div>

                            {/* Enable/Disable Toggle */}
                            <div className="p-5 rounded-xl border-2 border-slate-200 flex items-start sm:items-center justify-between gap-4 bg-slate-50">
                                <div>
                                    <h3 className="font-bold text-slate-900 uppercase tracking-wide">
                                        Enable this Service
                                    </h3>
                                    <p className="text-sm text-slate-600 mt-1">
                                        Turn this off if the department is
                                        closed today. It will hide the button
                                        from the Kiosk.
                                    </p>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                                    <input
                                        type="checkbox"
                                        className="sr-only peer"
                                        checked={data.is_active}
                                        onChange={(e) =>
                                            setData(
                                                "is_active",
                                                e.target.checked,
                                            )
                                        }
                                    />
                                    <div className="w-14 h-7 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-emerald-600"></div>
                                </label>
                            </div>

                            {/* The Visual Picker Component we built earlier */}
                            <ServiceAppearancePicker
                                selectedColor={data.color_theme}
                                onColorChange={(color) =>
                                    setData("color_theme", color)
                                }
                                selectedIcon={data.icon_string}
                                onIconChange={(icon) =>
                                    setData("icon_string", icon)
                                }
                            />

                            {/* Submit Button */}
                            <div className="pt-6 border-t-2 border-slate-100 flex justify-end">
                                <button
                                    type="submit"
                                    disabled={!isDirty || processing}
                                    className="bg-blue-900 text-white px-8 py-4 rounded-xl font-black uppercase tracking-widest hover:bg-blue-800 disabled:opacity-50 transition-colors flex items-center gap-2"
                                >
                                    <Icon
                                        icon="solar:diskette-bold"
                                        width="24"
                                    />
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

            {/* Unsaved Changes Modal */}
            <PortalModal
                isOpen={showUnsavedModal}
                onClose={() => setShowUnsavedModal(false)}
                title="Unsaved Changes"
                type="warning"
            >
                <div className="text-center py-4">
                    <Icon
                        icon="solar:danger-triangle-bold-duotone"
                        width="64"
                        className="mx-auto text-amber-500 mb-4"
                    />
                    <p className="text-lg font-bold text-slate-800 mb-6">
                        You have unsaved changes. Are you sure you want to
                        switch services and discard them?
                    </p>
                    <div className="flex justify-center gap-4">
                        <button
                            onClick={() => setShowUnsavedModal(false)}
                            className="px-6 py-3 bg-slate-200 text-slate-800 font-bold rounded-lg uppercase tracking-wide hover:bg-slate-300"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={confirmDiscard}
                            className="px-6 py-3 bg-red-700 text-white font-bold rounded-lg uppercase tracking-wide hover:bg-red-800"
                        >
                            Discard Changes
                        </button>
                    </div>
                </div>
            </PortalModal>
        </div>
    );
}
