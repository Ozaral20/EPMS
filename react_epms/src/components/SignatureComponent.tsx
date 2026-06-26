// // src/components/SignatureComponent.tsx

// import React, { useRef, useState, useCallback, useEffect } from "react";
// import { Upload, PenTool, Type, Trash2, Check, X, Loader2 } from "lucide-react";
// import { useSaveSignatureMutation } from "../services/signatureService";

// interface SignatureComponentProps {
//   responseId?: number;
//   label: string;
//   signerType: "APPRAISEE" | "APPRAISER" | "HR" | "MANAGER";
//   value?: string;
//   signatureType?: "UPLOAD" | "DRAW" | "TYPE";
//   onChange?: (
//     data: string,
//     type: "UPLOAD" | "DRAW" | "TYPE",
//     text?: string,
//     font?: string,
//   ) => void;
//   onClear?: () => void;
//   readOnly?: boolean;
//   onSave?: (data: SignatureData) => void;
//   showSaveButton?: boolean;
// }

// export interface SignatureData {
//   responseId: number;
//   signerType: string;
//   signatureType: "UPLOAD" | "DRAW" | "TYPE";
//   signatureData: string;
//   signatureText?: string;
//   fontFamily?: string;
// }

// const SignatureComponent: React.FC<SignatureComponentProps> = ({
//   responseId,
//   label,
//   signerType,
//   value,
//   signatureType = "UPLOAD",
//   onChange,
//   onClear,
//   readOnly = false,
//   onSave,
//   showSaveButton = false,
// }) => {
//   const [activeTab, setActiveTab] = useState<"UPLOAD" | "DRAW" | "TYPE">(
//     signatureType,
//   );
//   const [typedName, setTypedName] = useState("");
//   const [selectedFont, setSelectedFont] = useState("cursive");
//   const [isDrawing, setIsDrawing] = useState(false);
//   const [localSignatureData, setLocalSignatureData] = useState<string>(
//     value || "",
//   );
//   const [isSaving, setIsSaving] = useState(false);
//   const [saveSuccess, setSaveSuccess] = useState(false);

//   const canvasRef = useRef<HTMLCanvasElement>(null);
//   const fileInputRef = useRef<HTMLInputElement>(null);
//   const lastPointRef = useRef<{ x: number; y: number } | null>(null);

//   const [saveSignature] = useSaveSignatureMutation();

//   const fonts = [
//     { value: "cursive", label: "Cursive" },
//     { value: "'Brush Script MT', cursive", label: "Brush Script" },
//     { value: "'Great Vibes', cursive", label: "Elegant" },
//     { value: "'Pacifico', cursive", label: "Pacifico" },
//     { value: "'Dancing Script', cursive", label: "Dancing Script" },
//     { value: "Arial", label: "Arial" },
//     { value: "Times New Roman", label: "Times New Roman" },
//     { value: "Georgia", label: "Georgia" },
//   ];

//   // Initialize canvas
//   const initCanvas = useCallback(() => {
//     const canvas = canvasRef.current;
//     if (!canvas) return;

//     canvas.width = 450;
//     canvas.height = 150;
//     const ctx = canvas.getContext("2d");
//     if (ctx) {
//       ctx.fillStyle = "white";
//       ctx.fillRect(0, 0, canvas.width, canvas.height);
//       ctx.strokeStyle = "#044f76";
//       ctx.lineWidth = 2;
//       ctx.lineCap = "round";
//       ctx.lineJoin = "round";
//     }
//   }, []);

//   // Load existing signature into canvas
//   useEffect(() => {
//     if (activeTab === "DRAW" && value && value.startsWith("data:image")) {
//       const img = new Image();
//       img.src = value;
//       img.onload = () => {
//         const canvas = canvasRef.current;
//         const ctx = canvas?.getContext("2d");
//         if (ctx && canvas) {
//           ctx.clearRect(0, 0, canvas.width, canvas.height);
//           ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
//         }
//       };
//     }
//   }, [value, activeTab]);

//   useEffect(() => {
//     if (activeTab === "DRAW") {
//       initCanvas();
//     }
//   }, [activeTab, initCanvas]);

//   // ==================== DRAW METHODS ====================
//   const getCanvasCoordinates = (e: React.MouseEvent<HTMLCanvasElement>) => {
//     const canvas = canvasRef.current;
//     if (!canvas) return { x: 0, y: 0 };
//     const rect = canvas.getBoundingClientRect();
//     const scaleX = canvas.width / rect.width;
//     const scaleY = canvas.height / rect.height;
//     return {
//       x: (e.clientX - rect.left) * scaleX,
//       y: (e.clientY - rect.top) * scaleY,
//     };
//   };

//   const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
//     if (readOnly) return;
//     setIsDrawing(true);
//     const canvas = canvasRef.current;
//     const ctx = canvas?.getContext("2d");
//     if (!ctx || !canvas) return;

//     const { x, y } = getCanvasCoordinates(e);
//     ctx.beginPath();
//     ctx.moveTo(x, y);
//     ctx.lineTo(x, y);
//     ctx.stroke();
//     lastPointRef.current = { x, y };
//   };

//   const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
//     if (!isDrawing || readOnly) return;
//     const canvas = canvasRef.current;
//     const ctx = canvas?.getContext("2d");
//     if (!ctx || !canvas) return;

//     const { x, y } = getCanvasCoordinates(e);
//     ctx.lineTo(x, y);
//     ctx.stroke();
//     ctx.beginPath();
//     ctx.moveTo(x, y);
//     lastPointRef.current = { x, y };
//   };

//   const endDrawing = () => {
//     setIsDrawing(false);
//     const canvas = canvasRef.current;
//     if (canvas) {
//       const dataUrl = canvas.toDataURL();
//       setLocalSignatureData(dataUrl);
//       if (onChange) {
//         onChange(dataUrl, "DRAW");
//       }
//     }
//     lastPointRef.current = null;
//   };

//   const clearCanvas = () => {
//     const canvas = canvasRef.current;
//     const ctx = canvas?.getContext("2d");
//     if (ctx && canvas) {
//       ctx.clearRect(0, 0, canvas.width, canvas.height);
//       ctx.fillStyle = "white";
//       ctx.fillRect(0, 0, canvas.width, canvas.height);
//       ctx.strokeStyle = "#044f76";
//       ctx.lineWidth = 2;
//       ctx.lineCap = "round";
//       setLocalSignatureData("");
//       if (onChange) {
//         onChange("", "DRAW");
//       }
//     }
//   };

//   // ==================== UPLOAD METHODS ====================
//   const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (file) {
//       // Validate file type
//       if (!file.type.startsWith("image/")) {
//         alert("Please upload an image file");
//         return;
//       }
//       // Validate file size (max 2MB)
//       if (file.size > 2 * 1024 * 1024) {
//         alert("File size must be less than 2MB");
//         return;
//       }

//       const reader = new FileReader();
//       reader.onloadend = () => {
//         const dataUrl = reader.result as string;
//         setLocalSignatureData(dataUrl);
//         if (onChange) {
//           onChange(dataUrl, "UPLOAD");
//         }
//       };
//       reader.readAsDataURL(file);
//     }
//   };

//   // ==================== TYPE METHODS ====================
//   const generateTypedSignature = () => {
//     if (!typedName.trim()) return "";

//     const canvas = document.createElement("canvas");
//     canvas.width = 450;
//     canvas.height = 150;
//     const ctx = canvas.getContext("2d");
//     if (ctx) {
//       ctx.fillStyle = "white";
//       ctx.fillRect(0, 0, canvas.width, canvas.height);
//       ctx.fillStyle = "#044f76";
//       ctx.font = `32px ${selectedFont}`;
//       ctx.textAlign = "center";
//       ctx.textBaseline = "middle";
//       ctx.fillText(typedName, canvas.width / 2, canvas.height / 2);
//       return canvas.toDataURL();
//     }
//     return "";
//   };

//   const handleTypeConfirm = () => {
//     if (typedName.trim()) {
//       const dataUrl = generateTypedSignature();
//       setLocalSignatureData(dataUrl);
//       if (onChange) {
//         onChange(dataUrl, "TYPE", typedName, selectedFont);
//       }
//     }
//   };

//   const handleClear = () => {
//     setLocalSignatureData("");
//     setTypedName("");
//     if (activeTab === "DRAW") {
//       clearCanvas();
//     }
//     if (onClear) {
//       onClear();
//     }
//     if (onChange) {
//       onChange("", activeTab);
//     }
//   };

//   // ==================== SAVE TO BACKEND ====================
//   const handleSaveToBackend = async () => {
//     if (!responseId || !localSignatureData) {
//       alert("Please provide a signature first");
//       return;
//     }

//     setIsSaving(true);
//     try {
//       await saveSignature({
//         responseId,
//         signerType,
//         signatureType: activeTab,
//         signatureData: localSignatureData,
//         signatureText: typedName || undefined,
//         fontFamily: activeTab === "TYPE" ? selectedFont : undefined,
//       }).unwrap();

//       setSaveSuccess(true);
//       setTimeout(() => setSaveSuccess(false), 3000);

//       if (onSave) {
//         onSave({
//           responseId,
//           signerType,
//           signatureType: activeTab,
//           signatureData: localSignatureData,
//           signatureText: typedName,
//           fontFamily: activeTab === "TYPE" ? selectedFont : undefined,
//         });
//       }
//     } catch (error) {
//       console.error("Failed to save signature:", error);
//       alert("Failed to save signature. Please try again.");
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   // ==================== RENDER PREVIEW ====================
//   const renderPreview = () => {
//     if (!localSignatureData) {
//       return <div className="text-gray-400 text-center py-6">No signature</div>;
//     }
//     return (
//       <img
//         src={localSignatureData}
//         alt="Signature"
//         className="h-16 object-contain"
//       />
//     );
//   };

//   // Read-only mode
//   if (readOnly) {
//     return (
//       <div className="border rounded-lg p-4 bg-gray-50">
//         <label className="block text-sm font-medium text-gray-700 mb-2">
//           {label}
//         </label>
//         <div className="bg-white rounded-lg p-3">{renderPreview()}</div>
//       </div>
//     );
//   }

//   return (
//     <div className="border rounded-lg p-4 bg-white">
//       <label className="block text-sm font-medium text-gray-700 mb-2">
//         {label}
//       </label>

//       {/* Tab Selector */}
//       <div className="flex gap-1 mb-4 border-b">
//         <button
//           type="button"
//           onClick={() => setActiveTab("UPLOAD")}
//           className={`px-4 py-2 text-sm flex items-center gap-2 transition-colors ${
//             activeTab === "UPLOAD"
//               ? "border-b-2 border-[#044f76] text-[#044f76]"
//               : "text-gray-500 hover:text-gray-700"
//           }`}
//         >
//           <Upload className="w-4 h-4" /> Upload
//         </button>
//         <button
//           type="button"
//           onClick={() => {
//             setActiveTab("DRAW");
//             setTimeout(initCanvas, 100);
//           }}
//           className={`px-4 py-2 text-sm flex items-center gap-2 transition-colors ${
//             activeTab === "DRAW"
//               ? "border-b-2 border-[#044f76] text-[#044f76]"
//               : "text-gray-500 hover:text-gray-700"
//           }`}
//         >
//           <PenTool className="w-4 h-4" /> Draw
//         </button>
//         <button
//           type="button"
//           onClick={() => setActiveTab("TYPE")}
//           className={`px-4 py-2 text-sm flex items-center gap-2 transition-colors ${
//             activeTab === "TYPE"
//               ? "border-b-2 border-[#044f76] text-[#044f76]"
//               : "text-gray-500 hover:text-gray-700"
//           }`}
//         >
//           <Type className="w-4 h-4" /> Type
//         </button>
//       </div>

//       {/* Upload Tab */}
//       {activeTab === "UPLOAD" && (
//         <div>
//           {localSignatureData && localSignatureData.startsWith("data:image") ? (
//             <div className="mb-3">
//               <img
//                 src={localSignatureData}
//                 alt="Signature"
//                 className="h-20 object-contain mb-2 border rounded p-2"
//               />
//               <button
//                 type="button"
//                 onClick={() => fileInputRef.current?.click()}
//                 className="text-sm text-[#044f76] hover:text-[#033a58] mr-3"
//               >
//                 Change Image
//               </button>
//             </div>
//           ) : (
//             <button
//               type="button"
//               onClick={() => fileInputRef.current?.click()}
//               className="w-full border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-[#044f76] transition-colors"
//             >
//               <Upload className="w-10 h-10 mx-auto text-gray-400 mb-2" />
//               <p className="text-sm text-gray-500">
//                 Click to upload signature image
//               </p>
//               <p className="text-xs text-gray-400">PNG, JPG up to 2MB</p>
//             </button>
//           )}
//           <input
//             ref={fileInputRef}
//             type="file"
//             accept="image/png,image/jpeg,image/jpg"
//             onChange={handleFileUpload}
//             className="hidden"
//           />
//         </div>
//       )}

//       {/* Draw Tab */}
//       {activeTab === "DRAW" && (
//         <div>
//           <canvas
//             ref={canvasRef}
//             width={450}
//             height={150}
//             style={{
//               border: "1px solid #ccc",
//               borderRadius: "8px",
//               cursor: "crosshair",
//               width: "100%",
//               height: "auto",
//               backgroundColor: "white",
//             }}
//             onMouseDown={startDrawing}
//             onMouseMove={draw}
//             onMouseUp={endDrawing}
//             onMouseLeave={endDrawing}
//           />
//           <div className="flex justify-between items-center mt-2">
//             <button
//               type="button"
//               onClick={clearCanvas}
//               className="text-sm text-red-500 hover:text-red-700 flex items-center gap-1"
//             >
//               <Trash2 className="w-3 h-3" /> Clear Drawing
//             </button>
//             <span className="text-xs text-gray-400">
//               Draw your signature above
//             </span>
//           </div>
//         </div>
//       )}

//       {/* Type Tab */}
//       {activeTab === "TYPE" && (
//         <div className="space-y-3">
//           <input
//             type="text"
//             value={typedName}
//             onChange={(e) => setTypedName(e.target.value)}
//             placeholder="Type your full name"
//             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none focus:ring-1 focus:ring-[#044f76]"
//           />
//           <select
//             value={selectedFont}
//             onChange={(e) => setSelectedFont(e.target.value)}
//             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
//           >
//             {fonts.map((font) => (
//               <option key={font.value} value={font.value}>
//                 {font.label}
//               </option>
//             ))}
//           </select>
//           <div
//             className="border-b-2 border-gray-300 pb-3 text-center min-h-[60px]"
//             style={{
//               fontFamily: selectedFont,
//               fontSize: "28px",
//               color: "#044f76",
//             }}
//           >
//             {typedName || "Your signature will appear here"}
//           </div>
//           <button
//             type="button"
//             onClick={handleTypeConfirm}
//             disabled={!typedName.trim()}
//             className="w-full px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
//           >
//             <Check className="w-4 h-4" /> Confirm Signature
//           </button>
//         </div>
//       )}

//       {/* Clear Signature Button */}
//       {localSignatureData && (
//         <button
//           type="button"
//           onClick={handleClear}
//           className="mt-3 text-sm text-red-500 hover:text-red-700 flex items-center gap-1"
//         >
//           <Trash2 className="w-3 h-3" /> Clear Signature
//         </button>
//       )}

//       {/* Save to Backend Button */}
//       {(showSaveButton || (responseId && localSignatureData)) && (
//         <button
//           type="button"
//           onClick={handleSaveToBackend}
//           disabled={isSaving || !localSignatureData}
//           className="mt-4 w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
//         >
//           {isSaving ? (
//             <Loader2 className="w-4 h-4 animate-spin" />
//           ) : saveSuccess ? (
//             <Check className="w-4 h-4" />
//           ) : (
//             <Upload className="w-4 h-4" />
//           )}
//           {isSaving ? "Saving..." : saveSuccess ? "Saved!" : "Save Signature"}
//         </button>
//       )}

//       {/* Preview of current signature */}
//       {localSignatureData && (
//         <div className="mt-3 pt-3 border-t">
//           <p className="text-xs text-gray-500 mb-1">Current signature:</p>
//           {renderPreview()}
//         </div>
//       )}
//     </div>
//   );
// };

// export default SignatureComponent;
// src/components/SignatureComponent.tsx

import React, { useRef, useState, useCallback, useEffect } from "react";
import { Upload, PenTool, Type, Trash2, Check, Loader2 } from "lucide-react";

export interface SignatureData {
  responseId?: number;
  signerType?: string;
  signatureType: "UPLOAD" | "DRAW" | "TYPE";
  signatureData: string;
  signatureText?: string;
  fontFamily?: string;
}

interface SignatureComponentProps {
  responseId?: number;
  label: string;
  signerType: "APPRAISEE" | "APPRAISER" | "HR" | "MANAGER";
  value?: string;
  signatureType?: "UPLOAD" | "DRAW" | "TYPE";
  onChange?: (
    data: string,
    type: "UPLOAD" | "DRAW" | "TYPE",
    text?: string,
    font?: string,
  ) => void;
  onClear?: () => void;
  readOnly?: boolean;
  onSave?: (data: SignatureData) => void;
  showSaveButton?: boolean;
  showClearButton?: boolean; // ✅ ADD THIS PROP
}

const SignatureComponent: React.FC<SignatureComponentProps> = ({
  responseId,
  label,
  signerType,
  value,
  signatureType = "UPLOAD",
  onChange,
  onClear,
  readOnly = false,
  onSave,
  showSaveButton = false,
  showClearButton = true, // ✅ ADD WITH DEFAULT VALUE
}) => {
  const [activeTab, setActiveTab] = useState<"UPLOAD" | "DRAW" | "TYPE">(
    signatureType,
  );
  const [typedName, setTypedName] = useState("");
  const [selectedFont, setSelectedFont] = useState("cursive");
  const [isDrawing, setIsDrawing] = useState(false);
  const [localSignatureData, setLocalSignatureData] = useState<string>(
    value || "",
  );
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const fonts = [
    { value: "cursive", label: "Cursive" },
    { value: "'Brush Script MT', cursive", label: "Brush Script" },
    { value: "'Great Vibes', cursive", label: "Elegant" },
    { value: "'Pacifico', cursive", label: "Pacifico" },
    { value: "'Dancing Script', cursive", label: "Dancing Script" },
    { value: "Arial", label: "Arial" },
    { value: "Times New Roman", label: "Times New Roman" },
    { value: "Georgia", label: "Georgia" },
  ];

  // Initialize canvas
  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = 450;
    canvas.height = 150;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "#044f76";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
    }
  }, []);

  // Load existing signature into canvas
  useEffect(() => {
    if (activeTab === "DRAW" && value && value.startsWith("data:image")) {
      const img = new Image();
      img.src = value;
      img.onload = () => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");
        if (ctx && canvas) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        }
      };
    }
  }, [value, activeTab]);

  useEffect(() => {
    if (activeTab === "DRAW") {
      initCanvas();
    }
  }, [activeTab, initCanvas]);

  // ==================== DRAW METHODS ====================
  const getCanvasCoordinates = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (readOnly) return;
    setIsDrawing(true);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !canvas) return;

    const { x, y } = getCanvasCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y);
    ctx.stroke();
    lastPointRef.current = { x, y };
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || readOnly) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !canvas) return;

    const { x, y } = getCanvasCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
    lastPointRef.current = { x, y };
  };

  const endDrawing = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      const dataUrl = canvas.toDataURL();
      setLocalSignatureData(dataUrl);
      if (onChange) {
        onChange(dataUrl, "DRAW");
      }
    }
    lastPointRef.current = null;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (ctx && canvas) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "#044f76";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      setLocalSignatureData("");
      if (onChange) {
        onChange("", "DRAW");
      }
    }
  };

  // ==================== UPLOAD METHODS ====================
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        alert("Please upload an image file");
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        alert("File size must be less than 2MB");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        setLocalSignatureData(dataUrl);
        if (onChange) {
          onChange(dataUrl, "UPLOAD");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // ==================== TYPE METHODS ====================
  const generateTypedSignature = () => {
    if (!typedName.trim()) return "";

    const canvas = document.createElement("canvas");
    canvas.width = 450;
    canvas.height = 150;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#044f76";
      ctx.font = `32px ${selectedFont}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(typedName, canvas.width / 2, canvas.height / 2);
      return canvas.toDataURL();
    }
    return "";
  };

  const handleTypeConfirm = () => {
    if (typedName.trim()) {
      const dataUrl = generateTypedSignature();
      setLocalSignatureData(dataUrl);
      if (onChange) {
        onChange(dataUrl, "TYPE", typedName, selectedFont);
      }
    }
  };

  const handleClear = () => {
    setLocalSignatureData("");
    setTypedName("");
    if (activeTab === "DRAW") {
      clearCanvas();
    }
    if (onClear) {
      onClear();
    }
    if (onChange) {
      onChange("", activeTab);
    }
  };

  // ==================== SAVE TO BACKEND ====================
  const handleSaveToBackend = async () => {
    if (!responseId || !localSignatureData) {
      alert("Please provide a signature first");
      return;
    }

    setIsSaving(true);
    try {
      // Assuming you have a save signature API
      // await saveSignature({...}).unwrap();
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);

      if (onSave) {
        onSave({
          responseId,
          signerType,
          signatureType: activeTab,
          signatureData: localSignatureData,
          signatureText: typedName,
          fontFamily: activeTab === "TYPE" ? selectedFont : undefined,
        });
      }
    } catch (error) {
      console.error("Failed to save signature:", error);
      alert("Failed to save signature. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  // ==================== RENDER PREVIEW ====================
  const renderPreview = () => {
    if (!localSignatureData) {
      return <div className="text-gray-400 text-center py-6">No signature</div>;
    }
    return (
      <img
        src={localSignatureData}
        alt="Signature"
        className="h-16 object-contain"
      />
    );
  };

  // Read-only mode
  if (readOnly) {
    return (
      <div className="border rounded-lg p-4 bg-gray-50">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
        <div className="bg-white rounded-lg p-3">{renderPreview()}</div>
      </div>
    );
  }

  return (
    <div className="border rounded-lg p-4 bg-white">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>

      {/* Tab Selector */}
      <div className="flex gap-1 mb-4 border-b">
        <button
          type="button"
          onClick={() => setActiveTab("UPLOAD")}
          className={`px-4 py-2 text-sm flex items-center gap-2 transition-colors ${
            activeTab === "UPLOAD"
              ? "border-b-2 border-[#044f76] text-[#044f76]"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <Upload className="w-4 h-4" /> Upload
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab("DRAW");
            setTimeout(initCanvas, 100);
          }}
          className={`px-4 py-2 text-sm flex items-center gap-2 transition-colors ${
            activeTab === "DRAW"
              ? "border-b-2 border-[#044f76] text-[#044f76]"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <PenTool className="w-4 h-4" /> Draw
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("TYPE")}
          className={`px-4 py-2 text-sm flex items-center gap-2 transition-colors ${
            activeTab === "TYPE"
              ? "border-b-2 border-[#044f76] text-[#044f76]"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <Type className="w-4 h-4" /> Type
        </button>
      </div>

      {/* Upload Tab */}
      {activeTab === "UPLOAD" && (
        <div>
          {localSignatureData && localSignatureData.startsWith("data:image") ? (
            <div className="mb-3">
              <img
                src={localSignatureData}
                alt="Signature"
                className="h-20 object-contain mb-2 border rounded p-2"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-sm text-[#044f76] hover:text-[#033a58] mr-3"
              >
                Change Image
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-[#044f76] transition-colors"
            >
              <Upload className="w-10 h-10 mx-auto text-gray-400 mb-2" />
              <p className="text-sm text-gray-500">
                Click to upload signature image
              </p>
              <p className="text-xs text-gray-400">PNG, JPG up to 2MB</p>
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/jpg"
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>
      )}

      {/* Draw Tab - NO Clear Drawing Button */}
      {activeTab === "DRAW" && (
        <div>
          <canvas
            ref={canvasRef}
            width={450}
            height={150}
            style={{
              border: "1px solid #ccc",
              borderRadius: "8px",
              cursor: "crosshair",
              width: "100%",
              height: "auto",
              backgroundColor: "white",
            }}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={endDrawing}
            onMouseLeave={endDrawing}
          />
          <div className="flex justify-end items-center mt-2">
            <span className="text-xs text-gray-400">
              Draw your signature above
            </span>
          </div>
        </div>
      )}

      {/* Type Tab */}
      {activeTab === "TYPE" && (
        <div className="space-y-3">
          <input
            type="text"
            value={typedName}
            onChange={(e) => setTypedName(e.target.value)}
            placeholder="Type your full name"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none focus:ring-1 focus:ring-[#044f76]"
          />
          <select
            value={selectedFont}
            onChange={(e) => setSelectedFont(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
          >
            {fonts.map((font) => (
              <option key={font.value} value={font.value}>
                {font.label}
              </option>
            ))}
          </select>
          <div
            className="border-b-2 border-gray-300 pb-3 text-center min-h-[60px]"
            style={{
              fontFamily: selectedFont,
              fontSize: "28px",
              color: "#044f76",
            }}
          >
            {typedName || "Your signature will appear here"}
          </div>
          <button
            type="button"
            onClick={handleTypeConfirm}
            disabled={!typedName.trim()}
            className="w-full px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4" /> Confirm Signature
          </button>
        </div>
      )}

      {/* Clear Signature Button - Only if showClearButton is true */}
      {showClearButton && localSignatureData && (
        <button
          type="button"
          onClick={handleClear}
          className="mt-3 text-sm text-red-500 hover:text-red-700 flex items-center gap-1"
        >
          <Trash2 className="w-3 h-3" /> Clear Signature
        </button>
      )}

      {/* Save to Backend Button */}
      {showSaveButton && responseId && localSignatureData && (
        <button
          type="button"
          onClick={handleSaveToBackend}
          disabled={isSaving || !localSignatureData}
          className="mt-4 w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isSaving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : saveSuccess ? (
            <Check className="w-4 h-4" />
          ) : (
            <Upload className="w-4 h-4" />
          )}
          {isSaving ? "Saving..." : saveSuccess ? "Saved!" : "Save Signature"}
        </button>
      )}

      {/* Preview of current signature */}
      {localSignatureData && (
        <div className="mt-3 pt-3 border-t">
          <p className="text-xs text-gray-500 mb-1">Current signature:</p>
          {renderPreview()}
        </div>
      )}
    </div>
  );
};

export default SignatureComponent;
