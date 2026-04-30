import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, useForm, usePage } from "@inertiajs/react";
import { Icon } from "@iconify/react";
import { FormEventHandler, useState } from "react";

interface Setting {
    department: string;
    title: string;
    icon: string;
    statusText: string;
    footerMsg: string;
    colorText: string;
    colorBg: string;
    colorBorder: string;
    is_active: boolean;
}

export default function Settings() {
    const { settings, flash } = usePage<any>().props;
    const [activeTab, setActiveTab] = useState<"laboratory" | "xray">(
        "laboratory",
    );

    // Setup form with the active tab's data (fallback to defaults if empty)
    const activeData = settings[activeTab] || {
        department: activeTab,
        title: "",
        icon: "",
        statusText: "",
        footerMsg: "",
        colorText: "",
        colorBg: "",
        colorBorder: "",
        is_active: true,
    };

    const { data, setData, post, processing, errors } =
        useForm<Setting>(activeData);

    // Switch tabs and update form data
    const handleTabChange = (tab: "laboratory" | "xray") => {
        setActiveTab(tab);
        const newData = settings[tab] || {
            department: tab,
            title: "",
            icon: "",
            statusText: "",
            footerMsg: "",
            colorText: "",
            colorBg: "",
            colorBorder: "",
            is_active: true,
        };
        setData(newData);
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route("admin.settings.update"), { preserveScroll: true });
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="font-bold text-xl text-slate-800 leading-tight">
                    System Settings
                </h2>
            }
        >
            <Head title="Settings - Gerona RHU" />

            <div className="py-12 max-w-4xl mx-auto sm:px-6 lg:px-8">
                {flash?.success && (
                    <div className="mb-6 bg-emerald-100 border border-emerald-400 text-emerald-700 px-4 py-3 rounded-xl flex items-center gap-3 shadow-sm">
                        <Icon
                            icon="solar:check-circle-bold-duotone"
                            className="w-6 h-6"
                        />
                        <span className="font-semibold">{flash.success}</span>
                    </div>
                )}

                <div className="bg-white shadow-xl sm:rounded-2xl overflow-hidden border border-slate-100">
                    {/* Tabs */}
                    <div className="flex border-b border-slate-200">
                        <button
                            onClick={() => handleTabChange("laboratory")}
                            className={`flex-1 py-4 text-center font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors ${
                                activeTab === "laboratory"
                                    ? "bg-blue-50 text-blue-700 border-b-2 border-blue-600"
                                    : "text-slate-500 hover:bg-slate-50"
                            }`}
                        >
                            <Icon
                                icon="solar:test-tube-bold-duotone"
                                className="w-5 h-5"
                            />
                            Laboratory Settings
                        </button>
                        <button
                            onClick={() => handleTabChange("xray")}
                            className={`flex-1 py-4 text-center font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors ${
                                activeTab === "xray"
                                    ? "bg-emerald-50 text-emerald-700 border-b-2 border-emerald-600"
                                    : "text-slate-500 hover:bg-slate-50"
                            }`}
                        >
                            <Icon
                                icon="solar:bone-bold-duotone"
                                className="w-5 h-5"
                            />
                            X-Ray Settings
                        </button>
                    </div>

                    {/* Form */}
                    <form onSubmit={submit} className="p-8 space-y-6">
                        <div className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-200">
                            <div>
                                <h3 className="font-bold text-slate-800">
                                    Enable Service
                                </h3>
                                <p className="text-sm text-slate-500">
                                    Show this department on the Kiosk and
                                    Monitor.
                                </p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={data.is_active}
                                    onChange={(e) =>
                                        setData("is_active", e.target.checked)
                                    }
                                />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                            </label>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">
                                    Display Title
                                </label>
                                <input
                                    type="text"
                                    value={data.title}
                                    onChange={(e) =>
                                        setData("title", e.target.value)
                                    }
                                    className="w-full rounded-lg border-slate-300 focus:border-emerald-500 focus:ring-emerald-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">
                                    Iconify Icon Name
                                </label>
                                <input
                                    type="text"
                                    value={data.icon}
                                    onChange={(e) =>
                                        setData("icon", e.target.value)
                                    }
                                    className="w-full rounded-lg border-slate-300 focus:border-emerald-500 focus:ring-emerald-500"
                                    required
                                />
                                <p className="text-xs text-slate-400 mt-1">
                                    e.g., solar:test-tube-bold-duotone
                                </p>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">
                                    Status Text
                                </label>
                                <input
                                    type="text"
                                    value={data.statusText}
                                    onChange={(e) =>
                                        setData("statusText", e.target.value)
                                    }
                                    className="w-full rounded-lg border-slate-300 focus:border-emerald-500 focus:ring-emerald-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">
                                    Footer Message
                                </label>
                                <input
                                    type="text"
                                    value={data.footerMsg}
                                    onChange={(e) =>
                                        setData("footerMsg", e.target.value)
                                    }
                                    className="w-full rounded-lg border-slate-300 focus:border-emerald-500 focus:ring-emerald-500"
                                    required
                                />
                            </div>
                        </div>

                        <div className="pt-4 border-t border-slate-200">
                            <h4 className="font-bold text-slate-800 mb-4">
                                Tailwind Color Classes
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                                        Text Color
                                    </label>
                                    <input
                                        type="text"
                                        value={data.colorText}
                                        onChange={(e) =>
                                            setData("colorText", e.target.value)
                                        }
                                        className="w-full rounded-lg border-slate-300 text-sm"
                                        placeholder="text-blue-600"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                                        Background Color
                                    </label>
                                    <input
                                        type="text"
                                        value={data.colorBg}
                                        onChange={(e) =>
                                            setData("colorBg", e.target.value)
                                        }
                                        className="w-full rounded-lg border-slate-300 text-sm"
                                        placeholder="bg-blue-50"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                                        Border Color
                                    </label>
                                    <input
                                        type="text"
                                        value={data.colorBorder}
                                        onChange={(e) =>
                                            setData(
                                                "colorBorder",
                                                e.target.value,
                                            )
                                        }
                                        className="w-full rounded-lg border-slate-300 text-sm"
                                        placeholder="border-blue-200"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end pt-6">
                            <button
                                type="submit"
                                disabled={processing}
                                className="bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 px-8 rounded-xl shadow-md transition-all active:scale-95 disabled:opacity-70"
                            >
                                {processing ? "Saving..." : "Save Settings"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
