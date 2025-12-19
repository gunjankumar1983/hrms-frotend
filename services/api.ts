import { Employee, User, Role, AttendanceLog, Payslip } from '../types';

const BASE_URL = 'http://localhost:8080';

// --- HELPER: JWT DECODER ---
const parseJwt = (token: string) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(window.atob(base64).split('').map((c) => 
      '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
    ).join(''));
    return JSON.parse(jsonPayload);
  } catch (e) { return {}; }
};

// --- HELPER: HEADERS ---
const getHeaders = (isMultipart = false) => {
  const token = localStorage.getItem('auth_token');
  const tenantId = localStorage.getItem('tenant_id') || 'ACME';
  const headers: HeadersInit = { 'X-Tenant-ID': tenantId };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (!isMultipart) headers['Content-Type'] = 'application/json';
  return headers;
};

// --- GENERIC FETCH WRAPPER ---
const fetchAPI = async (endpoint: string, options: RequestInit = {}) => {
  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers: { ...getHeaders(), ...options.headers },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Error ${response.status}`);
    }

    const result = await response.json();
    // SUCCESS: Automatically extract .data from Spring Boot ApiResponse wrapper
    return result && result.data !== undefined ? result.data : result;
  } catch (error: any) {
    if (error.message.includes('Failed to fetch')) {
      throw new Error('Backend Server is offline (localhost:8080)');
    }
    throw error;
  }
};

// --- AUTH ---
export const login = async (username: string, password: string, tenantId: string): Promise<User> => {
  localStorage.setItem('tenant_id', tenantId);
  const data = await fetchAPI('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  const token = data.accessToken || data.token || data.jwt;
  if (!token) throw new Error("No token received.");
  localStorage.setItem('auth_token', token);
  
  const decoded = parseJwt(token);
  const rawRoles = data.roles || decoded.roles || decoded.authorities || [];
  return {
    username: data.username || decoded.sub || username,
    email: data.email || decoded.email || '',
    roles: Array.isArray(rawRoles) ? rawRoles : [rawRoles],
    employeeId: data.employeeId || decoded.employeeId,
    tenantId,
    token,
  };
};

export const register = async (userData: any, tenantId: string) => {
  localStorage.setItem('tenant_id', tenantId);
  await fetchAPI('/auth/users', { method: 'POST', body: JSON.stringify(userData) });
  return login(userData.username, userData.password, tenantId);
};

export const getEmployees = () => fetchAPI('/employee/search');
export const getEmployeeById = (id: number) => fetchAPI(`/employee/${id}`);
export const createEmployee = (data: Employee) => fetchAPI('/employee', { method: 'POST', body: JSON.stringify(data) });


export const punchAttendance = (type: 'IN' | 'OUT') => 
  fetchAPI(type === 'IN' ? '/attendance/punch-in' : '/attendance/punch-out', { 
    method: 'POST', 
    body: JSON.stringify({}) 
  });

export const getAttendanceLogs = async (employeeId: number) => {
  const month = new Date().toLocaleString('default', { month: 'long' }).toUpperCase();
  const year = new Date().getFullYear();
  return fetchAPI(`/attendance/${employeeId}/month/combined?month=${month}&year=${year}`);
};

export const getAttendanceStats = async (employeeId: number) => {
  const data = await getAttendanceLogs(employeeId);
  
  const daysArray = data?.days || data;
  if (Array.isArray(daysArray)) {
    return daysArray.map((item: any) => ({
      date: item.date ? new Date(item.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' }) : 'N/A',
      hours: item.workedMinutes ? Number((item.workedMinutes / 60).toFixed(1)) : 0
    }));
  }
  return [];
};


export const getMyDailyAttendance = (date?: string) => {
  const query = date ? `?date=${date}` : '';
  return fetchAPI(`/attendance/me/daily${query}`);
};


export const getPayslip = (empId: number, m: number, y: number) => 
  fetchAPI(`/payroll/payslip/${empId}/${m}/${y}`).catch(() => 
    fetchAPI(`/payroll/me/payslip?month=${m}&year=${y}`));