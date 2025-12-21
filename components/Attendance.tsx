import React, { useEffect, useState, useCallback } from 'react';
import { User } from '../types';
import { punchAttendance, getAttendanceLogs, getAttendanceStats, getMyDailyAttendance } from '../services/api';
import { Clock, Search, BarChart3, AlertCircle, Calendar } from 'lucide-react';
import { format, isValid } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface AttendanceProps { user: User; }

const Attendance: React.FC<AttendanceProps> = ({ user }) => {
  const [logs, setLogs] = useState<any[]>([]);
  const [todayLog, setTodayLog] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [searchId, setSearchId] = useState('');
  const [targetEmployeeId, setTargetEmployeeId] = useState<number | undefined>(user?.employeeId);
  const [stats, setStats] = useState<{ date: string; hours: number }[]>([]);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = user?.roles?.some(r => ['ADMIN', 'ROLE_ADMIN'].includes(r));
  const isEmployee = user?.roles?.some(r => ['EMPLOYEE', 'ROLE_EMPLOYEE'].includes(r));

  const safeFormat = (dateValue: any, formatStr: string) => {
    if (!dateValue) return '--:--';
    const date = new Date(dateValue);
    return isValid(date) ? format(date, formatStr) : '--:--';
  };

  const loadData = useCallback(async (empId?: number) => {
    if (!empId) return;
    setLoading(true);
    try {
      const [dailyRes, combinedRes, statRes] = await Promise.all([
        getMyDailyAttendance(), // Fetch today's punch status
        getAttendanceLogs(empId),
        getAttendanceStats(empId)
      ]);

      setTodayLog(dailyRes);
      setLogs(combinedRes?.days || []);
      setStats(statRes || []);
      setError(null);
    } catch (e: any) {
      setError("Sync Error: " + e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isEmployee || isAdmin) {
      loadData(isAdmin ? targetEmployeeId : user?.employeeId);
    }
  }, [targetEmployeeId, isEmployee, isAdmin, user?.employeeId, loadData]);

  // FIX: Immediate UI Update Logic
  const handlePunch = async () => {
    if (!isEmployee) return;
    setLoading(true);
    setError(null);
    try {
      const type = !todayLog?.punchIn ? 'IN' : 'OUT';
      const updatedLog = await punchAttendance(type); 
      
      // Update UI immediately with the response from the server
      setTodayLog(updatedLog); 
      
      // Refresh the history table in the background
      loadData(user?.employeeId); 
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchId) setTargetEmployeeId(Number(searchId));
  };

  if (!user) return <div className="p-10 text-center">Loading session...</div>;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {isAdmin && (
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-xs font-bold text-slate-400 uppercase mb-3">Admin Search</h3>
          <form onSubmit={handleSearch} className="flex gap-4">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
              <input type="number" placeholder="Employee ID..." value={searchId} onChange={(e) => setSearchId(e.target.value)}
                className="pl-10 w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <button type="submit" className="bg-slate-800 text-white px-6 py-2 rounded-lg hover:bg-black transition-colors">Search</button>
          </form>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl flex items-center">
          <AlertCircle className="h-5 w-5 mr-2" /> {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {isEmployee && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 flex flex-col items-center">
            <h3 className="text-lg font-bold text-slate-800">Attendance Punch</h3>
            <p className="text-slate-400 text-sm mb-8">{format(new Date(), 'EEEE, MMM do')}</p>
            
            <button
              onClick={handlePunch}
              disabled={loading || (todayLog?.punchIn && todayLog?.punchOut)}
              className={`w-48 h-48 rounded-full border-[12px] flex flex-col items-center justify-center transition-all shadow-xl
                ${(todayLog?.punchIn && todayLog?.punchOut) ? 'border-slate-50 bg-slate-50 text-slate-300' : 
                  !todayLog?.punchIn ? 'border-green-100 bg-green-50 text-green-600 hover:scale-105' : 
                  'border-orange-100 bg-orange-50 text-orange-600 hover:scale-105'}
              `}
            >
              <span className="text-xl font-black">
                {todayLog?.punchIn && todayLog?.punchOut ? 'FINISHED' : !todayLog?.punchIn ? 'PUNCH IN' : 'PUNCH OUT'}
              </span>
              <span className="text-xs font-bold opacity-60 mt-1">{format(new Date(), 'hh:mm a')}</span>
            </button>

            <div className="mt-10 grid grid-cols-2 gap-12 text-center">
              <div><p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">In Time</p>
                   <p className="text-lg font-bold text-slate-700">{safeFormat(todayLog?.punchIn, 'HH:mm')}</p></div>
              <div><p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Out Time</p>
                   <p className="text-lg font-bold text-slate-700">{safeFormat(todayLog?.punchOut, 'HH:mm')}</p></div>
            </div>
          </div>
        )}

        <div className={`${isEmployee ? 'lg:col-span-2' : 'lg:col-span-3'} bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden`}>
          <div className="p-5 border-b bg-slate-50/50 flex items-center gap-2 font-bold text-slate-700">
            <Calendar className="h-4 w-4" /> Monthly Log
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50/50 text-slate-500 text-[10px] uppercase tracking-widest font-bold">
                <tr><th className="px-6 py-4">Date</th><th className="px-6 py-4">Status</th><th className="px-6 py-4">Hours</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.length > 0 ? logs.slice().reverse().map((log, i) => (
                  <tr key={i} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-700">{log.date}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                        log.status === 'PRESENT' || log.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                      }`}>{log.status || 'PENDING'}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-mono">{(log.workedMinutes / 60).toFixed(1)}h</td>
                  </tr>
                )) : (
                  <tr><td colSpan={3} className="px-6 py-10 text-center text-slate-400">No records found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Attendance;