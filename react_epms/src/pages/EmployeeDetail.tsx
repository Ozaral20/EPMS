// import { useSelector } from 'react-redux';
// import type { RootState } from '../app/store';
// import { useEmployeePermissions } from '../utils/permissions';
// import React, { useEffect } from 'react';
// import { useNavigate, useParams } from 'react-router-dom';
// import {
//   ArrowLeft,
//   Briefcase,
//   Calendar,
//   Clock,
//   DollarSign,
//   FileText,
//   Phone,
//   Shield,
//   User,
//   Users,
// } from 'lucide-react';
// import { useGetEmployeeDetailByUserIdQuery } from '../services/employeeService';


// type EmployeeDetailResponse = {
//   id?: number;
//   userId?: number;
//   staffNo?: string;
//   staffName?: string;
//   otherName?: string;
//   staffNrcNo?: string;
//   gender?: string;
//   race?: string;
//   religion?: string;
//   dateOfBirth?: string | null;
//   birthPlace?: string;
//   contactAddress?: string;
//   permanentAddress?: string;
//   phoneNo?: string;
//   emailAddress?: string;
//   maritalStatus?: string;
//   spouseName?: string;
//   spouseNrcNo?: string;
//   fatherName?: string;
//   fatherNrcNo?: string;
//   fatherOccupation?: string;
//   spouseOccupation?: string;
//   department?: string;
//   parentDepartment?: string;
//   costAllocate?: string;
//   position?: string;
//   levelDescription?: string;
//   shift?: string;
//   payType?: string;
//   complianceEarnedPoints?: number | null;
//   complianceBalancePoints?: number | null;
//   salary?: number | null;
//   currency?: string;
//   dateOfTermination?: string | null;
//   dateOfDemotion?: string | null;
//   dateOfTransfer?: string | null;
//   dateOfSalaryChanged?: string | null;
//   dateOfPayTypeChanged?: string | null;
//   dateOfTitleChange?: string | null;
//   dateOfCurrencyChange?: string | null;
//   workPermitNo?: string;
//   workPermitValidDate?: string | null;
//   workPermitExpireDate?: string | null;
//   passportNo?: string;
//   passportExpireDate?: string | null;
//   labourRegistrationNo?: string;
//   taxStatus?: string;
//   taxNo?: string;
//   ssbStatus?: string;
//   sscbNo?: string;
//   probationMonth?: number | null;
//   aceInternalPhoneNo?: string;
//   permanentPhoneNo?: string;
//   presentPhoneNo?: string;
//   emergencyMobileNo?: string;
//   relationWithEmergencyMobile?: string;
//   payByBacklog?: string;
//   fingerPrint?: string;
//   productProject?: string;
//   mobileAttendance?: string;
//   dateOfIncrement?: string | null;
//   dateOfAppointment?: string | null;
//   dateOfConfirmation?: string | null;
//   dateOfPromotion?: string | null;
//   nationality?: string;
//   staffType?: string;
//   createdAt?: string | null;
//   updatedAt?: string | null;
// };

// type InfoSectionProps = {
//   title: string;
//   icon: React.ElementType;
//   children: React.ReactNode;
// };

// type InfoRowProps = {
//   label: string;
//   value: React.ReactNode;
// };

// const EmployeeDetail: React.FC = () => {
//   const { id } = useParams<{ id: string }>();
//   const navigate = useNavigate();
//   const userIdNumber = Number(id);

  

//   // ADD THIS SECTION - Permission check
//   const currentUser = useSelector((state: RootState) => state.auth.user);
//   const userPermissions = currentUser?.permissions || [];
//   const { canUpdate } = useEmployeePermissions(userPermissions);

//   const {
//     data: employee,
//     isLoading,
//     error,
//     refetch,
//   } = useGetEmployeeDetailByUserIdQuery(userIdNumber, {
//     skip: !userIdNumber,
//     refetchOnMountOrArgChange: true,
//   });

//   useEffect(() => {
//     if (employee) {
//       console.log('Employee detail data:', employee);
//     }
//     if (error) {
//       console.error('Error fetching employee:', error);
//     }
//   }, [employee, error]);

//   const detail = (employee ?? {}) as EmployeeDetailResponse;

//   const formatDate = (dateString: string | null | undefined) => {
//     if (!dateString) return '-';

//     const date = new Date(dateString);
//     if (Number.isNaN(date.getTime())) return '-';

//     return date.toLocaleDateString('en-US', {
//       year: 'numeric',
//       month: 'long',
//       day: 'numeric',
//     });
//   };

//   const formatCurrency = (amount: number | null | undefined, currency = 'USD') => {
//     if (amount === null || amount === undefined) return '-';

//     try {
//       return new Intl.NumberFormat('en-US', {
//         style: 'currency',
//         currency,
//         minimumFractionDigits: 2,
//         maximumFractionDigits: 2,
//       }).format(amount);
//     } catch {
//       return amount.toLocaleString('en-US');
//     }
//   };

//   const renderValue = (value: React.ReactNode) => value || '-';

//   const InfoSection = ({ title, icon: Icon, children }: InfoSectionProps) => (
//     <div className="mb-6 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
//       <div className="flex items-center border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white px-6 py-4">
//         <Icon className="mr-2 h-5 w-5 text-blue-600" />
//         <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
//       </div>
//       <div className="p-6">
//         <dl className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2 lg:grid-cols-3">
//           {children}
//         </dl>
//       </div>
//     </div>
//   );

//   const InfoRow = ({ label, value }: InfoRowProps) => (
//     <div className="border-b border-gray-100 pb-2">
//       <dt className="text-xs font-medium uppercase tracking-wider text-gray-500">{label}</dt>
//       <dd className="mt-1 text-sm font-medium text-gray-900">{renderValue(value)}</dd>
//     </div>
//   );

//   if (isLoading) {
//     return (
//       <div className="flex h-96 items-center justify-center">
//         <div className="text-center">
//           <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600"></div>
//           <p className="text-gray-600">Loading employee details...</p>
//         </div>
//       </div>
//     );
//   }

//   if (error) {
//     console.error('API Error:', error);
//     return (
//       <div className="mx-auto max-w-7xl px-4">
//         <div className="rounded-lg border border-red-200 bg-red-50 px-6 py-4 text-red-700">
//           <p className="font-medium">Failed to load employee details</p>
//           <p className="mt-1 text-sm">Please check your connection and try again.</p>
//           <button
//             onClick={() => refetch()}
//             className="mt-3 rounded-lg bg-red-100 px-4 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-200"
//           >
//             Try Again
//           </button>
//         </div>
//       </div>
//     );
//   }

//   if (!detail.userId && !detail.staffName) {
//     return (
//       <div className="mx-auto max-w-7xl px-4">
//         <div className="rounded-lg border border-yellow-200 bg-yellow-50 px-6 py-4 text-yellow-700">
//           <p className="font-medium">Employee not found</p>
//           <p className="mt-1 text-sm">The employee you're looking for doesn't exist or has been removed.</p>
//           <button
//             onClick={() => navigate('/employees')}
//             className="mt-3 rounded-lg bg-yellow-100 px-4 py-2 text-sm font-medium text-yellow-700 transition-colors hover:bg-yellow-200"
//           >
//             Back to Employee List
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
//       <div className="mb-8">
//         <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
//           <div className="flex items-center">
//             <button
//               onClick={() => navigate('/employees')}
//               className="mr-4 rounded-lg p-2 transition-colors hover:bg-gray-100"
//               aria-label="Back to employee list"
//             >
//               <ArrowLeft className="h-5 w-5 text-gray-600" />
//             </button>
//             <div>
//               <h1 className="text-2xl font-bold text-gray-900">Employee Details</h1>
//               <div className="mt-1 flex items-center gap-2">
//                 <p className="text-gray-600">{detail.staffName || '-'}</p>
//                 <span className="text-gray-400">&bull;</span>
//                 <p className="text-sm text-gray-500">{detail.staffNo || '-'}</p>
//               </div>
//             </div>
//           </div>
//           <div className="flex gap-3">
//             {canUpdate && (
//   <button
//     onClick={() => navigate(`/employee/edit/${detail.userId ?? id}`)}
//     className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700"
//   >
//     <User className="h-4 w-4" />
//     Edit Employee
//   </button>
// )}
//           </div>
//         </div>
//       </div>

//       <InfoSection title="Personal Information" icon={User}>
//         <InfoRow label="Staff Number" value={detail.staffNo} />
//         <InfoRow label="Staff Name" value={detail.staffName} />
//         <InfoRow label="Other Name" value={detail.otherName} />
//         <InfoRow label="Gender" value={detail.gender} />
//         <InfoRow label="Date of Birth" value={formatDate(detail.dateOfBirth)} />
//         <InfoRow label="Birth Place" value={detail.birthPlace} />
//         <InfoRow label="Nationality" value={detail.nationality} />
//         <InfoRow label="Race" value={detail.race} />
//         <InfoRow label="Religion" value={detail.religion} />
//         <InfoRow label="Marital Status" value={detail.maritalStatus} />
//         <InfoRow label="NRC Number" value={detail.staffNrcNo} />
//       </InfoSection>

//       <InfoSection title="Contact Information" icon={Phone}>
//         <InfoRow label="Email Address" value={detail.emailAddress} />
//         <InfoRow label="Phone Number" value={detail.phoneNo} />
//         <InfoRow label="Present Phone" value={detail.presentPhoneNo} />
//         <InfoRow label="Permanent Phone" value={detail.permanentPhoneNo} />
//         <InfoRow label="ACE Internal Phone" value={detail.aceInternalPhoneNo} />
//         <InfoRow label="Emergency Mobile" value={detail.emergencyMobileNo} />
//         <InfoRow label="Emergency Contact Relation" value={detail.relationWithEmergencyMobile} />
//         <InfoRow label="Contact Address" value={detail.contactAddress} />
//         <InfoRow label="Permanent Address" value={detail.permanentAddress} />
//       </InfoSection>

//       <InfoSection title="Employment Information" icon={Briefcase}>
//         <InfoRow label="Department" value={detail.department} />
//         <InfoRow label="Parent Department" value={detail.parentDepartment} />
//         <InfoRow label="Position" value={detail.position} />
//         <InfoRow label="Level Description" value={detail.levelDescription} />
//         <InfoRow label="Staff Type" value={detail.staffType} />
//         <InfoRow label="Shift" value={detail.shift} />
//         <InfoRow label="Product/Project" value={detail.productProject} />
//         <InfoRow label="Cost Allocate" value={detail.costAllocate} />
//         <InfoRow label="Date of Appointment" value={formatDate(detail.dateOfAppointment)} />
//         <InfoRow label="Date of Confirmation" value={formatDate(detail.dateOfConfirmation)} />
//         <InfoRow label="Probation Period (Months)" value={detail.probationMonth} />
//         <InfoRow label="Labour Registration No" value={detail.labourRegistrationNo} />
//         <InfoRow label="SSCB Number" value={detail.sscbNo} />
//         <InfoRow label="SSB Status" value={detail.ssbStatus} />
//         <InfoRow label="Finger Print" value={detail.fingerPrint} />
//         <InfoRow label="Mobile Attendance" value={detail.mobileAttendance} />
//       </InfoSection>

//       <InfoSection title="Compensation & Benefits" icon={DollarSign}>
//         <InfoRow label="Salary" value={formatCurrency(detail.salary, detail.currency || 'USD')} />
//         <InfoRow label="Currency" value={detail.currency} />
//         <InfoRow label="Pay Type" value={detail.payType} />
//         <InfoRow label="Pay by Backlog" value={detail.payByBacklog} />
//         <InfoRow label="Tax Number" value={detail.taxNo} />
//         <InfoRow label="Tax Status" value={detail.taxStatus} />
//         <InfoRow label="Compliance Earned Points" value={detail.complianceEarnedPoints} />
//         <InfoRow label="Compliance Balance Points" value={detail.complianceBalancePoints} />
//       </InfoSection>

//       <InfoSection title="Family Information" icon={Users}>
//         <InfoRow label="Father's Name" value={detail.fatherName} />
//         <InfoRow label="Father's NRC Number" value={detail.fatherNrcNo} />
//         <InfoRow label="Father's Occupation" value={detail.fatherOccupation} />
//         <InfoRow label="Spouse's Name" value={detail.spouseName} />
//         <InfoRow label="Spouse's NRC Number" value={detail.spouseNrcNo} />
//         <InfoRow label="Spouse's Occupation" value={detail.spouseOccupation} />
//       </InfoSection>

//       <InfoSection title="Passport & Work Permit" icon={FileText}>
//         <InfoRow label="Passport Number" value={detail.passportNo} />
//         <InfoRow label="Passport Expiry Date" value={formatDate(detail.passportExpireDate)} />
//         <InfoRow label="Work Permit Number" value={detail.workPermitNo} />
//         <InfoRow label="Work Permit Valid From" value={formatDate(detail.workPermitValidDate)} />
//         <InfoRow label="Work Permit Expiry Date" value={formatDate(detail.workPermitExpireDate)} />
//       </InfoSection>

//       <InfoSection title="Employment Date Tracking" icon={Calendar}>
//         <InfoRow label="Date of Promotion" value={formatDate(detail.dateOfPromotion)} />
//         <InfoRow label="Date of Demotion" value={formatDate(detail.dateOfDemotion)} />
//         <InfoRow label="Date of Transfer" value={formatDate(detail.dateOfTransfer)} />
//         <InfoRow label="Date of Title Change" value={formatDate(detail.dateOfTitleChange)} />
//         <InfoRow label="Date of Salary Change" value={formatDate(detail.dateOfSalaryChanged)} />
//         <InfoRow label="Date of Increment" value={formatDate(detail.dateOfIncrement)} />
//         <InfoRow label="Date of Pay Type Change" value={formatDate(detail.dateOfPayTypeChanged)} />
//         <InfoRow label="Date of Currency Change" value={formatDate(detail.dateOfCurrencyChange)} />
//         <InfoRow label="Date of Termination" value={formatDate(detail.dateOfTermination)} />
//       </InfoSection>

//       <InfoSection title="System Information" icon={Clock}>
//         <InfoRow label="Employee Detail ID" value={detail.id} />
//         <InfoRow label="User ID" value={detail.userId} />
//         <InfoRow label="Created At" value={formatDate(detail.createdAt)} />
//         <InfoRow label="Updated At" value={formatDate(detail.updatedAt)} />
//       </InfoSection>

//       <InfoSection title="Account Summary" icon={Shield}>
//         <InfoRow label="Staff Name" value={detail.staffName} />
//         <InfoRow label="Email" value={detail.emailAddress} />
//         <InfoRow label="Phone Number" value={detail.phoneNo} />
//         <InfoRow label="Department" value={detail.department} />
//         <InfoRow label="Position" value={detail.position} />
//         <InfoRow label="Staff Type" value={detail.staffType} />
//       </InfoSection>
//     </div>
//   );
// };

// export default EmployeeDetail;
// EmployeeDetail.tsx
import { useSelector } from 'react-redux';
import type { RootState } from '../app/store';
import { useEmployeePermissions } from '../utils/permissions';
import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Briefcase,
  Calendar,
  Clock,
  DollarSign,
  FileText,
  Phone,
  Shield,
  User,
  Users,
  Edit2,
  Mail,
  MapPin,
  IdCard,
  Heart,
  Globe,
  GraduationCap,
  BookOpen,
  Building2,
  Award,
  CreditCard,
  Wrench,
} from 'lucide-react';
import { useGetEmployeeDetailByUserIdQuery } from '../services/employeeService';

type EmployeeDetailResponse = {
  id?: number;
  userId?: number;
  staffNo?: string;
  staffName?: string;
  otherName?: string;
  staffNrcNo?: string;
  gender?: string;
  race?: string;
  religion?: string;
  dateOfBirth?: string | null;
  birthPlace?: string;
  contactAddress?: string;
  permanentAddress?: string;
  phoneNo?: string;
  emailAddress?: string;
  maritalStatus?: string;
  spouseName?: string;
  spouseNrcNo?: string;
  fatherName?: string;
  fatherNrcNo?: string;
  fatherOccupation?: string;
  spouseOccupation?: string;
  department?: string;
  parentDepartment?: string;
  costAllocate?: string;
  position?: string;
  levelDescription?: string;
  shift?: string;
  payType?: string;
  complianceEarnedPoints?: number | null;
  complianceBalancePoints?: number | null;
  salary?: number | null;
  currency?: string;
  dateOfTermination?: string | null;
  dateOfDemotion?: string | null;
  dateOfTransfer?: string | null;
  dateOfSalaryChanged?: string | null;
  dateOfPayTypeChanged?: string | null;
  dateOfTitleChange?: string | null;
  dateOfCurrencyChange?: string | null;
  workPermitNo?: string;
  workPermitValidDate?: string | null;
  workPermitExpireDate?: string | null;
  passportNo?: string;
  passportExpireDate?: string | null;
  labourRegistrationNo?: string;
  taxStatus?: string;
  taxNo?: string;
  ssbStatus?: string;
  sscbNo?: string;
  probationMonth?: number | null;
  aceInternalPhoneNo?: string;
  permanentPhoneNo?: string;
  presentPhoneNo?: string;
  emergencyMobileNo?: string;
  relationWithEmergencyMobile?: string;
  payByBacklog?: string;
  fingerPrint?: string;
  productProject?: string;
  mobileAttendance?: string;
  dateOfIncrement?: string | null;
  dateOfAppointment?: string | null;
  dateOfConfirmation?: string | null;
  dateOfPromotion?: string | null;
  nationality?: string;
  staffType?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
};

type InfoSectionProps = {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
};

type InfoRowProps = {
  label: string;
  value: React.ReactNode;
};

const EmployeeDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const userIdNumber = Number(id);

  const currentUser = useSelector((state: RootState) => state.auth.user);
  const userPermissions = currentUser?.permissions || [];
  const { canUpdate } = useEmployeePermissions(userPermissions);

  const {
    data: employee,
    isLoading,
    error,
    refetch,
  } = useGetEmployeeDetailByUserIdQuery(userIdNumber, {
    skip: !userIdNumber,
    refetchOnMountOrArgChange: true,
  });

  useEffect(() => {
    if (employee) {
      console.log('Employee detail data:', employee);
    }
    if (error) {
      console.error('Error fetching employee:', error);
    }
  }, [employee, error]);

  const detail = (employee ?? {}) as EmployeeDetailResponse;

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return '-';
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatCurrency = (amount: number | null | undefined, currency = 'USD') => {
    if (amount === null || amount === undefined) return '-';
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(amount);
    } catch {
      return amount.toLocaleString('en-US');
    }
  };

  const renderValue = (value: React.ReactNode) => value || <span className="text-gray-400 italic">Not provided</span>;

  const InfoSection = ({ title, icon: Icon, children }: InfoSectionProps) => (
    <div className="mb-5 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all duration-200 hover:shadow-md">
      <div className="flex items-center gap-3 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white px-5 py-3.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#044f76]/10">
          <Icon className="h-4 w-4 text-[#044f76]" />
        </div>
        <h2 className="text-base font-semibold text-gray-800">{title}</h2>
      </div>
      <div className="p-5">
        <dl className="grid grid-cols-1 gap-x-5 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
          {children}
        </dl>
      </div>
    </div>
  );

  const InfoRow = ({ label, value }: InfoRowProps) => (
    <div className="group rounded-lg p-2 transition-colors hover:bg-gray-50">
      <dt className="text-xs font-medium uppercase tracking-wider text-gray-400">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-gray-900">{renderValue(value)}</dd>
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-2 border-[#044f76] border-t-transparent"></div>
          <p className="text-gray-500">Loading employee record...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-4">
        <div className="rounded-xl border border-red-200 bg-red-50 px-6 py-5 text-red-700">
          <p className="font-semibold">Unable to Load Employee Record</p>
          <p className="mt-1 text-sm">Please verify your connection and try again.</p>
          <button
            onClick={() => refetch()}
            className="mt-3 rounded-lg bg-red-100 px-4 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-200"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!detail.userId && !detail.staffName) {
    return (
      <div className="mx-auto max-w-7xl px-4">
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-6 py-5 text-amber-700">
          <p className="font-semibold">Record Not Found</p>
          <p className="mt-1 text-sm">The requested employee record does not exist or has been removed.</p>
          <button
            onClick={() => navigate('/employees')}
            className="mt-3 rounded-lg bg-amber-100 px-4 py-2 text-sm font-medium text-amber-700 transition-colors hover:bg-amber-200"
          >
            Return to Employee Directory
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/employees')}
              className="rounded-xl p-2.5 transition-all hover:bg-gray-100 active:scale-95"
              aria-label="Return to Employee Directory"
            >
              <ArrowLeft className="h-5 w-5 text-gray-500" />
            </button>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#044f76] shadow-md">
                <IdCard className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Employee Profile</h1>
                <div className="mt-0.5 flex items-center gap-2 text-sm">
                  <span className="font-medium text-gray-700">{detail.staffName || 'Unknown'}</span>
                  <span className="text-gray-300">•</span>
                  <span className="text-gray-500">{detail.staffNo || 'N/A'}</span>
                  {detail.position && (
                    <>
                      <span className="text-gray-300">•</span>
                      <span className="text-gray-500">{detail.position}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
          {canUpdate && (
            <button
              onClick={() => navigate(`/employee/edit/${detail.userId ?? id}`)}
              className="flex items-center gap-2 rounded-xl bg-[#044f76] px-5 py-2.5 font-medium text-white shadow-md transition-all hover:bg-[#033d5a] hover:shadow-lg active:scale-95"
            >
              <Edit2 className="h-4 w-4" />
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* Sections */}
      <InfoSection title="Personal Information" icon={User}>
        <InfoRow label="Staff Number" value={detail.staffNo} />
        <InfoRow label="Full Name" value={detail.staffName} />
        <InfoRow label="Other Name" value={detail.otherName} />
        <InfoRow label="Gender" value={detail.gender} />
        <InfoRow label="Date of Birth" value={formatDate(detail.dateOfBirth)} />
        <InfoRow label="Place of Birth" value={detail.birthPlace} />
        <InfoRow label="Nationality" value={detail.nationality} />
        <InfoRow label="Race / Ethnicity" value={detail.race} />
        <InfoRow label="Religion" value={detail.religion} />
        <InfoRow label="Marital Status" value={detail.maritalStatus} />
        <InfoRow label="NRC Number" value={detail.staffNrcNo} />
      </InfoSection>

      <InfoSection title="Contact Details" icon={Phone}>
        <InfoRow label="Email Address" value={detail.emailAddress} />
        <InfoRow label="Primary Phone" value={detail.phoneNo} />
        <InfoRow label="Present Phone" value={detail.presentPhoneNo} />
        <InfoRow label="Permanent Phone" value={detail.permanentPhoneNo} />
        <InfoRow label="Internal Extension" value={detail.aceInternalPhoneNo} />
        <InfoRow label="Emergency Contact" value={detail.emergencyMobileNo} />
        <InfoRow label="Emergency Contact Relation" value={detail.relationWithEmergencyMobile} />
        <InfoRow label="Current Address" value={detail.contactAddress} />
        <InfoRow label="Permanent Address" value={detail.permanentAddress} />
      </InfoSection>

      <InfoSection title="Employment Details" icon={Briefcase}>
        <InfoRow label="Department" value={detail.department} />
        <InfoRow label="Parent Department" value={detail.parentDepartment} />
        <InfoRow label="Position / Title" value={detail.position} />
        <InfoRow label="Level Classification" value={detail.levelDescription} />
        <InfoRow label="Employment Type" value={detail.staffType} />
        <InfoRow label="Work Shift" value={detail.shift} />
        <InfoRow label="Product / Project" value={detail.productProject} />
        <InfoRow label="Cost Allocation" value={detail.costAllocate} />
        <InfoRow label="Date of Appointment" value={formatDate(detail.dateOfAppointment)} />
        <InfoRow label="Date of Confirmation" value={formatDate(detail.dateOfConfirmation)} />
        <InfoRow label="Probation Period (Months)" value={detail.probationMonth} />
        <InfoRow label="Labour Registration No." value={detail.labourRegistrationNo} />
        <InfoRow label="SSCB Number" value={detail.sscbNo} />
        <InfoRow label="SSB Status" value={detail.ssbStatus} />
        <InfoRow label="Biometric Registered" value={detail.fingerPrint} />
        <InfoRow label="Mobile Attendance" value={detail.mobileAttendance} />
      </InfoSection>

      <InfoSection title="Compensation & Benefits" icon={DollarSign}>
        <InfoRow label="Monthly Salary" value={formatCurrency(detail.salary, detail.currency || 'USD')} />
        <InfoRow label="Currency" value={detail.currency} />
        <InfoRow label="Pay Type" value={detail.payType} />
        <InfoRow label="Backlog Payment" value={detail.payByBacklog} />
        <InfoRow label="Tax Number" value={detail.taxNo} />
        <InfoRow label="Tax Status" value={detail.taxStatus} />
        <InfoRow label="Compliance Earned Points" value={detail.complianceEarnedPoints} />
        <InfoRow label="Compliance Balance Points" value={detail.complianceBalancePoints} />
      </InfoSection>

      <InfoSection title="Family Information" icon={Heart}>
        <InfoRow label="Father's Full Name" value={detail.fatherName} />
        <InfoRow label="Father's NRC Number" value={detail.fatherNrcNo} />
        <InfoRow label="Father's Occupation" value={detail.fatherOccupation} />
        <InfoRow label="Spouse's Full Name" value={detail.spouseName} />
        <InfoRow label="Spouse's NRC Number" value={detail.spouseNrcNo} />
        <InfoRow label="Spouse's Occupation" value={detail.spouseOccupation} />
      </InfoSection>

      <InfoSection title="Passport & Work Permit" icon={Globe}>
        <InfoRow label="Passport Number" value={detail.passportNo} />
        <InfoRow label="Passport Expiry Date" value={formatDate(detail.passportExpireDate)} />
        <InfoRow label="Work Permit Number" value={detail.workPermitNo} />
        <InfoRow label="Work Permit Valid From" value={formatDate(detail.workPermitValidDate)} />
        <InfoRow label="Work Permit Expiry Date" value={formatDate(detail.workPermitExpireDate)} />
      </InfoSection>

      <InfoSection title="Career Progression Timeline" icon={Award}>
        <InfoRow label="Date of Promotion" value={formatDate(detail.dateOfPromotion)} />
        <InfoRow label="Date of Demotion" value={formatDate(detail.dateOfDemotion)} />
        <InfoRow label="Date of Transfer" value={formatDate(detail.dateOfTransfer)} />
        <InfoRow label="Date of Title Change" value={formatDate(detail.dateOfTitleChange)} />
        <InfoRow label="Date of Salary Change" value={formatDate(detail.dateOfSalaryChanged)} />
        <InfoRow label="Date of Increment" value={formatDate(detail.dateOfIncrement)} />
        <InfoRow label="Date of Pay Type Change" value={formatDate(detail.dateOfPayTypeChanged)} />
        <InfoRow label="Date of Currency Change" value={formatDate(detail.dateOfCurrencyChange)} />
        <InfoRow label="Date of Termination" value={formatDate(detail.dateOfTermination)} />
      </InfoSection>

      <InfoSection title="System Metadata" icon={Wrench}>
        <InfoRow label="Record ID" value={detail.id} />
        <InfoRow label="User Account ID" value={detail.userId} />
        <InfoRow label="Record Created" value={formatDate(detail.createdAt)} />
        <InfoRow label="Last Updated" value={formatDate(detail.updatedAt)} />
      </InfoSection>

      <InfoSection title="Quick Reference" icon={BookOpen}>
        <InfoRow label="Full Name" value={detail.staffName} />
        <InfoRow label="Email Address" value={detail.emailAddress} />
        <InfoRow label="Primary Phone" value={detail.phoneNo} />
        <InfoRow label="Department" value={detail.department} />
        <InfoRow label="Position" value={detail.position} />
        <InfoRow label="Employment Type" value={detail.staffType} />
      </InfoSection>

      {/* Footer Action */}
      <div className="mt-8 flex justify-center gap-3 border-t border-gray-200 pt-6">
        <button
          onClick={() => navigate('/employees')}
          className="rounded-xl border border-gray-300 px-6 py-2.5 font-medium text-gray-700 transition-all hover:bg-gray-50 active:scale-95"
        >
          Return to Directory
        </button>
        {canUpdate && (
          <button
            onClick={() => navigate(`/employee/edit/${detail.userId ?? id}`)}
            className="rounded-xl bg-[#044f76] px-6 py-2.5 font-medium text-white shadow-md transition-all hover:bg-[#033d5a] hover:shadow-lg active:scale-95"
          >
            Edit Profile
          </button>
        )}
      </div>
    </div>
  );
};

export default EmployeeDetail;
