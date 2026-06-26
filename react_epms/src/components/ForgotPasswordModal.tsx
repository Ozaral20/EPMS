// // src/components/ForgotPasswordModal.tsx
// import React, { useState } from "react";
// import { Mail, X, Loader2, CheckCircle } from "lucide-react";
// import { useForgotPasswordMutation } from "../features/user/userApi";
// import Toast from "./Toast";

// interface ForgotPasswordModalProps {
//   isOpen: boolean;
//   onClose: () => void;
// }

// const ForgotPasswordModal: React.FC<ForgotPasswordModalProps> = ({
//   isOpen,
//   onClose,
// }) => {
//   const [email, setEmail] = useState("");
//   const [submitted, setSubmitted] = useState(false);
//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error" | "info";
//   } | null>(null);

//   const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

//   if (!isOpen) return null;

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();

//     if (!email) {
//       setToast({
//         message: "Please enter your email address.",
//         type: "error",
//       });
//       return;
//     }

//     try {
//       const result = await forgotPassword({ email }).unwrap();
//       setSubmitted(true);
//       setToast({
//         message: result.message,
//         type: "success",
//       });
//     } catch (error: any) {
//       setToast({
//         message:
//           error?.data?.error || "Failed to send request. Please try again.",
//         type: "error",
//       });
//     }
//   };

//   return (
//     <>
//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//           duration={5000}
//         />
//       )}

//       <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
//         <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 animate-fadeIn">
//           {/* Modal Header */}
//           <div className="flex justify-between items-center p-6 border-b">
//             <div className="flex items-center space-x-2">
//               <div
//                 className="w-10 h-10 rounded-xl flex items-center justify-center"
//                 style={{ backgroundColor: "#044f76" }}
//               >
//                 <Mail className="w-5 h-5 text-white" />
//               </div>
//               <h2 className="text-2xl font-bold" style={{ color: "#044f76" }}>
//                 Forgot Password?
//               </h2>
//             </div>
//             <button
//               onClick={onClose}
//               className="text-gray-400 hover:text-gray-600 transition-colors"
//             >
//               <X className="w-5 h-5" />
//             </button>
//           </div>

//           {/* Modal Body */}
//           {!submitted ? (
//             <form onSubmit={handleSubmit} className="p-6 space-y-5">
//               <p className="text-gray-600 text-sm">
//                 Enter your email address and we'll notify an administrator to
//                 reset your password.
//               </p>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Email Address
//                 </label>
//                 <div className="relative">
//                   <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
//                   <input
//                     type="email"
//                     value={email}
//                     onChange={(e) => setEmail(e.target.value)}
//                     className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
//                     placeholder="your-email@example.com"
//                     required
//                   />
//                 </div>
//               </div>

//               <button
//                 type="submit"
//                 disabled={isLoading}
//                 className="w-full py-2.5 rounded-lg text-white font-medium transition-colors disabled:opacity-50"
//                 style={{ backgroundColor: "#044f76" }}
//               >
//                 {isLoading ? (
//                   <div className="flex items-center justify-center space-x-2">
//                     <Loader2 className="w-4 h-4 animate-spin" />
//                     <span>Sending...</span>
//                   </div>
//                 ) : (
//                   "Request Password Reset"
//                 )}
//               </button>
//             </form>
//           ) : (
//             <div className="p-6 text-center space-y-4">
//               <div className="flex justify-center">
//                 <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
//                   <CheckCircle className="w-8 h-8 text-green-500" />
//                 </div>
//               </div>
//               <h3 className="text-xl font-semibold text-gray-800">
//                 Request Sent!
//               </h3>
//               <p className="text-gray-600">
//                 An administrator has been notified. You will receive an email
//                 once your password has been reset.
//               </p>
//               <button
//                 onClick={onClose}
//                 className="px-6 py-2 rounded-lg text-white font-medium transition-colors"
//                 style={{ backgroundColor: "#044f76" }}
//               >
//                 Close
//               </button>
//             </div>
//           )}
//         </div>
//       </div>
//     </>
//   );
// };

// export default ForgotPasswordModal;

// src/components/ForgotPasswordModal.tsx
import React, { useState } from "react";
import { Mail, X, Loader2, CheckCircle } from "lucide-react";
import { useForgotPasswordMutation } from "../features/user/userApi";
import Toast from "./Toast";

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ForgotPasswordModal: React.FC<ForgotPasswordModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

  // ✅ Debug log

  if (!isOpen) return null;

  const handleClose = () => {
    setEmail("");
    setSubmitted(false);
    setStatusMessage(null);
    setToast(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      const message = "Please enter your email address.";
      setStatusMessage({
        message,
        type: "error",
      });
      setToast({
        message,
        type: "error",
      });
      return;
    }

    try {
      const result = await forgotPassword({ email }).unwrap();
      const message =
        result.message || "Password reset request sent successfully.";
      setSubmitted(true);
      setStatusMessage({
        message,
        type: "success",
      });
      setToast({
        message,
        type: "success",
      });
    } catch (error: any) {
      const message =
        error?.data?.message ||
        error?.data?.error ||
        "Failed to send request. Please try again.";
      setStatusMessage({
        message,
        type: "error",
      });
      setToast({
        message,
        type: "error",
      });
    }
  };

  return (
    <>
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
          duration={5000}
        />
      )}

      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4">
          {/* Modal Header */}
          <div className="flex justify-between items-center p-6 border-b">
            <div className="flex items-center space-x-2">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: "#044f76" }}
              >
                <Mail className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl font-bold" style={{ color: "#044f76" }}>
                Forgot Password?
              </h2>
            </div>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Body */}
          {!submitted ? (
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <p className="text-gray-600 text-sm">
                Enter your email address and we'll notify an administrator to
                reset your password.
              </p>

              {statusMessage && (
                <div
                  className={`rounded-lg border px-4 py-3 text-sm ${
                    statusMessage.type === "error"
                      ? "border-red-200 bg-red-50 text-red-700"
                      : statusMessage.type === "success"
                        ? "border-green-200 bg-green-50 text-green-700"
                        : "border-blue-200 bg-blue-50 text-blue-700"
                  }`}
                >
                  {statusMessage.message}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
                    placeholder="your-email@example.com"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 rounded-lg text-white font-medium transition-colors disabled:opacity-50"
                style={{ backgroundColor: "#044f76" }}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center space-x-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending...</span>
                  </div>
                ) : (
                  "Request Password Reset"
                )}
              </button>
            </form>
          ) : (
            <div className="p-6 text-center space-y-4">
              <div className="flex justify-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-8 h-8 text-green-500" />
                </div>
              </div>
              <h3 className="text-xl font-semibold text-gray-800">
                Request Sent!
              </h3>
              <p className="text-gray-600">
                An administrator has been notified. You will receive an email
                once your password has been reset.
              </p>
              <button
                onClick={handleClose}
                className="px-6 py-2 rounded-lg text-white font-medium transition-colors"
                style={{ backgroundColor: "#044f76" }}
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default ForgotPasswordModal;
