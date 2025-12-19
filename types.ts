export enum Role {
  ADMIN = 'ADMIN',
  EMPLOYEE = 'EMPLOYEE'
}

export interface User {
  username: string;
  email: string;
  roles: Role[];
  employeeId?: number; // Optional, only for employees
  tenantId: string;
  token?: string; // JWT Token
}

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

export interface AttendanceLog {
  id: number;
  employeeId: number;
  punchTime: string;
  punchType: 'IN' | 'OUT';
  date: string;
}

export interface LeaveRequest {
  id: number;
  employeeId: number;
  leaveTypeId: number;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export interface PayrollComponent {
  code: string;
  name: string;
  type: 'EARNING' | 'DEDUCTION';
  fixedAmount?: number;
  percentage?: number;
}

export interface Payslip {
  month: string;
  year: number;
  employeeId: number;
  totalEarnings: number;
  totalDeductions: number;
  netPay: number;
  components: { name: string; amount: number; type: string }[];
}