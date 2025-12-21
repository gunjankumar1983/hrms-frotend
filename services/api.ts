import { Employee, User, Role, AttendanceLog } from '../types';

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
  } catch (e) { 
    console.error("JWT Parse Error:", e);
    return {}; 
  }
};

// --- HELPER: HEADERS ---
const getHeaders = (isMultipart = false) => {
  const token = localStorage.getItem('auth_token');
  const tenantId = localStorage.getItem('tenant_id') || 'DEFAULT';
  const headers: HeadersInit = { 'X-Tenant-ID': tenantId };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  if (!isMultipart) {
    headers['Content-Type'] = 'application/json';
  }
  
  return headers;
};

/**
 * GENERIC FETCH WRAPPER
 */
export const fetchAPI = async (endpoint: string, options: RequestInit = {}) => {
  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers: { ...getHeaders(), ...options.headers },
    });

    if (response.status === 401) {
      localStorage.removeItem('auth_token');
      window.location.reload(); 
      throw new Error('Session expired. Please login again.');
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Server Error: ${response.status}`);
    }

    const result = await response.json();
    return result && result.data !== undefined ? result.data : result;
  } catch (error: any) {
    if (error.message.includes('Failed to fetch')) {
      throw new Error('Backend Server is offline (localhost:8080)');
    }
    throw error;
  }
};

// --- AUTH MODULE ---
export const login = async (username: string, password: string, tenantId: string): Promise<User> => {
  localStorage.setItem('tenant_id', tenantId);
  
  const data = await fetchAPI('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });

  const token = data.accessToken || data.token || data.jwt;
  if (!token) throw new Error("No token received from server.");
  
  localStorage.setItem('auth_token', token);
  const decoded = parseJwt(token);

  let rawRoles = data.roles || decoded.roles || decoded.authorities || [];
  const processedRoles = Array.isArray(rawRoles) 
    ? rawRoles.map((r: any) => typeof r === 'string' ? r : (r.authority || r.name || r.role))
    : [rawRoles];
  
  return {
    username: data.username || decoded.sub || username,
    email: data.email || decoded.email || '',
    roles: processedRoles,
    employeeId: data.employeeId || decoded.employeeId,
    tenantId,
    token,
  };
};

export const register = async (userData: any, tenantId: string) => {
  localStorage.setItem('tenant_id', tenantId);

  const cleanRoles = Array.isArray(userData.roles) 
    ? userData.roles.map((r: string) => r.replace('ROLE_', '').toUpperCase()) 
    : [userData.role?.replace('ROLE_', '').toUpperCase() || 'EMPLOYEE'];

  const formattedData = {
    ...userData,
    roles: cleanRoles
  };

  await fetchAPI('/auth/users', { 
    method: 'POST', 
    body: JSON.stringify(formattedData) 
  });
  
  return login(userData.username, userData.password, tenantId);
};

// --- EMPLOYEE MODULE ---
export const getEmployees = (department?: string, role?: string, keyword?: string) => {
  const params = new URLSearchParams();
  if (department) params.append('department', department);
  if (role) params.append('role', role); 
  if (keyword) params.append('keyword', keyword);
  
  const queryString = params.toString();
  return fetchAPI(`/employee/search${queryString ? `?${queryString}` : ''}`);
};

export const getEmployeeById = (id: number) => fetchAPI(`/employee/${id}`);

export const createEmployee = async (data: Employee): Promise<Employee> => {
  return await fetchAPI('/employee', { 
    method: 'POST', 
    body: JSON.stringify(data) 
  });
};

export const deleteEmployee = (id: number) => 
  fetchAPI(`/employee/${id}`, { method: 'DELETE' });

// --- ATTENDANCE MODULE ---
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
  // Ensure we are working with an array even if the response is unexpected
  const daysArray = Array.isArray(data) ? data : (data?.days || []);
  
  return daysArray.map((item: any) => {
    let dateLabel = 'N/A';
    if (item.date) {
      const d = new Date(item.date);
      dateLabel = !isNaN(d.getTime()) 
        ? d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }) 
        : item.date;
    }
    
    return {
      date: dateLabel,
      hours: item.workedMinutes ? Number((item.workedMinutes / 60).toFixed(1)) : 0
    };
  });
};

export const getMyDailyAttendance = (date?: string) => {
  const query = date ? `?date=${date}` : '';
  return fetchAPI(`/attendance/me/daily${query}`);
};