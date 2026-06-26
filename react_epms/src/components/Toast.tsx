// // components/Toast.tsx
// import { useEffect } from 'react';
// import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

// interface ToastProps {
//     message: string;
//     type: 'success' | 'error' | 'info';
//     onClose: () => void;
//     duration?: number;
// }

// const Toast = ({ message, type, onClose, duration = 3000 }: ToastProps) => {
//     useEffect(() => {
//         const timer = setTimeout(() => {
//             onClose();
//         }, duration);
//         return () => clearTimeout(timer);
//     }, [duration, onClose]);

//     const icons = {
//         success: <CheckCircle className="w-5 h-5 text-green-500" />,
//         error: <AlertCircle className="w-5 h-5 text-red-500" />,
//         info: <Info className="w-5 h-5 text-blue-500" />
//     };

//     const bgColors = {
//         success: 'bg-green-50 border-green-200',
//         error: 'bg-red-50 border-red-200',
//         info: 'bg-blue-50 border-blue-200'
//     };

//     return (
//         <div className={`fixed top-20 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg border animate-slide-in ${bgColors[type]}`}>
//             {icons[type]}
//             <span className="text-sm text-gray-700">{message}</span>
//             <button onClick={onClose} className="ml-2 hover:opacity-70">
//                 <X className="w-4 h-4 text-gray-500" />
//             </button>
//         </div>
//     );
// };

// export default Toast;
// components/Toast.tsx
import { useEffect } from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

interface ToastProps {
    message: string;
    title?: string;
    type: 'success' | 'error' | 'info' | 'warning';
    onClose: () => void;
    duration?: number;
}

const Toast = ({ message, title, type, onClose, duration = 3000 }: ToastProps) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, duration);
        return () => clearTimeout(timer);
    }, [duration, onClose]);

    const icons = {
        success: <CheckCircle className="w-5 h-5 text-green-500" />,
        error: <AlertCircle className="w-5 h-5 text-red-500" />,
        info: <Info className="w-5 h-5 text-blue-500" />,
        warning: <AlertTriangle className="w-5 h-5 text-yellow-500" />
    };

    const bgColors = {
        success: 'bg-green-50 border-green-200',
        error: 'bg-red-50 border-red-200',
        info: 'bg-blue-50 border-blue-200',
        warning: 'bg-yellow-50 border-yellow-200'
    };

    const textColors = {
        success: 'text-green-800',
        error: 'text-red-800',
        info: 'text-blue-800',
        warning: 'text-yellow-800'
    };

    return (
        <div className={`fixed top-20 right-6 z-[99999] flex items-start gap-3 px-4 py-3 rounded-lg shadow-lg border animate-slide-in ${bgColors[type]}`}>
            <div className="flex-shrink-0">
                {icons[type]}
            </div>
            <div className="flex-1">
                {title && (
                    <p className={`font-semibold text-sm ${textColors[type]}`}>{title}</p>
                )}
                <p className="text-sm text-gray-700">{message}</p>
            </div>
            <button onClick={onClose} className="flex-shrink-0 hover:opacity-70">
                <X className="w-4 h-4 text-gray-500" />
            </button>
        </div>
    );
};

export default Toast;