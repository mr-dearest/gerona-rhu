//resources/js/Pages/Admin/Settings.tsx
import React, { useState, useEffect } from "react";
import { Head, useForm } from "@inertiajs/react";
import { ServiceSetting, SystemSetting, PageProps } from "@/types";
import ServiceAppearancePicker from "@/Components/ServiceAppearancePicker";
import UnsavedChangesModal from "@/Components/UnsavedChangesModal";
import Modal from "@/Components/Modal";
import { Icon } from "@iconify/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Switch } from "@headlessui/react";
import toast from "react-hot-toast";

interface Props extends PageProps {
    services: ServiceSetting[];
    system_settings?: SystemSetting;
}

interface ToggleSwitchProps {
    label: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}

const ToggleSwitch = ({ label, checked, onChange }: ToggleSwitchProps) => (
    <Switch.Group
        as="div"
        className="flex items-center justify-between w-full gap-3 h-full"
    >
        <Switch.Label className="text-xs font-bold text-slate-700 uppercase tracking-widest cursor-pointer">
            {label}
        </Switch.Label>
        <Switch
            checked={checked}
            onChange={onChange}
            className={`${checked ? "bg-emerald-600" : "bg-slate-300"} relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2`}
        >
            <span
                aria-hidden="true"
                className={`${checked ? "translate-x-5" : "translate-x-0"} pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out`}
            />
        </Switch>
    </Switch.Group>
);

export default function Settings({ services = [], system_settings }: Props) {
    const initialService = services.length > 0 ? services[0] : null;

    const [activeServiceId, setActiveServiceId] = useState<number>(
        initialService?.id || 0,
    );
    const [showUnsavedModal, setShowUnsavedModal] = useState(false);
    const [pendingServiceId, setPendingServiceId] = useState<number | null>(
        null,
    );
    const [logoPreview, setLogoPreview] = useState<string | null>(null);

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    const { data, setData, put, processing, isDirty, reset, setDefaults } =
        useForm({
            name: initialService?.name || "",
            letter_prefix: initialService?.letter_prefix || "",
            icon_string:
                initialService?.icon_string || "solar:health-bold-duotone",
            color_theme: initialService?.color_theme || "bg-emerald-900",
            is_active: !!initialService?.is_active,
        });

    const addForm = useForm({
        name: "",
        letter_prefix: "",
        icon_string: "solar:health-bold-duotone",
        color_theme: "bg-emerald-900",
        is_active: true,
    });

    const systemForm = useForm({
        kiosk_title: system_settings?.kiosk_title || "Gerona Rural Health Unit",
        kiosk_subtitle:
            system_settings?.kiosk_subtitle || "Please select your service",
        monitor_title: system_settings?.monitor_title || "Now Serving",
        monitor_subtitle:
            system_settings?.monitor_subtitle || "Proceed to desk",
        monitor_waiting_title:
            system_settings?.monitor_waiting_title || "Next in line",
        show_logo: !!system_settings?.show_logo,
        remove_logo: false,
        logo: null as File | null,
    });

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

    const switchService = (id: number) => {
        const service = services.find((s) => s.id === id);
        if (service) {
            setActiveServiceId(id);
            const newValues = {
                name: service.name,
                letter_prefix: service.letter_prefix,
                icon_string: service.icon_string,
                color_theme: service.color_theme,
                is_active: !!service.is_active,
            };
            setData(newValues);
            setDefaults(newValues);
        }
    };

    const handleTabClick = (id: number) => {
        if (id === activeServiceId) return;
        if (isDirty) {
            setPendingServiceId(id);
            setShowUnsavedModal(true);
        } else {
            switchService(id);
        }
    };

    const confirmDiscard = () => {
        setShowUnsavedModal(false);
        if (pendingServiceId !== null) {
            switchService(pendingServiceId);
            setPendingServiceId(null);
        }
    };

    const handleSaveAndSwitch = () => {
        put(route("admin.settings.update", activeServiceId), {
            preserveScroll: true,
            onSuccess: () => {
                setDefaults();
                setShowUnsavedModal(false);
                if (pendingServiceId !== null) {
                    switchService(pendingServiceId);
                    setPendingServiceId(null);
                }
                toast.success("Department settings saved!", {
                    icon: (
                        <Icon
                            icon="solar:check-circle-bold"
                            className="text-emerald-600 text-xl"
                        />
                    ),
                });
            },
        });
    };

    const submitService = (e: React.FormEvent) => {
        e.preventDefault();
        put(route("admin.settings.update", activeServiceId), {
            preserveScroll: true,
            onSuccess: () => {
                setDefaults();
                toast.success("Department settings updated successfully!", {
                    icon: (
                        <Icon
                            icon="solar:check-circle-bold"
                            className="text-emerald-600 text-xl"
                        />
                    ),
                });
            },
        });
    };

    const submitSystemSettings = (e: React.FormEvent) => {
        e.preventDefault();
        systemForm.post(route("admin.system_settings.update"), {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                systemForm.setDefaults();
                systemForm.reset("logo", "remove_logo");
                toast.success("Global displays updated successfully!", {
                    icon: (
                        <Icon
                            icon="solar:check-circle-bold"
                            className="text-emerald-600 text-xl"
                        />
                    ),
                });
            },

            onError: (errors) => {
                toast.error(
                    errors.logo ||
                        "Failed to update settings. Please check your inputs.",
                    {
                        icon: (
                            <Icon
                                icon="solar:danger-circle-bold"
                                className="text-rose-600 text-xl"
                            />
                        ),
                    },
                );
            },
        });
    };

    const submitNewService = (e: React.FormEvent) => {
        e.preventDefault();
        addForm.post(route("admin.settings.store"), {
            preserveScroll: true,
            onSuccess: () => {
                closeAddModal();
                toast.success("New department created successfully!", {
                    icon: (
                        <Icon
                            icon="solar:check-circle-bold"
                            className="text-emerald-600 text-xl"
                        />
                    ),
                });
            },
        });
    };

    const closeAddModal = () => {
        setIsAddModalOpen(false);
        setTimeout(() => addForm.reset(), 300);
    };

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
        <AuthenticatedLayout>
            <Head title="System Settings" />

            <div className="py-4 max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-4">
                <div className="px-4 sm:px-0 flex justify-between items-end">
                    <div>
                        <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                            System Settings
                        </h1>
                        <p className="text-slate-500 font-bold text-xs mt-0.5">
                            Configure global displays and departmental kiosk
                            services.
                        </p>
                    </div>
                </div>

                <div className="bg-white p-4 md:p-5 shadow-sm sm:rounded-xl border border-slate-200">
                    <div className="mb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-3">
                        <h2 className="text-lg font-black text-slate-900 uppercase tracking-tighter flex items-center gap-2">
                            <Icon
                                icon="solar:monitor-camera-bold-duotone"
                                className="text-emerald-600 w-6 h-6"
                            />
                            Global Displays
                        </h2>
                        <button
                            onClick={submitSystemSettings}
                            disabled={
                                !systemForm.isDirty || systemForm.processing
                            }
                            className="bg-emerald-700 text-white px-5 py-2 rounded-lg font-bold text-xs uppercase tracking-wider hover:bg-emerald-800 disabled:opacity-50 transition-all active:scale-95 shadow-sm flex items-center gap-2 w-full sm:w-auto justify-center"
                        >
                            <Icon icon="solar:cloud-upload-bold" width="16" />{" "}
                            Save Global
                        </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        <div className="lg:col-span-3 space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                            <div className="flex justify-between items-center mb-1">
                                <h3 className="font-black text-slate-800 uppercase tracking-wide text-xs">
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
                                <div className="border-2 border-dashed border-slate-300 rounded-lg p-2 bg-white flex items-center justify-center h-24 relative group mb-2">
                                    {(!system_settings?.logo_path &&
                                        !systemForm.data.logo) ||
                                    systemForm.data.remove_logo ? (
                                        <span className="absolute top-1 right-1 bg-slate-200 text-slate-600 text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider">
                                            Default
                                        </span>
                                    ) : null}
                                    {logoPreview ? (
                                        <img
                                            src={logoPreview}
                                            alt="Logo Preview"
                                            className="max-h-16 w-auto object-contain drop-shadow-sm"
                                        />
                                    ) : (
                                        <span className="text-slate-400 text-xs font-bold flex items-center gap-1">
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
                                <label className="flex-1 cursor-pointer bg-white border border-slate-300 shadow-sm hover:border-emerald-500 hover:text-emerald-700 text-slate-700 py-1.5 rounded-lg font-black text-[10px] uppercase tracking-widest transition-all flex items-center justify-center gap-1">
                                    <Icon
                                        icon="solar:gallery-send-bold-duotone"
                                        width="14"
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
                                        className="flex-1 text-rose-600 bg-rose-50 hover:bg-rose-600 hover:text-white py-1.5 rounded-lg text-[10px] uppercase tracking-widest font-black transition-all flex items-center justify-center gap-1 border border-rose-200 hover:border-rose-600"
                                    >
                                        <Icon
                                            icon="solar:trash-bin-trash-bold"
                                            width="12"
                                        />{" "}
                                        Reset
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                            <div className="space-y-3">
                                <h3 className="text-xs font-black text-emerald-700 uppercase tracking-widest border-b border-emerald-100 pb-1">
                                    Kiosk Screen
                                </h3>
                                <div>
                                    <label className="block text-[10px] font-black text-slate-600 uppercase tracking-wider mb-1">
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
                                        className="w-full text-sm font-bold p-2 border-2 border-slate-300 rounded-lg focus:border-emerald-600 focus:ring-emerald-600 transition-colors"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-slate-600 uppercase tracking-wider mb-1">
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
                                        className="w-full text-sm font-bold p-2 border-2 border-slate-300 rounded-lg focus:border-emerald-600 focus:ring-emerald-600 transition-colors text-slate-600"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <h3 className="text-xs font-black text-emerald-700 uppercase tracking-widest border-b border-emerald-100 pb-1">
                                    TV Monitor Screen
                                </h3>
                                <div>
                                    <label className="block text-[10px] font-black text-slate-600 uppercase tracking-wider mb-1">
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
                                        className="w-full text-sm font-bold p-2 border-2 border-slate-300 rounded-lg focus:border-emerald-600 focus:ring-emerald-600 transition-colors"
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-600 uppercase tracking-wider mb-1">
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
                                            className="w-full text-sm font-bold p-2 border-2 border-slate-300 rounded-lg focus:border-emerald-600 focus:ring-emerald-600 transition-colors text-slate-600"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-600 uppercase tracking-wider mb-1">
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
                                            className="w-full text-sm font-bold p-2 border-2 border-slate-300 rounded-lg focus:border-emerald-600 focus:ring-emerald-600 transition-colors text-slate-600"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-4 md:p-5 shadow-sm sm:rounded-xl border border-slate-200">
                    <div className="mb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-3">
                        <h2 className="text-lg font-black text-slate-900 uppercase tracking-tighter flex items-center gap-2">
                            <Icon
                                icon="solar:clipboard-list-bold-duotone"
                                className="text-emerald-600 w-6 h-6"
                            />
                            Department Services
                        </h2>
                        <button
                            onClick={submitService}
                            disabled={!isDirty || processing}
                            className="bg-emerald-700 text-white px-5 py-2 rounded-lg font-bold text-xs uppercase tracking-wider hover:bg-emerald-800 disabled:opacity-50 transition-all active:scale-95 shadow-sm flex items-center gap-2 w-full sm:w-auto justify-center"
                        >
                            <Icon icon="solar:diskette-bold" width="16" /> Save
                            Service
                        </button>
                    </div>

                    <div className="flex flex-col md:flex-row gap-6">
                        <div className="w-full md:w-56 shrink-0 space-y-1">
                            {services.map((service) => (
                                <button
                                    key={service.id}
                                    onClick={() => handleTabClick(service.id)}
                                    className={`w-full text-left px-3 py-2.5 rounded-lg font-black text-xs uppercase tracking-wider transition-all ${activeServiceId === service.id ? "bg-slate-900 text-white shadow-sm border border-transparent scale-[1.02] ml-1" : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"}`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2 truncate">
                                            <Icon
                                                icon={service.icon_string}
                                                width="16"
                                                className={
                                                    activeServiceId ===
                                                    service.id
                                                        ? "text-emerald-400"
                                                        : "text-slate-400"
                                                }
                                            />
                                            <span className="truncate">
                                                {service.name}
                                            </span>
                                        </div>
                                        {!service.is_active && (
                                            <span className="bg-rose-500 text-white text-[9px] px-1.5 py-0.5 rounded ml-2 shrink-0 shadow-sm">
                                                Closed
                                            </span>
                                        )}
                                    </div>
                                </button>
                            ))}

                            <button
                                onClick={() => setIsAddModalOpen(true)}
                                className="w-full text-left px-3 py-2.5 rounded-lg font-black text-xs uppercase tracking-wider transition-all bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 mt-4 flex items-center justify-center gap-2 border-dashed shadow-sm active:scale-95"
                            >
                                <Icon
                                    icon="solar:add-square-bold-duotone"
                                    width="18"
                                />
                                Add Department
                            </button>
                        </div>

                        <div className="flex-1 bg-slate-50 p-4 sm:p-5 rounded-xl border border-slate-100">
                            <form
                                onSubmit={submitService}
                                className="space-y-5"
                            >
                                <div>
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 border-b border-slate-200 pb-1">
                                        Live Kiosk Preview
                                    </label>
                                    <div className="flex items-center justify-center p-4 bg-slate-200/50 rounded-xl border border-slate-200 border-dashed">
                                        <div
                                            className={`relative overflow-hidden flex items-center p-4 rounded-2xl shadow-md transition-all w-full max-w-sm ${data.color_theme || "bg-slate-900"} text-white`}
                                        >
                                            <div className="bg-white/20 p-3 rounded-full mr-4 shrink-0 shadow-inner">
                                                <Icon
                                                    icon={
                                                        data.icon_string ||
                                                        "solar:health-bold-duotone"
                                                    }
                                                    className="w-8 h-8"
                                                />
                                            </div>
                                            <div className="text-left w-full">
                                                <h2 className="text-xl font-black uppercase tracking-wide leading-tight truncate">
                                                    {data.name ||
                                                        "Service Name"}
                                                </h2>
                                                <p className="text-xs font-bold text-white/80 mt-0.5 uppercase tracking-wider">
                                                    Tap here to get number
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col sm:flex-row gap-4 items-end">
                                    <div className="flex-1 w-full sm:w-1/2">
                                        <label className="block text-xs font-black text-slate-600 uppercase tracking-widest mb-1.5">
                                            Display Name
                                        </label>
                                        <input
                                            type="text"
                                            value={data.name}
                                            onChange={(e) =>
                                                setData("name", e.target.value)
                                            }
                                            className={`w-full text-sm font-bold p-2 border-2 rounded-lg transition-colors h-[38px] ${data.name ? "border-slate-300 focus:border-emerald-600 focus:ring-emerald-600" : "border-rose-300 bg-rose-50"}`}
                                            required
                                        />
                                    </div>
                                    <div className="w-full sm:w-32">
                                        <label
                                            className="block text-xs font-black text-slate-600 uppercase tracking-widest mb-1.5"
                                            title="e.g. 'P' for P-001"
                                        >
                                            Ticket Prefix
                                        </label>
                                        <input
                                            type="text"
                                            value={data.letter_prefix}
                                            onChange={(e) =>
                                                setData(
                                                    "letter_prefix",
                                                    e.target.value.toUpperCase(),
                                                )
                                            }
                                            maxLength={2}
                                            className={`w-full text-sm font-bold p-2 border-2 rounded-lg transition-colors h-[38px] uppercase ${data.letter_prefix ? "border-slate-300 focus:border-emerald-600 focus:ring-emerald-600" : "border-rose-300 bg-rose-50"}`}
                                            required
                                        />
                                    </div>
                                    <div className="shrink-0 w-full sm:w-auto bg-white px-4 rounded-lg border-2 border-slate-300 h-[38px] flex items-center shadow-sm">
                                        <ToggleSwitch
                                            label="Service is Open"
                                            checked={data.is_active}
                                            onChange={(val) =>
                                                setData("is_active", val)
                                            }
                                        />
                                    </div>
                                </div>

                                <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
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

            <Modal show={isAddModalOpen} onClose={closeAddModal} maxWidth="2xl">
                <div className="flex justify-between items-center bg-slate-900 px-6 py-4 rounded-t-xl border-b border-slate-700">
                    <h3 className="text-white font-black text-sm uppercase tracking-widest flex items-center gap-2">
                        <Icon
                            icon="solar:add-square-bold"
                            width="20"
                            className="text-emerald-400"
                        />
                        Create New Department
                    </h3>
                    <button
                        onClick={closeAddModal}
                        className="text-slate-400 hover:text-white transition-colors"
                    >
                        <Icon icon="solar:close-circle-bold" width="24" />
                    </button>
                </div>

                <div className="p-6 bg-slate-50">
                    <form
                        id="add-service-form"
                        onSubmit={submitNewService}
                        className="space-y-6"
                    >
                        <div className="flex items-center justify-center p-4 bg-slate-200/50 rounded-xl border border-slate-200 border-dashed">
                            <div
                                className={`relative overflow-hidden flex items-center p-4 rounded-2xl shadow-md transition-all w-full max-w-sm ${addForm.data.color_theme} text-white`}
                            >
                                <div className="bg-white/20 p-3 rounded-full mr-4 shrink-0 shadow-inner">
                                    <Icon
                                        icon={addForm.data.icon_string}
                                        className="w-8 h-8"
                                    />
                                </div>
                                <div className="text-left w-full">
                                    <h2 className="text-xl font-black uppercase tracking-wide leading-tight truncate">
                                        {addForm.data.name || "New Service"}
                                    </h2>
                                    <p className="text-xs font-bold text-white/80 mt-0.5 uppercase tracking-wider">
                                        Tap here to get number
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4">
                            <div className="flex-1">
                                <label className="block text-xs font-black text-slate-600 uppercase tracking-widest mb-1.5">
                                    Display Name
                                </label>
                                <input
                                    type="text"
                                    value={addForm.data.name}
                                    onChange={(e) =>
                                        addForm.setData("name", e.target.value)
                                    }
                                    placeholder="e.g. Pharmacy"
                                    className={`w-full text-sm font-bold p-2.5 border-2 rounded-lg transition-colors ${addForm.errors.name ? "border-rose-300 bg-rose-50" : "border-slate-300 focus:border-emerald-600"}`}
                                    required
                                />
                                {addForm.errors.name && (
                                    <p className="mt-1 text-xs font-bold text-rose-600">
                                        {addForm.errors.name}
                                    </p>
                                )}
                            </div>
                            <div className="w-full sm:w-32">
                                <label
                                    className="block text-xs font-black text-slate-600 uppercase tracking-widest mb-1.5"
                                    title="Max 2 Characters"
                                >
                                    Prefix (e.g. PH)
                                </label>
                                <input
                                    type="text"
                                    value={addForm.data.letter_prefix}
                                    onChange={(e) =>
                                        addForm.setData(
                                            "letter_prefix",
                                            e.target.value.toUpperCase(),
                                        )
                                    }
                                    maxLength={2}
                                    className={`w-full text-sm font-bold p-2.5 border-2 rounded-lg transition-colors uppercase ${addForm.errors.letter_prefix ? "border-rose-300 bg-rose-50" : "border-slate-300 focus:border-emerald-600"}`}
                                    required
                                />
                                {addForm.errors.letter_prefix && (
                                    <p className="mt-1 text-xs font-bold text-rose-600">
                                        {addForm.errors.letter_prefix}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                            <ServiceAppearancePicker
                                selectedColor={addForm.data.color_theme}
                                onColorChange={(color) =>
                                    addForm.setData("color_theme", color)
                                }
                                selectedIcon={addForm.data.icon_string}
                                onIconChange={(icon) =>
                                    addForm.setData("icon_string", icon)
                                }
                            />
                        </div>
                    </form>
                </div>

                <div className="bg-white border-t border-slate-200 px-6 py-4 flex justify-end gap-3 rounded-b-xl">
                    <button
                        onClick={closeAddModal}
                        className="px-6 py-2.5 bg-slate-100 text-slate-600 hover:bg-slate-200 font-black text-[10px] uppercase tracking-widest rounded-lg transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        className="justify-center py-2.5 px-6 rounded-lg font-black text-[10px] uppercase tracking-widest flex items-center text-white bg-emerald-700 hover:bg-emerald-800 transition-all shadow-md active:scale-95 disabled:opacity-50"
                        disabled={
                            addForm.processing ||
                            !addForm.data.name ||
                            !addForm.data.letter_prefix
                        }
                        onClick={() => {
                            (
                                document.getElementById(
                                    "add-service-form",
                                ) as HTMLFormElement
                            )?.requestSubmit();
                        }}
                    >
                        <Icon
                            icon="solar:diskette-bold"
                            className="mr-2"
                            width="16"
                        />
                        Save Department
                    </button>
                </div>
            </Modal>

            <UnsavedChangesModal
                show={showUnsavedModal}
                onClose={() => setShowUnsavedModal(false)}
                onLeave={confirmDiscard}
                onSave={handleSaveAndSwitch}
                processing={processing}
            />
        </AuthenticatedLayout>
    );
}
