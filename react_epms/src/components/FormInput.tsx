// // components/FormInput.tsx
// import React from "react";

// interface FormInputProps {
//   label: string;
//   name: string;
//   type?: string;
//   value: string;
//   onChange: (
//     e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
//   ) => void;
//   required?: boolean;
//   placeholder?: string;
//   options?: { value: string; label: string }[];
//   error?: string;
// }

// const FormInput: React.FC<FormInputProps> = ({
//   label,
//   name,
//   type = "text",
//   value,
//   onChange,
//   required = false,
//   placeholder,
//   options,
//   error,
// }) => {
//   return (
//     <div className="mb-4">
//       <label className="block text-sm font-medium text-gray-700 mb-1">
//         {label} {required && <span className="text-red-500">*</span>}
//       </label>

//       {options ? (
//         <select
//           name={name}
//           value={value}
//           onChange={onChange}
//           className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
//           required={required}
//         >
//           <option value="">Select {label}</option>
//           {options.map((opt) => (
//             <option key={opt.value} value={opt.value}>
//               {opt.label}
//             </option>
//           ))}
//         </select>
//       ) : (
//         <input
//           type={type}
//           name={name}
//           value={value}
//           onChange={onChange}
//           placeholder={placeholder}
//           className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
//           required={required}
//         />
//       )}

//       {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
//     </div>
//   );
// };

// export default FormInput;

// components/FormInput.tsx
// import React from "react";

// interface FormInputProps {
//   label: string;
//   name: string;
//   type?: string;
//   value: string;
//   onChange: (
//     e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
//   ) => void; // ✅ This accepts both input and select events
//   required?: boolean;
//   placeholder?: string;
//   options?: { value: string; label: string }[];
//   error?: string;

// }

// const FormInput: React.FC<FormInputProps> = ({
//   label,
//   name,
//   type = "text",
//   value,
//   onChange,
//   required = false,
//   placeholder,
//   options,
//   error,
// }) => {
//   return (
//     <div className="mb-4">
//       <label className="block text-sm font-medium text-gray-700 mb-1">
//         {label} {required && <span className="text-red-500">*</span>}
//       </label>

//       {options ? (
//         <select
//           name={name}
//           value={value}
//           onChange={onChange} // ✅ This works with the correct type
//           className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
//           required={required}
//         >
//           <option value="">Select {label}</option>
//           {options.map((opt) => (
//             <option key={opt.value} value={opt.value}>
//               {opt.label}
//             </option>
//           ))}
//         </select>
//       ) : (
//         <input
//           type={type}
//           name={name}
//           value={value}
//           onChange={onChange} // ✅ This works with the correct type
//           placeholder={placeholder}
//           className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
//           required={required}
//         />
//       )}

//       {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
//     </div>
//   );
// };

// export default FormInput;
// components/FormInput.tsx
// import React from "react";

// interface FormInputProps {
//   label: string;
//   name: string;
//   type?: string;
//   value: string;
//   onChange: (
//     e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
//   ) => void;
//   required?: boolean;
//   placeholder?: string;
//   options?: { value: string; label: string }[];
//   error?: string;
//   includeDefaultOption?: boolean; // ✅ Add this prop
// }

// const FormInput: React.FC<FormInputProps> = ({
//   label,
//   name,
//   type = "text",
//   value,
//   onChange,
//   required = false,
//   placeholder,
//   options,
//   error,
//   includeDefaultOption = true, // ✅ Default to true for backward compatibility
// }) => {
//   return (
//     <div className="mb-4">
//       <label className="block text-sm font-medium text-gray-700 mb-1">
//         {label} {required && <span className="text-red-500">*</span>}
//       </label>

//       {options ? (
//         <select
//           name={name}
//           value={value}
//           onChange={onChange}
//           className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
//           required={required}
//         >
//           {/* ✅ Only show default option if includeDefaultOption is true AND no existing empty option */}
//           {includeDefaultOption && !options.some((opt) => opt.value === "") && (
//             <option value="">Select {label}</option>
//           )}
//           {options.map((opt) => (
//             <option key={opt.value} value={opt.value}>
//               {opt.label}
//             </option>
//           ))}
//         </select>
//       ) : (
//         <input
//           type={type}
//           name={name}
//           value={value}
//           onChange={onChange}
//           placeholder={placeholder}
//           className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
//           required={required}
//         />
//       )}

//       {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
//     </div>
//   );
// };

// export default FormInput;

import React from "react";

interface FormInputProps {
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => void;
  required?: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
  error?: string;
  includeDefaultOption?: boolean;
  onBlur?: (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => void;
}

const FormInput: React.FC<FormInputProps> = ({
  label,
  name,
  type = "text",
  value,
  onChange,
  required = false,
  placeholder,
  options,
  error,
  includeDefaultOption = true,
  onBlur,
}) => {
  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>

      {options ? (
        <select
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent ${
            error ? "border-red-500" : "border-gray-300"
          }`}
          required={required}
        >
          {includeDefaultOption && !options.some((opt) => opt.value === "") && (
            <option value="">Select {label}</option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent ${
            error ? "border-red-500" : "border-gray-300"
          }`}
          required={required}
        />
      )}

      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
};

export default FormInput;
