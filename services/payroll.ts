import { fetchAPI } from './api';

/**
 * PAYROLL SERVICE
 * Handles Components, Structures, Assignments, and Payslip Generation
 */

export const payrollService = {
  // 1. Create a Salary Component (Basic, HRA, etc.)
  createComponent: (data: { 
    code: string; 
    name: string; 
    type: 'EARNING' | 'DEDUCTION'; 
    fixedAmount?: number; 
    percentage?: number; 
  }) => {
    return fetchAPI('/payroll/component', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // 2. Create a Salary Structure
  createStructure: (name: string, componentIds: number[]) => {
    return fetchAPI('/payroll/structure', {
      method: 'POST',
      body: JSON.stringify({ name, componentIds }),
    });
  },

  // 3. Assign Structure to Employee
  assignStructure: (empId: number, structureId: number) => {
    return fetchAPI(`/payroll/assign?empId=${empId}&structureId=${structureId}`, {
      method: 'POST'
    });
  },

  // 4. Run Payroll (Admin)
  runPayroll: (empId: number, month: number, year: number) => {
    return fetchAPI(`/payroll/run?empId=${empId}&month=${month}&year=${year}`, {
      method: 'POST'
    });
  },

  // 5. Get My Payslip (Employee)
  getMyPayslip: (month: number, year: number) => {
    return fetchAPI(`/payroll/me/payslip?month=${month}&year=${year}`);
  },

  // 6. Get Any Employee Payslip (Admin)
  getEmployeePayslip: (empId: number, month: number, year: number) => {
    return fetchAPI(`/payroll/${empId}/payslip?month=${month}&year=${year}`);
  }
};