import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, router, useForm, usePage } from "@inertiajs/react";
import { Icon } from "@iconify/react";
import Pagination from "@/Components/Pagination";
import Modal from "@/Components/Modal";
import InputLabel from "@/Components/InputLabel";
import InputError from "@/Components/InputError";
import { useState, useEffect, useRef, FormEventHandler } from "react";
import ConfirmDeleteModal from "@/Components/ConfirmDeleteModal";
import AuditLogTable from "@/Components/AuditLogTable";

interface User {
    id: number;
    name: string;
    username: string;
    email: string;
    role: string;
    department: string | null;
}

interface Service {
    id: number;
    name: string;
}

interface Props {
    users: { data: User[]; links: any[] };
    services: Service[]; // The departments available for staff
    auditLogs: { data: any[]; links: any[] };
    filters: { search?: string };
}

const InputGroup = ({
    id,
    label,
    type = "text",
    value,
    onChange,
    error,
    icon,
    placeholder,
    required = false,
    showPasswordToggle = false,
}: any) => {
    const [show, setShow] = useState(false);
    return (
        <div className="flex flex-col w-full">
            <InputLabel
                htmlFor={id}
                value={label}
                className="mb-1 font-semibold text-slate-700"
            />
            <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 z-10">
                    <Icon icon={icon} width="20" />
                </div>
                <input
                    id={id}
                    type={showPasswordToggle && !show ? "password" : type}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    required={required}
                    className={`block w-full pl-11 py-2.5 rounded-lg shadow-sm text-sm transition-colors ${
                        error
                            ? "border-rose-500 focus:ring-rose-500 bg-rose-50"
                            : "border-slate-300 focus:border-emerald-500 focus:ring-emerald-500 bg-slate-50 focus:bg-white"
                    } ${showPasswordToggle ? "pr-11" : ""}`}
                />
                {showPasswordToggle && (
                    <button
                        type="button"
                        onClick={() => setShow(!show)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-emerald-600"
                    >
                        <Icon
                            icon={
                                show
                                    ? "solar:eye-bold"
                                    : "solar:eye-closed-bold"
                            }
                            width="20"
                        />
                    </button>
                )}
            </div>
            {error && <InputError message={error} className="mt-1.5" />}
        </div>
    );
};

export default function UserManagement({
    users,
    services,
    auditLogs,
    filters,
}: Props) {
    const currentUserId = usePage<any>().props.auth.user.id;
    const [search, setSearch] = useState(filters.search || "");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const initialRender = useRef(true);

    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm({
            name: "",
            username: "",
            email: "",
            role: "staff",
            department: "", // Added department state
            password: "",
            password_confirmation: "",
        });

    const [requirements, setRequirements] = useState({
        length: false,
        number: false,
        symbol: false,
        uppercase: false,
    });
    const [usernameError, setUsernameError] = useState("");
    const [nameError, setNameError] = useState("");
    const [emailError, setEmailError] = useState("");

    useEffect(() => {
        if (data.name.length > 0) {
            const isValid = /^[a-zA-Z\s.]+$/.test(data.name);
            setNameError(
                isValid
                    ? ""
                    : "Names can only contain letters, spaces, and dots.",
            );
        } else setNameError("");
    }, [data.name]);

    useEffect(() => {
        if (data.username.length > 0) {
            const isFormatValid = /^[a-zA-Z0-9._-]+$/.test(data.username);
            const isLengthValid = data.username.length >= 5;
            if (!isFormatValid)
                setUsernameError(
                    "Username can only contain letters, numbers, and _ . -",
                );
            else if (!isLengthValid)
                setUsernameError(
                    "Username must be at least 5 characters long.",
                );
            else setUsernameError("");
        } else setUsernameError("");
    }, [data.username]);

    useEffect(() => {
        setRequirements({
            length: data.password.length >= 8,
            number: /[0-9]/.test(data.password),
            symbol: /[!@#$%^&*(),.?":{}|<>_-]/.test(data.password),
            uppercase: /[A-Z]/.test(data.password),
        });
    }, [data.password]);

    const allRequirementsMet =
        requirements.length &&
        requirements.number &&
        requirements.symbol &&
        requirements.uppercase;
    const passwordsMatch =
        data.password === data.password_confirmation &&
        data.password_confirmation.length > 0;
    const isPasswordValid =
        editingUser && data.password === ""
            ? true
            : allRequirementsMet && passwordsMatch;

    // Validate department requirement if role is staff
    const isDepartmentValid =
        data.role === "admin" ||
        (data.role === "staff" && data.department !== "");
    const isFormValid =
        data.name.trim() !== "" &&
        nameError === "" &&
        data.username.trim() !== "" &&
        usernameError === "" &&
        emailError === "" &&
        isPasswordValid &&
        isDepartmentValid;

    useEffect(() => {
        if (initialRender.current) {
            initialRender.current = false;
            return;
        }
        const timer = setTimeout(() => {
            router.get(
                route("users.index"),
                { search },
                { preserveState: true, replace: true },
            );
        }, 300);
        return () => clearTimeout(timer);
    }, [search]);

    const openModal = (user?: User) => {
        clearErrors();
        if (user) {
            setEditingUser(user);
            setData({
                name: user.name,
                username: user.username,
                email: user.email || "",
                role: user.role,
                department: user.department || "",
                password: "",
                password_confirmation: "",
            });
        } else {
            setEditingUser(null);
            reset();
            setData("role", "staff");
        }
        setNameError("");
        setUsernameError("");
        setEmailError("");
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setTimeout(() => reset(), 300);
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        const options = { preserveScroll: true, onSuccess: () => closeModal() };
        if (editingUser) put(route("users.update", editingUser.id), options);
        else post(route("users.store"), options);
    };

    const handleDelete = () => {
        if (deletingId) {
            setIsDeleting(true);
            router.delete(route("users.destroy", deletingId), {
                preserveScroll: true,
                onFinish: () => {
                    setDeletingId(null);
                    setIsDeleting(false);
                },
            });
        }
    };

    return (
        <AuthenticatedLayout>
            <Head title="System Users" />

            <div className="py-6 sm:py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="relative w-full sm:w-auto">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-slate-400">
                            <Icon icon="iconamoon:search-bold" width="20" />
                        </div>
                        <input
                            className="pl-11 w-full sm:w-80 py-2.5 rounded-lg border-2 border-slate-300 focus:border-emerald-600 focus:ring-emerald-600 text-sm font-bold shadow-sm transition-colors"
                            placeholder="Search users..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={() => openModal()}
                        className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2.5 px-6 rounded-lg flex items-center gap-2 shadow-sm w-full sm:w-auto justify-center transition-all active:scale-95 text-xs uppercase tracking-widest"
                    >
                        <Icon icon="solar:user-plus-bold" width="18" /> Add New
                        User
                    </button>
                </div>

                <div className="bg-white overflow-hidden shadow-sm sm:rounded-xl border border-slate-200">
                    <div className="bg-slate-50 border-b border-slate-200 px-4 sm:px-6 py-4">
                        <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                            <Icon
                                icon="solar:users-group-two-rounded-bold-duotone"
                                className="text-emerald-600 shrink-0"
                                width="24"
                            />
                            System Accounts
                        </h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left whitespace-nowrap">
                            <thead className="text-[11px] text-slate-500 uppercase bg-white border-b-2 border-slate-200 font-black tracking-widest">
                                <tr>
                                    <th className="px-4 sm:px-6 py-4">Name</th>
                                    <th className="px-4 sm:px-6 py-4">
                                        Username
                                    </th>
                                    <th className="px-4 sm:px-6 py-4">
                                        Role & Dept
                                    </th>
                                    <th className="px-4 sm:px-6 py-4 text-center sm:text-right">
                                        Action
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {users.data.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="px-6 py-8 text-center text-slate-400 font-bold whitespace-normal"
                                        >
                                            No users found matching your search.
                                        </td>
                                    </tr>
                                ) : (
                                    users.data.map((user) => (
                                        <tr
                                            key={user.id}
                                            className="bg-white hover:bg-slate-50 transition-colors"
                                        >
                                            <td className="px-4 sm:px-6 py-4 font-black text-slate-800 text-sm sm:text-base">
                                                {user.name}
                                            </td>
                                            <td className="px-4 sm:px-6 py-4 font-mono font-bold text-slate-500 text-xs sm:text-sm">
                                                {user.username}
                                            </td>
                                            <td className="px-4 sm:px-6 py-4">
                                                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                                                    <span
                                                        className={`inline-block w-fit px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest ${user.role === "admin" ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"}`}
                                                    >
                                                        {user.role}
                                                    </span>
                                                    {user.department && (
                                                        <span className="text-slate-500 font-bold text-xs">
                                                            <span className="hidden sm:inline">
                                                                •{" "}
                                                            </span>
                                                            {user.department}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 sm:px-6 py-4">
                                                <div className="flex flex-col sm:flex-row justify-center sm:justify-end gap-2">
                                                    <button
                                                        onClick={() =>
                                                            openModal(user)
                                                        }
                                                        className="w-full sm:w-auto bg-slate-100 text-slate-600 px-3 py-2 sm:py-1.5 rounded text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                                                    >
                                                        <Icon
                                                            icon="solar:pen-new-square-bold"
                                                            width="14"
                                                        />{" "}
                                                        Edit
                                                    </button>
                                                    {currentUserId !==
                                                        user.id && (
                                                        <button
                                                            onClick={() =>
                                                                setDeletingId(
                                                                    user.id,
                                                                )
                                                            }
                                                            className="w-full sm:w-auto bg-rose-50 text-rose-600 px-3 py-2 sm:py-1.5 rounded text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1 hover:bg-rose-600 hover:text-white transition-colors"
                                                        >
                                                            <Icon
                                                                icon="solar:trash-bin-trash-bold"
                                                                width="14"
                                                            />{" "}
                                                            Delete
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
                {users.links && users.links.length > 3 && (
                    <Pagination links={users.links} />
                )}

                <AuditLogTable auditLogs={auditLogs} />
            </div>

            <Modal show={isModalOpen} onClose={closeModal} maxWidth="xl">
                <div className="flex justify-between items-center bg-slate-900 px-4 sm:px-6 py-4 rounded-t-xl border-b border-slate-700">
                    <h3 className="text-white font-black text-xs sm:text-sm uppercase tracking-widest flex items-center gap-2">
                        <Icon
                            icon={
                                editingUser
                                    ? "solar:pen-new-square-bold"
                                    : "solar:user-plus-bold"
                            }
                            width="20"
                            className="text-emerald-400 shrink-0"
                        />
                        {editingUser ? "Edit User Account" : "Create New User"}
                    </h3>
                    <button
                        onClick={closeModal}
                        className="text-slate-400 hover:text-white transition-colors shrink-0"
                    >
                        <Icon icon="solar:close-circle-bold" width="24" />
                    </button>
                </div>

                <div className="p-4 sm:p-6 bg-slate-50">
                    <form id="user-form" onSubmit={submit}>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                            <InputGroup
                                id="name"
                                label="Full Name"
                                value={data.name}
                                onChange={(e: any) =>
                                    setData("name", e.target.value)
                                }
                                error={errors.name || nameError}
                                icon="solar:user-id-bold"
                                placeholder="e.g. Juan Cruz"
                                required
                            />
                            <InputGroup
                                id="username"
                                label="Username"
                                value={data.username}
                                onChange={(e: any) =>
                                    setData("username", e.target.value)
                                }
                                error={errors.username || usernameError}
                                icon="solar:user-bold"
                                placeholder="e.g. juanc"
                                required
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 items-start">
                            <div>
                                <InputLabel
                                    htmlFor="role"
                                    value="System Role"
                                    className="mb-1 font-semibold text-slate-700"
                                />
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 z-10">
                                        <Icon
                                            icon="solar:shield-user-bold"
                                            width="20"
                                        />
                                    </div>
                                    <select
                                        id="role"
                                        value={data.role}
                                        onChange={(e) => {
                                            setData("role", e.target.value);
                                            if (e.target.value === "admin")
                                                setData("department", "");
                                        }}
                                        className="block w-full pl-11 py-2.5 border-slate-300 focus:border-emerald-500 focus:ring-emerald-500 rounded-lg shadow-sm text-sm bg-slate-50 focus:bg-white transition-colors"
                                    >
                                        <option value="staff">
                                            Staff (Queue Control Only)
                                        </option>
                                        <option value="admin">
                                            Administrator (Full Access)
                                        </option>
                                    </select>
                                </div>
                                <InputError
                                    message={errors.role}
                                    className="mt-1.5"
                                />
                            </div>

                            {/* CONDITIONAL DEPARTMENT DROPDOWN */}
                            {data.role === "staff" && (
                                <div>
                                    <InputLabel
                                        htmlFor="department"
                                        value="Assigned Department"
                                        className="mb-1 font-semibold text-slate-700"
                                    />
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 z-10">
                                            <Icon
                                                icon="solar:hospital-bold"
                                                width="20"
                                            />
                                        </div>
                                        <select
                                            id="department"
                                            value={data.department}
                                            onChange={(e) =>
                                                setData(
                                                    "department",
                                                    e.target.value,
                                                )
                                            }
                                            className="block w-full pl-11 py-2.5 border-slate-300 focus:border-emerald-500 focus:ring-emerald-500 rounded-lg shadow-sm text-sm bg-slate-50 focus:bg-white transition-colors"
                                            required
                                        >
                                            <option value="" disabled>
                                                Select department...
                                            </option>
                                            {services.map((service) => (
                                                <option
                                                    key={service.id}
                                                    value={service.name}
                                                >
                                                    {service.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <InputError
                                        message={errors.department}
                                        className="mt-1.5"
                                    />
                                </div>
                            )}
                        </div>

                        <div className="border-t border-slate-200 pt-4 mt-2">
                            <div className="flex items-center justify-between mb-4">
                                <h4 className="text-[10px] font-black text-slate-500 uppercase flex items-center gap-1 tracking-widest">
                                    <Icon
                                        icon="solar:lock-password-bold"
                                        width="16"
                                    />{" "}
                                    {editingUser
                                        ? "Change Password"
                                        : "Set Password"}
                                </h4>
                                {editingUser && (
                                    <span className="text-[9px] bg-slate-200 text-slate-500 font-black px-2 py-1 rounded uppercase tracking-widest">
                                        Optional
                                    </span>
                                )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="flex flex-col">
                                    <InputGroup
                                        id="password"
                                        label="New Password"
                                        type="password"
                                        value={data.password}
                                        onChange={(e: any) =>
                                            setData("password", e.target.value)
                                        }
                                        error={errors.password}
                                        icon="solar:key-minimalistic-bold"
                                        showPasswordToggle={true}
                                        required={!editingUser}
                                    />
                                    {data.password.length > 0 && (
                                        <div className="mt-3 p-3 bg-white rounded-lg border border-slate-200 shadow-sm text-[11px]">
                                            <p className="font-bold text-slate-500 mb-2 uppercase tracking-wider text-[9px]">
                                                Password must contain:
                                            </p>
                                            <ul className="space-y-1">
                                                <li
                                                    className={`flex items-center gap-2 ${requirements.length ? "text-emerald-600 font-bold" : "text-slate-400"}`}
                                                >
                                                    <Icon
                                                        icon={
                                                            requirements.length
                                                                ? "solar:check-circle-bold"
                                                                : "solar:close-circle-bold"
                                                        }
                                                    />{" "}
                                                    8+ characters
                                                </li>
                                                <li
                                                    className={`flex items-center gap-2 ${requirements.uppercase ? "text-emerald-600 font-bold" : "text-slate-400"}`}
                                                >
                                                    <Icon
                                                        icon={
                                                            requirements.uppercase
                                                                ? "solar:check-circle-bold"
                                                                : "solar:close-circle-bold"
                                                        }
                                                    />{" "}
                                                    1 uppercase
                                                </li>
                                                <li
                                                    className={`flex items-center gap-2 ${requirements.number ? "text-emerald-600 font-bold" : "text-slate-400"}`}
                                                >
                                                    <Icon
                                                        icon={
                                                            requirements.number
                                                                ? "solar:check-circle-bold"
                                                                : "solar:close-circle-bold"
                                                        }
                                                    />{" "}
                                                    1 number
                                                </li>
                                                <li
                                                    className={`flex items-center gap-2 ${requirements.symbol ? "text-emerald-600 font-bold" : "text-slate-400"}`}
                                                >
                                                    <Icon
                                                        icon={
                                                            requirements.symbol
                                                                ? "solar:check-circle-bold"
                                                                : "solar:close-circle-bold"
                                                        }
                                                    />{" "}
                                                    1 symbol (!@#$)
                                                </li>
                                            </ul>
                                        </div>
                                    )}
                                </div>
                                <div className="flex flex-col">
                                    <InputGroup
                                        id="password_confirmation"
                                        label="Confirm Password"
                                        type="password"
                                        value={data.password_confirmation}
                                        onChange={(e: any) =>
                                            setData(
                                                "password_confirmation",
                                                e.target.value,
                                            )
                                        }
                                        error={errors.password_confirmation}
                                        icon="solar:shield-check-bold"
                                        showPasswordToggle={true}
                                        required={!editingUser}
                                    />
                                    {data.password_confirmation.length > 0 && (
                                        <div
                                            className={`mt-3 text-[11px] font-bold flex items-center gap-1.5 uppercase tracking-wider ${passwordsMatch ? "text-emerald-600" : "text-rose-500"}`}
                                        >
                                            <Icon
                                                icon={
                                                    passwordsMatch
                                                        ? "solar:check-circle-bold"
                                                        : "solar:close-circle-bold"
                                                }
                                                width="14"
                                            />
                                            {passwordsMatch
                                                ? "Passwords match"
                                                : "Does not match"}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </form>
                </div>

                <div className="bg-white border-t border-slate-200 px-4 sm:px-6 py-4 flex flex-col-reverse sm:flex-row justify-end gap-3 rounded-b-xl">
                    <button
                        onClick={closeModal}
                        className="w-full sm:w-auto px-6 py-3 sm:py-2.5 bg-slate-100 text-slate-600 hover:bg-slate-200 font-black text-[10px] uppercase tracking-widest rounded-lg transition-colors flex justify-center items-center"
                    >
                        Cancel
                    </button>
                    <button
                        className={`w-full sm:w-auto justify-center py-3 sm:py-2.5 px-6 rounded-lg font-black text-[10px] uppercase tracking-widest flex items-center text-white transition-all shadow-md ${!isFormValid || processing ? "opacity-50 cursor-not-allowed bg-emerald-400" : "bg-emerald-600 hover:bg-emerald-700 active:scale-95"}`}
                        disabled={!isFormValid || processing}
                        onClick={() => {
                            (
                                document.getElementById(
                                    "user-form",
                                ) as HTMLFormElement
                            )?.requestSubmit();
                        }}
                    >
                        <Icon
                            icon="solar:diskette-bold"
                            className="mr-2"
                            width="16"
                        />
                        {editingUser ? "Save Changes" : "Create User"}
                    </button>
                </div>
            </Modal>

            <ConfirmDeleteModal
                show={deletingId !== null}
                onClose={() => setDeletingId(null)}
                onConfirm={handleDelete}
                title="Delete User?"
                message="Are you sure you want to completely remove this user from the system? They will no longer be able to log in."
                processing={isDeleting}
            />
        </AuthenticatedLayout>
    );
}
