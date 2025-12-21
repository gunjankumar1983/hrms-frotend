// --- ENUMS ---
export enum Role {
  ADMIN = 'ROLE_ADMIN',
  EMPLOYEE = 'ROLE_EMPLOYEE'
}

// --- AUTH & USER MODULE ---
export interface User {
  username: string;
  email: string;
  roles: string[]; 
  employeeId?: number;
  tenantId: string;
  token?: string;
}

// --- EMPLOYEE MODULE ---
export interface JobDetails {
  department: string;
  designation: string;
  jobTitle: string;
  employmentType: string;
  dateOfJoining: string;
  workLocation: string;
}

export interface ContactDetails {
  officialEmail: string;
  personalEmail: string;
  phoneNumber: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
}

export interface Employee {
  id?: number;
  employeeCode: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  managerId: number | null;
  jobDetails: JobDetails;
  contact: ContactDetails;
}

// --- ATTENDANCE MODULE ---
export interface AttendanceStats {
  date: string;
  hours: number;
}

export interface AttendanceResponse {
  punchIn: string | null;
  punchOut: string | null;
  status?: string;
  workedMinutes?: number;
}

export interface AttendanceLog {
  date: string;
  status: string;
  workedMinutes: number;
  punchIn?: string;
  punchOut?: string;
}

// --- LEAVE MODULE (Updated for Apply & Approve) ---
export interface LeaveType {
  id: number;
  name: string;
  description?: string;
}

export interface LeaveRequest {
  id?: number;
  employeeId: number;
  leaveTypeId: number;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  managerId?: number;
  remarks?: string;
}

// --- PAYROLL MODULE ---
export interface SalaryComponent {
  id?: number;
  code: string;
  name: string;
  type: 'EARNING' | 'DEDUCTION';
  fixedAmount?: number;
  percentage?: number;
}

export interface SalaryStructure {
  id?: number;
  name: string;
  components: SalaryComponent[];
}

export interface Payslip {
  employeeId: number;
  month: number;
  year: number;
  grossSalary: number;
  pf: number;
  esi: number;
  tds: number;
  pt: number;
  netSalary: number;
  generatedAt: string;
  status?: string;
}