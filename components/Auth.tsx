import React, { useState } from 'react';
import { login, register } from '../services/api';
import { User, Role } from '../types';
import { Loader2, ShieldCheck, User as UserIcon } from 'lucide-react';

interface AuthProps {
  onLogin: (user: User) => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Login State
  const [loginData, setLoginData] = useState({ username: '', password: '', tenantId: 'AIRTEL' });
  
  // Register State
  const [regData, setRegData] = useState({ 
    username: '', 
    email: '', 
    password: '', 
    role: Role.ADMIN as Role,
    employeeId: '',
    tenantId: 'AIRTEL'
  });

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const user = await login(loginData.username, loginData.password, loginData.tenantId);
      onLogin(user);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    // Basic Client Validation
    if (regData.role === Role.EMPLOYEE && !regData.employeeId) {
        setError("Employee ID is required for Employee accounts.");
        setLoading(false);
        return;
    }

    try {
      const user = await register({
        username: regData.username,
        email: regData.email,
        password: regData.password,
        roles: [regData.role],
        employeeId: regData.role === Role.EMPLOYEE ? Number(regData.employeeId) : null,
        // The backend expects specific JSON structure, ensuring we match it:
        // { "username": "...", "password": "...", "email": "...", "roles": ["..."], "employeeId": ... }
      }, regData.tenantId);
      
      onLogin(user);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Registration failed. Check if username exists or Employee ID is valid.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 p-8 text-center">
          <h1 className="text-3xl font-bold text-white tracking-wider">HRMS</h1>
          <p className="text-slate-400 mt-2 text-sm">Enterprise Resource Management</p>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200">
          <button 
            className={`flex-1 py-4 text-sm font-medium transition-colors ${isLogin ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
            onClick={() => { setIsLogin(true); setError(''); }}
          >
            Login
          </button>
          <button 
            className={`flex-1 py-4 text-sm font-medium transition-colors ${!isLogin ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
            onClick={() => { setIsLogin(false); setError(''); }}
          >
            Create Account
          </button>
        </div>

        <div className="p-8">
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-100">
              {error}
            </div>
          )}

          {isLogin ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Tenant ID (Organization)</label>
                <input required type="text" value={loginData.tenantId} onChange={e => setLoginData({...loginData, tenantId: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" placeholder="ACME" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Username</label>
                <input required type="text" value={loginData.username} onChange={e => setLoginData({...loginData, username: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Password</label>
                <input required type="password" value={loginData.password} onChange={e => setLoginData({...loginData, password: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
              </div>
              <button disabled={loading} type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors flex justify-center items-center">
                {loading ? <Loader2 className="animate-spin" /> : 'Sign In'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              {/* Role Selection */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div 
                  className={`border rounded-lg p-3 cursor-pointer flex flex-col items-center justify-center transition ${regData.role === Role.ADMIN ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-500 hover:border-slate-300'}`}
                  onClick={() => setRegData({...regData, role: Role.ADMIN})}
                >
                  <ShieldCheck className="h-6 w-6 mb-1" />
                  <span className="text-xs font-bold">Admin</span>
                </div>
                <div 
                  className={`border rounded-lg p-3 cursor-pointer flex flex-col items-center justify-center transition ${regData.role === Role.EMPLOYEE ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-500 hover:border-slate-300'}`}
                  onClick={() => setRegData({...regData, role: Role.EMPLOYEE})}
                >
                  <UserIcon className="h-6 w-6 mb-1" />
                  <span className="text-xs font-bold">Employee</span>
                </div>
              </div>

               <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Tenant ID</label>
                <input required type="text" value={regData.tenantId} onChange={e => setRegData({...regData, tenantId: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
              </div>

              {regData.role === Role.EMPLOYEE && (
                <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg">
                   <label className="block text-xs font-semibold text-yellow-800 uppercase mb-1">Employee ID</label>
                   <input 
                    required 
                    type="number" 
                    value={regData.employeeId} 
                    onChange={e => setRegData({...regData, employeeId: e.target.value})} 
                    className="w-full px-4 py-2 border border-yellow-300 rounded-lg focus:ring-2 focus:ring-yellow-500 outline-none bg-white" 
                    placeholder="e.g. 101"
                   />
                   <p className="text-xs text-yellow-600 mt-1">You must have an existing employee profile (created by Admin) to register.</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Username</label>
                    <input required type="text" value={regData.username} onChange={e => setRegData({...regData, username: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                </div>
                 <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Email</label>
                    <input required type="email" value={regData.email} onChange={e => setRegData({...regData, email: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Password</label>
                <input required type="password" value={regData.password} onChange={e => setRegData({...regData, password: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
              </div>
              <button disabled={loading} type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors flex justify-center items-center">
                {loading ? <Loader2 className="animate-spin" /> : 'Create Account'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Auth;