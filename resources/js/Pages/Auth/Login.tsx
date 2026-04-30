import GuestLayout from "@/Layouts/GuestLayout";
import { Head, Link, useForm } from "@inertiajs/react";
import { FormEventHandler, useState } from "react";
import { Icon } from "@iconify/react";

export default function Login({ status }: { status?: string }) {
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        username: "",
        password: "",
    });

    const isFormValid =
        data.username.trim() !== "" && data.password.trim() !== "";

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route("login"), {
            onFinish: () => reset("password"),
        });
    };

    return (
        <GuestLayout>
            <Head title="Secure Log in" />

            {/* General Status Message (if any) */}
            {status && (
                <div className="mb-4 font-medium text-sm text-emerald-600 text-center">
                    {status}
                </div>
            )}

            {/* Error Banner */}
            {errors.username && (
                <div className="mb-6 text-sm font-bold text-rose-600 bg-rose-50 p-4 rounded-xl border border-rose-100 flex items-center justify-center gap-2">
                    <Icon
                        icon="solar:danger-triangle-bold-duotone"
                        className="w-5 h-5 shrink-0"
                    />
                    <span>{errors.username}</span>
                </div>
            )}

            <form onSubmit={submit} className="space-y-5">
                {/* Username Input */}
                <div>
                    <label
                        htmlFor="username"
                        className="text-xs font-bold text-slate-600 uppercase mb-1.5 block tracking-wide"
                    >
                        Username
                    </label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Icon
                                icon="solar:user-bold-duotone"
                                className="h-5 w-5 text-slate-400"
                            />
                        </div>
                        <input
                            id="username"
                            type="text"
                            name="username"
                            value={data.username}
                            onChange={(e) =>
                                setData("username", e.target.value)
                            }
                            className={`pl-11 w-full bg-slate-50 border rounded-xl px-4 py-3.5 text-sm focus:border-emerald-500 focus:ring focus:ring-emerald-200 transition-all font-medium text-slate-800 outline-none ${
                                errors.username
                                    ? "border-rose-300"
                                    : "border-slate-200"
                            }`}
                            placeholder="Enter your username"
                            autoComplete="username"
                            autoFocus
                        />
                    </div>
                </div>

                {/* Password Input */}
                <div>
                    <label
                        htmlFor="password"
                        className="text-xs font-bold text-slate-600 uppercase mb-1.5 block tracking-wide"
                    >
                        Password
                    </label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Icon
                                icon="solar:lock-password-bold-duotone"
                                className="h-5 w-5 text-slate-400"
                            />
                        </div>
                        <input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            name="password"
                            value={data.password}
                            onChange={(e) =>
                                setData("password", e.target.value)
                            }
                            className="pl-11 pr-11 w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-sm focus:border-emerald-500 focus:ring focus:ring-emerald-200 transition-all font-medium text-slate-800 outline-none"
                            placeholder="Enter your password"
                            autoComplete="current-password"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-emerald-600 transition-colors focus:outline-none"
                        >
                            <Icon
                                icon={
                                    showPassword
                                        ? "solar:eye-bold-duotone"
                                        : "solar:eye-closed-bold-duotone"
                                }
                                className="h-5 w-5"
                            />
                        </button>
                    </div>
                </div>

                <div className="pt-4">
                    <button
                        type="submit"
                        disabled={!isFormValid || processing}
                        className={`w-full flex items-center justify-center gap-2 rounded-xl border border-transparent px-6 py-4 text-sm font-bold uppercase tracking-widest text-white transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 ${
                            isFormValid && !processing
                                ? "bg-emerald-600 shadow-md hover:bg-emerald-700 hover:shadow-lg hover:-translate-y-0.5 active:bg-emerald-800 hover:cursor-pointer"
                                : "bg-gray-300 cursor-not-allowed text-gray-500"
                        }`}
                    >
                        {processing ? (
                            <>
                                <Icon
                                    icon="solar:spinner-bold-duotone"
                                    className="w-5 h-5 animate-spin"
                                />
                                Authenticating...
                            </>
                        ) : (
                            <>Log In</>
                        )}
                    </button>
                </div>

                <div className="pt-2 text-center">
                    <Link
                        href="/"
                        className="text-[11px] font-bold text-gray-400 hover:text-slate-600 uppercase tracking-wider transition-colors inline-flex items-center gap-1"
                    >
                        <Icon icon="solar:arrow-left-bold" width="12" />
                        Return to Welcome Page
                    </Link>
                </div>
            </form>
        </GuestLayout>
    );
}
