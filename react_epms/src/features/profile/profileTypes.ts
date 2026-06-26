export interface MyInfoResponse {
  id: number;
  staffNo: string;
  email: string;
  staffName: string;
  nrcNo: string | null;
  gender: string | null;
  dateOfBirth: string | null;
  contactAddress: string | null;
  permanentAddress: string | null;
  maritalStatus: string | null;
  nationality: string | null;
  phoneNo: string | null;
  staffType: string | null;
  dateOfAppointment: string | null;
  dateOfConfirmation: string | null;
  dateOfPromotion: string | null;
  profileImageUrl: string | null;
  isActive: boolean;
  lastLogin: string | null;
  roleName: string | null;
  positionName: string | null;
  departmentName: string | null;
  otherName: string | null;
  race: string | null;
  religion: string | null;
  birthPlace: string | null;
  spouseName: string | null;
  fatherName: string | null;
  emergencyMobileNo: string | null;
  relationWithEmergencyMobile: string | null;
  shift: string | null;
  payType: string | null;
  complianceEarnedPoints: number | null;
  complianceBalancePoints: number | null;

  // ===== NEW FIELDS (matching backend) =====
  fatherNrcNo: string | null;
  fatherOccupation: string | null;
  spouseNrcNo: string | null;
  spouseOccupation: string | null;
  presentPhoneNo: string | null;
  permanentPhoneNo: string | null;
  salary: number | null; // display only (not editable)
  currency: string | null; // display only
}

export interface ProfileEditRequest {
  gender?: string | null;
  maritalStatus?: string | null;
  race?: string | null;
  religion?: string | null;
  mobileNo?: string | null;
  email?: string | null;
  address?: string | null;
  emergencyContactName?: string | null;
  emergencyContactMobile?: string | null;
  relationWithEmergencyMobile?: string | null;
}