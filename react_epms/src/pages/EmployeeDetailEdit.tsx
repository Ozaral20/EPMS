import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../app/store';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

import { 
  useGetEmployeeDetailByUserIdQuery, 
  useUpdateEmployeeDetailMutation,
  useGetDepartmentsQuery,
  useGetEmployeeListQuery,
  useUploadEmployeeFingerprintMutation,
} from '../services/employeeService';
import { 
  AlertCircle, CheckCircle, Save, X, Upload, AlertTriangle, ArrowLeftRight,
  User, Briefcase, Users, Home, FileCheck, MoreHorizontal, ArrowLeft
} from 'lucide-react';
import { useEmployeePermissions } from '../utils/permissions';
import Toast from '../components/Toast';

// Toast message interface
interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info';
  text: string;
}

const EmployeeDetailEdit: React.FC = () => {
  const navigate = useNavigate();
  const { userId } = useParams<{ userId: string }>();
  const userIdNumber = Number(userId);
  
  // Permission checks
  const currentUser = useSelector((state: RootState) => state.auth.user);
  const userPermissions = currentUser?.permissions || [];
  const { canUpdate } = useEmployeePermissions(userPermissions);
  
  // Redirect if no update permission
  useEffect(() => {
    if (!canUpdate) {
      navigate(`/employee/detail/${userId}`);
    }
  }, [canUpdate, navigate, userId]);

  const [showReasonModal, setShowReasonModal] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  let toastIdRef = 0;

  const addToast = (type: 'success' | 'error' | 'info', text: string) => {
    const id = toastIdRef++;
    setToasts(prev => [...prev, { id, type, text }]);
    setTimeout(() => removeToast(id), 3000);
  };

  const removeToast = (id: number) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const [formData, setFormData] = useState<any>({});
  const [originalFormData, setOriginalFormData] = useState<any>({});
  const [, setFingerprintFile] = useState<File | null>(null);
  const [fingerprintPreview, setFingerprintPreview] = useState<string>('');
  const [originalDepartment, setOriginalDepartment] = useState<string>('');
  const [showDepartmentWarning, setShowDepartmentWarning] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const hasChanges = JSON.stringify(formData) !== JSON.stringify(originalFormData);
  
  // Fetch employee details
  const { 
    data: employeeDetail, 
    isLoading: loadingEmployee
  } = useGetEmployeeDetailByUserIdQuery(userIdNumber, {
    skip: !userIdNumber,
  });
  
  // Fetch departments for dropdown
  const { 
    data: departmentsData, 
    isLoading: loadingDepartments 
  } = useGetDepartmentsQuery(undefined);
  
  // Fetch all employees to get user data
  const { data: employeesData } = useGetEmployeeListQuery({ page: 0, size: 1000 });
  
  const [updateEmployeeDetail, { isLoading: saving }] = useUpdateEmployeeDetailMutation();
  const [uploadEmployeeFingerprint, { isLoading: uploadingFingerprint }] = useUploadEmployeeFingerprintMutation();
  
  // Find current user data from employees list
  const employeeUser = employeesData?.content?.find((emp: any) => emp.id === userIdNumber);

  const getFingerprintPreviewUrl = (path?: string) => {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://')) {
      return path;
    }
    return `http://localhost:8080${path.startsWith('/') ? path : `/${path}`}`;
  };

  // Department change handler
  const handleDepartmentChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newDepartmentId = e.target.value;
    const selectedDept = departmentsData?.allDepartments?.find((d: any) => d.id == newDepartmentId);
    const newDepartmentName = selectedDept?.name || '';
    const oldDepartmentName = formData.department;
    
    setFormData((prev: any) => ({ 
      ...prev, 
      departmentId: newDepartmentId,
      department: newDepartmentName,
      parentDepartment: !prev.parentDepartment && oldDepartmentName && oldDepartmentName !== newDepartmentName 
        ? oldDepartmentName 
        : prev.parentDepartment
    }));
    
    if (oldDepartmentName && newDepartmentName !== oldDepartmentName) {
      setShowDepartmentWarning(true);
    } else {
      setShowDepartmentWarning(false);
    }
  };
  
  // Parent department change handler
  const handleParentDepartmentChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newParentDept = e.target.value;
    setFormData((prev: any) => ({ 
      ...prev, 
      parentDepartment: newParentDept
    }));
    
    if (newParentDept && newParentDept !== formData.department) {
      setShowDepartmentWarning(true);
    } else {
      setShowDepartmentWarning(false);
    }
  };
  
  // Complete township data by region number (FULL - keep as is)
  const townshipData: { [key: string]: Array<{ value: string; label: string }> } = {
    '1': [
      { value: "BaMaNa", label: "BaMaNa" }, { value: "KhaHpaNa", label: "KhaHpaNa" },
      { value: "DaHpaYa", label: "DaHpaYa" }, { value: "HaPaNa", label: "HaPaNa" },
      { value: "HpaKaNa", label: "HpaKaNa" }, { value: "AhGaYa", label: "AhGaYa" },
      { value: "KaMaTa", label: "KaMaTa" }, { value: "KaPaTa", label: "KaPaTa" },
      { value: "KhaLaHpa", label: "KhaLaHpa" }, { value: "LaGaNa", label: "LaGaNa" },
      { value: "MaKhaBa", label: "MaKhaBa" }, { value: "MaSaNa", label: "MaSaNa" },
      { value: "MaKaTa", label: "MaKaTa" }, { value: "MaNyaNa", label: "MaNyaNa" },
      { value: "MaMaNa", label: "MaMaNa" }, { value: "MaKaNa", label: "MaKaNa" },
      { value: "MaLaNa", label: "MaLaNa" }, { value: "NaMaNa", label: "NaMaNa" },
      { value: "PaWaNa", label: "PaWaNa" }, { value: "PaNaDa", label: "PaNaDa" },
      { value: "PaTaAh", label: "PaTaAh" }, { value: "SaDaNa", label: "SaDaNa" },
      { value: "YaBaYa", label: "YaBaYa" }, { value: "YaKaNa", label: "YaKaNa" },
      { value: "SaBaNa", label: "SaBaNa" }, { value: "SaPaYa", label: "SaPaYa" },
      { value: "TaNaNa", label: "TaNaNa" }, { value: "TaSaLa", label: "TaSaLa" },
      { value: "WaMaNa", label: "WaMaNa" },
    ],
    '2': [
      { value: "BaLaKha", label: "BaLaKha" }, { value: "DaMaSa", label: "DaMaSa" },
      { value: "HpaSaNa", label: "HpaSaNa" }, { value: "HpaYaSa", label: "HpaYaSa" },
      { value: "LaKaNa", label: "LaKaNa" }, { value: "MaSaNa", label: "MaSaNa" },
      { value: "YaTaNa", label: "YaTaNa" }, { value: "YaThaNa", label: "YaThaNa" },
    ],
    '3': [
      { value: "BaGaLa", label: "BaGaLa" }, { value: "LaBaNa", label: "LaBaNa" },
      { value: "BaAhNa", label: "BaAhNa" }, { value: "HpaPaNa", label: "HpaPaNa" },
      { value: "BaThaSa", label: "BaThaSa" }, { value: "KaMaMa", label: "KaMaMa" },
      { value: "KaKaYa", label: "KaKaYa" }, { value: "KaDaNa", label: "KaDaNa" },
      { value: "KaSaKa", label: "KaSaKa" }, { value: "KaDaTa", label: "KaDaTa" },
      { value: "LaThaNa", label: "LaThaNa" }, { value: "MaWaTa", label: "MaWaTa" },
      { value: "PaKaNa", label: "PaKaNa" }, { value: "YaYaTha", label: "YaYaTha" },
      { value: "SaKaLa", label: "SaKaLa" }, { value: "ThaTaNa", label: "ThaTaNa" },
      { value: "ThaTaKa", label: "ThaTaKa" }, { value: "WaLaMa", label: "WaLaMa" },
    ],
    '4': [
      { value: "KaKhaNa", label: "KaKhaNa" }, { value: "HpaLaNa", label: "HpaLaNa" },
      { value: "HaKhaNa", label: "HaKhaNa" }, { value: "KaPaLa", label: "KaPaLa" },
      { value: "MaTaPa", label: "MaTaPa" }, { value: "MaTaNa", label: "MaTaNa" },
      { value: "PaLaWa", label: "PaLaWa" }, { value: "YaZaNa", label: "YaZaNa" },
      { value: "YaKhaDa", label: "YaKhaDa" }, { value: "SaMaNa", label: "SaMaNa" },
      { value: "TaTaNa", label: "TaTaNa" }, { value: "HtaTaLa", label: "HtaTaLa" },
      { value: "TaZaNa", label: "TaZaNa" },
    ],
    '5': [
      { value: "AhYaTa", label: "AhYaTa" }, { value: "BaMaNa", label: "BaMaNa" },
      { value: "BaTaLa", label: "BaTaLa" }, { value: "KhaOuTa", label: "KhaOuTa" },
      { value: "KhaTaNa", label: "KhaTaNa" }, { value: "HaMaLa", label: "HaMaLa" },
      { value: "AhTaNa", label: "AhTaNa" }, { value: "KaLaHta", label: "KaLaHta" },
      { value: "KaLaWa", label: "KaLaWa" }, { value: "KaBaLa", label: "KaBaLa" },
      { value: "KaNaNa", label: "KaNaNa" }, { value: "KaThaNa", label: "KaThaNa" },
      { value: "KaLaTa", label: "KaLaTa" }, { value: "KhaOuNa", label: "KhaOuNa" },
      { value: "KaLaNa", label: "KaLaNa" }, { value: "LaHaNa", label: "LaHaNa" },
      { value: "LaYaNa", label: "LaYaNa" }, { value: "MaLaNa", label: "MaLaNa" },
      { value: "MaKaNa", label: "MaKaNa" }, { value: "MaYaNa", label: "MaYaNa" },
      { value: "MaMaNa", label: "MaMaNa" }, { value: "MaMaTa", label: "MaMaTa" },
      { value: "NaYaNa", label: "NaYaNa" }, { value: "NgaZaNa", label: "NgaZaNa" },
      { value: "PaLaNa", label: "PaLaNa" }, { value: "HpaPaNa", label: "HpaPaNa" },
      { value: "PaLaBa", label: "PaLaBa" }, { value: "SaKaNa", label: "SaKaNa" },
      { value: "SaLaKa", label: "SaLaKa" }, { value: "YaBaNa", label: "YaBaNa" },
      { value: "DaPaYa", label: "DaPaYa" }, { value: "TaMaNa", label: "TaMaNa" },
      { value: "TaSaNa", label: "TaSaNa" }, { value: "HtaKhaNa", label: "HtaKhaNa" },
      { value: "WaLaNa", label: "WaLaNa" }, { value: "WaThaNa", label: "WaThaNa" },
      { value: "YaOuNa", label: "YaOuNa" }, { value: "YaMaPa", label: "YaMaPa" },
      { value: "KaMaNa", label: "KaMaNa" }, { value: "KhaPaNa", label: "KhaPaNa" },
    ],
    '6': [
      { value: "BaPaNa", label: "BaPaNa" }, { value: "HtaWaNa", label: "HtaWaNa" },
      { value: "KaLaAh", label: "KaLaAh" }, { value: "KaThaNa", label: "KaThaNa" },
      { value: "KaSaNa", label: "KaSaNa" }, { value: "LaLaNa", label: "LaLaNa" },
      { value: "MaMaNa", label: "MaMaNa" }, { value: "PaLaNa", label: "PaLaNa" },
      { value: "TaThaYa", label: "TaThaYa" }, { value: "ThaYaKha", label: "ThaYaKha" },
    ],
    '7': [
      { value: "MaNyaNa", label: "MaNyaNa" }, { value: "NaTaLa", label: "NaTaLa" },
      { value: "NyaLaPa", label: "NyaLaPa" }, { value: "AhHpaNa", label: "AhHpaNa" },
      { value: "AhTaNa", label: "AhTaNa" }, { value: "PaTaNa", label: "PaTaNa" },
      { value: "PaKhaTa", label: "PaKhaTa" }, { value: "PaKhaNa", label: "PaKhaNa" },
      { value: "PaTaTa", label: "PaTaTa" }, { value: "PaNaKa", label: "PaNaKa" },
      { value: "HpaMaNa", label: "HpaMaNa" }, { value: "PaMaNa", label: "PaMaNa" },
      { value: "YaTaNa", label: "YaTaNa" }, { value: "YaKaNa", label: "YaKaNa" },
      { value: "HtaTaPa", label: "HtaTaPa" }, { value: "TaNgaNa", label: "TaNgaNa" },
      { value: "ThaNaPa", label: "ThaNaPa" }, { value: "ThaWaTa", label: "ThaWaTa" },
      { value: "ThaKaNa", label: "ThaKaNa" }, { value: "ThaSaNa", label: "ThaSaNa" },
      { value: "WaMaNa", label: "WaMaNa" }, { value: "YaTaYa", label: "YaTaYa" },
      { value: "ZaKaNa", label: "ZaKaNa" }, { value: "PaTaSa", label: "PaTaSa" }
    ],
    '8': [
      { value: "AhLaNa", label: "AhLaNa" }, { value: "KhaMaNa", label: "KhaMaNa" },
      { value: "GaGaNa", label: "GaGaNa" }, { value: "KaMaNa", label: "KaMaNa" },
      { value: "MaKaNa", label: "MaKaNa" }, { value: "MaBaNa", label: "MaBaNa" },
      { value: "MaTaNa", label: "MaTaNa" }, { value: "MaLaNa", label: "MaLaNa" },
      { value: "MaMaNa", label: "MaMaNa" }, { value: "MaHtaNa", label: "MaHtaNa" },
      { value: "MaThaNa", label: "MaThaNa" }, { value: "NaMaNa", label: "NaMaNa" },
      { value: "NgaHpaNa", label: "NgaHpaNa" }, { value: "PaKhaKa", label: "PaKhaKa" },
      { value: "PaMaNa", label: "PaMaNa" }, { value: "PaHpaNa", label: "PaHpaNa" },
      { value: "SaLaNa", label: "SaLaNa" }, { value: "SaMaNa", label: "SaMaNa" },
      { value: "SaHpaNa", label: "SaHpaNa" }, { value: "SaTaYa", label: "SaTaYa" },
      { value: "SaPaWa", label: "SaPaWa" }, { value: "TaTaKa", label: "TaTaKa" },
      { value: "ThaYaNa", label: "ThaYaNa" }, { value: "HtaLaNa", label: "HtaLaNa" },
      { value: "YaNaKha", label: "YaNaKha" }, { value: "YaSaKa", label: "YaSaKa" },
      { value: "KaHtaNa", label: "KaHtaNa" }
    ],
    '9': [
      { value: "AhMaYa", label: "AhMaYa" }, { value: "AhMaZa", label: "AhMaZa" },
      { value: "KhaAhZa", label: "KhaAhZa" }, { value: "KhaMaSa", label: "KhaMaSa" },
      { value: "KaPaTa", label: "KaPaTa" }, { value: "KaSaNa", label: "KaSaNa" },
      { value: "MaTaYa", label: "MaTaYa" }, { value: "MaHaMa", label: "MaHaMa" },
      { value: "MaLaNa", label: "MaLaNa" }, { value: "MaHtaLa", label: "MaHtaLa" },
      { value: "TaTaOu", label: "TaTaOu" }, { value: "TaThaNa", label: "TaThaNa" },
      { value: "ThaSaNa", label: "ThaSaNa" }, { value: "WaTaNa", label: "WaTaNa" },
      { value: "YaMaTha", label: "YaMaTha" }, { value: "TaKaTa", label: "TaKaTa" },
      { value: "MaMaNa", label: "MaMaNa" }, { value: "DaKhaTha", label: "DaKhaTha" }
    ],
    '10': [
      { value: "AhN", label: "AhN" }, { value: "BuTaTa", label: "BuTaTa" },
      { value: "GaWa", label: "GaWa" }, { value: "KyaPaTa", label: "KyaPaTa" },
      { value: "KyaTa", label: "KyaTa" }, { value: "MaNaun", label: "MaNaun" },
      { value: "MaTaNa", label: "MaTaNa" }, { value: "MaAu", label: "MaAu" },
      { value: "MyaBaNa", label: "MyaBaNa" }, { value: "PaTa", label: "PaTa" },
      { value: "PaNaKa", label: "PaNaKa" }, { value: "RaThaTa", label: "RaThaTa" },
      { value: "RaMaTa", label: "RaMaTa" }, { value: "SaLaNa", label: "SaLaNa" },
      { value: "ThaTaNa", label: "ThaTaNa" }, { value: "TaUngKa", label: "TaUngKa" }
    ],
    '11': [
      { value: "BaLaNa", label: "BaLaNa" }, { value: "ChaZaNa", label: "ChaZaNa" },
      { value: "KyaMaRa", label: "KyaMaRa" }, { value: "KyaTa", label: "KyaTa" },
      { value: "MaLaNa", label: "MaLaNa" }, { value: "MuDaNa", label: "MuDaNa" },
      { value: "Paung", label: "Paung" }, { value: "ThaBaYa", label: "ThaBaYa" },
      { value: "YaKaNa", label: "YaKaNa" }
    ],
    '12': [
      { value: "AhLaNa", label: "AhLaNa" }, { value: "SaKaNa", label: "SaKaNa" },
      { value: "TaMaNa", label: "TaMaNa" }, { value: "BaHaNa", label: "BaHaNa" },
      { value: "BoTaTa", label: "BoTaTa" }, { value: "LaKaNa", label: "LaKaNa" },
      { value: "KaMaYa", label: "KaMaYa" }, { value: "InnSaNa", label: "InnSaNa" },
      { value: "SaChaung", label: "SaChaung" }, { value: "LaMaNa", label: "LaMaNa" },
      { value: "KyaTaDa", label: "KyaTaDa" }, { value: "KyaTaNa", label: "KyaTaNa" },
      { value: "KaMaNa", label: "KaMaNa" }, { value: "LaMaTa", label: "LaMaTa" },
      { value: "LaThaNa", label: "LaThaNa" }, { value: "MaYaKa", label: "MaYaKa" },
      { value: "MaOKaLa", label: "MaOKaLa" }, { value: "PaZaDa", label: "PaZaDa" },
      { value: "YaKaNa", label: "YaKaNa" }, { value: "OkKaLaPa", label: "OkKaLaPa" }
    ],
    '13': [
      { value: "KhaYaHa", label: "KhaYaHa" }, { value: "KhaMaNa", label: "KhaMaNa" },
      { value: "HaTaNa", label: "HaTaNa" }, { value: "HaPaNa", label: "HaPaNa" },
      { value: "HaPaTa", label: "HaPaTa" }, { value: "SaHpaNa", label: "SaHpaNa" },
      { value: "ThaNaNa", label: "ThaNaNa" }, { value: "SaSaNa", label: "SaSaNa" },
      { value: "ThaPaNa", label: "ThaPaNa" }, { value: "KaLaHpa", label: "KaLaHpa" }
    ],
    '14': [
      { value: "BaKaLa", label: "BaKaLa" }, { value: "DaPhaYa", label: "DaPhaYa" },
      { value: "DaDaYa", label: "DaDaYa" }, { value: "HpaPaNa", label: "HpaPaNa" },
      { value: "PaSaLa", label: "PaSaLa" }, { value: "PaThaNa", label: "PaThaNa" },
      { value: "YaThaYa", label: "YaThaYa" }, { value: "ThaPaNa", label: "ThaPaNa" },
      { value: "WaKhaMa", label: "WaKhaMa" }, { value: "YaKaNa", label: "YaKaNa" },
      { value: "MaMaNa", label: "MaMaNa" }
    ],
    '15': [
      { value: "NaTaMa", label: "NaTaMa" }, { value: "PaYaKa", label: "PaYaKa" },
      { value: "ThaKaSa", label: "ThaKaSa" }
    ]
  };

  // Helper functions
  const formatDateToAPI = (dateString: string): string => {
    if (!dateString) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) return dateString;
    const parts = dateString.split('/');
    if (parts.length === 3) {
      const [day, month, year] = parts;
      return `${year}-${month}-${day}`;
    }
    return dateString;
  };

  const formatDateForInput = (dateString: string): string => {
    if (!dateString) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) return dateString;
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateString)) {
      const [day, month, year] = dateString.split('/');
      return `${year}-${month}-${day}`;
    }
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toISOString().split('T')[0];
  };

  const parseFormDate = (dateString: string): Date | null => {
    if (!dateString) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      const [year, month, day] = dateString.split('-').map(Number);
      return new Date(year, month - 1, day);
    }
    if (/^\d{2}\/\d{2}\/\d{2,4}$/.test(dateString)) {
      const [day, month, yearPart] = dateString.split('/');
      const year = yearPart.length === 2 ? 2000 + Number(yearPart) : Number(yearPart);
      return new Date(year, Number(month) - 1, Number(day));
    }
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? null : date;
  };

  const handleDatePickerChange = (name: string, date: Date | null) => {
    if (!date) {
      setFormData((prev: any) => ({ ...prev, [name]: '' }));
      return;
    }
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    setFormData((prev: any) => ({
      ...prev,
      [name]: `${year}-${month}-${day}`,
    }));
  };

  const renderDatePicker = (name: string) => (
    <DatePicker
      selected={parseFormDate(formData[name] || '')}
      onChange={(date: Date | null) => handleDatePickerChange(name, date)}
      dateFormat="dd/MM/yy"
      placeholderText="dd/mm/yy"
      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76] focus:border-[#044f76] transition"
      isClearable
      showPopperArrow={false}
    />
  );

  const phonePrefixes = ['09', '097', '099', '095'];

  // Validation functions
  const validateNrcNumber = (value: string): boolean => /^\d{6}$/.test(value);
  const validatePhoneNumber = (value: string): boolean => /^\d{7}$/.test(value);
  const validateMyanmarPhoneNumber = (value: string): boolean => /^\d{9,15}$/.test(value);
  const containsDigitsOnly = (value: string): boolean => /^\d*$/.test(value);

  const handlePhoneNumberChange = (value: string, numberField: string, prefixField: string, fullField: string, label: string) => {
    if (!containsDigitsOnly(value)) {
      addToast('error', `${label} must contain numbers only`);
      return;
    }
    if (value.length > 7) return;
    const newFormData = { ...formData, [numberField]: value };
    newFormData[fullField] = (formData[prefixField] || '09') + value;
    setFormData(newFormData);
  };

  const handlePhoneNumberBlur = (value: string, label: string) => {
    if (value && !validatePhoneNumber(value)) {
      addToast('error', `${label} must be exactly 7 digits`);
      return;
    }
  };

  const handleMainPhoneChange = (value: string) => {
    if (!containsDigitsOnly(value)) {
      addToast('error', 'Phone number must contain numbers only');
      return;
    }
    if (value.length > 15) return;
    setFormData((prev: any) => ({ ...prev, phoneNo: value }));
  };

  const handleMainPhoneBlur = (value: string) => {
    if (value && !validateMyanmarPhoneNumber(value)) {
      addToast('error', 'Phone number must be between 9 and 15 digits');
      return;
    }
  };

  const handleNrcNumberBlur = (value: string, label: string) => {
    if (value && !validateNrcNumber(value)) {
      addToast('error', `${label} must be exactly 6 digits`);
      return;
    }
  };

  // Initial data load
  useEffect(() => {
    if (employeeDetail && departmentsData) {
      const currentDept = employeeDetail.department || employeeUser?.department || '';
      setOriginalDepartment(currentDept);

      const parseNrc = (nrc: string) => {
        if (!nrc) return { nrcRegion: '', nrcTownship: '', nrcType: '', nrcNumber: '' };
        const match = nrc.match(/^(\d+)\/([A-Za-z]+)(\([NEKP]\))\/(.+)$/);
        if (match) {
          return {
            nrcRegion: match[1],
            nrcTownship: match[2],
            nrcType: match[3],
            nrcNumber: match[4],
          };
        }
        return { nrcRegion: '', nrcTownship: '', nrcType: '', nrcNumber: '' };
      };
      
      const nrcParts = parseNrc(employeeDetail.staffNrcNo || '');
      const fatherNrcParts = parseNrc(employeeDetail.fatherNrcNo || '');
      const spouseNrcParts = parseNrc(employeeDetail.spouseNrcNo || '');
      
      // Parse emergency phone
      let emergencyPhonePrefix = '09', emergencyPhoneNumber = '';
      const emergencyPhone = employeeDetail.emergencyMobileNo || '';
      if (emergencyPhone.startsWith('097')) { emergencyPhonePrefix = '097'; emergencyPhoneNumber = emergencyPhone.slice(3); }
      else if (emergencyPhone.startsWith('099')) { emergencyPhonePrefix = '099'; emergencyPhoneNumber = emergencyPhone.slice(3); }
      else if (emergencyPhone.startsWith('095')) { emergencyPhonePrefix = '095'; emergencyPhoneNumber = emergencyPhone.slice(3); }
      else if (emergencyPhone.startsWith('09')) { emergencyPhonePrefix = '09'; emergencyPhoneNumber = emergencyPhone.slice(2); }

      // Parse permanent phone
      let permanentPhonePrefix = '09', permanentPhoneNumber = '';
      const permanentPhone = employeeDetail.permanentPhoneNo || '';
      if (permanentPhone.startsWith('097')) { permanentPhonePrefix = '097'; permanentPhoneNumber = permanentPhone.slice(3); }
      else if (permanentPhone.startsWith('099')) { permanentPhonePrefix = '099'; permanentPhoneNumber = permanentPhone.slice(3); }
      else if (permanentPhone.startsWith('095')) { permanentPhonePrefix = '095'; permanentPhoneNumber = permanentPhone.slice(3); }
      else if (permanentPhone.startsWith('09')) { permanentPhonePrefix = '09'; permanentPhoneNumber = permanentPhone.slice(2); }

      // Parse present phone
      let presentPhonePrefix = '09', presentPhoneNumber = '';
      const presentPhone = employeeDetail.presentPhoneNo || '';
      if (presentPhone.startsWith('097')) { presentPhonePrefix = '097'; presentPhoneNumber = presentPhone.slice(3); }
      else if (presentPhone.startsWith('099')) { presentPhonePrefix = '099'; presentPhoneNumber = presentPhone.slice(3); }
      else if (presentPhone.startsWith('095')) { presentPhonePrefix = '095'; presentPhoneNumber = presentPhone.slice(3); }
      else if (presentPhone.startsWith('09')) { presentPhonePrefix = '09'; presentPhoneNumber = presentPhone.slice(2); }

      // Parse ACE internal phone
      let acePhonePrefix = '09', acePhoneNumber = '';
      const acePhone = employeeDetail.aceInternalPhoneNo || '';
      if (acePhone.startsWith('097')) { acePhonePrefix = '097'; acePhoneNumber = acePhone.slice(3); }
      else if (acePhone.startsWith('099')) { acePhonePrefix = '099'; acePhoneNumber = acePhone.slice(3); }
      else if (acePhone.startsWith('095')) { acePhonePrefix = '095'; acePhoneNumber = acePhone.slice(3); }
      else if (acePhone.startsWith('09')) { acePhonePrefix = '09'; acePhoneNumber = acePhone.slice(2); }

      setFormData({
        id: employeeDetail.userId || userIdNumber,
        staffNo: employeeDetail.staffNo || employeeUser?.staffNo || '',
        staffName: employeeDetail.staffName || employeeUser?.staffName || '',
        emailAddress: employeeDetail.emailAddress || employeeUser?.email || '',
        phoneNo: employeeDetail.phoneNo || '',
        gender: employeeDetail.gender || '',
        maritalStatus: employeeDetail.maritalStatus || '',
        staffNrcNo: employeeDetail.staffNrcNo || '',
        nrcRegion: nrcParts.nrcRegion,
        nrcTownship: nrcParts.nrcTownship,
        nrcType: nrcParts.nrcType,
        nrcNumber: nrcParts.nrcNumber,
        dateOfBirth: formatDateForInput(employeeDetail.dateOfBirth || ''),
        birthPlace: employeeDetail.birthPlace || '',
        nationality: employeeDetail.nationality || 'Burmese',
        race: employeeDetail.race || '',
        religion: employeeDetail.religion || '',
        otherName: employeeDetail.otherName || '',
        staffType: employeeDetail.staffType || 'PERMANENT',
        department: employeeUser?.department || employeeDetail.department || '',
        departmentId: departmentsData?.allDepartments?.find((d: any) => d.name === (employeeUser?.department || employeeDetail.department))?.id || '',
        parentDepartment: employeeDetail.parentDepartment || employeeUser?.department || '',
        costAllocate: employeeDetail.costAllocate || '',
        position: employeeUser?.position || employeeDetail.position || '',
        levelDescription: employeeDetail.levelDescription || '',
        shift: employeeDetail.shift || '',
        payType: employeeDetail.payType || '',
        salary: employeeDetail.salary || '',
        currency: employeeDetail.currency || 'Kyats',
        probationMonth: employeeDetail.probationMonth || 3,
        dateOfAppointment: formatDateForInput(employeeDetail.dateOfAppointment || ''),
        dateOfConfirmation: formatDateForInput(employeeDetail.dateOfConfirmation || ''),
        dateOfPromotion: formatDateForInput(employeeDetail.dateOfPromotion || ''),
        dateOfIncrement: formatDateForInput(employeeDetail.dateOfIncrement || ''),
        dateOfTermination: formatDateForInput(employeeDetail.dateOfTermination || ''),
        dateOfDemotion: formatDateForInput(employeeDetail.dateOfDemotion || ''),
        dateOfTransfer: formatDateForInput(employeeDetail.dateOfTransfer || ''),
        dateOfSalaryChanged: formatDateForInput(employeeDetail.dateOfSalaryChanged || ''),
        dateOfPayTypeChanged: formatDateForInput(employeeDetail.dateOfPayTypeChanged || ''),
        dateOfTitleChange: formatDateForInput(employeeDetail.dateOfTitleChange || ''),
        dateOfCurrencyChange: formatDateForInput(employeeDetail.dateOfCurrencyChange || ''),
        fatherName: employeeDetail.fatherName || '',
        fatherNrcNo: employeeDetail.fatherNrcNo || '',
        fatherNrcRegion: fatherNrcParts.nrcRegion,
        fatherNrcTownship: fatherNrcParts.nrcTownship,
        fatherNrcType: fatherNrcParts.nrcType,
        fatherNrcNumber: fatherNrcParts.nrcNumber,
        fatherOccupation: employeeDetail.fatherOccupation || '',
        spouseName: employeeDetail.spouseName || '',
        spouseNrcNo: employeeDetail.spouseNrcNo || '',
        spouseNrcRegion: spouseNrcParts.nrcRegion,
        spouseNrcTownship: spouseNrcParts.nrcTownship,
        spouseNrcType: spouseNrcParts.nrcType,
        spouseNrcNumber: spouseNrcParts.nrcNumber,
        spouseOccupation: employeeDetail.spouseOccupation || '',
        contactAddress: employeeDetail.contactAddress || '',
        permanentAddress: employeeDetail.permanentAddress || '',
        emergencyMobileNo: employeeDetail.emergencyMobileNo || '',
        emergencyPhonePrefix,
        emergencyPhoneNumber,
        relationWithEmergencyMobile: employeeDetail.relationWithEmergencyMobile || '',
        aceInternalPhoneNo: employeeDetail.aceInternalPhoneNo || '',
        acePhonePrefix,
        acePhoneNumber,
        permanentPhoneNo: employeeDetail.permanentPhoneNo || '',
        permanentPhonePrefix,
        permanentPhoneNumber,
        presentPhoneNo: employeeDetail.presentPhoneNo || '',
        presentPhonePrefix,
        presentPhoneNumber,
        workPermitNo: employeeDetail.workPermitNo || '',
        workPermitValidDate: formatDateForInput(employeeDetail.workPermitValidDate || ''),
        workPermitExpireDate: formatDateForInput(employeeDetail.workPermitExpireDate || ''),
        passportNo: employeeDetail.passportNo || '',
        passportExpireDate: formatDateForInput(employeeDetail.passportExpireDate || ''),
        labourRegistrationNo: employeeDetail.labourRegistrationNo || '',
        taxStatus: employeeDetail.taxStatus || '',
        taxNo: employeeDetail.taxNo || '',
        ssbStatus: employeeDetail.ssbStatus || '',
        sscbNo: employeeDetail.sscbNo || '',
        productProject: employeeDetail.productProject || '',
        mobileAttendance: employeeDetail.mobileAttendance || '',
        payByBacklog: employeeDetail.payByBacklog || '',
        fingerPrint: employeeDetail.fingerPrint || '',
        complianceEarnedPoints: employeeDetail.complianceEarnedPoints || 0,
        complianceBalancePoints: employeeDetail.complianceBalancePoints || 0,
      });
      
      if (employeeDetail.fingerPrint) {
        setFingerprintPreview(getFingerprintPreviewUrl(employeeDetail.fingerPrint));
      }
    }
  }, [employeeDetail, departmentsData, userIdNumber, employeeUser]);

  useEffect(() => {
    if (formData && Object.keys(formData).length > 0 && Object.keys(originalFormData).length === 0) {
      setOriginalFormData({ ...formData });
    }
  }, [formData]);

  const handleFingerprintUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!userIdNumber) {
      addToast('error', 'Unable to upload fingerprint: invalid employee ID.');
      e.target.value = '';
      return;
    }
    
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      addToast('error', 'Invalid file type! Please upload a JPG or PNG file only.');
      e.target.value = '';
      return;
    }
    
    if (file.size > 2 * 1024 * 1024) {
      addToast('error', 'File too large! Image size must be less than 2MB.');
      e.target.value = '';
      return;
    }
    
    try {
      setFingerprintFile(file);
      const result = await uploadEmployeeFingerprint({ file, userId: userIdNumber }).unwrap();
      const uploadedPath = result?.path || result?.fingerPrint || '';
      if (!uploadedPath) throw new Error('Upload succeeded but no fingerprint path was returned.');
      setFingerprintPreview(getFingerprintPreviewUrl(uploadedPath));
      setFormData((prev: any) => ({ ...prev, fingerPrint: uploadedPath }));
      addToast('success', 'Fingerprint uploaded successfully');
    } catch (error: any) {
      console.error('Upload error:', error);
      setFingerprintFile(null);
      addToast('error', error?.data?.message || error?.data?.error || error?.message || 'Failed to upload fingerprint.');
      e.target.value = '';
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev: any) => ({ ...prev, [name]: value }));
  };

  const handleNrcChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = e.target;
    let newFormData = { ...formData, [name]: value };
    
    if (name === 'nrcRegion') {
      newFormData.nrcTownship = '';
      newFormData.nrcType = '';
      newFormData.nrcNumber = '';
    }
    
    if (name === 'nrcNumber') {
      if (!containsDigitsOnly(value)) {
        addToast('error', 'NRC number must contain numbers only');
        return;
      }
      if (value.length > 6) return;
    }
    
    const region = name === 'nrcRegion' ? value : newFormData.nrcRegion || '';
    const township = name === 'nrcTownship' ? value : newFormData.nrcTownship || '';
    const type = name === 'nrcType' ? value : newFormData.nrcType || '';
    const number = name === 'nrcNumber' ? value : newFormData.nrcNumber || '';
    
    let fullNrc = '';
    if (region && township && type && number) fullNrc = `${region}/${township}${type}/${number}`;
    else if (region && township && type) fullNrc = `${region}/${township}${type}/`;
    else if (region && township) fullNrc = `${region}/${township}`;
    else if (region) fullNrc = region;
    
    newFormData.staffNrcNo = fullNrc;
    setFormData(newFormData);
  };
  
  const handleFatherNrcChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = e.target;
    let newFormData = { ...formData, [name]: value };
    
    if (name === 'fatherNrcRegion') {
      newFormData.fatherNrcTownship = '';
      newFormData.fatherNrcType = '';
      newFormData.fatherNrcNumber = '';
    }

    if (name === 'fatherNrcNumber') {
      if (!containsDigitsOnly(value)) {
        addToast('error', 'Father NRC number must contain numbers only');
        return;
      }
      if (value.length > 6) return;
    }
    
    const region = name === 'fatherNrcRegion' ? value : newFormData.fatherNrcRegion || '';
    const township = name === 'fatherNrcTownship' ? value : newFormData.fatherNrcTownship || '';
    const type = name === 'fatherNrcType' ? value : newFormData.fatherNrcType || '';
    const number = name === 'fatherNrcNumber' ? value : newFormData.fatherNrcNumber || '';
    
    let fullNrc = '';
    if (region && township && type && number) fullNrc = `${region}/${township}${type}/${number}`;
    else if (region && township && type) fullNrc = `${region}/${township}${type}/`;
    else if (region && township) fullNrc = `${region}/${township}`;
    else if (region) fullNrc = region;
    
    newFormData.fatherNrcNo = fullNrc;
    setFormData(newFormData);
  };

  const handleSpouseNrcChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = e.target;
    let newFormData = { ...formData, [name]: value };
    
    if (name === 'spouseNrcRegion') {
      newFormData.spouseNrcTownship = '';
      newFormData.spouseNrcType = '';
      newFormData.spouseNrcNumber = '';
    }

    if (name === 'spouseNrcNumber') {
      if (!containsDigitsOnly(value)) {
        addToast('error', 'Spouse NRC number must contain numbers only');
        return;
      }
      if (value.length > 6) return;
    }
    
    const region = name === 'spouseNrcRegion' ? value : newFormData.spouseNrcRegion || '';
    const township = name === 'spouseNrcTownship' ? value : newFormData.spouseNrcTownship || '';
    const type = name === 'spouseNrcType' ? value : newFormData.spouseNrcType || '';
    const number = name === 'spouseNrcNumber' ? value : newFormData.spouseNrcNumber || '';
    
    let fullNrc = '';
    if (region && township && type && number) fullNrc = `${region}/${township}${type}/${number}`;
    else if (region && township && type) fullNrc = `${region}/${township}${type}/`;
    else if (region && township) fullNrc = `${region}/${township}`;
    else if (region) fullNrc = region;
    
    newFormData.spouseNrcNo = fullNrc;
    setFormData(newFormData);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setShowReasonModal(true);
  };
  
  const confirmUpdate = async () => {
    setShowReasonModal(false);
    
    const changedFields: { field: string; oldValue: any; newValue: any }[] = [];
    Object.keys(formData).forEach(key => {
      const originalValue = originalFormData[key];
      const currentValue = formData[key];
      if (JSON.stringify(originalValue) !== JSON.stringify(currentValue)) {
        changedFields.push({ field: key, oldValue: originalValue, newValue: currentValue });
      }
    });
    
    const auditReason = `Updated fields: ${changedFields.map(f => f.field).join(', ')}`;
    
    let departmentToSave = formData.department;
    if (formData.parentDepartment && formData.parentDepartment !== formData.department) {
      departmentToSave = formData.parentDepartment;
    }

    const selectedDept = departmentsData?.allDepartments?.find((d: any) => d.id == formData.departmentId);
    const finalDepartment = selectedDept?.name || departmentToSave || '';
      
    try {
      const updateRequest = {
        employeeDetail: {
          id: formData.id,
          staffName: formData.staffName,
          emailAddress: formData.emailAddress,
          phoneNo: formData.phoneNo,
          gender: formData.gender,
          maritalStatus: formData.maritalStatus,
          staffNrcNo: formData.staffNrcNo,
          dateOfBirth: formatDateToAPI(formData.dateOfBirth),
          birthPlace: formData.birthPlace,
          nationality: formData.nationality,
          race: formData.race,
          religion: formData.religion,
          otherName: formData.otherName,
          staffType: formData.staffType,
          department: finalDepartment,
          parentDepartment: formData.parentDepartment,
          costAllocate: formData.costAllocate,
          position: formData.position,
          levelDescription: formData.levelDescription,
          shift: formData.shift,
          payType: formData.payType,
          salary: formData.salary ? Number(formData.salary) : undefined,
          currency: formData.currency,
          probationMonth: formData.probationMonth,
          dateOfAppointment: formatDateToAPI(formData.dateOfAppointment),
          dateOfConfirmation: formatDateToAPI(formData.dateOfConfirmation),
          dateOfPromotion: formatDateToAPI(formData.dateOfPromotion),
          dateOfIncrement: formatDateToAPI(formData.dateOfIncrement),
          dateOfTermination: formatDateToAPI(formData.dateOfTermination),
          dateOfDemotion: formatDateToAPI(formData.dateOfDemotion),
          dateOfTransfer: formatDateToAPI(formData.dateOfTransfer),
          dateOfSalaryChanged: formatDateToAPI(formData.dateOfSalaryChanged),
          dateOfPayTypeChanged: formatDateToAPI(formData.dateOfPayTypeChanged),
          dateOfTitleChange: formatDateToAPI(formData.dateOfTitleChange),
          dateOfCurrencyChange: formatDateToAPI(formData.dateOfCurrencyChange),
          fatherName: formData.fatherName,
          fatherNrcNo: formData.fatherNrcNo,
          fatherOccupation: formData.fatherOccupation,
          spouseName: formData.spouseName,
          spouseNrcNo: formData.spouseNrcNo,
          spouseOccupation: formData.spouseOccupation,
          contactAddress: formData.contactAddress,
          permanentAddress: formData.permanentAddress,
          emergencyMobileNo: formData.emergencyMobileNo,
          relationWithEmergencyMobile: formData.relationWithEmergencyMobile,
          aceInternalPhoneNo: formData.aceInternalPhoneNo,
          permanentPhoneNo: formData.permanentPhoneNo,
          presentPhoneNo: formData.presentPhoneNo,
          workPermitNo: formData.workPermitNo,
          workPermitValidDate: formatDateToAPI(formData.workPermitValidDate),
          workPermitExpireDate: formatDateToAPI(formData.workPermitExpireDate),
          passportNo: formData.passportNo,
          passportExpireDate: formatDateToAPI(formData.passportExpireDate),
          labourRegistrationNo: formData.labourRegistrationNo,
          taxStatus: formData.taxStatus,
          taxNo: formData.taxNo,
          ssbStatus: formData.ssbStatus,
          sscbNo: formData.sscbNo,
          productProject: formData.productProject,
          mobileAttendance: formData.mobileAttendance,
          payByBacklog: formData.payByBacklog,
          fingerPrint: formData.fingerPrint,
          complianceEarnedPoints: formData.complianceEarnedPoints,
          complianceBalancePoints: formData.complianceBalancePoints,
        },
        reason: auditReason,
        changedFields
      };
      
      await updateEmployeeDetail(updateRequest).unwrap();
      addToast('success', 'Employee details updated successfully!');
      setFingerprintFile(null);
      setTimeout(() => navigate('/employees'), 1500);
    } catch (error: any) {
      console.error('Error updating employee:', error);
      addToast('error', error.data?.message || 'Failed to update employee details');
    }
  };
  
  if (loadingEmployee || loadingDepartments) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#044f76] mx-auto"></div>
      </div>
    );
  }
  
  if (!canUpdate) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
          <p>You don't have permission to edit employee details.</p>
          <button 
            onClick={() => navigate(`/employee/detail/${userId}`)} 
            className="mt-2 px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200"
          >
            Back to Details
          </button>
        </div>
      </div>
    );
  }

  const SectionHeader = ({ icon: Icon, title, description }: { icon: React.ElementType; title: string; description?: string }) => (
    <div className="bg-gradient-to-r from-gray-50 to-white px-6 py-4 border-b border-gray-200">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-[#044f76]/10 rounded-lg">
          <Icon className="w-5 h-5 text-[#044f76]" />
        </div>
        <div>
          <h2 className="font-semibold text-gray-800 text-lg">{title}</h2>
          {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto pb-10 px-4 sm:px-6">
      {/* Toast Notifications */}
      {toasts.map(toast => (
        <Toast key={toast.id} message={toast.text} type={toast.type} onClose={() => removeToast(toast.id)} />
      ))}

      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/employees')}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              title="Back to Employee List"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <User className="w-7 h-7 text-[#044f76]" />
                Edit Employee Details
              </h1>
              <p className="text-gray-600 mt-1">
                Staff No: <span className="font-medium">{formData.staffNo}</span> | {formData.staffName}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Department Change Warning */}
      {showDepartmentWarning && (
        <div className="mb-4 p-4 bg-yellow-50 border-l-4 border-yellow-500 rounded-lg flex items-start gap-3 animate-fadeIn">
          <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-yellow-800">Department Change Detected</p>
            <p className="text-sm text-yellow-700">
              Changing department from "{originalDepartment}" to "{formData.department}". 
              The previous department will be recorded in the Parent Department field.
            </p>
          </div>
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        {/* Basic Information Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6 transition hover:shadow-md">
          <SectionHeader icon={User} title="Basic Information" description="Personal and identification details" />
          <div className="overflow-x-auto">
            <table className="w-full">
              <tbody>
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 w-1/4 font-medium text-gray-700">Staff No*</td>
                  <td className="px-4 py-3 w-1/4">
                    <input type="text" value={formData.staffNo} disabled className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100" />
                  </td>
                  <td className="px-4 py-3 bg-gray-50 w-1/4 font-medium text-gray-700">Staff Name*</td>
                  <td className="px-4 py-3 w-1/4">
                    <input type="text" name="staffName" value={formData.staffName} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76] focus:border-[#044f76] transition" required />
                  </td>
                </tr>
                
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Email*</td>
                  <td className="px-4 py-3">
                    <input type="email" name="emailAddress" value={formData.emailAddress} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76] focus:border-[#044f76]" required />
                  </td>
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Phone No</td>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      name="phoneNo"
                      value={formData.phoneNo || ''}
                      onChange={(e) => handleMainPhoneChange(e.target.value)}
                      onBlur={(e) => handleMainPhoneBlur(e.target.value)}
                      placeholder="09123456789"
                      maxLength={15}
                      inputMode="numeric"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]"
                    />
                    <p className="mt-1 text-xs text-gray-500">Use 9 to 15 digits for Myanmar phone numbers.</p>
                  </td>
                </tr>
                
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Gender</td>
                  <td className="px-4 py-3">
                    <select name="gender" value={formData.gender} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]">
                      <option value="">Select</option>
                      <option value="M">Male</option>
                      <option value="F">Female</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Marital Status</td>
                  <td className="px-4 py-3">
                    <select name="maritalStatus" value={formData.maritalStatus} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]">
                      <option value="">Select</option>
                      <option value="Single">Single</option>
                      <option value="Married">Married</option>
                      <option value="Divorced">Divorced</option>
                      <option value="Widowed">Widowed</option>
                    </select>
                  </td>
                </tr>
                
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 w-1/4 font-medium text-gray-700">NRC No</td>
                  <td className="px-4 py-3 w-1/4">
                    <div className="flex items-center gap-1">
                      <select 
                        name="nrcRegion" 
                        value={formData.nrcRegion || ''} 
                        onChange={handleNrcChange}
                        className="px-1 py-2 border border-gray-300 rounded-md w-14 text-sm focus:ring-2 focus:ring-[#044f76]"
                      >
                        <option value="">#</option>
                        {[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(num => (
                          <option key={num} value={num}>{num}</option>
                        ))}
                      </select>
                      <span className="text-gray-500">/</span>
                      <select 
                        name="nrcTownship" 
                        value={formData.nrcTownship || ''} 
                        onChange={handleNrcChange}
                        disabled={!formData.nrcRegion}
                        className="px-1 py-2 border border-gray-300 rounded-md w-20 text-sm disabled:bg-gray-100 focus:ring-2 focus:ring-[#044f76]"
                      >
                        <option value="">Township</option>
                        {formData.nrcRegion && townshipData[formData.nrcRegion]?.map(township => (
                          <option key={township.value} value={township.value}>{township.label}</option>
                        ))}
                      </select>
                      <span className="text-gray-500">/</span>
                      <select 
                        name="nrcType" 
                        value={formData.nrcType || ''} 
                        onChange={handleNrcChange}
                        disabled={!formData.nrcTownship}
                        className="px-1 py-2 border border-gray-300 rounded-md w-16 text-sm disabled:bg-gray-100 focus:ring-2 focus:ring-[#044f76]"
                      >
                        <option value="">Type</option>
                        <option value="(N)">(N)</option>
                        <option value="(E)">(E)</option>
                        <option value="(K)">(K)</option>
                        <option value="(P)">(P)</option>
                      </select>
                      <span className="text-gray-500">/</span>
                      <input 
                        type="text" 
                        name="nrcNumber" 
                        value={formData.nrcNumber || ''} 
                        onChange={handleNrcChange}
                        onBlur={(e) => handleNrcNumberBlur(e.target.value, 'NRC number')}
                        disabled={!formData.nrcType}
                        placeholder="000000"
                        maxLength={6}
                        inputMode="numeric"
                        className="px-1 py-2 border border-gray-300 rounded-md w-24 text-sm disabled:bg-gray-100 focus:ring-2 focus:ring-[#044f76]"
                      />
                    </div>
                    <input type="hidden" name="staffNrcNo" value={formData.staffNrcNo} />
                  </td>
                  <td className="px-4 py-3 bg-gray-50 w-1/4 font-medium text-gray-700">Date of Birth</td>
                  <td className="px-4 py-3 w-1/4">
                    {renderDatePicker('dateOfBirth')}
                  </td>
                </tr>
                
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Birth Place</td>
                  <td className="px-4 py-3">
                    <input type="text" name="birthPlace" value={formData.birthPlace} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]" />
                  </td>
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Nationality</td>
                  <td className="px-4 py-3">
                    <input type="text" name="nationality" value={formData.nationality} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]" />
                  </td>
                </tr>
                
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Race</td>
                  <td className="px-4 py-3">
                    <input type="text" name="race" value={formData.race} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]" />
                  </td>
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Religion</td>
                  <td className="px-4 py-3">
                    <input type="text" name="religion" value={formData.religion} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]" />
                  </td>
                </tr>
                
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Other Name</td>
                  <td className="px-4 py-3">
                    <input type="text" name="otherName" value={formData.otherName} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]" />
                  </td>
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Staff Type</td>
                  <td className="px-4 py-3">
                    <select name="staffType" value={formData.staffType} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]">
                      <option value="PERMANENT">Permanent</option>
                      <option value="CONTRACT">Contract</option>
                      <option value="PROBATION">Probation</option>
                      <option value="INTERN">Intern</option>
                    </select>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        
        {/* Employment Information Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6 transition hover:shadow-md">
          <SectionHeader icon={Briefcase} title="Employment Information" description="Job role, department, and work details" />
          <div className="overflow-x-auto">
            <table className="w-full">
              <tbody>
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 w-1/4 font-medium text-gray-700">
                    Current Department <span className="text-red-500">*</span>
                  </td>
                  <td className="px-4 py-3 w-1/4">
                    <select 
                      name="departmentId" 
                      value={formData.departmentId || ''}  
                      onChange={handleDepartmentChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76] focus:border-[#044f76]"
                      required
                    >
                      <option value="">Select Department</option>
                      {departmentsData?.allDepartments?.map((dept: any) => (
                        <option key={dept.id} value={dept.id}>{dept.name}</option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-500 mt-1">Current working department</p>
                  </td>
                  <td className="px-4 py-3 bg-gray-50 w-1/4 font-medium text-gray-700">
                    Parent Department
                  </td>
                  <td className="px-4 py-3 w-1/4">
                    <select 
                      name="parentDepartment" 
                      value={formData.parentDepartment} 
                      onChange={handleParentDepartmentChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76] focus:border-[#044f76]"
                    >
                      <option value="">Select Parent Department (Previous)</option>
                      {departmentsData?.parentDepartments?.map((dept: any) => (
                        <option key={dept.id} value={dept.name}>{dept.name}</option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                      <ArrowLeftRight className="w-3 h-3" />
                      Previous department (set this to change current department)
                    </p>
                  </td>
                </tr>
                
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 w-1/4 font-medium text-gray-700">Position</td>
                  <td className="px-4 py-3 w-1/4">
                    <select 
                      name="position" 
                      value={formData.position || ''}  
                      onChange={handleInputChange} 
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]"
                    >
                      <option value="">Select Position</option>
                      {departmentsData?.positions?.map((pos: any) => (
                        <option key={pos.id} value={pos.name}>{pos.name}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Level Description</td>
                  <td className="px-4 py-3">
                    <input type="text" name="levelDescription" value={formData.levelDescription} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]" />
                  </td>
                </tr>
                
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Cost Allocate</td>
                  <td className="px-4 py-3">
                    <input type="text" name="costAllocate" value={formData.costAllocate} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]" />
                  </td>
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Shift</td>
                  <td className="px-4 py-3">
                    <select name="shift" value={formData.shift} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]">
                      <option value="">Select</option>
                      <option value="Morning">Morning</option>
                      <option value="Evening">Evening</option>
                      <option value="Night">Night</option>
                    </select>
                  </td>
                </tr>
                
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Pay Type</td>
                  <td className="px-4 py-3">
                    <select name="payType" value={formData.payType} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]">
                      <option value="">Select</option>
                      <option value="Monthly">Monthly</option>
                      <option value="Hourly">Hourly</option>
                      <option value="Contract">Contract</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Salary ($)</td>
                  <td className="px-4 py-3">
                    <input type="number" name="salary" value={formData.salary} onChange={handleInputChange} step="0.01" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]" />
                  </td>
                </tr>
                
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Currency</td>
                  <td className="px-4 py-3">
                    <select name="currency" value={formData.currency} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]">
                      <option value="Kyats">Kyats</option>
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Probation (months)</td>
                  <td className="px-4 py-3">
                    <input type="number" name="probationMonth" value={formData.probationMonth} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]" />
                  </td>
                </tr>
                
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Date of Appointment</td>
                  <td className="px-4 py-3">
                    {renderDatePicker('dateOfAppointment')}
                  </td>
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Date of Confirmation</td>
                  <td className="px-4 py-3">
                    {renderDatePicker('dateOfConfirmation')}
                  </td>
                </tr>
                
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Date of Promotion</td>
                  <td className="px-4 py-3">
                    {renderDatePicker('dateOfPromotion')}
                  </td>
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Date of Increment</td>
                  <td className="px-4 py-3">
                    {renderDatePicker('dateOfIncrement')}
                  </td>
                </tr>
                
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Date of Termination</td>
                  <td className="px-4 py-3">
                    {renderDatePicker('dateOfTermination')}
                  </td>
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Date of Demotion</td>
                  <td className="px-4 py-3">
                    {renderDatePicker('dateOfDemotion')}
                  </td>
                </tr>
                
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Date of Transfer</td>
                  <td className="px-4 py-3">
                    {renderDatePicker('dateOfTransfer')}
                  </td>
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Date of Salary Changed</td>
                  <td className="px-4 py-3">
                    {renderDatePicker('dateOfSalaryChanged')}
                  </td>
                </tr>
                
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Date of Pay Type Changed</td>
                  <td className="px-4 py-3">
                    {renderDatePicker('dateOfPayTypeChanged')}
                  </td>
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Date of Title Change</td>
                  <td className="px-4 py-3">
                    {renderDatePicker('dateOfTitleChange')}
                  </td>
                </tr>
                
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Date of Currency Change</td>
                  <td className="px-4 py-3">
                    {renderDatePicker('dateOfCurrencyChange')}
                  </td>
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Finger Print Upload</td>
                  <td colSpan={3} className="px-4 py-3">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploadingFingerprint}
                          className="px-3 py-2 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 flex items-center gap-2"
                        >
                          <Upload className="w-4 h-4" />
                          {uploadingFingerprint ? 'Uploading...' : 'Upload Fingerprint'}
                        </button>
                        <span className="text-xs text-amber-600 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          JPG/PNG only
                        </span>
                      </div>
                      
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/jpg"
                        onChange={handleFingerprintUpload}
                        className="hidden"
                      />
                      {fingerprintPreview && (
                        <button
                          type="button"
                          onClick={() => {
                            setFingerprintPreview('');
                            setFingerprintFile(null);
                            setFormData((prev: any) => ({ ...prev, fingerPrint: '' }));
                            if (fileInputRef.current) fileInputRef.current.value = '';
                          }}
                          className="text-red-600 text-sm hover:text-red-800 text-left"
                        >
                          Remove
                        </button>
                      )}
                      
                      <div className="text-xs text-gray-500 flex items-center gap-1">
                        <span>✅ Allowed: JPG, PNG only</span>
                        <span className="mx-1">•</span>
                        <span>📏 Max size: 2MB</span>
                      </div>
                      
                      {fingerprintPreview && (
                        <div className="mt-2">
                          <img 
                            src={fingerprintPreview} 
                            alt="Fingerprint Preview" 
                            className="w-32 h-32 object-cover border border-gray-300 rounded-md"
                          />
                          <p className="text-xs text-green-600 mt-1">✓ Fingerprint image loaded successfully</p>
                        </div>
                      )}
                      
                      <input type="hidden" name="fingerPrint" value={formData.fingerPrint} />
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        
        {/* Family Information Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6 transition hover:shadow-md">
          <SectionHeader icon={Users} title="Family Information" description="Father, spouse details" />
          <div className="overflow-x-auto">
            <table className="w-full">
              <tbody>
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 w-1/4 font-medium text-gray-700">Father Name</td>
                  <td className="px-4 py-3 w-1/4">
                    <input type="text" name="fatherName" value={formData.fatherName} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]" />
                  </td>
                  <td className="px-4 py-3 bg-gray-50 w-1/4 font-medium text-gray-700">Father Occupation</td>
                  <td className="px-4 py-3 w-1/4">
                    <input type="text" name="fatherOccupation" value={formData.fatherOccupation} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]" />
                  </td>
                </tr>

                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Father NRC</td>
                  <td colSpan={3} className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <select 
                        name="fatherNrcRegion" 
                        value={formData.fatherNrcRegion || ''} 
                        onChange={handleFatherNrcChange}
                        className="px-1 py-2 border border-gray-300 rounded-md w-14 text-sm focus:ring-2 focus:ring-[#044f76]"
                      >
                        <option value="">#</option>
                        {[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(num => (
                          <option key={num} value={num}>{num}</option>
                        ))}
                      </select>
                      <span className="text-gray-500">/</span>
                      <select 
                        name="fatherNrcTownship" 
                        value={formData.fatherNrcTownship || ''} 
                        onChange={handleFatherNrcChange}
                        disabled={!formData.fatherNrcRegion}
                        className="px-1 py-2 border border-gray-300 rounded-md w-20 text-sm disabled:bg-gray-100 focus:ring-2 focus:ring-[#044f76]"
                      >
                        <option value="">Township</option>
                        {formData.fatherNrcRegion && townshipData[formData.fatherNrcRegion]?.map(township => (
                          <option key={township.value} value={township.value}>{township.label}</option>
                        ))}
                      </select>
                      <span className="text-gray-500">/</span>
                      <select 
                        name="fatherNrcType" 
                        value={formData.fatherNrcType || ''} 
                        onChange={handleFatherNrcChange}
                        disabled={!formData.fatherNrcTownship}
                        className="px-1 py-2 border border-gray-300 rounded-md w-16 text-sm disabled:bg-gray-100 focus:ring-2 focus:ring-[#044f76]"
                      >
                        <option value="">Type</option>
                        <option value="(N)">(N)</option>
                        <option value="(E)">(E)</option>
                        <option value="(K)">(K)</option>
                        <option value="(P)">(P)</option>
                      </select>
                      <span className="text-gray-500">/</span>
                      <input 
                        type="text" 
                        name="fatherNrcNumber" 
                        value={formData.fatherNrcNumber || ''} 
                        onChange={handleFatherNrcChange}
                        onBlur={(e) => handleNrcNumberBlur(e.target.value, 'Father NRC number')}
                        disabled={!formData.fatherNrcType}
                        placeholder="000000"
                        maxLength={6}
                        inputMode="numeric"
                        className="px-1 py-2 border border-gray-300 rounded-md w-24 text-sm disabled:bg-gray-100 focus:ring-2 focus:ring-[#044f76]"
                      />
                    </div>
                    <input type="hidden" name="fatherNrcNo" value={formData.fatherNrcNo} />
                  </td>
                </tr>

                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Spouse Name</td>
                  <td className="px-4 py-3">
                    <input type="text" name="spouseName" value={formData.spouseName} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]" />
                  </td>
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Spouse Occupation</td>
                  <td className="px-4 py-3">
                    <input type="text" name="spouseOccupation" value={formData.spouseOccupation} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]" />
                  </td>
                </tr>

                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Spouse NRC</td>
                  <td colSpan={3} className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <select 
                        name="spouseNrcRegion" 
                        value={formData.spouseNrcRegion || ''} 
                        onChange={handleSpouseNrcChange}
                        className="px-1 py-2 border border-gray-300 rounded-md w-14 text-sm focus:ring-2 focus:ring-[#044f76]"
                      >
                        <option value="">#</option>
                        {[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(num => (
                          <option key={num} value={num}>{num}</option>
                        ))}
                      </select>
                      <span className="text-gray-500">/</span>
                      <select 
                        name="spouseNrcTownship" 
                        value={formData.spouseNrcTownship || ''} 
                        onChange={handleSpouseNrcChange}
                        disabled={!formData.spouseNrcRegion}
                        className="px-1 py-2 border border-gray-300 rounded-md w-20 text-sm disabled:bg-gray-100 focus:ring-2 focus:ring-[#044f76]"
                      >
                        <option value="">Township</option>
                        {formData.spouseNrcRegion && townshipData[formData.spouseNrcRegion]?.map(township => (
                          <option key={township.value} value={township.value}>{township.label}</option>
                        ))}
                      </select>
                      <span className="text-gray-500">/</span>
                      <select 
                        name="spouseNrcType" 
                        value={formData.spouseNrcType || ''} 
                        onChange={handleSpouseNrcChange}
                        disabled={!formData.spouseNrcTownship}
                        className="px-1 py-2 border border-gray-300 rounded-md w-16 text-sm disabled:bg-gray-100 focus:ring-2 focus:ring-[#044f76]"
                      >
                        <option value="">Type</option>
                        <option value="(N)">(N)</option>
                        <option value="(E)">(E)</option>
                        <option value="(K)">(K)</option>
                        <option value="(P)">(P)</option>
                      </select>
                      <span className="text-gray-500">/</span>
                      <input 
                        type="text" 
                        name="spouseNrcNumber" 
                        value={formData.spouseNrcNumber || ''} 
                        onChange={handleSpouseNrcChange}
                        onBlur={(e) => handleNrcNumberBlur(e.target.value, 'Spouse NRC number')}
                        disabled={!formData.spouseNrcType}
                        placeholder="000000"
                        maxLength={6}
                        inputMode="numeric"
                        className="px-1 py-2 border border-gray-300 rounded-md w-24 text-sm disabled:bg-gray-100 focus:ring-2 focus:ring-[#044f76]"
                      />
                    </div>
                    <input type="hidden" name="spouseNrcNo" value={formData.spouseNrcNo} />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        
        {/* Address & Contact Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6 transition hover:shadow-md">
          <SectionHeader icon={Home} title="Address & Contact" description="Contact details and addresses" />
          <div className="overflow-x-auto">
            <table className="w-full">
              <tbody>
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 w-1/4 font-medium text-gray-700">Contact Address</td>
                  <td colSpan={3} className="px-4 py-3">
                    <textarea name="contactAddress" value={formData.contactAddress} onChange={handleInputChange} rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]" />
                  </td>
                </tr>
                
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 w-1/4 font-medium text-gray-700">Permanent Address</td>
                  <td colSpan={3} className="px-4 py-3">
                    <textarea name="permanentAddress" value={formData.permanentAddress} onChange={handleInputChange} rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]" />
                  </td>
                </tr>
                
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Emergency Mobile</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <select 
                        name="emergencyPhonePrefix" 
                        value={formData.emergencyPhonePrefix || '09'} 
                        onChange={(e) => {
                          const newFormData = { ...formData, emergencyPhonePrefix: e.target.value };
                          if (formData.emergencyPhoneNumber) {
                            newFormData.emergencyMobileNo = e.target.value + formData.emergencyPhoneNumber;
                          }
                          setFormData(newFormData);
                        }}
                        className="px-2 py-2 border border-gray-300 rounded-md w-20 focus:ring-2 focus:ring-[#044f76]"
                      >
                        {phonePrefixes.map(prefix => (
                          <option key={prefix} value={prefix}>{prefix}</option>
                        ))}
                      </select>
                      <input 
                        type="text" 
                        name="emergencyPhoneNumber" 
                        value={formData.emergencyPhoneNumber || ''} 
                        onChange={(e) => handlePhoneNumberChange(e.target.value, 'emergencyPhoneNumber', 'emergencyPhonePrefix', 'emergencyMobileNo', 'Emergency phone number')}
                        onBlur={(e) => handlePhoneNumberBlur(e.target.value, 'Emergency phone number')}
                        placeholder="1234567"
                        maxLength={7}
                        inputMode="numeric"
                        className="px-3 py-2 border border-gray-300 rounded-md w-32 focus:ring-2 focus:ring-[#044f76]"
                      />
                    </div>
                    <input type="hidden" name="emergencyMobileNo" value={formData.emergencyMobileNo} />
                  </td>
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Relation (Emergency)</td>
                  <td className="px-4 py-3">
                    <input type="text" name="relationWithEmergencyMobile" value={formData.relationWithEmergencyMobile} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]" />
                  </td>
                </tr>
                
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">ACE Internal Phone No</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <select 
                        name="acePhonePrefix" 
                        value={formData.acePhonePrefix || '09'} 
                        onChange={(e) => {
                          const newFormData = { ...formData, acePhonePrefix: e.target.value };
                          if (formData.acePhoneNumber) {
                            newFormData.aceInternalPhoneNo = e.target.value + formData.acePhoneNumber;
                          }
                          setFormData(newFormData);
                        }}
                        className="px-2 py-2 border border-gray-300 rounded-md w-20 focus:ring-2 focus:ring-[#044f76]"
                      >
                        {phonePrefixes.map(prefix => (
                          <option key={prefix} value={prefix}>{prefix}</option>
                        ))}
                      </select>
                      <input 
                        type="text" 
                        name="acePhoneNumber" 
                        value={formData.acePhoneNumber || ''} 
                        onChange={(e) => handlePhoneNumberChange(e.target.value, 'acePhoneNumber', 'acePhonePrefix', 'aceInternalPhoneNo', 'ACE phone number')}
                        onBlur={(e) => handlePhoneNumberBlur(e.target.value, 'ACE phone number')}
                        placeholder="1234567"
                        maxLength={7}
                        inputMode="numeric"
                        className="px-3 py-2 border border-gray-300 rounded-md w-32 focus:ring-2 focus:ring-[#044f76]"
                      />
                    </div>
                    <input type="hidden" name="aceInternalPhoneNo" value={formData.aceInternalPhoneNo} />
                  </td>
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Permanent Phone No</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <select 
                        name="permanentPhonePrefix" 
                        value={formData.permanentPhonePrefix || '09'} 
                        onChange={(e) => {
                          const newFormData = { ...formData, permanentPhonePrefix: e.target.value };
                          if (formData.permanentPhoneNumber) {
                            newFormData.permanentPhoneNo = e.target.value + formData.permanentPhoneNumber;
                          }
                          setFormData(newFormData);
                        }}
                        className="px-2 py-2 border border-gray-300 rounded-md w-20 focus:ring-2 focus:ring-[#044f76]"
                      >
                        {phonePrefixes.map(prefix => (
                          <option key={prefix} value={prefix}>{prefix}</option>
                        ))}
                      </select>
                      <input 
                        type="text" 
                        name="permanentPhoneNumber" 
                        value={formData.permanentPhoneNumber || ''} 
                        onChange={(e) => handlePhoneNumberChange(e.target.value, 'permanentPhoneNumber', 'permanentPhonePrefix', 'permanentPhoneNo', 'Permanent phone number')}
                        onBlur={(e) => handlePhoneNumberBlur(e.target.value, 'Permanent phone number')}
                        placeholder="1234567"
                        maxLength={7}
                        inputMode="numeric"
                        className="px-3 py-2 border border-gray-300 rounded-md w-32 focus:ring-2 focus:ring-[#044f76]"
                      />
                    </div>
                    <input type="hidden" name="permanentPhoneNo" value={formData.permanentPhoneNo} />
                  </td>
                </tr>
                
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Present Phone No</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <select 
                        name="presentPhonePrefix" 
                        value={formData.presentPhonePrefix || '09'} 
                        onChange={(e) => {
                          const newFormData = { ...formData, presentPhonePrefix: e.target.value };
                          if (formData.presentPhoneNumber) {
                            newFormData.presentPhoneNo = e.target.value + formData.presentPhoneNumber;
                          }
                          setFormData(newFormData);
                        }}
                        className="px-2 py-2 border border-gray-300 rounded-md w-20 focus:ring-2 focus:ring-[#044f76]"
                      >
                        {phonePrefixes.map(prefix => (
                          <option key={prefix} value={prefix}>{prefix}</option>
                        ))}
                      </select>
                      <input 
                        type="text" 
                        name="presentPhoneNumber" 
                        value={formData.presentPhoneNumber || ''} 
                        onChange={(e) => handlePhoneNumberChange(e.target.value, 'presentPhoneNumber', 'presentPhonePrefix', 'presentPhoneNo', 'Present phone number')}
                        onBlur={(e) => handlePhoneNumberBlur(e.target.value, 'Present phone number')}
                        placeholder="1234567"
                        maxLength={7}
                        inputMode="numeric"
                        className="px-3 py-2 border border-gray-300 rounded-md w-32 focus:ring-2 focus:ring-[#044f76]"
                      />
                    </div>
                    <input type="hidden" name="presentPhoneNo" value={formData.presentPhoneNo} />
                  </td>
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700"></td>
                  <td className="px-4 py-3"></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        
        {/* Documents & Permits Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6 transition hover:shadow-md">
          <SectionHeader icon={FileCheck} title="Documents & Permits" description="Work permits, passport, tax details" />
          <div className="overflow-x-auto">
            <table className="w-full">
              <tbody>
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 w-1/4 font-medium text-gray-700">Work Permit No</td>
                  <td className="px-4 py-3 w-1/4">
                    <input type="text" name="workPermitNo" value={formData.workPermitNo} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]" />
                  </td>
                  <td className="px-4 py-3 bg-gray-50 w-1/4 font-medium text-gray-700">Work Permit Valid Date</td>
                  <td className="px-4 py-3 w-1/4">
                    {renderDatePicker('workPermitValidDate')}
                  </td>
                </tr>
                
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Work Permit Expire Date</td>
                  <td className="px-4 py-3">
                    {renderDatePicker('workPermitExpireDate')}
                  </td>
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Passport No</td>
                  <td className="px-4 py-3">
                    <input type="text" name="passportNo" value={formData.passportNo} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]" />
                  </td>
                </tr>
                
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Passport Expire Date</td>
                  <td className="px-4 py-3">
                    {renderDatePicker('passportExpireDate')}
                  </td>
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Labour Registration No</td>
                  <td className="px-4 py-3">
                    <input type="text" name="labourRegistrationNo" value={formData.labourRegistrationNo} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]" />
                  </td>
                </tr>
                
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Tax Status</td>
                  <td className="px-4 py-3">
                    <select name="taxStatus" value={formData.taxStatus} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]">
                      <option value="">Select</option>
                      <option value="Tax Payer">Tax Payer</option>
                      <option value="Non Tax Payer">Non Tax Payer</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Tax No</td>
                  <td className="px-4 py-3">
                    <input type="text" name="taxNo" value={formData.taxNo} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]" />
                  </td>
                </tr>
                
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">SSB Status</td>
                  <td className="px-4 py-3">
                    <select name="ssbStatus" value={formData.ssbStatus} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]">
                      <option value="">Select</option>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">SSCB No</td>
                  <td className="px-4 py-3">
                    <input type="text" name="sscbNo" value={formData.sscbNo} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]" />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        
        {/* Other Information Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6 transition hover:shadow-md">
          <SectionHeader icon={MoreHorizontal} title="Other Information" description="Additional work-related info" />
          <div className="overflow-x-auto">
            <table className="w-full">
              <tbody>
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 w-1/4 font-medium text-gray-700">Product/Project</td>
                  <td className="px-4 py-3 w-1/4">
                    <input type="text" name="productProject" value={formData.productProject} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]" />
                  </td>
                  <td className="px-4 py-3 bg-gray-50 w-1/4 font-medium text-gray-700">Mobile Attendance</td>
                  <td className="px-4 py-3 w-1/4">
                    <select name="mobileAttendance" value={formData.mobileAttendance} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]">
                      <option value="">Select</option>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </td>
                </tr>
                
                <tr className="border-b border-gray-200">
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Pay by Backlog</td>
                  <td className="px-4 py-3">
                    <select name="payByBacklog" value={formData.payByBacklog} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]">
                      <option value="">Select</option>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700">Compliance Points (Earned/Balance)</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <input type="number" name="complianceEarnedPoints" value={formData.complianceEarnedPoints} onChange={handleInputChange} className="w-24 px-2 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]" placeholder="Earned" />
                      <span>/</span>
                      <input type="number" name="complianceBalancePoints" value={formData.complianceBalancePoints} onChange={handleInputChange} className="w-24 px-2 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#044f76]" placeholder="Balance" />
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        
        {/* Buttons */}
        <div className="mt-6 flex justify-end space-x-3">
          <button 
            type="button" 
            onClick={() => navigate('/employees')} 
            className="px-5 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-all flex items-center gap-2 shadow-sm hover:shadow"
          >
            <X className="w-4 h-4" />
            Cancel
          </button>
          <button 
            type="submit" 
            disabled={saving} 
            className="px-5 py-2.5 text-white rounded-lg hover:opacity-90 disabled:opacity-50 transition-all flex items-center gap-2 shadow-md hover:shadow-lg"
            style={{ background: '#044f76' }}
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
      
      {/* Reason Modal */}
      {showReasonModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden animate-scaleUp">
            <div className="flex items-center justify-between p-5 border-b bg-gradient-to-r from-gray-50 to-white">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#044f76]/10 rounded-full">
                  <AlertTriangle className="w-5 h-5 text-[#044f76]" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800">Confirm Changes</h3>
              </div>
              <button
                onClick={() => setShowReasonModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-5">
              <p className="text-sm text-gray-600 mb-3">The following fields will be updated:</p>
              <div className="bg-gray-50 rounded-xl p-3 mb-4 max-h-52 overflow-y-auto border border-gray-200">
                {Object.keys(formData).filter(key => {
                  const originalValue = originalFormData[key];
                  const currentValue = formData[key];
                  return JSON.stringify(originalValue) !== JSON.stringify(currentValue);
                }).map(key => {
                  const currentValue = formData[key];
                  const formattedKey = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
                  return (
                    <div key={key} className="text-sm py-2 border-b border-gray-200 last:border-0 flex justify-between">
                      <span className="font-medium text-gray-700">{formattedKey}:</span>
                      <span className="text-gray-600 ml-4 truncate max-w-[200px]">{currentValue || '—'}</span>
                    </div>
                  );
                })}
                {Object.keys(formData).filter(key => {
                  const originalValue = originalFormData[key];
                  const currentValue = formData[key];
                  return JSON.stringify(originalValue) !== JSON.stringify(currentValue);
                }).length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-2">No changes detected</p>
                )}
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 p-5 border-t bg-gray-50">
              <button 
                onClick={() => setShowReasonModal(false)} 
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition"
              >
                Cancel
              </button>
              <button 
                onClick={confirmUpdate} 
                disabled={!hasChanges}
                className="px-4 py-2 text-white rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-sm"
                style={{ background: '#044f76' }}
              >
                Confirm Update
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scaleUp {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-scaleUp {
          animation: scaleUp 0.2s ease-out;
        }
      `}</style>
    </div>
  );
};

export default EmployeeDetailEdit;