// // src/pages/admin/ChangePassword.tsx
// import React, { useState } from "react";
// import Toast from "../../components/Toast";
// import { Lock, Eye, EyeOff, AlertCircle, CheckCircle, Shield } from "lucide-react";
// import { api } from "../../services/api"; // ✅ Use your existing API setup

// interface ToastState {
//   message: string;
//   type: "success" | "error" | "info";
// }

// type PasswordField = "current" | "new" | "confirm";

// const ChangePassword: React.FC = () => {
//   const [formData, setFormData] = useState({
//     currentPassword: "",
//     newPassword: "",
//     confirmPassword: "",
//   });

//   const [showPasswords, setShowPasswords] = useState<Record<PasswordField, boolean>>({
//     current: false,
//     new: false,
//     confirm: false,
//   });

//   const [errors, setErrors] = useState<Record<string, string>>({});
//   const [backendError, setBackendError] = useState("");
//   const [toast, setToast] = useState<ToastState | null>(null);
//   const [isLoading, setIsLoading] = useState(false);

//   const handleChange = (field: string, value: string) => {
//     setFormData(prev => ({ ...prev, [field]: value }));
//     setErrors(prev => ({ ...prev, [field]: "" }));
//     setBackendError("");
//   };

//   const toggleShowPassword = (field: PasswordField) => {
//     setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }));
//   };

//   const validate = (): boolean => {
//     const newErrors: Record<string, string> = {};

//     if (!formData.currentPassword) {
//       newErrors.currentPassword = "Current password is required";
//     }

//     if (!formData.newPassword) {
//       newErrors.newPassword = "New password is required";
//     } else {
//       if (formData.newPassword.length < 8) {
//         newErrors.newPassword = "Password must be at least 8 characters";
//       } else if (formData.newPassword.length > 15) {
//         newErrors.newPassword = "Password must not exceed 15 characters";
//       } else if (!/[A-Z]/.test(formData.newPassword)) {
//         newErrors.newPassword = "Must contain at least one uppercase letter";
//       } else if (!/[a-z]/.test(formData.newPassword)) {
//         newErrors.newPassword = "Must contain at least one lowercase letter";
//       } else if (!/[0-9]/.test(formData.newPassword)) {
//         newErrors.newPassword = "Must contain at least one number";
//       } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(formData.newPassword)) {
//         newErrors.newPassword = "Must contain at least one special character";
//       }
//     }

//     if (!formData.confirmPassword) {
//       newErrors.confirmPassword = "Please confirm your new password";
//     } else if (formData.newPassword && formData.confirmPassword !== formData.newPassword) {
//       newErrors.confirmPassword = "Passwords do not match";
//     }

//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setBackendError("");

//     if (!validate()) return;

//     setIsLoading(true);
//     try {
//       // ✅ Use your API base URL from your existing setup
//       const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:8080/api/v1";
//       const token = localStorage.getItem("token") || sessionStorage.getItem("token");
      
//       console.log("🔑 Sending change password request to:", `${baseUrl}/user/change-password`);
      
//       const response = await fetch(`${baseUrl}/user/change-password`, {
//         method: "PUT",
//         headers: {
//           "Content-Type": "application/json",
//           "Authorization": `Bearer ${token}`,
//         },
//         body: JSON.stringify({
//           currentPassword: formData.currentPassword,
//           newPassword: formData.newPassword,
//           confirmPassword: formData.confirmPassword,
//         }),
//       });

//       console.log("📥 Response status:", response.status);

//       // ✅ Check if response has content before parsing JSON
//       const text = await response.text();
//       console.log("📄 Response text:", text);
      
//       let data: any = {};
//       if (text) {
//         try {
//           data = JSON.parse(text);
//         } catch (parseError) {
//           console.error("❌ Failed to parse response:", parseError);
//         }
//       }

//       if (response.ok) {
//         setToast({ message: data.message || "Password changed successfully", type: "success" });
//         setFormData({ currentPassword: "", newPassword: "", confirmPassword: "" });
//       } else {
//         const errorMsg: string = data.error || data.message || `Request failed with status ${response.status}`;
//         console.log("❌ Error message:", errorMsg);
        
//         if (errorMsg.toLowerCase().includes("current password")) {
//           setErrors(prev => ({ ...prev, currentPassword: errorMsg }));
//         } else if (errorMsg.toLowerCase().includes("same as current")) {
//           setErrors(prev => ({ ...prev, newPassword: errorMsg }));
//         } else if (errorMsg.toLowerCase().includes("confirm")) {
//           setErrors(prev => ({ ...prev, confirmPassword: errorMsg }));
//         } else {
//           setBackendError(errorMsg);
//         }
//       }
//     } catch (error: any) {
//       console.error("❌ Network error:", error);
//       // ✅ More specific error messages
//       if (error.name === "TypeError" && error.message === "Failed to fetch") {
//         setBackendError("Unable to connect to server. Please check your connection and try again.");
//       } else {
//         setBackendError("Network error: " + (error.message || "Unknown error"));
//       }
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const requirements = [
//     { met: formData.newPassword.length >= 8 && formData.newPassword.length <= 15, label: "8-15 characters" },
//     { met: /[A-Z]/.test(formData.newPassword), label: "One uppercase letter" },
//     { met: /[a-z]/.test(formData.newPassword), label: "One lowercase letter" },
//     { met: /[0-9]/.test(formData.newPassword), label: "One number" },
//     { met: /[!@#$%^&*(),.?":{}|<>]/.test(formData.newPassword), label: "One special character" },
//   ];

//   const allRequirementsMet = requirements.every(r => r.met);
//   const passwordsMatch = formData.newPassword && formData.confirmPassword && 
//                           formData.newPassword === formData.confirmPassword;

//   return (
//     <div className="max-w-lg mx-auto p-6">
//       {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

//       <div className="mb-6">
//         <h2 className="text-lg font-semibold text-gray-800">Change Password</h2>
//         <p className="text-sm text-gray-500 mt-1">Update your account password</p>
//       </div>

//       <form onSubmit={handleSubmit} className="space-y-5">
//         {backendError && (
//           <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
//             <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
//             <p className="text-sm text-red-700">{backendError}</p>
//           </div>
//         )}

//         {/* Current Password */}
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
//           <div className="relative">
//             <input
//               type={showPasswords.current ? "text" : "password"}
//               value={formData.currentPassword}
//               onChange={(e) => handleChange("currentPassword", e.target.value)}
//               className={`w-full px-3 py-2.5 pr-10 border rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-colors ${
//                 errors.currentPassword ? "border-red-400" : "border-gray-300"
//               }`}
//               placeholder="Enter current password"
//             />
//             <button
//               type="button"
//               onClick={() => toggleShowPassword("current")}
//               className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
//             >
//               {showPasswords.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
//             </button>
//           </div>
//           {errors.currentPassword && (
//             <p className="mt-1 text-xs text-red-600">{errors.currentPassword}</p>
//           )}
//         </div>

//         {/* New Password */}
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
//           <div className="relative">
//             <input
//               type={showPasswords.new ? "text" : "password"}
//               value={formData.newPassword}
//               onChange={(e) => handleChange("newPassword", e.target.value)}
//               className={`w-full px-3 py-2.5 pr-10 border rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-colors ${
//                 errors.newPassword ? "border-red-400" : "border-gray-300"
//               }`}
//               placeholder="Enter new password"
//             />
//             <button
//               type="button"
//               onClick={() => toggleShowPassword("new")}
//               className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
//             >
//               {showPasswords.new ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
//             </button>
//           </div>
//           {errors.newPassword && (
//             <p className="mt-1 text-xs text-red-600">{errors.newPassword}</p>
//           )}

//           {formData.newPassword && !allRequirementsMet && (
//             <div className="mt-3 bg-gray-50 rounded-lg p-3 border border-gray-200">
//               <p className="text-xs font-medium text-gray-600 mb-2">Password Requirements:</p>
//               <div className="space-y-1.5">
//                 {requirements.map((req, idx) => (
//                   <div key={idx} className={`flex items-center gap-2 text-xs ${req.met ? "text-green-600" : "text-gray-500"}`}>
//                     {req.met ? (
//                       <CheckCircle className="w-3.5 h-3.5 text-green-500" />
//                     ) : (
//                       <div className="w-3.5 h-3.5 rounded-full border-2 border-gray-300" />
//                     )}
//                     {req.label}
//                   </div>
//                 ))}
//               </div>
//             </div>
//           )}
//         </div>

//         {/* Confirm Password */}
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
//           <div className="relative">
//             <input
//               type={showPasswords.confirm ? "text" : "password"}
//               value={formData.confirmPassword}
//               onChange={(e) => handleChange("confirmPassword", e.target.value)}
//               className={`w-full px-3 py-2.5 pr-10 border rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-colors ${
//                 errors.confirmPassword ? "border-red-400" : passwordsMatch ? "border-green-400" : "border-gray-300"
//               }`}
//               placeholder="Confirm new password"
//             />
//             <button
//               type="button"
//               onClick={() => toggleShowPassword("confirm")}
//               className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
//             >
//               {showPasswords.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
//             </button>
//           </div>
//           {errors.confirmPassword ? (
//             <p className="mt-1 text-xs text-red-600">{errors.confirmPassword}</p>
//           ) : passwordsMatch ? (
//             <p className="mt-1 text-xs text-green-600 flex items-center gap-1">
//               <CheckCircle className="w-3 h-3" /> Passwords match
//             </p>
//           ) : null}
//         </div>

//         <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 flex items-start gap-2">
//           <Shield className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
//           <p className="text-xs text-amber-700">
//             Use a strong password that you don't use elsewhere. Never share your password with anyone.
//           </p>
//         </div>

//         <button
//           type="submit"
//           disabled={isLoading}
//           className="w-full py-2.5 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] transition-colors font-medium text-sm flex items-center justify-center gap-2 disabled:opacity-50"
//         >
//           {isLoading ? (
//             <>
//               <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
//               Changing...
//             </>
//           ) : (
//             <>
//               <Lock className="w-4 h-4" />
//               Change Password
//             </>
//           )}
//         </button>
//       </form>
//     </div>
//   );
// };

// export default ChangePassword;


// src/pages/admin/ChangePassword.tsx
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Toast from "../../components/Toast";
import { Lock, Eye, EyeOff, AlertCircle, CheckCircle, Shield } from "lucide-react";
import type { RootState } from "../../app/store";
import { logout } from "../../features/auth/authSlice";

interface ToastState {
  message: string;
  type: "success" | "error" | "info";
}

type PasswordField = "current" | "new" | "confirm";

const ChangePassword: React.FC = () => {
  const dispatch = useDispatch();
  
  // ✅ Get token from Redux state - matching your baseQuery.ts
  const token = useSelector((state: RootState) => state.auth.accessToken);
  
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState<Record<PasswordField, boolean>>({
    current: false,
    new: false,
    confirm: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [backendError, setBackendError] = useState("");
  const [toast, setToast] = useState<ToastState | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: "" }));
    setBackendError("");
  };

  const toggleShowPassword = (field: PasswordField) => {
    setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.currentPassword) {
      newErrors.currentPassword = "Current password is required";
    }

    if (!formData.newPassword) {
      newErrors.newPassword = "New password is required";
    } else {
      if (formData.newPassword.length < 8) {
        newErrors.newPassword = "Password must be at least 8 characters";
      } else if (formData.newPassword.length > 15) {
        newErrors.newPassword = "Password must not exceed 15 characters";
      } else if (!/[A-Z]/.test(formData.newPassword)) {
        newErrors.newPassword = "Must contain at least one uppercase letter";
      } else if (!/[a-z]/.test(formData.newPassword)) {
        newErrors.newPassword = "Must contain at least one lowercase letter";
      } else if (!/[0-9]/.test(formData.newPassword)) {
        newErrors.newPassword = "Must contain at least one number";
      } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(formData.newPassword)) {
        newErrors.newPassword = "Must contain at least one special character";
      }
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your new password";
    } else if (formData.newPassword && formData.confirmPassword !== formData.newPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBackendError("");

    if (!validate()) return;

    setIsLoading(true);
    try {
      const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:8080/api/v1";
      
      // ✅ Check if token exists
      if (!token) {
        setToast({ message: "You are not logged in. Please log in again.", type: "error" });
        setIsLoading(false);
        return;
      }

      const response = await fetch(`${baseUrl}/user/change-password`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
          confirmPassword: formData.confirmPassword,
        }),
      });

      // ✅ Handle 401/403 - Token expired or unauthorized
      if (response.status === 401 || response.status === 403) {
        // Dispatch logout to clear Redux state
        dispatch(logout());
        
        // Clear storage
        sessionStorage.clear();
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        
        setToast({ 
          message: "Your session has expired. Please log in again.", 
          type: "error" 
        });
        setIsLoading(false);
        return;
      }

      // ✅ Parse response
      const text = await response.text();
      let data: any = {};
      if (text) {
        try { 
          data = JSON.parse(text); 
        } catch {
          data = { error: text };
        }
      }

      if (response.ok) {
        setToast({ message: data.message || "Password changed successfully", type: "success" });
        setFormData({ currentPassword: "", newPassword: "", confirmPassword: "" });
      } else {
        // ✅ Show the ACTUAL error from backend
        const errorMsg: string = data.error || data.message || "Failed to change password";
        
        // Map error to the correct field
        if (errorMsg.toLowerCase().includes("current password")) {
          setErrors(prev => ({ ...prev, currentPassword: errorMsg }));
        } else if (errorMsg.toLowerCase().includes("new password") || 
                   errorMsg.toLowerCase().includes("same as current") ||
                   errorMsg.toLowerCase().includes("must contain") ||
                   errorMsg.toLowerCase().includes("at least") ||
                   errorMsg.toLowerCase().includes("between")) {
          setErrors(prev => ({ ...prev, newPassword: errorMsg }));
        } else if (errorMsg.toLowerCase().includes("confirm") || 
                   errorMsg.toLowerCase().includes("do not match")) {
          setErrors(prev => ({ ...prev, confirmPassword: errorMsg }));
        } else {
          setBackendError(errorMsg);
        }
      }
    } catch (error: any) {
      console.error("❌ Network error:", error);
      if (error.name === "TypeError" && error.message === "Failed to fetch") {
        setBackendError("Unable to connect to server. Please check your connection.");
      } else {
        setBackendError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const requirements = [
    { met: formData.newPassword.length >= 8 && formData.newPassword.length <= 15, label: "8-15 characters" },
    { met: /[A-Z]/.test(formData.newPassword), label: "One uppercase letter" },
    { met: /[a-z]/.test(formData.newPassword), label: "One lowercase letter" },
    { met: /[0-9]/.test(formData.newPassword), label: "One number" },
    { met: /[!@#$%^&*(),.?":{}|<>]/.test(formData.newPassword), label: "One special character" },
  ];

  const allRequirementsMet = requirements.every(r => r.met);
  const passwordsMatch = formData.newPassword && formData.confirmPassword && 
                          formData.newPassword === formData.confirmPassword;

  return (
    <div className="max-w-lg mx-auto p-6">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-800">Change Password</h2>
        <p className="text-sm text-gray-500 mt-1">Update your account password</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {backendError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{backendError}</p>
          </div>
        )}

        {/* Current Password */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
          <div className="relative">
            <input
              type={showPasswords.current ? "text" : "password"}
              value={formData.currentPassword}
              onChange={(e) => handleChange("currentPassword", e.target.value)}
              className={`w-full px-3 py-2.5 pr-10 border rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-colors ${
                errors.currentPassword ? "border-red-400 bg-red-50" : "border-gray-300"
              }`}
              placeholder="Enter current password"
            />
            <button
              type="button"
              onClick={() => toggleShowPassword("current")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPasswords.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.currentPassword && (
            <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" /> {errors.currentPassword}
            </p>
          )}
        </div>

        {/* New Password */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
          <div className="relative">
            <input
              type={showPasswords.new ? "text" : "password"}
              value={formData.newPassword}
              onChange={(e) => handleChange("newPassword", e.target.value)}
              className={`w-full px-3 py-2.5 pr-10 border rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-colors ${
                errors.newPassword ? "border-red-400 bg-red-50" : "border-gray-300"
              }`}
              placeholder="Enter new password"
            />
            <button
              type="button"
              onClick={() => toggleShowPassword("new")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPasswords.new ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.newPassword && (
            <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" /> {errors.newPassword}
            </p>
          )}

          {formData.newPassword && !allRequirementsMet && (
            <div className="mt-3 bg-gray-50 rounded-lg p-3 border border-gray-200">
              <p className="text-xs font-medium text-gray-600 mb-2">Password Requirements:</p>
              <div className="space-y-1.5">
                {requirements.map((req, idx) => (
                  <div key={idx} className={`flex items-center gap-2 text-xs ${req.met ? "text-green-600" : "text-gray-500"}`}>
                    {req.met ? (
                      <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                    ) : (
                      <div className="w-3.5 h-3.5 rounded-full border-2 border-gray-300" />
                    )}
                    {req.label}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
          <div className="relative">
            <input
              type={showPasswords.confirm ? "text" : "password"}
              value={formData.confirmPassword}
              onChange={(e) => handleChange("confirmPassword", e.target.value)}
              className={`w-full px-3 py-2.5 pr-10 border rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-colors ${
                errors.confirmPassword ? "border-red-400 bg-red-50" : passwordsMatch ? "border-green-400 bg-green-50" : "border-gray-300"
              }`}
              placeholder="Confirm new password"
            />
            <button
              type="button"
              onClick={() => toggleShowPassword("confirm")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPasswords.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.confirmPassword ? (
            <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" /> {errors.confirmPassword}
            </p>
          ) : passwordsMatch ? (
            <p className="mt-1 text-xs text-green-600 flex items-center gap-1">
              <CheckCircle className="w-3 h-3" /> Passwords match
            </p>
          ) : null}
        </div>

        <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 flex items-start gap-2">
          <Shield className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-amber-700">
            Use a strong password that you don't use elsewhere. Never share your password with anyone.
          </p>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-2.5 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] transition-colors font-medium text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
              Changing...
            </>
          ) : (
            <>
              <Lock className="w-4 h-4" />
              Change Password
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default ChangePassword;