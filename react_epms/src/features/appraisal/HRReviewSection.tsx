// src/features/appraisal/HRReviewSection.tsx
import React, { useState, useEffect } from "react";
import SignatureComponent from "../../components/SignatureComponent";
import { User, Building2 } from "lucide-react";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";

interface HRReviewSectionProps {
  isReadOnly?: boolean;
  isReviewed?: boolean;
  existingHRData?: {
    reviewBy?: string;
    hrDesignation?: string;
    hrSignatureData?: string;
    hrSignatureType?: string;
    hrSignatureDate?: string;
  };
  onHRDataChange?: (data: {
    reviewBy?: string;
    hrDesignation?: string;
    hrSignatureData?: string;
    hrSignatureType?: string;
    hrSignatureDate?: string;
  }) => void;
}

  
const HRReviewSection: React.FC<HRReviewSectionProps> = ({
  isReadOnly = false,
  isReviewed = false,
  existingHRData,
  onHRDataChange,
}) => {
  const [reviewBy, setReviewBy] = useState(existingHRData?.reviewBy || "");
  const [hrDesignation, setHrDesignation] = useState(
    existingHRData?.hrDesignation || "",
  );
  const [hrSignature, setHrSignature] = useState(
    existingHRData?.hrSignatureData || "",
  );
  const [hrSignatureType, setHrSignatureType] = useState<
    "UPLOAD" | "DRAW" | "TYPE"
  >(
    (existingHRData?.hrSignatureType as "UPLOAD" | "DRAW" | "TYPE") || "UPLOAD",
  );
  const [hrSignatureDate, setHrSignatureDate] = useState(
    existingHRData?.hrSignatureDate || new Date().toISOString().split("T")[0],
  );
  const { user } = useSelector((state: RootState) => state.auth);
  // Update parent when any field changes
  useEffect(() => {
    
    if (onHRDataChange) {
      onHRDataChange({
        reviewBy,
        hrDesignation,
        hrSignatureData: hrSignature,
        hrSignatureType: hrSignatureType,
        hrSignatureDate: hrSignatureDate,
      });
    }
  }, [reviewBy, hrDesignation, hrSignature, hrSignatureType, hrSignatureDate]);

  return (
    <div className="pt-4">
      {/* Review By & Designation - Same row with spacing from borders */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 px-6">
        {/* Review By */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Review By <span className="text-red-500">*</span>
          </label>
          {isReadOnly || isReviewed ? (
            <div className="w-full px-6 py-3 bg-gray-50 text-gray-700 rounded-lg border border-gray-200">
              {reviewBy || (
                <span className="text-gray-400 italic">Not provided</span>
              )}
            </div>
          ) : (
            <div className="relative">
              <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              {/* <input
                type="text"
                value={reviewBy}
                onChange={(e) => setReviewBy(e.target.value)}
                placeholder="Enter HR reviewer name"
                className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-[#044f76] transition-colors bg-white"
              /> */}
              <input
    type="text"
    value={user?.staffName || reviewBy}
    readOnly
    className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
/>
            </div>
          )}
        </div>

        {/* Designation */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Designation <span className="text-red-500">*</span>
          </label>
          {isReadOnly || isReviewed ? (
            <div className="w-full px-6 py-3 bg-gray-50 text-gray-700 rounded-lg border border-gray-200">
              {hrDesignation || (
                <span className="text-gray-400 italic">Not provided</span>
              )}
            </div>
          ) : (
            <div className="relative">
              <Building2 className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={user?.positionName || hrDesignation}
                onChange={(e) => setHrDesignation(e.target.value)}
                // placeholder="e.g., HR Manager"
                  readOnly
                className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-[#044f76] transition-colors bg-white"
              />
            </div>
          )}
        </div>
      </div>

      {/* HR Signature Section - Left and Right with spacing from borders */}
      <div className="px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Signature Component - Left side */}
          <div>
            <SignatureComponent
              label="Signature"
              signerType="HR"
              value={hrSignature}
              signatureType={hrSignatureType}
              onChange={(data, type) => {
                setHrSignature(data);
                setHrSignatureType(type);
              }}
              onClear={() => {
                setHrSignature("");
                setHrSignatureType("UPLOAD");
              }}
              readOnly={isReadOnly || isReviewed}
              showClearButton={!isReadOnly && !isReviewed && !!hrSignature}
              showSaveButton={false}
            />
          </div>

          {/* Signature Date - Right side */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date <span className="text-red-500">*</span>
            </label>
            {isReadOnly || isReviewed ? (
              // ✅ Read-only mode: Show as disabled input with border
              <input
                type="date"
                value={hrSignatureDate}
                disabled
                className="w-full px-4 py-3 border border-gray-200 rounded-lg bg-gray-50 text-gray-700"
              />
            ) : (
              // ✅ Edit mode: Normal input with focus ring
              <input
                type="date"
                value={hrSignatureDate}
                onChange={(e) => setHrSignatureDate(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-[#044f76] transition-colors bg-white"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HRReviewSection;
