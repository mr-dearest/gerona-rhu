import Modal from "@/Components/Modal";
import SecondaryButton from "@/Components/SecondaryButton";
import { Icon } from "@iconify/react";

interface ConfirmDeleteModalProps {
    show: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    processing?: boolean;
    confirmText?: string;
}

export default function ConfirmDeleteModal({
    show,
    onClose,
    onConfirm,
    title,
    message,
    processing = false,
    confirmText = "Confirm",
}: ConfirmDeleteModalProps) {
    return (
        <Modal show={show} onClose={onClose} maxWidth="md">
            <div className="p-8 text-center relative overflow-hidden">
                {/* Subtle background danger glow */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-rose-500/20 rounded-full blur-3xl pointer-events-none"></div>

                <Icon
                    icon="solar:danger-triangle-bold-duotone"
                    width="72"
                    className="mx-auto text-rose-600 mb-6 drop-shadow-md"
                />

                <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight mb-3 relative z-10">
                    {title}
                </h2>

                <p className="text-slate-600 font-medium mb-8 leading-relaxed relative z-10">
                    {message}
                </p>

                <div className="flex flex-col-reverse sm:flex-row justify-center gap-3 relative z-10">
                    <SecondaryButton
                        onClick={onClose}
                        disabled={processing}
                        className="w-full sm:w-auto justify-center py-3 px-6 text-sm"
                    >
                        Cancel
                    </SecondaryButton>

                    <button
                        onClick={onConfirm}
                        disabled={processing}
                        className={`w-full sm:w-auto px-6 py-3 bg-rose-600 text-white font-bold text-sm uppercase tracking-widest rounded-md shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 ${
                            processing
                                ? "opacity-70 cursor-not-allowed bg-rose-400"
                                : "hover:bg-rose-700"
                        }`}
                    >
                        {processing ? (
                            <>
                                <Icon
                                    icon="solar:spinner-bold-duotone"
                                    className="animate-spin w-5 h-5"
                                />
                                Processing...
                            </>
                        ) : (
                            <>
                                <Icon
                                    icon="solar:trash-bin-trash-bold"
                                    className="w-5 h-5"
                                />
                                {confirmText}
                            </>
                        )}
                    </button>
                </div>
            </div>
        </Modal>
    );
}
