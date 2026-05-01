import React, { useState, useEffect } from "react";
import { Head, useForm } from "@inertiajs/react";
import { ServiceSetting, SystemSetting, PageProps } from "@/types";
import ServiceAppearancePicker from "@/Components/ServiceAppearancePicker";
import PortalModal from "@/Components/PortalModal";
import { Icon } from "@iconify/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";

interface Props extends PageProps {
    services: ServiceSetting[];
    system_settings?: SystemSetting;
}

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
        logo: null as File | null,
    });

    useEffect(() => {
        if (system_settings?.logo_path) {
            setLogoPreview(
                `/storage/${system_settings.logo_path}?t=${new Date().getTime()}`,
            );
        } else {
            setLogoPreview(`/images/RHULogo.png`);
        }
    }, [system_settings]);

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
        // We use POST because we are uploading a file (multipart/form-data)
        systemForm.post(route("admin.system_settings.update"), {
            preserveScroll: true,
            onSuccess: () => alert("Global settings updated successfully!"),
        });
    };

    const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            systemForm.setData("logo", file);
            setLogoPreview(URL.createObjectURL(file));
        }
        e.target.value = "";
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    System Settings
                </h2>
            }
        >
            <Head title="Service Settings" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-8">
                    {/* GLOBAL SYSTEM SETTINGS CARD */}
                    <div className="bg-slate-50 p-6 md:p-12 shadow-sm sm:rounded-lg border border-slate-200">
                        <div className="mb-8">
                            <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">
                                Global Display Settings
                            </h1>
                            <p className="text-slate-600 font-medium mt-2">
                                Change the main titles and logo displayed on the
                                public Kiosk and TV Monitor.
                            </p>
                        </div>

                        <form
                            onSubmit={submitSystemSettings}
                            className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200 space-y-8"
                        >
                            {/* Logo Upload Section based on your layout */}
                            <div className="border-b border-gray-200 pb-8">
                                <div className="md:flex md:items-center md:justify-between mb-6">
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900">
                                            RHU Logo
                                        </h3>
                                        <p className="text-xs text-gray-500 mt-1">
                                            Recommended format: PNG with
                                            transparent background.
                                        </p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                                    <div className="lg:col-span-4 space-y-4">
                                        <label className="cursor-pointer w-full bg-white border border-gray-300 shadow-sm hover:bg-gray-50 text-gray-700 px-4 py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 group">
                                            <Icon
                                                icon="solar:gallery-send-bold-duotone"
                                                width="22"
                                                className="text-blue-600 group-hover:-translate-y-0.5 transition-transform"
                                            />
                                            Choose Picture
                                            <input
                                                type="file"
                                                className="hidden"
                                                accept="image/*"
                                                onChange={handleLogoChange}
                                            />
                                        </label>
                                    </div>
                                    <div className="lg:col-span-8">
                                        <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 bg-gray-50 flex items-center justify-center min-h-[150px] relative overflow-hidden">
                                            {logoPreview ? (
                                                <img
                                                    src={logoPreview}
                                                    alt="Logo Preview"
                                                    className="max-h-32 w-auto object-contain drop-shadow-md"
                                                />
                                            ) : (
                                                <span className="text-gray-400 font-medium text-sm flex items-center gap-2">
                                                    <Icon
                                                        icon="solar:gallery-remove-bold-duotone"
                                                        width="24"
                                                    />{" "}
                                                    No image selected
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <h3 className="text-lg font-bold text-slate-800 border-b pb-2">
                                        Kiosk Text
                                    </h3>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">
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
                                            className="w-full font-bold p-3 border-2 border-slate-300 rounded-xl focus:border-blue-900 focus:ring-0"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">
                                            Subtitle
                                        </label>
                                        <input
                                            type="text"
                                            value={
                                                systemForm.data.kiosk_subtitle
                                            }
                                            onChange={(e) =>
                                                systemForm.setData(
                                                    "kiosk_subtitle",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full p-3 border-2 border-slate-300 rounded-xl focus:border-blue-900 focus:ring-0"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <h3 className="text-lg font-bold text-slate-800 border-b pb-2">
                                        TV Monitor Text
                                    </h3>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">
                                            "Now Serving" Title
                                        </label>
                                        <input
                                            type="text"
                                            value={
                                                systemForm.data.monitor_title
                                            }
                                            onChange={(e) =>
                                                systemForm.setData(
                                                    "monitor_title",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full font-bold p-3 border-2 border-slate-300 rounded-xl focus:border-blue-900 focus:ring-0"
                                            required
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">
                                                Desk Subtitle
                                            </label>
                                            <input
                                                type="text"
                                                value={
                                                    systemForm.data
                                                        .monitor_subtitle
                                                }
                                                onChange={(e) =>
                                                    systemForm.setData(
                                                        "monitor_subtitle",
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full p-3 border-2 border-slate-300 rounded-xl focus:border-blue-900 focus:ring-0"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">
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
                                                className="w-full p-3 border-2 border-slate-300 rounded-xl focus:border-blue-900 focus:ring-0"
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end pt-4 border-t-2 border-slate-100">
                                <button
                                    type="submit"
                                    disabled={
                                        !systemForm.isDirty ||
                                        systemForm.processing
                                    }
                                    className="bg-slate-900 text-white px-8 py-4 rounded-xl font-black uppercase tracking-widest hover:bg-slate-800 disabled:opacity-50 transition-colors flex items-center gap-2"
                                >
                                    <Icon
                                        icon="solar:cloud-upload-bold"
                                        width="24"
                                    />{" "}
                                    Update Global Settings
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* SERVICE SETTINGS CARD */}
                    <div className="bg-slate-50 p-6 md:p-12 shadow-sm sm:rounded-lg border border-slate-200">
                        <div className="mb-8">
                            <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">
                                Service Configurations
                            </h1>
                            <p className="text-slate-600 font-medium mt-2">
                                Customize icons, colors, and availability for
                                specific departments.
                            </p>
                        </div>

                        <div className="flex flex-col md:flex-row gap-8">
                            <div className="w-full md:w-64 shrink-0 space-y-2">
                                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">
                                    Select Service
                                </h3>
                                {services.map((service) => (
                                    <button
                                        key={service.id}
                                        onClick={() =>
                                            handleTabClick(service.id)
                                        }
                                        className={`w-full text-left px-4 py-3 rounded-xl font-bold uppercase tracking-wide transition-all
                                            ${activeServiceId === service.id ? "bg-blue-900 text-white shadow-md" : "bg-white text-slate-600 hover:bg-slate-200 border-2 border-slate-200"}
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

                            <div className="flex-1 bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
                                <form
                                    onSubmit={submitService}
                                    className="space-y-8"
                                >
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
                                    </div>

                                    <div className="p-5 rounded-xl border-2 border-slate-200 flex items-start sm:items-center justify-between gap-4 bg-slate-50">
                                        <div>
                                            <h3 className="font-bold text-slate-900 uppercase tracking-wide">
                                                Enable this Service
                                            </h3>
                                            <p className="text-sm text-slate-600 mt-1">
                                                Turn this off if the department
                                                is closed today.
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

                                    <div className="pt-6 border-t-2 border-slate-100 flex justify-end">
                                        <button
                                            type="submit"
                                            disabled={!isDirty || processing}
                                            className="bg-blue-900 text-white px-8 py-4 rounded-xl font-black uppercase tracking-widest hover:bg-blue-800 disabled:opacity-50 transition-colors flex items-center gap-2"
                                        >
                                            <Icon
                                                icon="solar:diskette-bold"
                                                width="24"
                                            />{" "}
                                            Save Service
                                        </button>
                                    </div>
                                </form>
                            </div>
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
                <div className="text-center py-4">
                    <Icon
                        icon="solar:danger-triangle-bold-duotone"
                        width="64"
                        className="mx-auto text-amber-500 mb-4"
                    />
                    <p className="text-lg font-bold text-slate-800 mb-6">
                        You have unsaved changes. Are you sure you want to
                        discard them?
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
        </AuthenticatedLayout>
    );
}
