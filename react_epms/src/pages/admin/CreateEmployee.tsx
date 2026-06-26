// // CreateEmployee.tsx
// import React, { useState, useEffect, useRef } from "react";
// import { useNavigate } from "react-router-dom";
// import { useSelector } from "react-redux";
// import type { RootState } from "../../app/store";


// import {
//   useCreateEmployeeMutation,
//   useGetAllPositionsQuery,
//   useGetAllDepartmentsQuery,
//   useGetEmployeeDetailByStaffNoQuery,
//   useCheckUserExistsByStaffNoQuery,
// } from "../../features/employee/employeeApi";
// import {
//   useGetAllPermissionsQuery,
//   useGetPositionWithPermissionsQuery,
// } from "../../features/permission/permissionApi";
// import type { PermissionAssignment } from "../../features/permission/permissionTypes";
// import FormInput from "../../components/FormInput";
// import PermissionSelector from "../../components/PermissionSelector";
// import NrcInput from "../../components/NrcInput";
// import Toast from "../../components/Toast";
// import {
//   UserPlus,
//   Loader2,
//   CheckCircle,
//   XCircle,
//   Search,
//   AlertTriangle,
//   Calendar,
//   X,
//   IdCard,
// } from "lucide-react";
// import DatePicker from "react-datepicker";
// import "react-datepicker/dist/react-datepicker.css";

// const CreateEmployee: React.FC = () => {
//   const navigate = useNavigate();
//   const user = useSelector((state: RootState) => state.auth.user);
//   const userPermissions = user?.permissions || [];

//   // Track which fields were auto-filled
//   const [autoFilledFields, setAutoFilledFields] = useState<Set<string>>(
//     new Set(),
//   );

//   // Toast state
//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error" | "info";
//   } | null>(null);

//   // Form state - All select fields default to empty string
//   const [formData, setFormData] = useState({
//     staffNo: "",
//     staffName: "",
//     email: "",
//     gender: "",
//     phoneNo: "",
//     contactAddress: "",
//     permanentAddress: "",
//     nrcNo: "",
//     maritalStatus: "",
//     nationality: "Burmese",
//     staffType: "",
//     positionId: "",
//     departmentId: "",
//     dateOfAppointment: "",
//     dateOfConfirmation: "",
//   });

//   // Date objects for DatePicker
//   const [appointmentDate, setAppointmentDate] = useState<Date | null>(null);
//   const [confirmationDate, setConfirmationDate] = useState<Date | null>(null);

//   // Field-specific error states
//   const [fieldErrors, setFieldErrors] = useState({
//     staffNo: "",
//     staffName: "",
//     email: "",
//     gender: "",
//     phoneNo: "",
//     contactAddress: "",
//     permanentAddress: "",
//     nrcNo: "",
//     maritalStatus: "",
//     nationality: "",
//     staffType: "",
//     positionId: "",
//     departmentId: "",
//     dateOfAppointment: "",
//     dateOfConfirmation: "",
//   });

//   const [selectedPermissions, setSelectedPermissions] = useState<
//     PermissionAssignment[]
//   >([]);
//   const [successMessage, setSuccessMessage] = useState<string | null>(null);
//   const [errorMessage, setErrorMessage] = useState<string | null>(null);
//   const [createdPassword, setCreatedPassword] = useState<string | null>(null);

//   const [searchStaffNo, setSearchStaffNo] = useState<string>("");
//   const [isAutoFilled, setIsAutoFilled] = useState(false);
//   const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
//   const previousSearchRef = useRef<string>("");

//   // API hooks
//   const [createEmployee, { isLoading: isCreating }] =
//     useCreateEmployeeMutation();
//   const { data: positions = [], isLoading: positionsLoading } =
//     useGetAllPositionsQuery();
//   const { data: departments = [], isLoading: departmentsLoading } =
//     useGetAllDepartmentsQuery();
//   const { data: allPermissions = [], isLoading: permissionsLoading } =
//     useGetAllPermissionsQuery();

//   // Check if user already has account
//   const { data: userExistsCheck, isFetching: isCheckingUser } =
//     useCheckUserExistsByStaffNoQuery(searchStaffNo, {
//       skip: !searchStaffNo || searchStaffNo.length < 3,
//     });

//   // Auto-fill query (only if user doesn't have account yet)
//   const { data: employeeDetail, isFetching: isSearching } =
//     useGetEmployeeDetailByStaffNoQuery(searchStaffNo, {
//       skip:
//         !searchStaffNo ||
//         searchStaffNo.length < 3 ||
//         userExistsCheck?.exists === true,
//     });

//   // NRC validation
//   const [nrcError, setNrcError] = useState<string>("");

//   // Email validation function
//   const validateEmail = (email: string): boolean => {
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     return emailRegex.test(email);
//   };

//   // Phone number validation (only numbers, 7-15 digits)
//   const validatePhoneNumber = (phone: string): boolean => {
//     if (!phone) return true;
//     const phoneRegex = /^\d{7,15}$/;
//     return phoneRegex.test(phone);
//   };

//   // Nationality validation
//   const validateNationality = (nationality: string): boolean => {
//     if (!nationality || nationality.trim() === "") return false;
//     const nationalityRegex = /^[A-Za-z\s\-]+$/;
//     return nationalityRegex.test(nationality.trim());
//   };

//   // Convert Date object to DD-MM-YYYY string for backend
//   const formatDateToBackend = (date: Date | null): string => {
//     if (!date) return "";
//     const day = date.getDate().toString().padStart(2, "0");
//     const month = (date.getMonth() + 1).toString().padStart(2, "0");
//     const year = date.getFullYear();
//     return `${day}-${month}-${year}`;
//   };

//   // Convert Date object to YYYY-MM-DD for input value
//   const formatDateToYMD = (date: Date | null): string => {
//     if (!date) return "";
//     const year = date.getFullYear();
//     const month = (date.getMonth() + 1).toString().padStart(2, "0");
//     const day = date.getDate().toString().padStart(2, "0");
//     return `${year}-${month}-${day}`;
//   };

//   // Clear error for a specific field
//   const clearFieldError = (fieldName: keyof typeof fieldErrors) => {
//     if (fieldErrors[fieldName]) {
//       setFieldErrors((prev) => ({ ...prev, [fieldName]: "" }));
//     }
//   };

//   // Validate a single field
//   const validateField = (name: string, value: string): string => {
//     switch (name) {
//       case "staffNo":
//         if (!value.trim()) return "Staff number is required";
//         return "";
//       case "staffName":
//         if (!value.trim()) return "Staff name is required";
//         return "";
//       case "email":
//         if (!value.trim()) return "Email is required";
//         if (!validateEmail(value)) return "Please enter a valid email address";
//         return "";
//       case "gender":
//         if (!value) return "Please select gender";
//         return "";
//       case "phoneNo":
//         if (value && !validatePhoneNumber(value)) {
//           return "Phone number must contain only numbers (7-15 digits)";
//         }
//         return "";
//       case "contactAddress":
//         if (!value.trim()) return "Contact address is required";
//         return "";
//       case "permanentAddress":
//         if (!value.trim()) return "Permanent address is required";
//         return "";
//       case "maritalStatus":
//         if (!value) return "Please select marital status";
//         return "";
//       case "nationality":
//         if (!value.trim()) return "Nationality is required";
//         if (!validateNationality(value))
//           return "Please enter a valid nationality";
//         return "";
//       case "staffType":
//         if (!value) return "Please select staff type";
//         return "";
//       case "positionId":
//         if (!value) return "Please select position";
//         return "";
//       case "departmentId":
//         if (!value) return "Please select department";
//         return "";
//       default:
//         return "";
//     }
//   };

//   // Validate all fields before submit
//   const validateAllFields = (): boolean => {
//     const errors = {
//       staffNo: "",
//       staffName: "",
//       email: "",
//       gender: "",
//       phoneNo: "",
//       contactAddress: "",
//       permanentAddress: "",
//       nrcNo: "",
//       maritalStatus: "",
//       nationality: "",
//       staffType: "",
//       positionId: "",
//       departmentId: "",
//       dateOfAppointment: "",
//       dateOfConfirmation: "",
//     };
//     let isValid = true;

//     const textFields = [
//       "staffNo",
//       "staffName",
//       "email",
//       "gender",
//       "contactAddress",
//       "permanentAddress",
//       "maritalStatus",
//       "nationality",
//       "staffType",
//       "positionId",
//       "departmentId",
//     ];

//     for (const field of textFields) {
//       const error = validateField(
//         field,
//         formData[field as keyof typeof formData] as string,
//       );
//       if (error) {
//         errors[field as keyof typeof errors] = error;
//         isValid = false;
//       }
//     }

//     if (formData.phoneNo) {
//       if (!/^\d+$/.test(formData.phoneNo)) {
//         errors.phoneNo = "Phone number must contain only numbers";
//         isValid = false;
//       } else if (formData.phoneNo.length < 7) {
//         errors.phoneNo = "Phone number must be at least 7 digits";
//         isValid = false;
//       } else if (formData.phoneNo.length > 15) {
//         errors.phoneNo = "Phone number cannot exceed 15 digits";
//         isValid = false;
//       }
//     }

//     if (!appointmentDate) {
//       errors.dateOfAppointment = "Date of appointment is required";
//       isValid = false;
//     }

//     if (!confirmationDate) {
//       errors.dateOfConfirmation = "Date of confirmation is required";
//       isValid = false;
//     } else if (
//       appointmentDate &&
//       confirmationDate &&
//       confirmationDate < appointmentDate
//     ) {
//       errors.dateOfConfirmation =
//         "Date of confirmation cannot be before date of appointment";
//       isValid = false;
//     }

//     if (!formData.nrcNo) {
//       errors.nrcNo = "NRC number is required";
//       isValid = false;
//     }

//     setFieldErrors(errors);
//     return isValid;
//   };

//   const validateNrc = (fullNrc: string): boolean => {
//     if (!fullNrc) return true;
//     const nrcRegex = /^(\d{1,2})\/([A-Z]+)\(([NEPF])\)(\d{6})$/;
//     const isValid = nrcRegex.test(fullNrc);

//     if (!isValid) {
//       setNrcError(
//         "NRC format: State/Township(Citizen)Serial (e.g., 11/PANAKA(N)100009)",
//       );
//     } else {
//       setNrcError("");
//     }
//     return isValid;
//   };

//   const handleNrcChange = (fullNrc: string) => {
//     setFormData((prev) => ({ ...prev, nrcNo: fullNrc }));
//     validateNrc(fullNrc);
//     if (fieldErrors.nrcNo) {
//       clearFieldError("nrcNo");
//     }
//   };

//   const resetAutoFilledFields = () => {
//     setFormData((prev) => ({
//       ...prev,
//       staffName: "",
//       email: "",
//       gender: "",
//       phoneNo: "",
//       contactAddress: "",
//       permanentAddress: "",
//       nrcNo: "",
//       maritalStatus: "",
//       nationality: "Burmese",
//       staffType: "",
//       positionId: "",
//       departmentId: "",
//       dateOfAppointment: "",
//       dateOfConfirmation: "",
//     }));
//     setAppointmentDate(null);
//     setConfirmationDate(null);
//     setAutoFilledFields(new Set());

//     setFieldErrors({
//       staffNo: "",
//       staffName: "",
//       email: "",
//       gender: "",
//       phoneNo: "",
//       contactAddress: "",
//       permanentAddress: "",
//       nrcNo: "",
//       maritalStatus: "",
//       nationality: "",
//       staffType: "",
//       positionId: "",
//       departmentId: "",
//       dateOfAppointment: "",
//       dateOfConfirmation: "",
//     });
//   };

//   const userHasAccount = userExistsCheck?.exists === true;

//   // Auto-fill form when employee detail is found
//   useEffect(() => {
//     if (!userHasAccount && employeeDetail?.exists && employeeDetail) {
//       setIsAutoFilled(true);
//       const newAutoFilledFields = new Set<string>();

//       setFormData((prev) => {
//         const newData = { ...prev };

//         if (employeeDetail.staffName) {
//           newData.staffName = employeeDetail.staffName;
//           newAutoFilledFields.add("staffName");
//           clearFieldError("staffName");
//         }
//         if (employeeDetail.email) {
//           newData.email = employeeDetail.email;
//           newAutoFilledFields.add("email");
//           clearFieldError("email");
//         }
//         if (employeeDetail.gender) {
//           newData.gender = employeeDetail.gender;
//           newAutoFilledFields.add("gender");
//           clearFieldError("gender");
//         }
//         if (employeeDetail.phoneNo) {
//           newData.phoneNo = employeeDetail.phoneNo;
//           newAutoFilledFields.add("phoneNo");
//           clearFieldError("phoneNo");
//         }
//         if (employeeDetail.contactAddress) {
//           newData.contactAddress = employeeDetail.contactAddress;
//           newAutoFilledFields.add("contactAddress");
//           clearFieldError("contactAddress");
//         }
//         if (employeeDetail.permanentAddress) {
//           newData.permanentAddress = employeeDetail.permanentAddress;
//           newAutoFilledFields.add("permanentAddress");
//           clearFieldError("permanentAddress");
//         }
//         if (employeeDetail.nrcNo) {
//           newData.nrcNo = employeeDetail.nrcNo;
//           newAutoFilledFields.add("nrcNo");
//           clearFieldError("nrcNo");
//         }
//         if (employeeDetail.maritalStatus) {
//           newData.maritalStatus = employeeDetail.maritalStatus;
//           newAutoFilledFields.add("maritalStatus");
//           clearFieldError("maritalStatus");
//         }
//         if (employeeDetail.nationality) {
//           newData.nationality = employeeDetail.nationality;
//           newAutoFilledFields.add("nationality");
//           clearFieldError("nationality");
//         }
//         if (employeeDetail.staffType) {
//           newData.staffType = employeeDetail.staffType;
//           newAutoFilledFields.add("staffType");
//           clearFieldError("staffType");
//         }
//         if (employeeDetail.dateOfAppointment) {
//           newData.dateOfAppointment = employeeDetail.dateOfAppointment;
//           const [year, month, day] =
//             employeeDetail.dateOfAppointment.split("-");
//           const date = new Date(
//             parseInt(year),
//             parseInt(month) - 1,
//             parseInt(day),
//           );
//           setAppointmentDate(date);
//           newAutoFilledFields.add("dateOfAppointment");
//           clearFieldError("dateOfAppointment");
//         }
//         if (employeeDetail.dateOfConfirmation) {
//           newData.dateOfConfirmation = employeeDetail.dateOfConfirmation;
//           const [year, month, day] =
//             employeeDetail.dateOfConfirmation.split("-");
//           const date = new Date(
//             parseInt(year),
//             parseInt(month) - 1,
//             parseInt(day),
//           );
//           setConfirmationDate(date);
//           newAutoFilledFields.add("dateOfConfirmation");
//           clearFieldError("dateOfConfirmation");
//         }

//         if (employeeDetail.positionId) {
//           const positionExists = positions.some(
//             (p) => p.id === employeeDetail.positionId,
//           );
//           if (positionExists) {
//             newData.positionId = employeeDetail.positionId.toString();
//             newAutoFilledFields.add("positionId");
//             clearFieldError("positionId");
//           }
//         }

//         if (employeeDetail.departmentId) {
//           const deptExists = departments.some(
//             (d) => d.id === employeeDetail.departmentId,
//           );
//           if (deptExists) {
//             newData.departmentId = employeeDetail.departmentId.toString();
//             newAutoFilledFields.add("departmentId");
//             clearFieldError("departmentId");
//           }
//         }

//         return newData;
//       });

//       setAutoFilledFields(newAutoFilledFields);
//       const timer = setTimeout(() => setIsAutoFilled(false), 3000);
//       return () => clearTimeout(timer);
//     } else if (
//       searchStaffNo &&
//       searchStaffNo.length >= 3 &&
//       !userHasAccount &&
//       employeeDetail &&
//       !employeeDetail.exists
//     ) {
//       resetAutoFilledFields();
//     }
//   }, [employeeDetail, searchStaffNo, userHasAccount, positions, departments]);

//   useEffect(() => {
//     if (!formData.staffNo || formData.staffNo.length === 0) {
//       setSearchStaffNo("");
//       resetAutoFilledFields();
//     } else if (formData.staffNo !== previousSearchRef.current) {
//       if (formData.staffNo !== searchStaffNo && searchStaffNo !== "") {
//         resetAutoFilledFields();
//       }
//     }
//     previousSearchRef.current = formData.staffNo;
//   }, [formData.staffNo]);

//   const { data: positionPermissions, isFetching: positionPermissionsLoading } =
//     useGetPositionWithPermissionsQuery(parseInt(formData.positionId), {
//       skip: !formData.positionId,
//     });

//   useEffect(() => {
//     if (positionPermissions?.permissions) {
//       const defaultPermissions: PermissionAssignment[] =
//         positionPermissions.permissions
//           .filter((p) => p.isGranted)
//           .map((p) => ({
//             permissionId: p.permissionId,
//             action: "GRANT" as const,
//           }));
//       setSelectedPermissions(defaultPermissions);
//     }
//   }, [positionPermissions]);

//   const handleStaffNoChange = (
//     e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
//   ) => {
//     const value = e.target.value;
//     setFormData((prev) => ({ ...prev, staffNo: value }));

//     if (fieldErrors.staffNo) {
//       clearFieldError("staffNo");
//     }

//     if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);

//     debounceTimerRef.current = setTimeout(() => {
//       if (value.length >= 3) {
//         console.log("Checking staff number:", value);
//         setSearchStaffNo(value);
//       } else {
//         setSearchStaffNo("");
//         resetAutoFilledFields();
//       }
//     }, 500);
//   };

//   const handleInputChange = (
//     e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
//   ) => {
//     const { name, value } = e.target;

//     if (name === "phoneNo") {
//       const numbersOnly = value.replace(/[^0-9]/g, "");
//       const limitedValue = numbersOnly.slice(0, 15);
//       setFormData((prev) => ({ ...prev, [name]: limitedValue }));

//       if (fieldErrors.phoneNo) {
//         clearFieldError("phoneNo");
//       }

//       if (limitedValue.length > 0 && limitedValue.length < 7) {
//         setFieldErrors((prev) => ({
//           ...prev,
//           phoneNo: "Phone number must be at least 7 digits",
//         }));
//       } else if (limitedValue.length >= 7 && limitedValue.length <= 15) {
//         clearFieldError("phoneNo");
//       }

//       setErrorMessage(null);
//       setSuccessMessage(null);
//       setCreatedPassword(null);
//       return;
//     }

//     setFormData((prev) => ({ ...prev, [name]: value }));

//     if (fieldErrors[name as keyof typeof fieldErrors]) {
//       clearFieldError(name as keyof typeof fieldErrors);
//     }

//     if (name === "email" && value) {
//       if (!validateEmail(value)) {
//         setFieldErrors((prev) => ({
//           ...prev,
//           email: "Please enter a valid email address",
//         }));
//       } else {
//         clearFieldError("email");
//       }
//     }

//     if (name === "nationality" && value) {
//       if (!validateNationality(value)) {
//         setFieldErrors((prev) => ({
//           ...prev,
//           nationality: "Please enter a valid nationality",
//         }));
//       } else {
//         clearFieldError("nationality");
//       }
//     }

//     setErrorMessage(null);
//     setSuccessMessage(null);
//     setCreatedPassword(null);
//   };

//   const handleAppointmentDateChange = (date: Date | null) => {
//     setAppointmentDate(date);
//     setFormData((prev) => ({
//       ...prev,
//       dateOfAppointment: formatDateToYMD(date),
//     }));

//     if (fieldErrors.dateOfAppointment) {
//       clearFieldError("dateOfAppointment");
//     }

//     if (confirmationDate && date && confirmationDate < date) {
//       setConfirmationDate(null);
//       setFormData((prev) => ({ ...prev, dateOfConfirmation: "" }));
//       if (fieldErrors.dateOfConfirmation) {
//         clearFieldError("dateOfConfirmation");
//       }
//     }
//   };

//   const handleConfirmationDateChange = (date: Date | null) => {
//     if (appointmentDate && date && date < appointmentDate) {
//       setFieldErrors((prev) => ({
//         ...prev,
//         dateOfConfirmation:
//           "Date of confirmation cannot be before date of appointment",
//       }));
//       return;
//     }
//     setConfirmationDate(date);
//     setFormData((prev) => ({
//       ...prev,
//       dateOfConfirmation: formatDateToYMD(date),
//     }));
//     if (fieldErrors.dateOfConfirmation) {
//       clearFieldError("dateOfConfirmation");
//     }
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setErrorMessage(null);
//     setSuccessMessage(null);
//     setCreatedPassword(null);

//     if (!validateAllFields()) {
//       setToast({
//         message: "Please fix all validation errors before submitting.",
//         type: "error",
//       });
//       return;
//     }

//     if (!validateNrc(formData.nrcNo)) {
//       setToast({
//         message: "Please enter a valid NRC number.",
//         type: "error",
//       });
//       return;
//     }

//     if (userHasAccount) {
//       setToast({
//         message: `Staff number "${formData.staffNo}" already has an account. Cannot create duplicate.`,
//         type: "error",
//       });
//       return;
//     }

//     try {
//       const formattedAppointmentDate = formatDateToBackend(appointmentDate);
//       const formattedConfirmationDate = formatDateToBackend(confirmationDate);

//       const requestData = {
//         staffNo: formData.staffNo.trim(),
//         staffName: formData.staffName.trim(),
//         email: formData.email.trim(),
//         gender: formData.gender,
//         phoneNo: formData.phoneNo || undefined,
//         contactAddress: formData.contactAddress || undefined,
//         permanentAddress: formData.permanentAddress || undefined,
//         nrcNo: formData.nrcNo || undefined,
//         maritalStatus: formData.maritalStatus || undefined,
//         nationality: formData.nationality || "Burmese",
//         staffType: formData.staffType,
//         positionId: formData.positionId
//           ? Number(formData.positionId)
//           : undefined,
//         departmentId: formData.departmentId
//           ? Number(formData.departmentId)
//           : undefined,
//         dateOfAppointment: formattedAppointmentDate,
//         dateOfConfirmation: formattedConfirmationDate,
//         permissions: selectedPermissions.map((p) => ({
//           permissionId: p.permissionId,
//           action: p.action,
//         })),
//       };

//       const result = await createEmployee(requestData).unwrap();

//       setToast({
//         message: `${result.message} Temporary password: ${result.temporaryPassword}`,
//         type: "success",
//       });

//       setCreatedPassword(result.temporaryPassword);

//       setTimeout(() => {
//         setFormData({
//           staffNo: "",
//           staffName: "",
//           email: "",
//           gender: "",
//           phoneNo: "",
//           contactAddress: "",
//           permanentAddress: "",
//           nrcNo: "",
//           maritalStatus: "",
//           nationality: "Burmese",
//           staffType: "",
//           positionId: "",
//           departmentId: "",
//           dateOfAppointment: "",
//           dateOfConfirmation: "",
//         });
//         setAppointmentDate(null);
//         setConfirmationDate(null);
//         setSelectedPermissions([]);
//         setSuccessMessage(null);
//         setCreatedPassword(null);
//         setSearchStaffNo("");
//         setAutoFilledFields(new Set());
//         setFieldErrors({
//           staffNo: "",
//           staffName: "",
//           email: "",
//           gender: "",
//           phoneNo: "",
//           contactAddress: "",
//           permanentAddress: "",
//           nrcNo: "",
//           maritalStatus: "",
//           nationality: "",
//           staffType: "",
//           positionId: "",
//           departmentId: "",
//           dateOfAppointment: "",
//           dateOfConfirmation: "",
//         });
//       }, 5000);
//     } catch (err: any) {
//       console.error("Create employee error:", err);

//       let errorMsg = "Failed to create employee";

//       if (err?.status === 403) {
//         errorMsg =
//           "Access Denied: You don't have permission to create employee accounts. Please contact administrator.";
//       } else if (err?.status === 401) {
//         errorMsg = "Session expired. Please login again.";
//       } else if (err?.data?.message) {
//         errorMsg = err.data.message;
//       } else if (err?.message) {
//         errorMsg = err.message;
//       }

//       setToast({
//         message: errorMsg,
//         type: "error",
//       });
//     }
//   };

//   const handleCancel = () => {
//     navigate("/employees");
//   };

//   const getIsAdmin = (): boolean => {
//     if (
//       userPermissions.includes("UserManagement:CREATE") ||
//       userPermissions.includes("USER_MANAGEMENT:CREATE")
//     ) {
//       return true;
//     }
//     if (user?.role === "ADMIN") return true;
//     if (user?.roles?.includes("ADMIN")) return true;
//     return false;
//   };

//   const isAdmin = getIsAdmin();

//   if (!isAdmin) {
//     return (
//       <div className="text-center py-12">
//         <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
//           <XCircle className="w-8 h-8 text-red-500" />
//         </div>
//         <h2 className="text-xl font-semibold text-gray-800">Access Denied</h2>
//         <p className="text-gray-500 mt-2">
//           You don't have permission to create employee accounts.
//         </p>
//       </div>
//     );
//   }

//   const staffTypeOptions = [
//     { value: "", label: "Select Employment Type" },
//     { value: "PERMANENT", label: "Permanent" },
//     { value: "PROBATION", label: "Probation" },
//     { value: "CONTRACT", label: "Contract" },
//     { value: "INTERN", label: "Intern" },
//   ];

//   const genderOptions = [
//     { value: "", label: "Select Gender" },
//     { value: "M", label: "Male" },
//     { value: "F", label: "Female" },
//   ];

//   const maritalStatusOptions = [
//     { value: "", label: "Select Marital Status" },
//     { value: "Single", label: "Single" },
//     { value: "Married", label: "Married" },
//     { value: "Divorced", label: "Divorced" },
//     { value: "Widowed", label: "Widowed" },
//   ];

//   const isAutoFilledField = (fieldName: string) =>
//     autoFilledFields.has(fieldName);

//   return (
//     <div className="max-w-4xl mx-auto">
//       {/* Toast Notification */}
//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//           duration={5000}
//         />
//       )}

//       {/* Header with Icon */}
//       <div className="flex justify-between items-center mb-6">
//         <div className="flex items-center gap-3">
//           <div className="p-2.5 rounded-xl shadow-md" style={{ backgroundColor: '#044f76' }}>
//             <IdCard className="w-6 h-6 text-white" />
//           </div>
//           <div>
//             <h1 className="text-2xl font-bold text-gray-800">
//               Register New Employee Account
//             </h1>
//             <p className="text-gray-500 text-sm mt-0.5">
//               Enter Staff Number to auto-populate existing employee information
//             </p>
//           </div>
//         </div>
//         <button
//           type="button"
//           onClick={handleCancel}
//           className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
//           title="Cancel"
//         >
//           <X className="w-6 h-6 text-gray-500" />
//         </button>
//       </div>

//       {/* Warning messages */}
//       {searchStaffNo && !isCheckingUser && userHasAccount && (
//         <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4">
//           <div className="flex items-center space-x-3">
//             <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center shrink-0">
//               <AlertTriangle className="w-4 h-4 text-red-600" />
//             </div>
//             <div>
//               <p className="text-red-700 font-medium">
//                 Staff number "{searchStaffNo}" is already registered!
//               </p>
//               <p className="text-red-600 text-sm mt-0.5">
//                 This staff number already has an active account. Please use a
//                 different staff number.
//               </p>
//             </div>
//           </div>
//         </div>
//       )}

//       {isAutoFilled && (
//         <div className="mb-6 bg-blue-50 border border-blue-200 rounded-xl p-4 animate-pulse">
//           <div className="flex items-center space-x-3">
//             <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
//               <Search className="w-4 h-4 text-blue-600" />
//             </div>
//             <p className="text-blue-700 font-medium">
//               ✓ Existing employee record found. Form has been auto-populated.
//             </p>
//           </div>
//         </div>
//       )}

//       {(isSearching || isCheckingUser) && searchStaffNo && (
//         <div className="mb-6 bg-gray-50 border border-gray-200 rounded-xl p-4">
//           <div className="flex items-center space-x-3">
//             <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
//             <p className="text-gray-500">Searching staff number...</p>
//           </div>
//         </div>
//       )}

//       {searchStaffNo &&
//         !isSearching &&
//         !isCheckingUser &&
//         !userHasAccount &&
//         employeeDetail &&
//         !employeeDetail.exists && (
//           <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
//             <div className="flex items-center space-x-3">
//               <div className="w-8 h-8 rounded-full bg-yellow-100 flex items-center justify-center shrink-0">
//                 <XCircle className="w-4 h-4 text-yellow-600" />
//               </div>
//               <p className="text-yellow-700 font-medium">
//                 Staff number "{searchStaffNo}" not found. You may proceed to
//                 create a new employee record.
//               </p>
//             </div>
//           </div>
//         )}

//       <form
//         onSubmit={handleSubmit}
//         noValidate
//         className="bg-white rounded-xl shadow-md border"
//       >
//         {/* Staff Number Section */}
//         <div className="p-6 border-b bg-blue-50/50 rounded-t-xl">
//           <h2 className="text-lg font-semibold text-gray-800 mb-4">
//             Staff Information
//           </h2>
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             <div className="relative">
//               <FormInput
//                 label="Staff Number"
//                 name="staffNo"
//                 value={formData.staffNo}
//                 onChange={handleStaffNoChange}
//                 required
//                 placeholder="Enter staff number to auto-populate"
//                 error={fieldErrors.staffNo}
//               />
//               {(isSearching || isCheckingUser) && (
//                 <div className="absolute right-3 top-9">
//                   <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>

//         {/* Personal Information Section */}
//         <div className="p-6 border-b">
//           <h2 className="text-lg font-semibold text-gray-800 mb-4">
//             Personal Information
//           </h2>
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             <div className={isAutoFilledField("staffName") ? "bg-blue-50 rounded-lg" : ""}>
//               <FormInput
//                 label="Full Name"
//                 name="staffName"
//                 value={formData.staffName}
//                 onChange={handleInputChange}
//                 required
//                 placeholder="e.g., Kyaw Kyaw"
//                 error={fieldErrors.staffName}
//               />
//             </div>
//             <div className={isAutoFilledField("email") ? "bg-blue-50 rounded-lg" : ""}>
//               <FormInput
//                 label="Email Address"
//                 name="email"
//                 type="email"
//                 value={formData.email}
//                 onChange={handleInputChange}
//                 required
//                 placeholder="employee@company.com"
//                 error={fieldErrors.email}
//               />
//             </div>
//             <div className={isAutoFilledField("phoneNo") ? "bg-blue-50 rounded-lg" : ""}>
//               <FormInput
//                 label="Phone Number"
//                 name="phoneNo"
//                 type="tel"
//                 value={formData.phoneNo}
//                 onChange={handleInputChange}
//                 placeholder="e.g., 09987654321"
//                 error={fieldErrors.phoneNo}
//               />
//             </div>
//             <div className={isAutoFilledField("gender") ? "bg-blue-50 rounded-lg" : ""}>
//               <FormInput
//                 label="Gender"
//                 name="gender"
//                 value={formData.gender}
//                 onChange={handleInputChange}
//                 options={genderOptions}
//                 required
//                 error={fieldErrors.gender}
//               />
//             </div>
//             <div className={isAutoFilledField("staffType") ? "bg-blue-50 rounded-lg" : ""}>
//               <FormInput
//                 label="Employment Type"
//                 name="staffType"
//                 value={formData.staffType}
//                 onChange={handleInputChange}
//                 options={staffTypeOptions}
//                 required
//                 error={fieldErrors.staffType}
//               />
//             </div>
//             <div className={isAutoFilledField("maritalStatus") ? "bg-blue-50 rounded-lg" : ""}>
//               <FormInput
//                 label="Marital Status"
//                 name="maritalStatus"
//                 value={formData.maritalStatus}
//                 onChange={handleInputChange}
//                 options={maritalStatusOptions}
//                 required
//                 error={fieldErrors.maritalStatus}
//               />
//             </div>
//             <div className={isAutoFilledField("nationality") ? "bg-blue-50 rounded-lg" : ""}>
//               <FormInput
//                 label="Nationality"
//                 name="nationality"
//                 value={formData.nationality}
//                 onChange={handleInputChange}
//                 placeholder="e.g., Burmese, American, Japanese"
//                 required
//                 error={fieldErrors.nationality}
//               />
//             </div>
//           </div>
//         </div>

//         {/* Identification & Address Section */}
//         <div className="p-6 border-b">
//           <h2 className="text-lg font-semibold text-gray-800 mb-4">
//             Identification & Address
//           </h2>
//           <div className="grid grid-cols-1 gap-4">
//             <div>
//               <NrcInput
//                 value={formData.nrcNo}
//                 onChange={handleNrcChange}
//                 error={nrcError || fieldErrors.nrcNo}
//                 required
//               />
//             </div>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div className={isAutoFilledField("contactAddress") ? "bg-blue-50 rounded-lg" : ""}>
//                 <FormInput
//                   label="Current Address"
//                   name="contactAddress"
//                   value={formData.contactAddress}
//                   onChange={handleInputChange}
//                   placeholder="Current residential address"
//                   required
//                   error={fieldErrors.contactAddress}
//                 />
//               </div>
//               <div className={isAutoFilledField("permanentAddress") ? "bg-blue-50 rounded-lg" : ""}>
//                 <FormInput
//                   label="Permanent Address"
//                   name="permanentAddress"
//                   value={formData.permanentAddress}
//                   onChange={handleInputChange}
//                   placeholder="Permanent home address"
//                   required
//                   error={fieldErrors.permanentAddress}
//                 />
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Employment Details Section */}
//         <div className="p-6 border-b">
//           <h2 className="text-lg font-semibold text-gray-800 mb-4">
//             Employment Details
//           </h2>
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             <FormInput
//               label="Position"
//               name="positionId"
//               value={formData.positionId}
//               onChange={handleInputChange}
//               options={positions.map((p) => ({
//                 value: p.id.toString(),
//                 label: p.name,
//               }))}
//               required
//               error={fieldErrors.positionId}
//             />
//             <FormInput
//               label="Department"
//               name="departmentId"
//               value={formData.departmentId}
//               onChange={handleInputChange}
//               options={departments.map((d) => ({
//                 value: d.id.toString(),
//                 label: d.name,
//               }))}
//               required
//               error={fieldErrors.departmentId}
//             />

//             {/* Date of Appointment */}
//            {/* Date of Appointment */}
// <div className={isAutoFilledField("dateOfAppointment") ? "bg-blue-50 rounded-lg p-2" : ""}>
//   <label className="block text-sm font-medium text-gray-700 mb-1">
//     Date of Appointment <span className="text-red-500">*</span>
//   </label>
//   <div className="relative">
//     <DatePicker
//       selected={appointmentDate}
//       onChange={handleAppointmentDateChange}
//       dateFormat="MM/dd/yyyy"
//       placeholderText="MM/DD/YYYY"
//       className="w-full px-3 py-2 pr-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
//       showYearDropdown
//       showMonthDropdown
//       dropdownMode="select"
//     />
//     <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
//   </div>
//   {fieldErrors.dateOfAppointment && (
//     <p className="text-red-500 text-xs mt-1">{fieldErrors.dateOfAppointment}</p>
//   )}
// </div>

// {/* Date of Confirmation */}
// <div className={isAutoFilledField("dateOfConfirmation") ? "bg-blue-50 rounded-lg p-2" : ""}>
//   <label className="block text-sm font-medium text-gray-700 mb-1">
//     Date of Confirmation <span className="text-red-500">*</span>
//   </label>
//   <div className="relative">
//     <DatePicker
//       selected={confirmationDate}
//       onChange={handleConfirmationDateChange}
//       dateFormat="MM/dd/yyyy"
//       placeholderText="MM/DD/YYYY"
//       className={`w-full px-3 py-2 pr-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent ${
//         !appointmentDate ? "bg-gray-100 text-gray-500" : ""
//       }`}
//       disabled={!appointmentDate}
//       minDate={appointmentDate || undefined}
//       showYearDropdown
//       showMonthDropdown
//       dropdownMode="select"
//     />
//     <Calendar
//       className={`absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none ${
//         !appointmentDate ? "opacity-50" : ""
//       }`}
//     />
//   </div>
//   {fieldErrors.dateOfConfirmation && (
//     <p className="text-red-500 text-xs mt-1">{fieldErrors.dateOfConfirmation}</p>
//   )}
//   {!appointmentDate && (
//     <p className="text-xs text-amber-500 mt-1">
//       ⚠️ Please select Date of Appointment first
//     </p>
//   )}
// </div>
//           </div>

//           {positionPermissionsLoading && formData.positionId && (
//             <div className="mt-4 flex items-center text-sm text-gray-500">
//               <Loader2 className="w-4 h-4 animate-spin mr-2" />
//               Loading position permissions...
//             </div>
//           )}
//         </div>

//         {/* Permissions Section */}
//         <div className="p-6">
//           <h2 className="text-lg font-semibold text-gray-800 mb-4">
//             Access Permissions
//           </h2>
//           <p className="text-sm text-gray-500 mb-4">
//             Permissions are automatically populated from the selected position.
//             You may customize them as needed.
//           </p>

//           {permissionsLoading ? (
//             <div className="flex justify-center py-8">
//               <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
//             </div>
//           ) : (
//             <PermissionSelector
//               permissions={allPermissions}
//               selectedPermissions={selectedPermissions}
//               onPermissionChange={setSelectedPermissions}
//             />
//           )}
//         </div>

//         {/* Footer Buttons */}
//         <div className="p-6 bg-gray-50 rounded-b-xl flex justify-end space-x-3">
//           <button
//             type="button"
//             onClick={handleCancel}
//             className="px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors font-medium"
//           >
//             Cancel
//           </button>
//           <button
//             type="submit"
//             disabled={isCreating || permissionsLoading || userHasAccount}
//             className="px-6 py-2.5 rounded-lg text-white font-medium transition-all disabled:opacity-50 flex items-center space-x-2 shadow-md hover:shadow-lg active:scale-95"
//             style={{ backgroundColor: "#044f76" }}
//           >
//             {isCreating ? (
//               <>
//                 <Loader2 className="w-4 h-4 animate-spin" />
//                 <span>Creating Account...</span>
//               </>
//             ) : (
//               <>
//                 <UserPlus className="w-4 h-4" />
//                 <span>Register Employee</span>
//               </>
//             )}
//           </button>
//         </div>
//       </form>
//     </div>
//   );
// };

// export default CreateEmployee;


// CreateEmployee.tsx
import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import {
  useCreateEmployeeMutation,
  useGetAllPositionsQuery,
  useGetAllDepartmentsQuery,
  useGetEmployeeDetailByStaffNoQuery,
  useCheckUserExistsByStaffNoQuery,
} from "../../features/employee/employeeApi";
import {
  useGetAllPermissionsQuery,
  useGetPositionWithPermissionsQuery,
} from "../../features/permission/permissionApi";
import type { PermissionAssignment } from "../../features/permission/permissionTypes";
import FormInput from "../../components/FormInput";
import PermissionSelector from "../../components/PermissionSelector";
import NrcInput from "../../components/NrcInput";
import Toast from "../../components/Toast";
import {
  UserPlus,
  Loader2,
  CheckCircle,
  XCircle,
  Search,
  AlertTriangle,
  Calendar,
  X,
  IdCard,
  Shield,
  Crown,
  Users,
} from "lucide-react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const CreateEmployee: React.FC = () => {
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.auth.user);
  const userPermissions = user?.permissions || [];

  // Track which fields were auto-filled
  const [autoFilledFields, setAutoFilledFields] = useState<Set<string>>(
    new Set(),
  );

  // Toast state
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  // 🔴 Role selection state (using radio button)
  const [selectedRole, setSelectedRole] = useState<'ADMIN' | 'USER'>('USER');
  const [roleId, setRoleId] = useState<number>(2); // 1=ADMIN, 2=USER

  // Form state - All select fields default to empty string
  const [formData, setFormData] = useState({
    staffNo: "",
    staffName: "",
    email: "",
    gender: "",
    phoneNo: "",
    contactAddress: "",
    permanentAddress: "",
    nrcNo: "",
    maritalStatus: "",
    nationality: "Burmese",
    staffType: "",
    positionId: "",
    departmentId: "",
    dateOfAppointment: "",
    dateOfConfirmation: "",
  });

  // Date objects for DatePicker
  const [appointmentDate, setAppointmentDate] = useState<Date | null>(null);
  const [confirmationDate, setConfirmationDate] = useState<Date | null>(null);

  // Field-specific error states
  const [fieldErrors, setFieldErrors] = useState({
    staffNo: "",
    staffName: "",
    email: "",
    gender: "",
    phoneNo: "",
    contactAddress: "",
    permanentAddress: "",
    nrcNo: "",
    maritalStatus: "",
    nationality: "",
    staffType: "",
    positionId: "",
    departmentId: "",
    dateOfAppointment: "",
    dateOfConfirmation: "",
  });

  const [selectedPermissions, setSelectedPermissions] = useState<
    PermissionAssignment[]
  >([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [createdPassword, setCreatedPassword] = useState<string | null>(null);

  const [searchStaffNo, setSearchStaffNo] = useState<string>("");
  const [isAutoFilled, setIsAutoFilled] = useState(false);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previousSearchRef = useRef<string>("");

  // API hooks
  const [createEmployee, { isLoading: isCreating }] =
    useCreateEmployeeMutation();
  const { data: positions = [], isLoading: positionsLoading } =
    useGetAllPositionsQuery();
  const { data: departments = [], isLoading: departmentsLoading } =
    useGetAllDepartmentsQuery();
  const { data: allPermissions = [], isLoading: permissionsLoading } =
    useGetAllPermissionsQuery();

  // Check if user already has account
  const { data: userExistsCheck, isFetching: isCheckingUser } =
    useCheckUserExistsByStaffNoQuery(searchStaffNo, {
      skip: !searchStaffNo || searchStaffNo.length < 3,
    });

  // Auto-fill query (only if user doesn't have account yet)
  const { data: employeeDetail, isFetching: isSearching } =
    useGetEmployeeDetailByStaffNoQuery(searchStaffNo, {
      skip:
        !searchStaffNo ||
        searchStaffNo.length < 3 ||
        userExistsCheck?.exists === true,
    });

  // NRC validation
  const [nrcError, setNrcError] = useState<string>("");

  // Email validation function
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Phone number validation (only numbers, 7-15 digits)
  const validatePhoneNumber = (phone: string): boolean => {
    if (!phone) return true;
    const phoneRegex = /^\d{7,15}$/;
    return phoneRegex.test(phone);
  };

  // Nationality validation
  const validateNationality = (nationality: string): boolean => {
    if (!nationality || nationality.trim() === "") return false;
    const nationalityRegex = /^[A-Za-z\s\-]+$/;
    return nationalityRegex.test(nationality.trim());
  };

  // Convert Date object to DD-MM-YYYY string for backend
  const formatDateToBackend = (date: Date | null): string => {
    if (!date) return "";
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  // Convert Date object to YYYY-MM-DD for input value
  const formatDateToYMD = (date: Date | null): string => {
    if (!date) return "";
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const day = date.getDate().toString().padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // Clear error for a specific field
  const clearFieldError = (fieldName: keyof typeof fieldErrors) => {
    if (fieldErrors[fieldName]) {
      setFieldErrors((prev) => ({ ...prev, [fieldName]: "" }));
    }
  };

  // Validate a single field
  const validateField = (name: string, value: string): string => {
    switch (name) {
      case "staffNo":
        if (!value.trim()) return "Staff number is required";
        return "";
      case "staffName":
        if (!value.trim()) return "Staff name is required";
        return "";
      case "email":
        if (!value.trim()) return "Email is required";
        if (!validateEmail(value)) return "Please enter a valid email address";
        return "";
      case "gender":
        if (!value) return "Please select gender";
        return "";
      case "phoneNo":
        if (value && !validatePhoneNumber(value)) {
          return "Phone number must contain only numbers (7-15 digits)";
        }
        return "";
      case "contactAddress":
        if (!value.trim()) return "Contact address is required";
        return "";
      case "permanentAddress":
        if (!value.trim()) return "Permanent address is required";
        return "";
      case "maritalStatus":
        if (!value) return "Please select marital status";
        return "";
      case "nationality":
        if (!value.trim()) return "Nationality is required";
        if (!validateNationality(value))
          return "Please enter a valid nationality";
        return "";
      case "staffType":
        if (!value) return "Please select staff type";
        return "";
      case "positionId":
        if (!value) return "Please select position";
        return "";
      // case "departmentId":
      //   if (!value) return "Please select department";
      //   return "";
      default:
        return "";
    }
  };

  // Validate all fields before submit
  const validateAllFields = (): boolean => {
    const errors = {
      staffNo: "",
      staffName: "",
      email: "",
      gender: "",
      phoneNo: "",
      contactAddress: "",
      permanentAddress: "",
      nrcNo: "",
      maritalStatus: "",
      nationality: "",
      staffType: "",
      positionId: "",
      departmentId: "",
      dateOfAppointment: "",
      dateOfConfirmation: "",
    };
    let isValid = true;

    const textFields = [
      "staffNo",
      "staffName",
      "email",
      "gender",
      "contactAddress",
      "permanentAddress",
      "maritalStatus",
      "nationality",
      "staffType",
      "positionId",
      "departmentId",
    ];

    for (const field of textFields) {
      const error = validateField(
        field,
        formData[field as keyof typeof formData] as string,
      );
      if (error) {
        errors[field as keyof typeof errors] = error;
        isValid = false;
      }
    }

    if (formData.phoneNo) {
      if (!/^\d+$/.test(formData.phoneNo)) {
        errors.phoneNo = "Phone number must contain only numbers";
        isValid = false;
      } else if (formData.phoneNo.length < 7) {
        errors.phoneNo = "Phone number must be at least 7 digits";
        isValid = false;
      } else if (formData.phoneNo.length > 15) {
        errors.phoneNo = "Phone number cannot exceed 15 digits";
        isValid = false;
      }
    }

    if (!appointmentDate) {
      errors.dateOfAppointment = "Date of appointment is required";
      isValid = false;
    }

    if (!confirmationDate) {
      errors.dateOfConfirmation = "Date of confirmation is required";
      isValid = false;
    } else if (
      appointmentDate &&
      confirmationDate &&
      confirmationDate < appointmentDate
    ) {
      errors.dateOfConfirmation =
        "Date of confirmation cannot be before date of appointment";
      isValid = false;
    }

    if (!formData.nrcNo) {
      errors.nrcNo = "NRC number is required";
      isValid = false;
    }

    setFieldErrors(errors);
    return isValid;
  };

  const validateNrc = (fullNrc: string): boolean => {
    if (!fullNrc) return true;
    const nrcRegex = /^(\d{1,2})\/([A-Z]+)\(([NEPF])\)(\d{6})$/;
    const isValid = nrcRegex.test(fullNrc);

    if (!isValid) {
      setNrcError(
        "NRC format: State/Township(Citizen)Serial (e.g., 11/PANAKA(N)100009)",
      );
    } else {
      setNrcError("");
    }
    return isValid;
  };

  const handleNrcChange = (fullNrc: string) => {
    setFormData((prev) => ({ ...prev, nrcNo: fullNrc }));
    validateNrc(fullNrc);
    if (fieldErrors.nrcNo) {
      clearFieldError("nrcNo");
    }
  };

  const resetAutoFilledFields = () => {
    setFormData((prev) => ({
      ...prev,
      staffName: "",
      email: "",
      gender: "",
      phoneNo: "",
      contactAddress: "",
      permanentAddress: "",
      nrcNo: "",
      maritalStatus: "",
      nationality: "Burmese",
      staffType: "",
      positionId: "",
      departmentId: "",
      dateOfAppointment: "",
      dateOfConfirmation: "",
    }));
    setAppointmentDate(null);
    setConfirmationDate(null);
    setAutoFilledFields(new Set());

    setFieldErrors({
      staffNo: "",
      staffName: "",
      email: "",
      gender: "",
      phoneNo: "",
      contactAddress: "",
      permanentAddress: "",
      nrcNo: "",
      maritalStatus: "",
      nationality: "",
      staffType: "",
      positionId: "",
      departmentId: "",
      dateOfAppointment: "",
      dateOfConfirmation: "",
    });
  };

  const userHasAccount = userExistsCheck?.exists === true;

  // Auto-fill form when employee detail is found
  useEffect(() => {
    if (!userHasAccount && employeeDetail?.exists && employeeDetail) {
      setIsAutoFilled(true);
      const newAutoFilledFields = new Set<string>();

      setFormData((prev) => {
        const newData = { ...prev };

        if (employeeDetail.staffName) {
          newData.staffName = employeeDetail.staffName;
          newAutoFilledFields.add("staffName");
          clearFieldError("staffName");
        }
        if (employeeDetail.email) {
          newData.email = employeeDetail.email;
          newAutoFilledFields.add("email");
          clearFieldError("email");
        }
        if (employeeDetail.gender) {
          newData.gender = employeeDetail.gender;
          newAutoFilledFields.add("gender");
          clearFieldError("gender");
        }
        if (employeeDetail.phoneNo) {
          newData.phoneNo = employeeDetail.phoneNo;
          newAutoFilledFields.add("phoneNo");
          clearFieldError("phoneNo");
        }
        if (employeeDetail.contactAddress) {
          newData.contactAddress = employeeDetail.contactAddress;
          newAutoFilledFields.add("contactAddress");
          clearFieldError("contactAddress");
        }
        if (employeeDetail.permanentAddress) {
          newData.permanentAddress = employeeDetail.permanentAddress;
          newAutoFilledFields.add("permanentAddress");
          clearFieldError("permanentAddress");
        }
        if (employeeDetail.nrcNo) {
          newData.nrcNo = employeeDetail.nrcNo;
          newAutoFilledFields.add("nrcNo");
          clearFieldError("nrcNo");
        }
        if (employeeDetail.maritalStatus) {
          newData.maritalStatus = employeeDetail.maritalStatus;
          newAutoFilledFields.add("maritalStatus");
          clearFieldError("maritalStatus");
        }
        if (employeeDetail.nationality) {
          newData.nationality = employeeDetail.nationality;
          newAutoFilledFields.add("nationality");
          clearFieldError("nationality");
        }
        if (employeeDetail.staffType) {
          newData.staffType = employeeDetail.staffType;
          newAutoFilledFields.add("staffType");
          clearFieldError("staffType");
        }
        if (employeeDetail.dateOfAppointment) {
          newData.dateOfAppointment = employeeDetail.dateOfAppointment;
          const [year, month, day] =
            employeeDetail.dateOfAppointment.split("-");
          const date = new Date(
            parseInt(year),
            parseInt(month) - 1,
            parseInt(day),
          );
          setAppointmentDate(date);
          newAutoFilledFields.add("dateOfAppointment");
          clearFieldError("dateOfAppointment");
        }
        if (employeeDetail.dateOfConfirmation) {
          newData.dateOfConfirmation = employeeDetail.dateOfConfirmation;
          const [year, month, day] =
            employeeDetail.dateOfConfirmation.split("-");
          const date = new Date(
            parseInt(year),
            parseInt(month) - 1,
            parseInt(day),
          );
          setConfirmationDate(date);
          newAutoFilledFields.add("dateOfConfirmation");
          clearFieldError("dateOfConfirmation");
        }

        if (employeeDetail.positionId) {
          const positionExists = positions.some(
            (p) => p.id === employeeDetail.positionId,
          );
          if (positionExists) {
            newData.positionId = employeeDetail.positionId.toString();
            newAutoFilledFields.add("positionId");
            clearFieldError("positionId");
          }
        }

        if (employeeDetail.departmentId) {
          const deptExists = departments.some(
            (d) => d.id === employeeDetail.departmentId,
          );
          if (deptExists) {
            newData.departmentId = employeeDetail.departmentId.toString();
            newAutoFilledFields.add("departmentId");
            clearFieldError("departmentId");
          }
        }

        return newData;
      });

      setAutoFilledFields(newAutoFilledFields);
      const timer = setTimeout(() => setIsAutoFilled(false), 3000);
      return () => clearTimeout(timer);
    } else if (
      searchStaffNo &&
      searchStaffNo.length >= 3 &&
      !userHasAccount &&
      employeeDetail &&
      !employeeDetail.exists
    ) {
      resetAutoFilledFields();
    }
  }, [employeeDetail, searchStaffNo, userHasAccount, positions, departments]);

  useEffect(() => {
    if (!formData.staffNo || formData.staffNo.length === 0) {
      setSearchStaffNo("");
      resetAutoFilledFields();
    } else if (formData.staffNo !== previousSearchRef.current) {
      if (formData.staffNo !== searchStaffNo && searchStaffNo !== "") {
        resetAutoFilledFields();
      }
    }
    previousSearchRef.current = formData.staffNo;
  }, [formData.staffNo]);

  const { data: positionPermissions, isFetching: positionPermissionsLoading } =
    useGetPositionWithPermissionsQuery(parseInt(formData.positionId), {
      skip: !formData.positionId,
    });

  useEffect(() => {
    if (positionPermissions?.permissions) {
      const defaultPermissions: PermissionAssignment[] =
        positionPermissions.permissions
          .filter((p) => p.isGranted)
          .map((p) => ({
            permissionId: p.permissionId,
            action: "GRANT" as const,
          }));
      setSelectedPermissions(defaultPermissions);
    }
  }, [positionPermissions]);

  // 🔴 Handle role selection via radio button
  const handleRoleChange = (role: 'ADMIN' | 'USER') => {
    setSelectedRole(role);
    setRoleId(role === 'ADMIN' ? 1 : 2);
  };

  const handleStaffNoChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, staffNo: value }));

    if (fieldErrors.staffNo) {
      clearFieldError("staffNo");
    }

    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);

    debounceTimerRef.current = setTimeout(() => {
      if (value.length >= 3) {
        console.log("Checking staff number:", value);
        setSearchStaffNo(value);
      } else {
        setSearchStaffNo("");
        resetAutoFilledFields();
      }
    }, 500);
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;

    if (name === "phoneNo") {
      const numbersOnly = value.replace(/[^0-9]/g, "");
      const limitedValue = numbersOnly.slice(0, 15);
      setFormData((prev) => ({ ...prev, [name]: limitedValue }));

      if (fieldErrors.phoneNo) {
        clearFieldError("phoneNo");
      }

      if (limitedValue.length > 0 && limitedValue.length < 7) {
        setFieldErrors((prev) => ({
          ...prev,
          phoneNo: "Phone number must be at least 7 digits",
        }));
      } else if (limitedValue.length >= 7 && limitedValue.length <= 15) {
        clearFieldError("phoneNo");
      }

      setErrorMessage(null);
      setSuccessMessage(null);
      setCreatedPassword(null);
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));

    if (fieldErrors[name as keyof typeof fieldErrors]) {
      clearFieldError(name as keyof typeof fieldErrors);
    }

    if (name === "email" && value) {
      if (!validateEmail(value)) {
        setFieldErrors((prev) => ({
          ...prev,
          email: "Please enter a valid email address",
        }));
      } else {
        clearFieldError("email");
      }
    }

    if (name === "nationality" && value) {
      if (!validateNationality(value)) {
        setFieldErrors((prev) => ({
          ...prev,
          nationality: "Please enter a valid nationality",
        }));
      } else {
        clearFieldError("nationality");
      }
    }

    setErrorMessage(null);
    setSuccessMessage(null);
    setCreatedPassword(null);
  };

  const handleAppointmentDateChange = (date: Date | null) => {
    setAppointmentDate(date);
    setFormData((prev) => ({
      ...prev,
      dateOfAppointment: formatDateToYMD(date),
    }));

    if (fieldErrors.dateOfAppointment) {
      clearFieldError("dateOfAppointment");
    }

    if (confirmationDate && date && confirmationDate < date) {
      setConfirmationDate(null);
      setFormData((prev) => ({ ...prev, dateOfConfirmation: "" }));
      if (fieldErrors.dateOfConfirmation) {
        clearFieldError("dateOfConfirmation");
      }
    }
  };

  const handleConfirmationDateChange = (date: Date | null) => {
    if (appointmentDate && date && date < appointmentDate) {
      setFieldErrors((prev) => ({
        ...prev,
        dateOfConfirmation:
          "Date of confirmation cannot be before date of appointment",
      }));
      return;
    }
    setConfirmationDate(date);
    setFormData((prev) => ({
      ...prev,
      dateOfConfirmation: formatDateToYMD(date),
    }));
    if (fieldErrors.dateOfConfirmation) {
      clearFieldError("dateOfConfirmation");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setCreatedPassword(null);

    if (!validateAllFields()) {
      setToast({
        message: "Please fix all validation errors before submitting.",
        type: "error",
      });
      return;
    }

    if (!validateNrc(formData.nrcNo)) {
      setToast({
        message: "Please enter a valid NRC number.",
        type: "error",
      });
      return;
    }

    if (userHasAccount) {
      setToast({
        message: `Staff number "${formData.staffNo}" already has an account. Cannot create duplicate.`,
        type: "error",
      });
      return;
    }

    try {
      const formattedAppointmentDate = formatDateToBackend(appointmentDate);
      const formattedConfirmationDate = formatDateToBackend(confirmationDate);

      const requestData = {
        staffNo: formData.staffNo.trim(),
        staffName: formData.staffName.trim(),
        email: formData.email.trim(),
        gender: formData.gender,
        phoneNo: formData.phoneNo || undefined,
        contactAddress: formData.contactAddress || undefined,
        permanentAddress: formData.permanentAddress || undefined,
        nrcNo: formData.nrcNo || undefined,
        maritalStatus: formData.maritalStatus || undefined,
        nationality: formData.nationality || "Burmese",
        staffType: formData.staffType,
        positionId: formData.positionId
          ? Number(formData.positionId)
          : undefined,
        departmentId: formData.departmentId
          ? Number(formData.departmentId)
          : undefined,
        dateOfAppointment: formattedAppointmentDate,
        dateOfConfirmation: formattedConfirmationDate,
        roleId: roleId,
        permissions: selectedPermissions.map((p) => ({
          permissionId: p.permissionId,
          action: p.action,
        })),
      };

      const result = await createEmployee(requestData).unwrap();

      const roleName = selectedRole === 'ADMIN' ? 'Administrator' : 'Standard User';
      setToast({
        message: `${result.message} | Role: ${roleName} | Temporary password: ${result.temporaryPassword}`,
        type: "success",
      });

      setCreatedPassword(result.temporaryPassword);

      setTimeout(() => {
        setFormData({
          staffNo: "",
          staffName: "",
          email: "",
          gender: "",
          phoneNo: "",
          contactAddress: "",
          permanentAddress: "",
          nrcNo: "",
          maritalStatus: "",
          nationality: "Burmese",
          staffType: "",
          positionId: "",
          departmentId: "",
          dateOfAppointment: "",
          dateOfConfirmation: "",
        });
        setAppointmentDate(null);
        setConfirmationDate(null);
        setSelectedPermissions([]);
        setSuccessMessage(null);
        setCreatedPassword(null);
        setSearchStaffNo("");
        setAutoFilledFields(new Set());
        setSelectedRole('USER');
        setRoleId(2);
        setFieldErrors({
          staffNo: "",
          staffName: "",
          email: "",
          gender: "",
          phoneNo: "",
          contactAddress: "",
          permanentAddress: "",
          nrcNo: "",
          maritalStatus: "",
          nationality: "",
          staffType: "",
          positionId: "",
          departmentId: "",
          dateOfAppointment: "",
          dateOfConfirmation: "",
        });
      }, 5000);
    } catch (err: any) {
      console.error("Create employee error:", err);

      let errorMsg = "Failed to create employee";

      if (err?.status === 403) {
        errorMsg =
          "Access Denied: You don't have permission to create employee accounts. Please contact administrator.";
      } else if (err?.status === 401) {
        errorMsg = "Session expired. Please login again.";
      } else if (err?.data?.message) {
        errorMsg = err.data.message;
      } else if (err?.message) {
        errorMsg = err.message;
      }

      setToast({
        message: errorMsg,
        type: "error",
      });
    }
  };

  const handleCancel = () => {
    navigate("/employees");
  };

  const getIsAdmin = (): boolean => {
    if (
      userPermissions.includes("UserManagement:CREATE") ||
      userPermissions.includes("USER_MANAGEMENT:CREATE")
    ) {
      return true;
    }
    if (user?.role === "ADMIN") return true;
    if (user?.roles?.includes("ADMIN")) return true;
    return false;
  };

  const isAdmin = getIsAdmin();

  if (!isAdmin) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
          <XCircle className="w-8 h-8 text-red-500" />
        </div>
        <h2 className="text-xl font-semibold text-gray-800">Access Denied</h2>
        <p className="text-gray-500 mt-2">
          You don't have permission to create employee accounts.
        </p>
      </div>
    );
  }

  const staffTypeOptions = [
    { value: "", label: "Select Employment Type" },
    { value: "PERMANENT", label: "Permanent" },
    { value: "PROBATION", label: "Probation" },
    { value: "CONTRACT", label: "Contract" },
    { value: "INTERN", label: "Intern" },
  ];

  const genderOptions = [
    { value: "", label: "Select Gender" },
    { value: "M", label: "Male" },
    { value: "F", label: "Female" },
  ];

  const maritalStatusOptions = [
    { value: "", label: "Select Marital Status" },
    { value: "Single", label: "Single" },
    { value: "Married", label: "Married" },
    { value: "Divorced", label: "Divorced" },
    { value: "Widowed", label: "Widowed" },
  ];

  const isAutoFilledField = (fieldName: string) =>
    autoFilledFields.has(fieldName);

  return (
    // 🔴 FIXED: Reduced top margin and adjusted container width
    <div className="w-full px-4 py-2">
      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
          duration={5000}
        />
      )}

      {/* Header with Icon - Reduced margin */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl shadow-md" style={{ backgroundColor: '#044f76' }}>
            <IdCard className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">
              Register New Employee Account
            </h1>
            <p className="text-gray-500 text-xs mt-0.5">
              Enter Staff Number to auto-populate existing employee information
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleCancel}
          className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          title="Cancel"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>
      </div>

      {/* Warning messages - Reduced margin */}
      {searchStaffNo && !isCheckingUser && userHasAccount && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3">
          <div className="flex items-center space-x-3">
            <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
            </div>
            <div>
              <p className="text-red-700 font-medium text-sm">
                Staff number "{searchStaffNo}" is already registered!
              </p>
              <p className="text-red-600 text-xs mt-0.5">
                This staff number already has an active account. Please use a different staff number.
              </p>
            </div>
          </div>
        </div>
      )}

      {isAutoFilled && (
        <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-3 animate-pulse">
          <div className="flex items-center space-x-3">
            <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
              <Search className="w-3.5 h-3.5 text-blue-600" />
            </div>
            <p className="text-blue-700 font-medium text-sm">
              ✓ Existing employee record found. Form has been auto-populated.
            </p>
          </div>
        </div>
      )}

      {(isSearching || isCheckingUser) && searchStaffNo && (
        <div className="mb-4 bg-gray-50 border border-gray-200 rounded-lg p-3">
          <div className="flex items-center space-x-3">
            <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
            <p className="text-gray-500 text-sm">Searching staff number...</p>
          </div>
        </div>
      )}

      {searchStaffNo &&
        !isSearching &&
        !isCheckingUser &&
        !userHasAccount &&
        employeeDetail &&
        !employeeDetail.exists && (
          <div className="mb-4 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 rounded-full bg-yellow-100 flex items-center justify-center shrink-0">
                <XCircle className="w-3.5 h-3.5 text-yellow-600" />
              </div>
              <p className="text-yellow-700 font-medium text-sm">
                Staff number "{searchStaffNo}" not found. You may proceed to create a new employee record.
              </p>
            </div>
          </div>
        )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white rounded-lg shadow-md border"
      >
        {/* Staff Number Section */}
        <div className="p-4 border-b bg-blue-50/50 rounded-t-lg">
          <h2 className="text-base font-semibold text-gray-800 mb-3">
            Staff Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <FormInput
                label="Staff Number"
                name="staffNo"
                value={formData.staffNo}
                onChange={handleStaffNoChange}
                required
                placeholder="Enter staff number to auto-populate"
                error={fieldErrors.staffNo}
              />
              {(isSearching || isCheckingUser) && (
                <div className="absolute right-3 top-9">
                  <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Personal Information Section */}
        <div className="p-4 border-b">
          <h2 className="text-base font-semibold text-gray-800 mb-3">
            Personal Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className={isAutoFilledField("staffName") ? "bg-blue-50 rounded p-2" : ""}>
              <FormInput
                label="Full Name"
                name="staffName"
                value={formData.staffName}
                onChange={handleInputChange}
                required
                placeholder="e.g., Kyaw Kyaw"
                error={fieldErrors.staffName}
              />
            </div>
            <div className={isAutoFilledField("email") ? "bg-blue-50 rounded p-2" : ""}>
              <FormInput
                label="Email Address"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                placeholder="employee@company.com"
                error={fieldErrors.email}
              />
            </div>
            <div className={isAutoFilledField("phoneNo") ? "bg-blue-50 rounded p-2" : ""}>
              <FormInput
                label="Phone Number"
                name="phoneNo"
                type="tel"
                value={formData.phoneNo}
                onChange={handleInputChange}
                placeholder="e.g., 09987654321"
                error={fieldErrors.phoneNo}
              />
            </div>
            <div className={isAutoFilledField("gender") ? "bg-blue-50 rounded p-2" : ""}>
              <FormInput
                label="Gender"
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
                options={genderOptions}
                required
                error={fieldErrors.gender}
              />
            </div>
            <div className={isAutoFilledField("staffType") ? "bg-blue-50 rounded p-2" : ""}>
              <FormInput
                label="Employment Type"
                name="staffType"
                value={formData.staffType}
                onChange={handleInputChange}
                options={staffTypeOptions}
                required
                error={fieldErrors.staffType}
              />
            </div>
            <div className={isAutoFilledField("maritalStatus") ? "bg-blue-50 rounded p-2" : ""}>
              <FormInput
                label="Marital Status"
                name="maritalStatus"
                value={formData.maritalStatus}
                onChange={handleInputChange}
                options={maritalStatusOptions}
                required
                error={fieldErrors.maritalStatus}
              />
            </div>
            <div className={isAutoFilledField("nationality") ? "bg-blue-50 rounded p-2" : ""}>
              <FormInput
                label="Nationality"
                name="nationality"
                value={formData.nationality}
                onChange={handleInputChange}
                placeholder="e.g., Burmese, American, Japanese"
                required
                error={fieldErrors.nationality}
              />
            </div>
          </div>
        </div>

        {/* Identification & Address Section */}
        <div className="p-4 border-b">
          <h2 className="text-base font-semibold text-gray-800 mb-3">
            Identification & Address
          </h2>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <NrcInput
                value={formData.nrcNo}
                onChange={handleNrcChange}
                error={nrcError || fieldErrors.nrcNo}
                required
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className={isAutoFilledField("contactAddress") ? "bg-blue-50 rounded p-2" : ""}>
                <FormInput
                  label="Current Address"
                  name="contactAddress"
                  value={formData.contactAddress}
                  onChange={handleInputChange}
                  placeholder="Current residential address"
                  required
                  error={fieldErrors.contactAddress}
                />
              </div>
              <div className={isAutoFilledField("permanentAddress") ? "bg-blue-50 rounded p-2" : ""}>
                <FormInput
                  label="Permanent Address"
                  name="permanentAddress"
                  value={formData.permanentAddress}
                  onChange={handleInputChange}
                  placeholder="Permanent home address"
                  required
                  error={fieldErrors.permanentAddress}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Employment Details Section */}
        <div className="p-4 border-b">
          <h2 className="text-base font-semibold text-gray-800 mb-3">
            Employment Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              label="Position"
              name="positionId"
              value={formData.positionId}
              onChange={handleInputChange}
              options={positions.map((p) => ({
                value: p.id.toString(),
                label: p.name,
              }))}
              required
              error={fieldErrors.positionId}
            />
            <FormInput
              label="Department"
              name="departmentId"
              value={formData.departmentId}
              onChange={handleInputChange}
              options={departments.map((d) => ({
                value: d.id.toString(),
                label: d.name,
              }))}
              required
              error={fieldErrors.departmentId}
            />

            <div className={isAutoFilledField("dateOfAppointment") ? "bg-blue-50 rounded p-2" : ""}>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date of Appointment <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <DatePicker
                  selected={appointmentDate}
                  onChange={handleAppointmentDateChange}
                  dateFormat="dd/MM/yyyy"
                  placeholderText="DD/MM/YYYY"
                  className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent text-sm"
                  showYearDropdown
                  showMonthDropdown
                  dropdownMode="select"
                />
                <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
              {fieldErrors.dateOfAppointment && (
                <p className="text-red-500 text-xs mt-1">{fieldErrors.dateOfAppointment}</p>
              )}
            </div>

            <div className={isAutoFilledField("dateOfConfirmation") ? "bg-blue-50 rounded p-2" : ""}>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date of Confirmation <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <DatePicker
                  selected={confirmationDate}
                  onChange={handleConfirmationDateChange}
                  dateFormat="dd/MM/yyyy"
                  placeholderText="DD/MM/YYYY"
                  className={`w-full px-3 py-2 pr-10 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent text-sm ${
                    !appointmentDate ? "bg-gray-100 text-gray-500" : ""
                  }`}
                  disabled={!appointmentDate}
                  minDate={appointmentDate || undefined}
                  showYearDropdown
                  showMonthDropdown
                  dropdownMode="select"
                />
                <Calendar
                  className={`absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none ${
                    !appointmentDate ? "opacity-50" : ""
                  }`}
                />
              </div>
              {fieldErrors.dateOfConfirmation && (
                <p className="text-red-500 text-xs mt-1">{fieldErrors.dateOfConfirmation}</p>
              )}
              {!appointmentDate && (
                <p className="text-xs text-amber-500 mt-1">
                  ⚠️ Please select Date of Appointment first
                </p>
              )}
            </div>
          </div>

          {positionPermissionsLoading && formData.positionId && (
            <div className="mt-3 flex items-center text-sm text-gray-500">
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
              Loading position permissions...
            </div>
          )}
        </div>

        {/* Permissions Section */}
        <div className="p-4 border-b">
          <h2 className="text-base font-semibold text-gray-800 mb-3">
            Access Permissions
          </h2>
          <p className="text-xs text-gray-500 mb-3">
            Permissions are automatically populated from the selected position.
            You may customize them as needed.
          </p>

          {permissionsLoading ? (
            <div className="flex justify-center py-6">
              <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
            </div>
          ) : (
            <PermissionSelector
              permissions={allPermissions}
              selectedPermissions={selectedPermissions}
              onPermissionChange={setSelectedPermissions}
            />
          )}
        </div>

        {/* 🔴 ROLE SELECTION SECTION - COMPACT RADIO BUTTON */}
        <div className="p-4 border-b bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-4 h-4 text-[#044f76]" />
            <h2 className="text-sm font-semibold text-gray-800">Account Role</h2>
            <span className="text-xs text-red-500 ml-1">*Required</span>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4">
            {/* ADMIN Radio Option */}
            <label className="flex items-start gap-2 cursor-pointer group">
              <input
                type="radio"
                name="role"
                checked={selectedRole === 'ADMIN'}
                onChange={() => handleRoleChange('ADMIN')}
                className="w-3.5 h-3.5 mt-0.5 text-red-600 focus:ring-red-500"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <Crown className="w-3.5 h-3.5 text-red-500" />
                  <span className="text-sm font-medium text-gray-800">Administrator</span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  Full system access with all administrative privileges
                </p>
              </div>
            </label>

            {/* USER Radio Option */}
            <label className="flex items-start gap-2 cursor-pointer group">
              <input
                type="radio"
                name="role"
                checked={selectedRole === 'USER'}
                onChange={() => handleRoleChange('USER')}
                className="w-3.5 h-3.5 mt-0.5 text-green-600 focus:ring-green-500"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-green-500" />
                  <span className="text-sm font-medium text-gray-800"> User</span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  Regular user access based on position permissions
                </p>
              </div>
            </label>
          </div>
          
          {/* Selected Role Info (compact) */}
          <div className={`mt-2 p-1.5 rounded text-xs ${
            selectedRole === 'ADMIN' 
              ? 'bg-red-50 text-red-700 border border-red-200' 
              : 'bg-green-50 text-green-700 border border-green-200'
          }`}>
            <span className="font-medium">✓ Selected:</span>{' '}
            {selectedRole === 'ADMIN' 
              ? 'Administrator - Full system access' 
              : 'User - Regular user access'}
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="p-4 bg-gray-50 rounded-b-lg flex justify-end space-x-3">
          <button
            type="button"
            onClick={handleCancel}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors text-sm font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isCreating || permissionsLoading || userHasAccount}
            className="px-4 py-2 rounded-lg text-white font-medium transition-all disabled:opacity-50 flex items-center space-x-2 shadow-md hover:shadow-lg active:scale-95 text-sm"
            style={{ backgroundColor: "#044f76" }}
          >
            {isCreating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Creating Account...</span>
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                <span>Register Employee</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateEmployee;