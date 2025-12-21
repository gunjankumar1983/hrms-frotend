import React, { useEffect, useState, useCallback } from 'react';
import { User } from '../types';
import { punchAttendance, getAttendanceLogs, getMyDailyAttendance } from '../services/api';
import { Search, AlertCircle, Calendar, Clock, ArrowRightCircle, CheckCircle2 } from 'lucide-react';
import { format, isValid } from 'date-fns';

interface AttendanceProps { user: User; }

const Attendance: React.FC<AttendanceProps> = ({ user }) => {
  const [logs, setLogs] = useState<any[]>([]);
  const [todayLog, setTodayLog] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [searchId, setSearchId] = useState('');
  const [targetEmployeeId, setTargetEmployeeId] = useState<number | undefined>(user?.employeeId);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = user?.roles?.some(r => ['ADMIN', 'ROLE_ADMIN'].includes(r));
  const isEmployee = user?.roles?.some(r => ['EMPLOYEE', 'ROLE_EMPLOYEE'].includes(r));

  const safeFormat = (dateValue: any, formatStr: string) => {
    if (!dateValue) return '--:--';
    // Fix: Append 'Z' to treat backend UTC time as a proper ISO string for local conversion
    const dateString = typeof dateValue === 'string' && !dateValue.includes('Z') 
      ? `${dateValue}Z` 
      : dateValue;
    const date = new Date(dateString);
    return isValid(date) ? format(date, formatStr) : '--:--';
  };

  const loadData = useCallback(async (empId?: number) => {
    if (!empId) return;
    setLoading(true);
    try {
      const [dailyRes, combinedRes] = await Promise.all([
        getMyDailyAttendance(),
        getAttendanceLogs(empId)
      ]);
      setTodayLog(dailyRes);
      setLogs(combinedRes?.days || []);
      setError(null);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isEmployee || isAdmin) {
      loadData(isAdmin ? targetEmployeeId : user?.employeeId);
    }
  }, [targetEmployeeId, isEmployee, isAdmin, user?.employeeId, loadData]);

  const handlePunch = async () => {
    if (!isEmployee) return;
    setLoading(true);
    setError(null);
    try {
      const type = (todayLog && todayLog.punchIn) ? 'OUT' : 'IN';
      const updatedLog = await punchAttendance(type); 
      setTodayLog(updatedLog); 
      await loadData(user?.employeeId); 
    } catch (e: any) {
      if (e.message.includes("Already punched in")) {
        await loadData(user?.employeeId);
      }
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
    <div className="p-6 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-500">
      {isAdmin && (
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-xs font-bold text-slate-400 uppercase mb-4 tracking-widest">Admin Control Panel</h3>
          <form onSubmit={handleSearch} className="flex gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
              <input type="number" placeholder="Enter Employee ID..." value={searchId} onChange={(e) => setSearchId(e.target.value)}
                className="pl-10 w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
            </div>
            <button type="submit" className="bg-slate-900 text-white px-8 py-2.5 rounded-xl hover:bg-black font-bold transition-all shadow-md active:scale-95">Search Records</button>
          </form>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl flex items-center shadow-sm">
          <AlertCircle className="h-5 w-5 mr-3 flex-shrink-0" /> <span className="text-sm font-medium">{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {isEmployee && (
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-10 flex flex-col items-center">
            <div className="flex flex-col items-center mb-8">
               <h3 className="text-xl font-black text-slate-900">Attendance Center</h3>
               <p className="text-slate-400 text-sm font-medium mt-1">{format(new Date(), 'EEEE, MMMM do')}</p>
            </div>
            
            <button
              onClick={handlePunch}
              disabled={loading || (todayLog?.punchIn && todayLog?.punchOut)}
              className={`w-56 h-56 rounded-full border-[14px] flex flex-col items-center justify-center transition-all duration-300 shadow-2xl relative
                ${(todayLog?.punchIn && todayLog?.punchOut) ? 'border-slate-100 bg-slate-50 text-slate-400 cursor-not-allowed' : 
                  !todayLog?.punchIn ? 'border-emerald-100 bg-emerald-50 text-emerald-600 hover:scale-105 active:scale-95' : 
                  'border-orange-100 bg-orange-50 text-orange-600 hover:scale-105 active:scale-95'}
              `}
            >
              <span className="text-2xl font-black tracking-tighter">
                {todayLog?.punchIn && todayLog?.punchOut ? 'FINISHED' : !todayLog?.punchIn ? 'PUNCH IN' : 'PUNCH OUT'}
              </span>
              <span className="text-sm font-bold opacity-70 mt-2 flex items-center gap-1">
                <Clock className="h-3 w-3" /> {format(new Date(), 'hh:mm a')}
              </span>
            </button>

            <div className="mt-12 w-full grid grid-cols-2 divide-x divide-slate-100 border-t border-slate-50 pt-8">
              <div className="text-center">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Shift Start</p>
                <p className="text-xl font-black text-slate-800">{safeFormat(todayLog?.punchIn, 'hh:mm a')}</p>
              </div>
              <div className="text-center">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Shift End</p>
                <p className="text-xl font-black text-slate-800">{safeFormat(todayLog?.punchOut, 'hh:mm a')}</p>
              </div>
            </div>
          </div>
        )}

        <div className={`${isEmployee ? 'lg:col-span-2' : 'lg:col-span-3'} bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden`}>
          <div className="p-6 border-b border-slate-50 bg-slate-50/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                <Calendar className="h-5 w-5" />
              </div>
              <h4 className="font-black text-slate-800 uppercase tracking-tight">Performance History</h4>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50/80 text-slate-400 text-[11px] uppercase tracking-widest font-black">
                <tr>
                  <th className="px-8 py-5">Calendar Date</th>
                  <th className="px-8 py-5">Working Status</th>
                  <th className="px-8 py-5 text-right">Total Hours</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {logs.length > 0 ? logs.slice().reverse().map((log, i) => (
                  <tr key={i} className="hover:bg-slate-50/50 transition-all group">
                    <td className="px-8 py-5">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-700">{log.date}</span>
                        <span className="text-[10px] text-slate-400 uppercase font-bold">{format(new Date(log.date), 'EEEE')}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1.5 ${
                        log.status === 'PRESENT' || log.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' : 
                        log.status === 'ABSENT' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {log.status === 'PRESENT' && <CheckCircle2 className="h-3 w-3" />}
                        {log.status || 'PENDING'}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <span className="font-mono font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-lg">
                        {(log.workedMinutes / 60).toFixed(1)}h
                      </span>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan={3} className="px-8 py-16 text-center text-slate-400 font-medium">No activity records found for this period.</td></tr>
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


// Gunjan