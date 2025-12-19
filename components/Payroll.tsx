import React, { useState, useEffect } from 'react';
import { User, Role, Payslip } from '../types';
import { getPayslip } from '../services/api';
import { Download, FileText, DollarSign, PieChart as PieChartIcon, Search, AlertCircle } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

interface PayrollProps {
  user: User;
}

const Payroll: React.FC<PayrollProps> = ({ user }) => {
  const [payslip, setPayslip] = useState<Payslip | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Admin Search State
  const [searchId, setSearchId] = useState('');
  const [currentViewId, setCurrentViewId] = useState<number | undefined>(user.employeeId);

  const isAdmin = user.roles.includes(Role.ADMIN);

  useEffect(() => {
    // If regular employee, load immediately
    if (!isAdmin && user.employeeId) {
        fetchPayslip(user.employeeId);
    }
  }, [user.employeeId, isAdmin]);

  const fetchPayslip = async (empId: number) => {
    setLoading(true);
    setError('');
    setPayslip(null);
    try {
        const data = await getPayslip(empId, 12, 2025);
        setPayslip(data);
    } catch (err) {
        setError('Payslip not found for this employee/period.');
    } finally {
        setLoading(false);
    }
  };

  const handleAdminSearch = (e: React.FormEvent) => {
      e.preventDefault();
      if(searchId) {
          const id = Number(searchId);
          setCurrentViewId(id);
          fetchPayslip(id);
      }
  };

  const handleDownload = () => {
    if (!payslip) return;

    // Create a text representation of the payslip
    const content = `
    NEXUS HRMS - PAYSLIP
    --------------------
    Employee ID: ${payslip.employeeId}
    Period: ${payslip.month}/${payslip.year}
    
    EARNINGS:
    ${payslip.components.filter(c => c.type === 'EARNING').map(c => `- ${c.name}: Rs. ${c.amount}`).join('\n')}
    --------------------
    Total Earnings: Rs. ${payslip.totalEarnings}
    
    DEDUCTIONS:
    ${payslip.components.filter(c => c.type === 'DEDUCTION').map(c => `- ${c.name}: Rs. ${c.amount}`).join('\n')}
    --------------------
    Total Deductions: Rs. ${payslip.totalDeductions}
    
    ====================
    NET PAY: Rs. ${payslip.netPay}
    ====================
    `;

    // Create a Blob and trigger download
    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Payslip_${payslip.employeeId}_${payslip.month}_${payslip.year}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <h2 className="text-xl font-bold text-slate-800">
                {isAdmin ? 'Payroll Administration' : 'My Payroll'}
            </h2>
            
            {isAdmin && (
                <form onSubmit={handleAdminSearch} className="flex gap-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
                        <input 
                            type="number" 
                            placeholder="Employee ID"
                            value={searchId}
                            onChange={e => setSearchId(e.target.value)}
                            className="pl-10 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                        />
                    </div>
                    <button type="submit" className="bg-slate-800 text-white px-4 py-2 rounded-lg hover:bg-slate-700 text-sm">
                        Search
                    </button>
                </form>
            )}
            
            {!isAdmin && (
                 <button 
                    onClick={() => user.employeeId && fetchPayslip(user.employeeId)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition"
                >
                    Refresh
                </button>
            )}
        </div>

        {error && (
            <div className="bg-red-50 text-red-700 p-4 rounded-xl flex items-center">
                <AlertCircle className="h-5 w-5 mr-2" />
                {error}
            </div>
        )}

        {!payslip ? (
             <div className="bg-slate-50 border border-slate-200 rounded-xl p-12 text-center text-slate-500">
                <FileText className="h-12 w-12 mx-auto mb-3 text-slate-400" />
                <p>{isAdmin ? "Enter an Employee ID to view payroll details." : "Loading your payslip..."}</p>
             </div>
        ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Payslip Card */}
                <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="bg-slate-800 text-white p-6 flex justify-between items-center">
                        <div>
                            <h3 className="text-lg font-bold">Payslip for {payslip.month}/{payslip.year}</h3>
                            <p className="text-slate-300 text-sm">Nexus HRMS Pvt Ltd.</p>
                        </div>
                        <button 
                            onClick={handleDownload}
                            className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-md text-sm transition"
                        >
                            <Download size={16} />
                            Download
                        </button>
                    </div>
                    <div className="p-6">
                        <div className="grid grid-cols-2 gap-8 mb-8">
                            <div>
                                <h4 className="text-sm font-semibold text-slate-500 uppercase mb-3">Earnings</h4>
                                <div className="space-y-2">
                                    {payslip.components.filter(c => c.type === 'EARNING').map((c, i) => (
                                        <div key={i} className="flex justify-between text-sm">
                                            <span className="text-slate-600">{c.name}</span>
                                            <span className="font-medium text-slate-900">₹{c.amount.toLocaleString()}</span>
                                        </div>
                                    ))}
                                    <div className="border-t pt-2 flex justify-between font-bold text-slate-800">
                                        <span>Total Earnings</span>
                                        <span>₹{payslip.totalEarnings.toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>
                             <div>
                                <h4 className="text-sm font-semibold text-slate-500 uppercase mb-3">Deductions</h4>
                                <div className="space-y-2">
                                    {payslip.components.filter(c => c.type === 'DEDUCTION').map((c, i) => (
                                        <div key={i} className="flex justify-between text-sm">
                                            <span className="text-slate-600">{c.name}</span>
                                            <span className="font-medium text-slate-900">₹{c.amount.toLocaleString()}</span>
                                        </div>
                                    ))}
                                    <div className="border-t pt-2 flex justify-between font-bold text-red-600">
                                        <span>Total Deductions</span>
                                        <span>₹{payslip.totalDeductions.toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="bg-blue-50 p-4 rounded-lg flex justify-between items-center">
                            <span className="text-blue-800 font-semibold">Net Payable Salary</span>
                            <span className="text-2xl font-bold text-blue-700">₹{payslip.netPay.toLocaleString()}</span>
                        </div>
                    </div>
                </div>

                {/* Chart */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col">
                    <h3 className="text-sm font-bold text-slate-700 uppercase mb-4 flex items-center">
                        <PieChartIcon className="h-4 w-4 mr-2" />
                        Salary Distribution
                    </h3>
                    <div className="flex-1 min-h-[200px]">
                         <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={[
                                        { name: 'Net Pay', value: payslip.netPay },
                                        { name: 'Deductions', value: payslip.totalDeductions }
                                    ]}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    <Cell key="cell-0" fill="#3b82f6" />
                                    <Cell key="cell-1" fill="#ef4444" />
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="mt-4 flex justify-center gap-4 text-xs">
                        <div className="flex items-center">
                            <div className="w-3 h-3 bg-blue-500 rounded-full mr-1"></div>
                            <span>Take Home</span>
                        </div>
                         <div className="flex items-center">
                            <div className="w-3 h-3 bg-red-500 rounded-full mr-1"></div>
                            <span>Tax & PF</span>
                        </div>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default Payroll;