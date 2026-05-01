import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, useForm, usePage } from "@inertiajs/react";
import { Icon } from "@iconify/react";
import { useState, FormEventHandler } from "react";
import Modal from "@/Components/Modal";
import TextInput from "@/Components/TextInput";
import InputLabel from "@/Components/InputLabel";
import InputError from "@/Components/InputError";

interface User {
    id: number;
    name: string;
    username: string;
    role: string;
    created_at: string;
}

export default function UserManagement({ users }: { users: User[] }) {
    const { flash } = usePage<any>().props;
    const currentUserId = usePage<any>().props.auth.user.id;

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);

    const {
        data,
        setData,
        post,
        patch,
        delete: destroy,
        processing,
        errors,
        reset,
        clearErrors,
    } = useForm({
        name: "",
        username: "",
        role: "staff",
        password: "",
    });

    const openModal = (user: User | null = null) => {
        clearErrors();
        if (user) {
            setEditingUser(user);
            setData({
                name: user.name,
                username: user.username,
                role: user.role,
                password: "",
            });
        } else {
            setEditingUser(null);
            setData({ name: "", username: "", role: "staff", password: "" });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setTimeout(() => reset(), 300);
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingUser) {
            patch(route("users.update", editingUser.id), {
                onSuccess: () => closeModal(),
            });
        } else {
            post(route("users.store"), { onSuccess: () => closeModal() });
        }
    };

    const handleDelete = (userId: number) => {
        if (
            confirm(
                "Are you sure you want to delete this user? This action cannot be undone.",
            )
        ) {
            // Notice how we pass the ID here
            destroy(route("users.destroy", userId));
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="font-bold text-xl text-slate-800 leading-tight">
                    User Management
                </h2>
            }
        >
            <Head title="User Management - RHU Gerona" />

            <div className="py-12 max-w-7xl mx-auto sm:px-6 lg:px-8">
                {/* Flash Messages */}
                {flash?.success && (
                    <div className="mb-6 bg-emerald-100 border border-emerald-400 text-emerald-700 px-4 py-3 rounded-xl flex items-center gap-3 shadow-sm">
                        <Icon
                            icon="solar:check-circle-bold-duotone"
                            className="w-6 h-6"
                        />
                        <span className="font-semibold">{flash.success}</span>
                    </div>
                )}
                {flash?.error && (
                    <div className="mb-6 bg-rose-100 border border-rose-400 text-rose-700 px-4 py-3 rounded-xl flex items-center gap-3 shadow-sm">
                        <Icon
                            icon="solar:danger-triangle-bold-duotone"
                            className="w-6 h-6"
                        />
                        <span className="font-semibold">{flash.error}</span>
                    </div>
                )}

                <div className="bg-white shadow-xl sm:rounded-2xl overflow-hidden border border-slate-100">
                    {/* Header & Add Button */}
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                            <Icon
                                icon="solar:users-group-two-rounded-bold-duotone"
                                className="w-6 h-6 text-emerald-600"
                            />
                            System Accounts
                        </h3>
                        <button
                            onClick={() => openModal()}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-lg shadow transition-all flex items-center gap-2 text-sm"
                        >
                            <Icon
                                icon="solar:user-plus-bold-duotone"
                                className="w-5 h-5"
                            />
                            Add New User
                        </button>
                    </div>

                    {/* Users Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
                                    <th className="px-6 py-4 font-bold">
                                        Name
                                    </th>
                                    <th className="px-6 py-4 font-bold">
                                        Username
                                    </th>
                                    <th className="px-6 py-4 font-bold">
                                        Role
                                    </th>
                                    <th className="px-6 py-4 font-bold text-right">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {users.map((user) => (
                                    <tr
                                        key={user.id}
                                        className="hover:bg-slate-50/80 transition-colors"
                                    >
                                        <td className="px-6 py-4 font-semibold text-slate-800">
                                            {user.name}
                                        </td>
                                        <td className="px-6 py-4 text-slate-600 font-mono text-sm">
                                            {user.username}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
                                                    user.role === "admin"
                                                        ? "bg-emerald-100 text-emerald-700"
                                                        : "bg-blue-100 text-blue-700"
                                                }`}
                                            >
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 flex justify-end gap-3">
                                            <button
                                                onClick={() => openModal(user)}
                                                className="text-slate-400 hover:text-emerald-600 transition-colors"
                                                title="Edit User"
                                            >
                                                <Icon
                                                    icon="solar:pen-bold-duotone"
                                                    className="w-5 h-5"
                                                />
                                            </button>
                                            {currentUserId !== user.id && (
                                                <button
                                                    onClick={() =>
                                                        handleDelete(user.id)
                                                    }
                                                    className="text-slate-400 hover:text-rose-600 transition-colors"
                                                    title="Delete User"
                                                >
                                                    <Icon
                                                        icon="solar:trash-bin-trash-bold-duotone"
                                                        className="w-5 h-5"
                                                    />
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Add/Edit User Modal */}
            <Modal show={isModalOpen} onClose={closeModal}>
                <form onSubmit={submit} className="p-8">
                    <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                        <Icon
                            icon={
                                editingUser
                                    ? "solar:pen-bold-duotone"
                                    : "solar:user-plus-bold-duotone"
                            }
                            className="w-6 h-6 text-emerald-600"
                        />
                        {editingUser ? "Edit User Account" : "Add New User"}
                    </h2>

                    <div className="space-y-5">
                        <div>
                            <InputLabel htmlFor="name" value="Full Name" />
                            <TextInput
                                id="name"
                                value={data.name}
                                onChange={(e) =>
                                    setData("name", e.target.value)
                                }
                                className="mt-1 block w-full"
                                required
                            />
                            <InputError
                                message={errors.name}
                                className="mt-2"
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="username"
                                value="Login Username"
                            />
                            <TextInput
                                id="username"
                                value={data.username}
                                onChange={(e) =>
                                    setData("username", e.target.value)
                                }
                                className="mt-1 block w-full font-mono text-sm"
                                required
                            />
                            <InputError
                                message={errors.username}
                                className="mt-2"
                            />
                        </div>

                        <div>
                            <InputLabel htmlFor="role" value="Account Role" />
                            <select
                                id="role"
                                value={data.role}
                                onChange={(e) =>
                                    setData("role", e.target.value)
                                }
                                className="mt-1 block w-full border-slate-300 focus:border-emerald-500 focus:ring-emerald-500 rounded-md shadow-sm"
                            >
                                <option value="staff">
                                    Staff (Queue Control Only)
                                </option>
                                <option value="admin">
                                    Administrator (Full Access)
                                </option>
                            </select>
                            <InputError
                                message={errors.role}
                                className="mt-2"
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="password"
                                value={
                                    editingUser
                                        ? "New Password (leave blank to keep current)"
                                        : "Password"
                                }
                            />
                            <TextInput
                                id="password"
                                type="password"
                                value={data.password}
                                onChange={(e) =>
                                    setData("password", e.target.value)
                                }
                                className="mt-1 block w-full"
                                required={!editingUser}
                            />
                            <InputError
                                message={errors.password}
                                className="mt-2"
                            />
                        </div>
                    </div>

                    <div className="mt-8 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={closeModal}
                            className="px-5 py-2.5 text-slate-600 font-bold hover:bg-slate-100 rounded-lg transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow transition-colors disabled:opacity-70"
                        >
                            {processing ? "Saving..." : "Save Account"}
                        </button>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
