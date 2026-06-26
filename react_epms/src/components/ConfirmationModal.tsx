// components/ConfirmationModal.tsx
import React from "react";
import { AlertCircle, CheckCircle, XCircle, X } from "lucide-react";

interface ConfirmationModalProps {
    isOpen: boolean;
    title: string;
    message: string;
    details?: string[];
    confirmText?: string;
    cancelText?: string;
    confirmVariant?: "danger" | "success" | "warning" | "info";
    onConfirm: () => void;
    onCancel: () => void;
    isLoading?: boolean;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
    isOpen,
    title,
    message,
    details,
    confirmText = "Confirm",
    cancelText = "Cancel",
    confirmVariant = "warning",
    onConfirm,
    onCancel,
    isLoading = false,
}) => {
    if (!isOpen) return null;

    const getConfirmButtonStyles = () => {
        switch (confirmVariant) {
            case "danger":
                return "bg-red-600 hover:bg-red-700 focus:ring-red-500";
            case "success":
                return "bg-green-600 hover:bg-green-700 focus:ring-green-500";
            case "info":
                return "bg-blue-600 hover:bg-blue-700 focus:ring-blue-500";
            default:
                return "bg-amber-600 hover:bg-amber-700 focus:ring-amber-500";
        }
    };

    const getIcon = () => {
        switch (confirmVariant) {
            case "danger":
                return <XCircle className="w-6 h-6 text-red-600" />;
            case "success":
                return <CheckCircle className="w-6 h-6 text-green-600" />;
            default:
                return <AlertCircle className="w-6 h-6 text-amber-600" />;
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div 
                className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
                onClick={onCancel}
            />
            
            {/* Modal */}
            <div className="relative bg-white rounded-xl shadow-xl max-w-md w-full mx-4 transform transition-all">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                    <div className="flex items-center gap-3">
                        {getIcon()}
                        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                    </div>
                    <button
                        onClick={onCancel}
                        className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-5">
                    <p className="text-gray-600">{message}</p>
                    
                    {details && details.length > 0 && (
                        <ul className="mt-3 space-y-1.5 bg-gray-50 rounded-lg p-3">
                            {details.map((detail, index) => (
                                <li key={index} className="text-sm text-gray-600 flex items-start gap-2">
                                    <span className="text-amber-500">•</span>
                                    {detail}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-3 p-4 border-t border-gray-200 bg-gray-50/50 rounded-b-xl">
                    <button
                        onClick={onCancel}
                        disabled={isLoading}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                    >
                        {cancelText}
                    </button>
                    <button
                        onClick={onConfirm}
                        disabled={isLoading}
                        className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-all flex items-center gap-2 disabled:opacity-50 ${getConfirmButtonStyles()}`}
                    >
                        {isLoading && (
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                        )}
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmationModal;