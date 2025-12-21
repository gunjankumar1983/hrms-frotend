import React, { useEffect, useState } from 'react';
import { User, Employee } from '../types';
import { getEmployeeById } from '../services/api';
import { payrollService } from '../services/payroll';
import { generatePayslipPDF } from '../utils/payrollDownload';
import { 
  UserCircle, Mail, Briefcase, ShieldCheck, AlertCircle, 
  Download, FileText, Calendar, Loader2, Phone, Camera, Plus, IndianRupee
} from 'lucide-react';

interface ProfileProps {
  user: User;
}

const Profile: React.FC<ProfileProps> = ({ user }) => {
  const [employeeData, setEmployeeData] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    const fetchMyData = async () => {
      if (!user.employeeId) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const data = await getEmployeeById(Number(user.employeeId));
        setEmployeeData(data);
      } catch (err) {
        console.error("Error fetching profile", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMyData();
  }, [user.employeeId]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPhoto(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleDownloadPayslip = async () => {
    setDownloading(true);
    try {
      // Hits: localhost:8080/payroll/me/payslip?month=X&year=Y
      const data = await payrollService.getMyPayslip(selectedMonth, selectedYear);
      const fullName = employeeData ? `${employeeData.firstName} ${employeeData.lastName}` : user.username;
      generatePayslipPDF(data, fullName);
    } catch (error: any) {
      alert("Payslip not found for this period. Check if Admin has processed it.");
    } finally {
      setDownloading(false);
    }
  };

  if (loading) return <div className="p-20 text-center"><Loader2 className="animate-spin mx-auto text-blue-600" size={48} /></div>;

  // Handle case where Admin or User is not linked to an Employee ID
  if (!employeeData) {
    return (
      <div className="max-w-2xl mx-auto mt-10 p-10 bg-white border border-slate-200 rounded-[32px] text-center shadow-sm">
        <div className="bg-amber-50 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 text-amber-500">
          <AlertCircle size={32} />
        </div>
        <h3 className="text-xl font-bold text-slate-900">Account Not Linked</h3>
        <p className="text-slate-500 mt-2 text-sm leading-relaxed">
          Your system account is active, but it hasn't been linked to an employee record. 
          Please contact HR to map your Employee ID: <span className="font-bold text-blue-600">{user.employeeId || 'None'}</span>
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 animate-in fade-in duration-500">
      {/* Centered Profile Header */}
      <div className="bg-white rounded-[40px] shadow-sm border border-slate-200 overflow-hidden">
        <div className="h-44 bg-gradient-to-br from-blue-600 via-indigo-600 to-blue-700" />
        <div className="relative -mt-20 flex flex-col items-center pb-10 px-8">
          <div className="relative group">
            <div className="h-40 w-40 rounded-[40px] bg-white p-1.5 shadow-2xl overflow-hidden border-4 border-white transition-transform duration-500 hover:scale-105">
              {photo ? (
                <img src={photo} className="h-full w-full object-cover rounded-[34px]" alt="Profile" />
              ) : (
                <div className="h-full w-full rounded-[34px] bg-slate-50 flex items-center justify-center text-blue-600">
                  <UserCircle size={80} strokeWidth={1.5} />
                </div>
              )}
            </div>
            <label className="absolute bottom-3 right-3 p-2.5 bg-blue-600 text-white rounded-2xl cursor-pointer shadow-xl hover:bg-blue-700 transition-all opacity-0 group-hover:opacity-100">
              <Plus size={20} />
              <input type="file" className="hidden" onChange={handlePhotoUpload} accept="image/*" />
            </label>
          </div>
          
          <div className="mt-6 text-center">
            <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-tight">
              {employeeData.firstName} {employeeData.lastName}
            </h1>
            <div className="flex items-center justify-center gap-2 mt-2">
              <div className="px-3 py-1 bg-green-50 text-green-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-green-100 flex items-center gap-1">
                <ShieldCheck size={12} />
                {user.roles[0].replace('ROLE_', '')}
              </div>
              <span className="text-slate-300">|</span>
              <span className="text-slate-400 font-bold text-xs uppercase tracking-widest">{employeeData.employeeCode}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12 w-full max-w-2xl border-t border-slate-100 pt-10">
            <div className="flex items-center gap-5 p-4 rounded-3xl hover:bg-slate-50 transition-colors">
              <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl"><Briefcase size={22} /></div>
              <div className="text-left">
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-0.5">Role & Team</p>
                <p className="text-sm font-bold text-slate-800">{employeeData.jobDetails?.jobTitle || 'N/A'}</p>
                <p className="text-xs text-slate-500 font-medium">{employeeData.jobDetails?.department}</p>
              </div>
            </div>
            <div className="flex items-center gap-5 p-4 rounded-3xl hover:bg-slate-50 transition-colors">
              <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl"><Mail size={22} /></div>
              <div className="text-left">
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-0.5">Contact</p>
                <p className="text-sm font-bold text-slate-800">{user.email}</p>
                <p className="text-xs text-slate-500 font-medium">{employeeData.contact?.phoneNumber}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Payslip & Salary View Section */}
      <div className="bg-white rounded-[32px] shadow-sm border border-slate-200 p-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl"><IndianRupee size={24} /></div>
            <div>
              <h2 className="text-xl font-black text-slate-900">Salary & Payslips</h2>
              <p className="text-xs text-slate-500 font-medium">Download records or view assigned structure</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 bg-slate-50 p-5 rounded-3xl border border-slate-100">
          <Calendar size={18} className="text-slate-400" />
          <select 
            value={selectedMonth} 
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="bg-transparent border-none text-sm font-black focus:ring-0 cursor-pointer text-slate-700"
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>{new Date(0, i).toLocaleString('default', { month: 'long' })}</option>
            ))}
          </select>
          
          <div className="h-6 w-px bg-slate-200 mx-1" />

          <select 
            value={selectedYear} 
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="bg-transparent border-none text-sm font-black focus:ring-0 cursor-pointer text-slate-700"
          >
            <option value={2024}>2024</option>
            <option value={2025}>2025</option>
            <option value={2026}>2026</option>
          </select>

          <button
            onClick={handleDownloadPayslip}
            disabled={downloading}
            className="ml-auto flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-2xl font-black shadow-lg shadow-blue-100 transition-all active:scale-95 disabled:opacity-50"
          >
            {downloading ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
            Download Slip
          </button>
        </div>
        
        <p className="mt-6 text-[11px] text-slate-400 font-medium flex items-center gap-2">
          <FileText size={14} /> Official payslips reflect the structure (BASIC, HRA, DA, PF, PT) assigned by the Admin.
        </p>
      </div>
    </div>
  );
};

export default Profile;