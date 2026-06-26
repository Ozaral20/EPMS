// import { useState, useEffect } from "react";
// import { useLocation, useNavigate } from "react-router-dom";
// import { useDispatch, useSelector } from "react-redux";
// import { useLoginMutation } from "../features/auth/authApi";
// import { loginSuccess } from "../features/auth/authSlice";
// import { useForgotPasswordMutation } from "../features/user/userApi";
// import type { RootState } from "../app/store";
// import {
//   Mail,
//   Lock,
//   LogIn,
//   Eye,
//   EyeOff,
//   X,
//   AlertCircle,
//   UserCog,
//   RefreshCw,
//   ArrowLeft,
//   Loader2,
//   CheckCircle,
// } from "lucide-react";

// const Home = () => {
//   const [showLoginForm, setShowLoginForm] = useState(false);
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [showPassword, setShowPassword] = useState(false);
//   const [error, setError] = useState("");
//   const [showForgotPassword, setShowForgotPassword] = useState(false);
//   const [forgotPasswordEmail, setForgotPasswordEmail] = useState("");
//   const [forgotPasswordSubmitted, setForgotPasswordSubmitted] = useState(false);
//   const [forgotPasswordMessage, setForgotPasswordMessage] = useState<{
//     text: string;
//     type: "success" | "error";
//   } | null>(null);
//   const [imageError, setImageError] = useState(false);

//   // Timer States
//   const [lockoutEndTime, setLockoutEndTime] = useState<string | null>(
//     localStorage.getItem("auth_lockout"),
//   );
//   const [countdown, setCountdown] = useState<string>("");

//   const location = useLocation();
//   const navigate = useNavigate();
//   const dispatch = useDispatch();
//   const [login, { isLoading }] = useLoginMutation();
//   const [forgotPassword, { isLoading: isForgotPasswordLoading }] =
//     useForgotPasswordMutation();
//   const isAuthenticated = useSelector(
//     (state: RootState) => state.auth.isAuthenticated,
//   );

//   // Redirect if authenticated
//   useEffect(() => {
//     if (isAuthenticated) navigate("/dashboard");
//   }, [isAuthenticated, navigate]);

//   useEffect(() => {
//     if (location.pathname === "/forgot-password") {
//       setShowLoginForm(true);
//       setShowForgotPassword(true);
//     }
//   }, [location.pathname]);

//   const clearLockout = () => {
//     setLockoutEndTime(null);
//     localStorage.removeItem("auth_lockout");
//     setCountdown("");
//     setError("");
//   };

//   // Countdown Logic
//   useEffect(() => {
//     if (!lockoutEndTime) return;
//     localStorage.setItem("auth_lockout", lockoutEndTime);

//     const interval = setInterval(() => {
//       const now = new Date().getTime();
//       const end = new Date(lockoutEndTime).getTime();
//       const diff = end - now;

//       if (diff <= 0) {
//         clearLockout();
//         clearInterval(interval);
//       } else {
//         const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
//         const s = Math.floor((diff % (1000 * 60)) / 1000);
//         setCountdown(`${m}m ${s}s`);
//       }
//     }, 1000);
//     return () => clearInterval(interval);
//   }, [lockoutEndTime]);

//   // Login Submit
//   const handleLoginSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError("");

//     try {
//       const result = await login({ email, password }).unwrap();
//       clearLockout();
//       dispatch(
//         loginSuccess({
//           access_token: result.access_token,
//           refresh_token: result.refresh_token,
//           user: result.userInfo,
//         }),
//       );
//     } catch (err: unknown) {
//       const backendMsg =
//         (err as { data?: { message?: string } })?.data?.message || "";

//       if (backendMsg.includes("LOCKED:")) {
//         const timestamp = backendMsg.split("LOCKED:")[1];
//         setLockoutEndTime(timestamp);
//       } else {
//         clearLockout();
//         setError(backendMsg || "Invalid email or password");
//       }
//     }
//   };

//   // Forgot Password Submit
//   const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setForgotPasswordMessage(null);

//     if (!forgotPasswordEmail) {
//       setForgotPasswordMessage({
//         text: "Please enter your email address.",
//         type: "error",
//       });
//       return;
//     }

//     try {
//       const result = await forgotPassword({
//         email: forgotPasswordEmail,
//       }).unwrap();
//       setForgotPasswordSubmitted(true);
//       setForgotPasswordMessage({
//         text:
//           result.message ||
//           "Password reset request has been sent to administrators. You will receive an email once your password has been reset.",
//         type: "success",
//       });

//       // Reset after 5 seconds and go back to login
//       setTimeout(() => {
//         setShowForgotPassword(false);
//         setForgotPasswordSubmitted(false);
//         setForgotPasswordEmail("");
//         setForgotPasswordMessage(null);
//       }, 5000);
//     } catch (error: any) {
//       const message =
//         error?.data?.message ||
//         error?.data?.error ||
//         "Failed to send request. Please try again.";
//       setForgotPasswordMessage({
//         text: message,
//         type: "error",
//       });
//     }
//   };

//   const openForgotPassword = () => {
//     setShowForgotPassword(true);
//     setForgotPasswordSubmitted(false);
//     setForgotPasswordMessage(null);
//     setForgotPasswordEmail("");
//   };

//   const closeForgotPassword = () => {
//     setShowForgotPassword(false);
//     setForgotPasswordSubmitted(false);
//     setForgotPasswordMessage(null);
//     setForgotPasswordEmail("");
//     navigate("/", { replace: true });
//   };

//   return (
//     <>
//       {/* FULL PAGE BACKGROUND IMAGE */}
//       <div 
//         className="min-h-screen flex flex-col relative"
//         style={{ 
//           backgroundImage: !imageError ? `url('/login-bg.png')` : 'none',
//           backgroundSize: 'cover',
//           backgroundPosition: 'center',
//           backgroundAttachment: 'fixed'
//         }}
//       >
//         {/* Dark overlay for better content visibility */}
//         <div className="absolute inset-0 bg-black/50" />
        
//         {/* Fallback gradient if image fails */}
//         {imageError && (
//           <div className="absolute inset-0 bg-gradient-to-br from-[#044f76] to-[#022b3f]" />
//         )}
        
//         {/* Content */}
//         <div className="relative z-10 flex flex-col min-h-screen">
//           {/* Header */}
//           <header
//             className="px-6 py-4 flex items-center justify-between shadow-md bg-transparent"
//           >
//             <div className="flex items-center space-x-2">
//               <div className="w-8 h-8 bg-white rounded flex items-center justify-center font-bold text-[#044f76]">
//                 E
//               </div>
//               <span className="text-white font-bold text-xl">EPMS</span>
//             </div>
//             {!isAuthenticated && !showLoginForm && (
//               <button
//                 onClick={() => setShowLoginForm(true)}
//                 className="text-white flex items-center gap-2 font-medium bg-white/20 backdrop-blur-sm px-4 py-2 rounded-lg hover:bg-white/30 transition-all"
//               >
//                 <LogIn size={18} /> Login
//               </button>
//             )}
//           </header>

//           <main className="flex-1 container mx-auto px-6 py-12 flex items-center justify-center">
//             <div className="flex flex-col md:flex-row gap-12 items-center w-full max-w-6xl">
              
//               {/* LEFT SIDE - TEXT CONTENT (Always visible) */}
//               <div className="w-full md:w-1/2">
//                 <div className="space-y-6 text-white">
//                   <h1 className="text-5xl font-black leading-tight">
//                     Empower Your Performance.
//                   </h1>
//                   <p className="text-white/90 text-lg font-medium">
//                     Manage goals, track progress, and drive results with the
//                     EPMS platform.
//                   </p>
                  
//                   {/* Show Get Started button only when login form is NOT shown */}
//                   {!showLoginForm && (
//                     <button
//                       onClick={() => setShowLoginForm(true)}
//                       className="px-8 py-3 rounded-xl text-white font-bold text-lg shadow-xl hover:translate-y-[-2px] active:translate-y-[0px] transition-all bg-white/20 backdrop-blur-sm hover:bg-white/30"
//                     >
//                       Get Started Now
//                     </button>
//                   )}
//                 </div>
//               </div>

//               {/* RIGHT SIDE - LOGIN FORM */}
//               <div className="w-full md:w-1/2">
//                 {showLoginForm ? (
//                   <div className="bg-white/95 backdrop-blur-sm p-8 rounded-3xl shadow-2xl relative overflow-hidden animate-in zoom-in duration-300">
//                     {/* Back button when in forgot password mode */}
//                     {showForgotPassword ? (
//                       <button
//                         onClick={closeForgotPassword}
//                         className="absolute top-4 left-4 text-gray-400 hover:text-gray-600 transition-colors flex items-center gap-1"
//                       >
//                         <ArrowLeft size={20} />
//                         <span className="text-sm">Back</span>
//                       </button>
//                     ) : (
//                       <button
//                         onClick={() => setShowLoginForm(false)}
//                         className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
//                       >
//                         <X size={24} />
//                       </button>
//                     )}

//                     <h2 className="text-3xl font-black mb-8 text-slate-800 text-center">
//                       {showForgotPassword ? "Reset Password" : "Account Login"}
//                     </h2>

//                     {!showForgotPassword ? (
//                       // LOGIN FORM
//                       <form onSubmit={handleLoginSubmit} className="space-y-5">
//                         <div className="space-y-4">
//                           <div className="relative">
//                             <Mail
//                               className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
//                               size={18}
//                             />
//                             <input
//                               type="email"
//                               placeholder="Email Address"
//                               className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#044f76] transition-all"
//                               value={email}
//                               onChange={(e) => setEmail(e.target.value)}
//                               required
//                             />
//                           </div>
//                           <div className="relative">
//                             <Lock
//                               className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
//                               size={18}
//                             />
//                             <input
//                               type={showPassword ? "text" : "password"}
//                               placeholder="Password"
//                               className="w-full pl-10 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#044f76] transition-all"
//                               value={password}
//                               onChange={(e) => setPassword(e.target.value)}
//                               required
//                             />
//                             <button
//                               type="button"
//                               onClick={() => setShowPassword(!showPassword)}
//                               className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
//                             >
//                               {showPassword ? (
//                                 <EyeOff size={18} />
//                               ) : (
//                                 <Eye size={18} />
//                               )}
//                             </button>
//                           </div>
//                         </div>

//                         <div className="flex justify-end">
//                           <button
//                             type="button"
//                             onClick={openForgotPassword}
//                             className="text-xs font-bold text-[#044f76] hover:underline"
//                           >
//                             Forgot Password?
//                           </button>
//                         </div>

//                         {/* LOCKOUT UI */}
//                         {lockoutEndTime && (
//                           <div className="bg-red-50 border-2 border-red-500 p-5 rounded-2xl space-y-4">
//                             <div className="flex items-center gap-2 text-red-700 font-black text-sm uppercase italic">
//                               <AlertCircle size={20} /> Access Denied
//                             </div>
//                             <div className="bg-white p-3 rounded-xl border border-red-100 flex items-center justify-between">
//                               <span className="text-[10px] font-black text-gray-400 uppercase">
//                                 Retry available in
//                               </span>
//                               <span className="text-2xl font-mono font-black text-red-600">
//                                 {countdown}
//                               </span>
//                             </div>
//                             <div className="pt-3 border-t border-red-100 flex items-start gap-3">
//                               <UserCog
//                                 size={20}
//                                 className="text-[#044f76] shrink-0"
//                               />
//                               <div>
//                                 <p className="text-[11px] font-bold text-[#044f76] uppercase">
//                                   Admin Support
//                                 </p>
//                                 <p className="text-[10px] text-gray-600 leading-tight">
//                                   Contact IT to manually unlock your account
//                                   immediately.
//                                 </p>
//                               </div>
//                             </div>
//                             <button
//                               type="button"
//                               onClick={clearLockout}
//                               className="w-full py-2 bg-[#044f76] text-white text-xs font-bold rounded-lg flex items-center justify-center gap-2 hover:bg-slate-800 transition-all"
//                             >
//                               <RefreshCw size={14} /> I've been unlocked - Try
//                               Again
//                             </button>
//                           </div>
//                         )}

//                         {error && !lockoutEndTime && (
//                           <div className="bg-orange-50 text-orange-700 p-3 rounded-xl text-xs font-bold border border-orange-200 flex items-center gap-2">
//                             <AlertCircle size={16} /> {error}
//                           </div>
//                         )}

//                         <button
//                           type="submit"
//                           disabled={
//                             isLoading || (!!lockoutEndTime && countdown !== "")
//                           }
//                           className="w-full py-4 rounded-xl text-white font-black text-lg transition-all shadow-lg active:scale-95 disabled:bg-gray-300 disabled:shadow-none"
//                           style={{
//                             backgroundColor: lockoutEndTime
//                               ? "#94a3b8"
//                               : "#044f76",
//                           }}
//                         >
//                           {isLoading
//                             ? "Processing..."
//                             : lockoutEndTime
//                               ? "LOCKED"
//                               : "Sign In"}
//                         </button>
//                       </form>
//                     ) : (
//                       // FORGOT PASSWORD FORM
//                       <form
//                         onSubmit={handleForgotPasswordSubmit}
//                         className="space-y-5"
//                       >
//                         <p className="text-gray-600 text-sm text-center">
//                           Enter your email address and we'll notify an
//                           administrator to reset your password.
//                         </p>

//                         {forgotPasswordMessage && (
//                           <div
//                             className={`rounded-xl p-3 text-sm flex items-center gap-2 ${
//                               forgotPasswordMessage.type === "success"
//                                 ? "bg-green-50 text-green-700 border border-green-200"
//                                 : "bg-red-50 text-red-700 border border-red-200"
//                             }`}
//                           >
//                             {forgotPasswordMessage.type === "success" ? (
//                               <CheckCircle size={16} />
//                             ) : (
//                               <AlertCircle size={16} />
//                             )}
//                             {forgotPasswordMessage.text}
//                           </div>
//                         )}

//                         <div>
//                           <label className="block text-sm font-medium text-gray-700 mb-2">
//                             Email Address
//                           </label>
//                           <div className="relative">
//                             <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
//                             <input
//                               type="email"
//                               value={forgotPasswordEmail}
//                               onChange={(e) =>
//                                 setForgotPasswordEmail(e.target.value)
//                               }
//                               className="w-full pl-10 pr-3 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#044f76] transition-all"
//                               placeholder="your-email@example.com"
//                               required
//                               disabled={
//                                 isForgotPasswordLoading || forgotPasswordSubmitted
//                               }
//                             />
//                           </div>
//                         </div>

//                         <button
//                           type="submit"
//                           disabled={
//                             isForgotPasswordLoading || forgotPasswordSubmitted
//                           }
//                           className="w-full py-4 rounded-xl text-white font-black text-lg transition-all shadow-lg hover:translate-y-[-1px] active:scale-95 disabled:bg-gray-300 disabled:shadow-none"
//                           style={{ backgroundColor: "#044f76" }}
//                         >
//                           {isForgotPasswordLoading ? (
//                             <div className="flex items-center justify-center gap-2">
//                               <Loader2 size={20} className="animate-spin" />
//                               <span>Sending...</span>
//                             </div>
//                           ) : forgotPasswordSubmitted ? (
//                             <div className="flex items-center justify-center gap-2">
//                               <CheckCircle size={20} />
//                               <span>Request Sent!</span>
//                             </div>
//                           ) : (
//                             "Request Password Reset"
//                           )}
//                         </button>
//                       </form>
//                     )}
//                   </div>
//                 ) : (
//                   /* Empty div to maintain layout when form is hidden */
//                   <div></div>
//                 )}
//               </div>
//             </div>
//           </main>
//         </div>
//       </div>
//     </>
//   );
// };

// export default Home;

import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useLoginMutation } from "../features/auth/authApi";
import { loginSuccess } from "../features/auth/authSlice";
import { useForgotPasswordMutation } from "../features/user/userApi";
import type { RootState } from "../app/store";
import {
  Mail,
  Lock,
  LogIn,
  Eye,
  EyeOff,
  X,
  AlertCircle,
  UserCog,
  RefreshCw,
  ArrowLeft,
  Loader2,
  CheckCircle,
} from "lucide-react";

const Home = () => {
  const [showLoginForm, setShowLoginForm] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState("");
  const [forgotPasswordSubmitted, setForgotPasswordSubmitted] = useState(false);
  const [forgotPasswordMessage, setForgotPasswordMessage] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);
  const [imageError, setImageError] = useState(false);

  // Timer States
  const [lockoutEndTime, setLockoutEndTime] = useState<string | null>(
    localStorage.getItem("auth_lockout"),
  );
  const [countdown, setCountdown] = useState<string>("");

  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [login, { isLoading }] = useLoginMutation();
  const [forgotPassword, { isLoading: isForgotPasswordLoading }] =
    useForgotPasswordMutation();
  const isAuthenticated = useSelector(
    (state: RootState) => state.auth.isAuthenticated,
  );

  // Redirect if authenticated
  useEffect(() => {
    if (isAuthenticated) navigate("/dashboard");
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (location.pathname === "/forgot-password") {
      setShowLoginForm(true);
      setShowForgotPassword(true);
    }
  }, [location.pathname]);

  const clearLockout = () => {
    setLockoutEndTime(null);
    localStorage.removeItem("auth_lockout");
    setCountdown("");
    setError("");
  };

  // Countdown Logic
  useEffect(() => {
    if (!lockoutEndTime) return;
    localStorage.setItem("auth_lockout", lockoutEndTime);

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const end = new Date(lockoutEndTime).getTime();
      const diff = end - now;

      if (diff <= 0) {
        clearLockout();
        clearInterval(interval);
      } else {
        const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((diff % (1000 * 60)) / 1000);
        setCountdown(`${m}m ${s}s`);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [lockoutEndTime]);

  // Login Submit
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const result = await login({ email, password }).unwrap();
      clearLockout();
      dispatch(
        loginSuccess({
          access_token: result.access_token,
          refresh_token: result.refresh_token,
          user: result.userInfo,
        }),
      );
    } catch (err: unknown) {
      const backendMsg =
        (err as { data?: { message?: string } })?.data?.message || "";

      if (backendMsg.includes("LOCKED:")) {
        const timestamp = backendMsg.split("LOCKED:")[1];
        setLockoutEndTime(timestamp);
      } else {
        clearLockout();
        setError(backendMsg || "Invalid email or password");
      }
    }
  };

  // Forgot Password Submit
  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotPasswordMessage(null);

    if (!forgotPasswordEmail) {
      setForgotPasswordMessage({
        text: "Please enter your email address.",
        type: "error",
      });
      return;
    }

    try {
      const result = await forgotPassword({
        email: forgotPasswordEmail,
      }).unwrap();
      setForgotPasswordSubmitted(true);
      setForgotPasswordMessage({
        text:
          result.message ||
          "Password reset request has been sent to administrators. You will receive an email once your password has been reset.",
        type: "success",
      });

      // Reset after 5 seconds and go back to login
      setTimeout(() => {
        setShowForgotPassword(false);
        setForgotPasswordSubmitted(false);
        setForgotPasswordEmail("");
        setForgotPasswordMessage(null);
      }, 5000);
    } catch (error: any) {
      const message =
        error?.data?.message ||
        error?.data?.error ||
        "Failed to send request. Please try again.";
      setForgotPasswordMessage({
        text: message,
        type: "error",
      });
    }
  };

  const openForgotPassword = () => {
    setShowForgotPassword(true);
    setForgotPasswordSubmitted(false);
    setForgotPasswordMessage(null);
    setForgotPasswordEmail("");
  };

  const closeForgotPassword = () => {
    setShowForgotPassword(false);
    setForgotPasswordSubmitted(false);
    setForgotPasswordMessage(null);
    setForgotPasswordEmail("");
    navigate("/", { replace: true });
  };

  return (
    <>
      {/* FULL PAGE BACKGROUND IMAGE */}
      <div
        className="min-h-screen flex flex-col relative"
        style={{
          backgroundImage: !imageError ? `url('/login-bg.png')` : "none",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundAttachment: "fixed",
        }}
      >
        {/* Dark overlay for better content visibility */}
        <div className="absolute inset-0 bg-black/40" />

        {/* Fallback gradient if image fails */}
        {imageError && (
          <div className="absolute inset-0 bg-gradient-to-br from-[#044f76] to-[#022b3f]" />
        )}

        {/* Content */}
        <div className="relative z-10 flex flex-col min-h-screen">
          {/* Header */}
          {/* <header
            className="px-6 py-4 flex items-center justify-between shadow-md bg-transparent"
          >
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-white rounded flex items-center justify-center font-bold text-[#044f76]">
                E
              </div>
              <span className="text-white font-bold text-xl">ACE Ascend</span>
            </div>
            {!isAuthenticated && !showLoginForm && (
              <button
                onClick={() => setShowLoginForm(true)}
                className="text-white flex items-center gap-2 font-medium bg-white/20 backdrop-blur-sm px-4 py-2 rounded-lg hover:bg-white/30 transition-all"
              >
                <LogIn size={18} /> Login
              </button>
            )}
          </header> */}
          <header className="px-6 py-4 flex items-center justify-between shadow-md bg-transparent">
            <div className="flex items-center space-x-3">
              {/* "E" စာသားပါတဲ့ Box နေရာမှာ သပ်ရပ်လှပတဲ့ SVG Logo ကို အစားထိုးထည့်သွင်းခြင်း */}
              <div className="w-8 h-8 flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="100 60 300 300"
                  className="w-full h-full"
                >
                  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
                    <path
                      d="M160 290 L 250 110 L 340 290"
                      stroke="#ffffff"
                      stroke-width="34"
                    />
                    <path
                      d="M195 235 L 275 235"
                      stroke="#ffffff"
                      stroke-width="26"
                    />

                    <path
                      d="M170 270 Q 260 220, 350 110"
                      stroke="#ffffff"
                      stroke-width="22"
                    />

                    <path
                      d="M275 275 C 230 275, 220 335, 270 335 C 298 335, 305 310, 305 305"
                      stroke="#ffffff"
                      stroke-width="26"
                    />
                    <path
                      d="M305 305 L 365 305 C 365 265, 310 265, 310 305 C 310 340, 355 340, 370 320"
                      stroke="#ffffff"
                      stroke-width="26"
                    />

                    <g fill="#d4af37" stroke="#d4af37" stroke-width="2">
                      <polygon points="350,110 354,80 358,110 354,140" />
                      <polygon points="354,110 324,114 354,118 384,114" />
                      <polygon points="354,110 336,92 354,110 372,128" />
                      <polygon points="354,110 336,128 354,110 372,92" />
                      <circle
                        cx="354"
                        cy="114"
                        r="5"
                        fill="#ffffff"
                        stroke="none"
                      />
                    </g>
                  </g>
                </svg>
              </div>

              {/* Brand Name Title */}
              <span className="text-white font-bold text-xl tracking-tight">
                ACE Ascend
              </span>
            </div>

            {/* Login Button Section */}
            {!isAuthenticated && !showLoginForm && (
              <button
                onClick={() => setShowLoginForm(true)}
                className="text-white flex items-center gap-2 font-medium bg-white/20 backdrop-blur-sm px-4 py-2 rounded-lg hover:bg-white/30 transition-all"
              >
                <LogIn size={18} /> Login
              </button>
            )}
          </header>
          <main className="flex-1 container mx-auto px-6 py-12 flex items-center justify-center">
            <div className="flex flex-col md:flex-row gap-12 items-center w-full max-w-6xl">
              {/* LEFT SIDE - TEXT CONTENT (Always visible) */}
              <div className="w-full md:w-1/2">
                <div className="space-y-6 text-white">
                  {/* <h1 className="text-5xl font-black leading-tight">
                    Empower Your Performance.
                  </h1> */}
                  {/* <h1
                    className="text-5xl font-black leading-tight text-white drop-shadow-[0_5px_15px_rgba(0,0,0,0.95)] filter"
                    style={{
                      textShadow:
                        "3px 3px 6px rgba(0,0,0,0.9), -1px -1px 0px rgba(0,0,0,0.8)",
                    }}
                  >
                    Empower Your{" "}
                    <span className="text-[#ffcc00] drop-shadow-[0_5px_10px_rgba(0,0,0,0.5)]">
                      Performance.
                    </span>
                  </h1> */}
                  <h1
                    className="text-5xl font-black leading-tight drop-shadow-[0_5px_15px_rgba(0,0,0,0.95)] filter"
                    style={{
                      textShadow:
                        "3px 3px 6px rgba(0,0,0,0.9), -1px -1px 0px rgba(0,0,0,0.8)",
                    }}
                  >
                    <span className="text-[#ffcc00] drop-shadow-[0_5px_10px_rgba(0,0,0,0.5)]">
                      Empower Your
                    </span>
                    <br />
                    <span className="text-[#ffcc00] drop-shadow-[0_5px_10px_rgba(0,0,0,0.5)]">
                      Performance.
                    </span>
                  </h1>
                  <p className="text-white/90 text-lg font-medium">
                    "Align ambition with execution. Track, optimize, and
                    accelerate your organization's growth with the ACE Acend
                    platform."
                  </p>

                  {/* Show Get Started button only when login form is NOT shown */}
                  {!showLoginForm && (
                    <button
                      onClick={() => setShowLoginForm(true)}
                      className="px-8 py-3 rounded-xl text-white font-bold text-lg shadow-xl hover:translate-y-[-2px] active:translate-y-[0px] transition-all bg-white/20 backdrop-blur-sm hover:bg-white/30"
                    >
                      Get Started Now
                    </button>
                  )}
                </div>
              </div>

              {/* RIGHT SIDE - LOGIN FORM */}
              <div className="w-full md:w-1/2">
                {showLoginForm ? (
                  <div className="bg-white/95 backdrop-blur-sm p-8 rounded-3xl shadow-2xl relative overflow-hidden animate-in zoom-in duration-300">
                    {/* Back button when in forgot password mode */}
                    {showForgotPassword ? (
                      <button
                        onClick={closeForgotPassword}
                        className="absolute top-4 left-4 text-gray-400 hover:text-gray-600 transition-colors flex items-center gap-1"
                      >
                        <ArrowLeft size={20} />
                        <span className="text-sm">Back</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => setShowLoginForm(false)}
                        className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                      >
                        <X size={24} />
                      </button>
                    )}

                    <h2 className="text-3xl font-black mb-8 text-slate-800 text-center">
                      {showForgotPassword ? "Reset Password" : "Account Login"}
                    </h2>

                    {!showForgotPassword ? (
                      // LOGIN FORM
                      <form onSubmit={handleLoginSubmit} className="space-y-5">
                        <div className="space-y-4">
                          <div className="relative">
                            <Mail
                              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                              size={18}
                            />
                            <input
                              type="email"
                              placeholder="Email Address"
                              className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#044f76] transition-all"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              required
                            />
                          </div>
                          <div className="relative">
                            <Lock
                              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                              size={18}
                            />
                            <input
                              type={showPassword ? "text" : "password"}
                              placeholder="Password"
                              className="w-full pl-10 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#044f76] transition-all"
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                              {showPassword ? (
                                <EyeOff size={18} />
                              ) : (
                                <Eye size={18} />
                              )}
                            </button>
                          </div>
                        </div>

                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={openForgotPassword}
                            className="text-xs font-bold text-[#044f76] hover:underline"
                          >
                            Forgot Password?
                          </button>
                        </div>

                        {/* LOCKOUT UI */}
                        {lockoutEndTime && (
                          <div className="bg-red-50 border-2 border-red-500 p-5 rounded-2xl space-y-4">
                            <div className="flex items-center gap-2 text-red-700 font-black text-sm uppercase italic">
                              <AlertCircle size={20} /> Access Denied
                            </div>
                            <div className="bg-white p-3 rounded-xl border border-red-100 flex items-center justify-between">
                              <span className="text-[10px] font-black text-gray-400 uppercase">
                                Retry available in
                              </span>
                              <span className="text-2xl font-mono font-black text-red-600">
                                {countdown}
                              </span>
                            </div>
                            <div className="pt-3 border-t border-red-100 flex items-start gap-3">
                              <UserCog
                                size={20}
                                className="text-[#044f76] shrink-0"
                              />
                              <div>
                                <p className="text-[11px] font-bold text-[#044f76] uppercase">
                                  Admin Support
                                </p>
                                <p className="text-[10px] text-gray-600 leading-tight">
                                  Contact IT to manually unlock your account
                                  immediately.
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={clearLockout}
                              className="w-full py-2 bg-[#044f76] text-white text-xs font-bold rounded-lg flex items-center justify-center gap-2 hover:bg-slate-800 transition-all"
                            >
                              <RefreshCw size={14} /> I've been unlocked - Try
                              Again
                            </button>
                          </div>
                        )}

                        {error && !lockoutEndTime && (
                          <div className="bg-orange-50 text-orange-700 p-3 rounded-xl text-xs font-bold border border-orange-200 flex items-center gap-2">
                            <AlertCircle size={16} /> {error}
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={
                            isLoading || (!!lockoutEndTime && countdown !== "")
                          }
                          className="w-full py-4 rounded-xl text-white font-black text-lg transition-all shadow-lg active:scale-95 disabled:bg-gray-300 disabled:shadow-none"
                          style={{
                            backgroundColor: lockoutEndTime
                              ? "#94a3b8"
                              : "#044f76",
                          }}
                        >
                          {isLoading
                            ? "Processing..."
                            : lockoutEndTime
                              ? "LOCKED"
                              : "Sign In"}
                        </button>
                      </form>
                    ) : (
                      // FORGOT PASSWORD FORM
                      <form
                        onSubmit={handleForgotPasswordSubmit}
                        className="space-y-5"
                      >
                        <p className="text-gray-600 text-sm text-center">
                          Enter your email address and we'll notify an
                          administrator to reset your password.
                        </p>

                        {forgotPasswordMessage && (
                          <div
                            className={`rounded-xl p-3 text-sm flex items-center gap-2 ${
                              forgotPasswordMessage.type === "success"
                                ? "bg-green-50 text-green-700 border border-green-200"
                                : "bg-red-50 text-red-700 border border-red-200"
                            }`}
                          >
                            {forgotPasswordMessage.type === "success" ? (
                              <CheckCircle size={16} />
                            ) : (
                              <AlertCircle size={16} />
                            )}
                            {forgotPasswordMessage.text}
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
                              value={forgotPasswordEmail}
                              onChange={(e) =>
                                setForgotPasswordEmail(e.target.value)
                              }
                              className="w-full pl-10 pr-3 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#044f76] transition-all"
                              placeholder="your-email@example.com"
                              required
                              disabled={
                                isForgotPasswordLoading ||
                                forgotPasswordSubmitted
                              }
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={
                            isForgotPasswordLoading || forgotPasswordSubmitted
                          }
                          className="w-full py-4 rounded-xl text-white font-black text-lg transition-all shadow-lg hover:translate-y-[-1px] active:scale-95 disabled:bg-gray-300 disabled:shadow-none"
                          style={{ backgroundColor: "#044f76" }}
                        >
                          {isForgotPasswordLoading ? (
                            <div className="flex items-center justify-center gap-2">
                              <Loader2 size={20} className="animate-spin" />
                              <span>Sending...</span>
                            </div>
                          ) : forgotPasswordSubmitted ? (
                            <div className="flex items-center justify-center gap-2">
                              <CheckCircle size={20} />
                              <span>Request Sent!</span>
                            </div>
                          ) : (
                            "Request Password Reset"
                          )}
                        </button>
                      </form>
                    )}
                  </div>
                ) : (
                  /* Empty div to maintain layout when form is hidden */
                  <div></div>
                )}
              </div>
            </div>
          </main>
        </div>
      </div>
    </>
  );
};

export default Home;
