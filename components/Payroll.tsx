import React, { useState } from 'react';
import { payrollService } from '../services/payroll';
import { generatePayslipPDF } from '../utils/payrollDownload';
import Profile from './Profile'; 
import { 
  Search, Link, Play, Settings, Loader2, 
  CheckCircle, AlertTriangle, Calendar, Layers 
} from 'lucide-react';

interface PayrollProps {
  user: any;
}

const Payroll: React.FC<PayrollProps> = ({ user }) => {
  const [searchId, setSearchId] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  // Dynamically select month and year for Admin processing
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  // Determine if the logged-in user has Admin privileges
  const isAdmin = user.roles.some((role: string) => 
    role === 'ROLE_ADMIN' || role === 'ADMIN'
  );

  // 1. Assign Salary Structure (ID: 1 - Standard Structure) to the targeted Employee ID
  const handleAssignStructure = async () => {
    if (!searchId) return alert("Please enter an Employee ID");
    setLoading(true);
    try {
      // Matches: localhost:8080/payroll/assign?empId=X&structureId=1
      // As per your requirement, we use Structure ID 1 which contains components 1,2,3,4,5
      await payrollService.assignStructure(Number(searchId), 2); 
      setStatusMsg({ type: 'success', text: `Standard Structure successfully assigned to Employee ${searchId}` });
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || "Failed to assign structure." });
    } finally {
      setLoading(false);
    }
  };

  // 2. Run Payroll calculation and download PDF for any Employee ID
  const handleRunAndDownload = async () => {
    if (!searchId) return alert("Please enter an Employee ID");
    setLoading(true);
    try {
      // Endpoint: localhost:8080/payroll/run?empId=X&month=M&year=Y
      const payslipData = await payrollService.runPayroll(Number(searchId), selectedMonth, selectedYear);
      
      // Generate professional PDF using utility
      generatePayslipPDF(payslipData, `Employee_ID_${searchId}`);
      
      setStatusMsg({ type: 'success', text: "Payroll processed and PDF generated!" });
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: "Error: Ensure structure is assigned and attendance logs exist." });
    } finally {
      setLoading(false);
    }
  };

  // IF EMPLOYEE: Show their centered profile and own payslips
  if (!isAdmin) {
    return <Profile user={user} />;
  }

  // IF ADMIN: Show the Payroll Terminal
  return (
    <div className="max-w-4xl mx-auto space-y-6 p-6 animate-in fade-in duration-500">
      <div className="bg-white rounded-[40px] shadow-sm border border-slate-200 p-12">
        <div className="flex items-center gap-5 mb-12">
          <div className="p-4 bg-indigo-600 text-white rounded-3xl shadow-xl shadow-indigo-100">
            <Settings size={32} />
          </div>
          <div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Payroll Operations</h2>
            <p className="text-slate-500 font-medium">Link structures and execute salary calculations for IDs</p>
          </div>
        </div>

        {/* Configuration Area */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
          <div className="space-y-3">
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Target ID</label>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <input 
                type="number" 
                placeholder="Ex: 5 or 8"
                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-bold text-slate-700"
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Process Month</label>
            <div className="relative">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <select 
                value={selectedMonth} 
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-700 appearance-none outline-none"
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {new Date(0, i).toLocaleString('default', { month: 'long' })}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Process Year</label>
            <select 
              value={selectedYear} 
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-700 outline-none"
            >
              <option value={2025}>2025</option>
              <option value={2024}>2024</option>
            </select>
          </div>
        </div>

        {/* Execution Actions */}
        <div className="flex flex-col md:flex-row gap-5">
          <button 
            onClick={handleAssignStructure}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-3 bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-5 rounded-2xl font-black transition-all disabled:opacity-50 active:scale-95"
          >
            <Layers size={22} />
            Assign Structure ID: 1
          </button>

          <button 
            onClick={handleRunAndDownload}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-5 rounded-2xl font-black transition-all shadow-2xl shadow-indigo-100 disabled:opacity-50 active:scale-95"
          >
            {loading ? <Loader2 className="animate-spin" size={22} /> : <Play size={22} />}
            Run & Download PDF
          </button>
        </div>

        {/* Status Feedback */}
        {statusMsg.text && (
          <div className={`mt-10 p-6 rounded-3xl flex items-center gap-4 border-2 ${
            statusMsg.type === 'success' 
              ? 'bg-green-50 text-green-700 border-green-100' 
              : 'bg-red-50 text-red-700 border-red-100'
          }`}>
            {statusMsg.type === 'success' ? <CheckCircle size={24} /> : <AlertTriangle size={24} />}
            <span className="text-sm font-black uppercase tracking-tight">{statusMsg.text}</span>
          </div>
        )}
      </div>

      {/* Admin Information Card */}
      <div className="bg-slate-900 rounded-[32px] p-8 text-white flex items-start gap-5">
        <div className="p-3 bg-white/10 text-indigo-400 rounded-xl">
          <AlertTriangle size={24} />
        </div>
        <div>
          <h4 className="font-bold text-lg mb-1 tracking-tight">System Workflow Reminder</h4>
          <p className="text-slate-400 text-sm leading-relaxed font-medium">
            Processing requires Structure ID 1 (BASIC, HRA, DA, PF, PT) to be assigned. 
            The system calculates net salary using attendance logs for the period selected.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Payroll;