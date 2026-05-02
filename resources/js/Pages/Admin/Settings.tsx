import React, { useState, useEffect } from "react";
import { Head, useForm } from "@inertiajs/react";
import { ServiceSetting, SystemSetting, PageProps } from "@/types";
import ServiceAppearancePicker from "@/Components/ServiceAppearancePicker";
import PortalModal from "@/Components/PortalModal";
import { Icon } from "@iconify/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Switch } from "@headlessui/react";

interface Props extends PageProps {
    services: ServiceSetting[];
    system_settings?: SystemSetting;
}

// Reusable Toggle Switch Component with correct typing
interface ToggleSwitchProps {
    label: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}

const ToggleSwitch = ({ label, checked, onChange }: ToggleSwitchProps) => (
    <Switch.Group as="div" className="flex items-center justify-between">
        <Switch.Label className="mr-3 text-sm font-medium text-slate-700">
            {label}
        </Switch.Label>
        <Switch
            checked={checked}
            onChange={onChange}
            className={`${checked ? "bg-blue-600" : "bg-slate-200"} relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2`}
        >
            <span
                aria-hidden="true"
                className={`${checked ? "translate-x-5" : "translate-x-0"} pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
            />
        </Switch>
    </Switch.Group>
);

export default function Settings({ services = [], system_settings }: Props) {
    const [activeServiceId, setActiveServiceId] = useState<number>(
        services[0]?.id || 0,
    );
    const [showUnsavedModal, setShowUnsavedModal] = useState(false);
    const [pendingServiceId, setPendingServiceId] = useState<number | null>(
        null,
    );
    const [logoPreview, setLogoPreview] = useState<string | null>(null);

    // --- SERVICE FORM ---
    const { data, setData, put, processing, isDirty, reset } = useForm({
        name: "",
        icon_string: "",
        color_theme: "",
        is_active: true,
    });

    // --- GLOBAL SYSTEM FORM ---
    const systemForm = useForm({
        kiosk_title: system_settings?.kiosk_title || "Gerona Rural Health Unit",
        kiosk_subtitle:
            system_settings?.kiosk_subtitle || "Please select your service",
        monitor_title: system_settings?.monitor_title || "Now Serving",
        monitor_subtitle:
            system_settings?.monitor_subtitle || "Proceed to desk",
        monitor_waiting_title:
            system_settings?.monitor_waiting_title || "Next in line",
        show_logo: system_settings?.show_logo ?? true,
        remove_logo: false,
        logo: null as File | null,
    });

    // Handle initial load and resets for the logo preview
    useEffect(() => {
        const timestamp = new Date().getTime();
        if (system_settings?.logo_path && !systemForm.data.remove_logo) {
            setLogoPreview(
                `/storage/${system_settings.logo_path}?t=${timestamp}`,
            );
        } else if (!systemForm.data.logo) {
            setLogoPreview(`/images/RHULogo.png?t=${timestamp}`);
        }
    }, [system_settings, systemForm.data.remove_logo]);

    // Handle Service tab switching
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

    const handleTabClick = (id: number) => {
        if (isDirty) {
            setPendingServiceId(id);
            setShowUnsavedModal(true);
        } else {
            setActiveServiceId(id);
        }
    };

    const confirmDiscard = () => {
        setShowUnsavedModal(false);
        reset();
        if (pendingServiceId) setActiveServiceId(pendingServiceId);
        setPendingServiceId(null);
    };

    const submitService = (e: React.FormEvent) => {
        e.preventDefault();
        put(route("admin.settings.update", activeServiceId), {
            preserveScroll: true,
            onSuccess: () => alert("Service settings saved successfully!"),
        });
    };

    const submitSystemSettings = (e: React.FormEvent) => {
        e.preventDefault();
        systemForm.post(route("admin.system_settings.update"), {
            preserveScroll: true,
            onSuccess: () => {
                alert("Global settings updated successfully!");
                systemForm.reset("logo", "remove_logo");
            },
        });
    };

    // --- LOGO HANDLERS ---
    const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            systemForm.setData((prev: any) => ({
                ...prev,
                logo: file,
                remove_logo: false,
            }));
            setLogoPreview(URL.createObjectURL(file));
        }
        e.target.value = "";
    };

    const handleRemoveLogo = () => {
        systemForm.setData((prev: any) => ({
            ...prev,
            logo: null,
            remove_logo: true,
        }));
        setLogoPreview(`/images/RHULogo.png?t=${new Date().getTime()}`);
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="font-semibold text-xl text-slate-800 leading-tight">
                    System Settings
                </h2>
            }
        >
            <Head title="System Settings" />

            <div className="py-8 max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">
                {/* GLOBAL SYSTEM SETTINGS CARD */}
                <div className="bg-white p-6 shadow-sm sm:rounded-xl border border-slate-200">
                    <div className="mb-6 flex justify-between items-center">
                        <div>
                            <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">
                                Global Displays
                            </h1>
                            <p className="text-slate-500 font-medium text-sm">
                                Configure text and branding for the Kiosk and
                                Monitor.
                            </p>
                        </div>
                        <button
                            onClick={submitSystemSettings}
                            disabled={
                                !systemForm.isDirty || systemForm.processing
                            }
                            className="bg-slate-900 text-white px-6 py-2.5 rounded-lg font-bold uppercase tracking-wider hover:bg-slate-800 disabled:opacity-50 transition-colors flex items-center gap-2 text-sm"
                        >
                            <Icon icon="solar:cloud-upload-bold" width="18" />{" "}
                            Save Global
                        </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        {/* Logo Upload Section - Compacted */}
                        <div className="lg:col-span-4 space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                            <div className="flex justify-between items-center mb-2">
                                <h3 className="font-bold text-slate-800">
                                    RHU Logo
                                </h3>
                                <ToggleSwitch
                                    label=""
                                    checked={systemForm.data.show_logo}
                                    onChange={(val) =>
                                        systemForm.setData("show_logo", val)
                                    }
                                />
                            </div>

                            <div
                                className={`transition-opacity duration-300 ${systemForm.data.show_logo ? "opacity-100" : "opacity-50 grayscale"}`}
                            >
                                <div className="border-2 border-dashed border-slate-300 rounded-lg p-2 bg-white flex items-center justify-center h-28 relative group mb-3">
                                    {(!system_settings?.logo_path &&
                                        !systemForm.data.logo) ||
                                    systemForm.data.remove_logo ? (
                                        <span className="absolute top-1 right-1 bg-slate-200 text-slate-600 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase">
                                            Default
                                        </span>
                                    ) : null}
                                    {logoPreview ? (
                                        <img
                                            src={logoPreview}
                                            alt="Logo Preview"
                                            className="max-h-24 w-auto object-contain drop-shadow-sm"
                                        />
                                    ) : (
                                        <span className="text-slate-400 text-xs flex items-center gap-1">
                                            <Icon
                                                icon="solar:gallery-remove-bold-duotone"
                                                width="18"
                                            />{" "}
                                            No image
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="flex gap-2">
                                <label className="flex-1 cursor-pointer bg-white border border-slate-300 shadow-sm hover:bg-slate-50 text-slate-700 py-2 rounded-lg font-bold text-xs transition-all flex items-center justify-center gap-1">
                                    <Icon
                                        icon="solar:gallery-send-bold-duotone"
                                        width="16"
                                        className="text-blue-600"
                                    />{" "}
                                    Upload
                                    <input
                                        type="file"
                                        className="hidden"
                                        accept="image/*"
                                        onChange={handleLogoChange}
                                    />
                                </label>
                                {((system_settings?.logo_path &&
                                    !systemForm.data.remove_logo) ||
                                    systemForm.data.logo) && (
                                    <button
                                        type="button"
                                        onClick={handleRemoveLogo}
                                        className="flex-1 text-red-600 bg-red-50 hover:bg-red-100 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 border border-red-100"
                                    >
                                        <Icon
                                            icon="solar:trash-bin-trash-bold"
                                            width="14"
                                        />{" "}
                                        Reset
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Text Settings Section - Compact Grid */}
                        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                            <div className="space-y-4">
                                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1">
                                    Kiosk Screen
                                </h3>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Main Title
                                    </label>
                                    <input
                                        type="text"
                                        value={systemForm.data.kiosk_title}
                                        onChange={(e) =>
                                            systemForm.setData(
                                                "kiosk_title",
                                                e.target.value,
                                            )
                                        }
                                        className="w-full text-sm font-bold p-2.5 border border-slate-300 rounded-lg focus:border-blue-900 focus:ring-0"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Subtitle
                                    </label>
                                    <input
                                        type="text"
                                        value={systemForm.data.kiosk_subtitle}
                                        onChange={(e) =>
                                            systemForm.setData(
                                                "kiosk_subtitle",
                                                e.target.value,
                                            )
                                        }
                                        className="w-full text-sm p-2.5 border border-slate-300 rounded-lg focus:border-blue-900 focus:ring-0"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1">
                                    TV Monitor Screen
                                </h3>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        "Now Serving" Title
                                    </label>
                                    <input
                                        type="text"
                                        value={systemForm.data.monitor_title}
                                        onChange={(e) =>
                                            systemForm.setData(
                                                "monitor_title",
                                                e.target.value,
                                            )
                                        }
                                        className="w-full text-sm font-bold p-2.5 border border-slate-300 rounded-lg focus:border-blue-900 focus:ring-0"
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">
                                            Desk Subtitle
                                        </label>
                                        <input
                                            type="text"
                                            value={
                                                systemForm.data.monitor_subtitle
                                            }
                                            onChange={(e) =>
                                                systemForm.setData(
                                                    "monitor_subtitle",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full text-sm p-2.5 border border-slate-300 rounded-lg focus:border-blue-900 focus:ring-0"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">
                                            Waiting Title
                                        </label>
                                        <input
                                            type="text"
                                            value={
                                                systemForm.data
                                                    .monitor_waiting_title
                                            }
                                            onChange={(e) =>
                                                systemForm.setData(
                                                    "monitor_waiting_title",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full text-sm p-2.5 border border-slate-300 rounded-lg focus:border-blue-900 focus:ring-0"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* SERVICE SETTINGS CARD */}
                <div className="bg-white p-6 shadow-sm sm:rounded-xl border border-slate-200">
                    <div className="mb-6 flex justify-between items-center">
                        <div>
                            <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">
                                Department Services
                            </h1>
                            <p className="text-slate-500 font-medium text-sm">
                                Manage active departments, colors, and icons.
                            </p>
                        </div>
                        <button
                            onClick={submitService}
                            disabled={!isDirty || processing}
                            className="bg-blue-900 text-white px-6 py-2.5 rounded-lg font-bold uppercase tracking-wider hover:bg-blue-800 disabled:opacity-50 transition-colors flex items-center gap-2 text-sm"
                        >
                            <Icon icon="solar:diskette-bold" width="18" /> Save
                            Service
                        </button>
                    </div>

                    <div className="flex flex-col md:flex-row gap-6">
                        {/* Compact Sidebar */}
                        <div className="w-full md:w-56 shrink-0 space-y-1.5">
                            {services.map((service) => (
                                <button
                                    key={service.id}
                                    onClick={() => handleTabClick(service.id)}
                                    className={`w-full text-left px-3 py-2.5 rounded-lg font-bold text-sm uppercase tracking-wide transition-all ${activeServiceId === service.id ? "bg-blue-50 text-blue-900 border border-blue-200" : "bg-white text-slate-600 hover:bg-slate-50 border border-transparent"}`}
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="truncate">
                                            {service.name}
                                        </span>
                                        {!service.is_active && (
                                            <span className="bg-red-100 text-red-800 text-[9px] px-1.5 py-0.5 rounded ml-2 shrink-0">
                                                Closed
                                            </span>
                                        )}
                                    </div>
                                </button>
                            ))}
                        </div>

                        <div className="flex-1 bg-slate-50 p-5 rounded-xl border border-slate-100">
                            <form
                                onSubmit={submitService}
                                className="space-y-6"
                            >
                                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                                    <div className="flex-1 w-full">
                                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">
                                            Display Name
                                        </label>
                                        <input
                                            type="text"
                                            value={data.name}
                                            onChange={(e) =>
                                                setData("name", e.target.value)
                                            }
                                            className="w-full text-lg font-bold p-2.5 border border-slate-300 rounded-lg focus:border-blue-900 focus:ring-0"
                                            required
                                        />
                                    </div>
                                    <div className="shrink-0 w-full sm:w-auto bg-white p-3 rounded-lg border border-slate-200">
                                        <ToggleSwitch
                                            label="Service is Open"
                                            checked={data.is_active}
                                            onChange={(val) =>
                                                setData("is_active", val)
                                            }
                                        />
                                    </div>
                                </div>

                                <div className="bg-white p-4 rounded-lg border border-slate-200">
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
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            <PortalModal
                isOpen={showUnsavedModal}
                onClose={() => setShowUnsavedModal(false)}
                title="Unsaved Changes"
                type="warning"
            >
                <div className="text-center py-2">
                    <Icon
                        icon="solar:danger-triangle-bold-duotone"
                        width="56"
                        className="mx-auto text-amber-500 mb-3"
                    />
                    <p className="text-base font-bold text-slate-800 mb-5">
                        You have unsaved changes. Discard them?
                    </p>
                    <div className="flex justify-center gap-3">
                        <button
                            onClick={() => setShowUnsavedModal(false)}
                            className="px-5 py-2.5 bg-slate-200 text-slate-800 font-bold rounded-lg text-sm hover:bg-slate-300"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={confirmDiscard}
                            className="px-5 py-2.5 bg-red-600 text-white font-bold rounded-lg text-sm hover:bg-red-700"
                        >
                            Discard
                        </button>
                    </div>
                </div>
            </PortalModal>
        </AuthenticatedLayout>
    );
}
