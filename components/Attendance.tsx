import React, { useEffect, useState, useCallback } from 'react';
import { User, Role } from '../types';
import { punchAttendance, getAttendanceLogs, getAttendanceStats, getMyDailyAttendance } from '../services/api';
import { Clock, Search, BarChart3, AlertCircle } from 'lucide-react';
import { format, isValid } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface AttendanceProps {
  user: User;
}

const Attendance: React.FC<AttendanceProps> = ({ user }) => {
  const [logs, setLogs] = useState<any[]>([]);
  const [todayLog, setTodayLog] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [searchId, setSearchId] = useState('');
  const [targetEmployeeId, setTargetEmployeeId] = useState<number | undefined>(user?.employeeId);
  const [stats, setStats] = useState<{ date: string; hours: number }[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Improved Role Check
  const isAdmin = user?.roles?.some(r => ['ADMIN', 'ROLE_ADMIN'].includes(r));
  const isEmployee = user?.roles?.some(r => ['EMPLOYEE', 'ROLE_EMPLOYEE'].includes(r));

  const safeFormat = (dateValue: any, formatStr: string) => {
    if (!dateValue) return '--:--';
    const date = new Date(dateValue);
    return isValid(date) ? format(date, formatStr) : '--:--';
  };

  // Wrapped in useCallback to prevent the "Missing Dependency" warning
  const loadData = useCallback(async (empId?: number) => {
    if (!empId) return;
    setLoading(true);
    setError(null);
    try {
      const [dailyRes, logRes, statRes] = await Promise.all([
        getMyDailyAttendance(),
        getAttendanceLogs(empId),
        getAttendanceStats(empId)
      ]);

      // If your new api.ts returns json.data, dailyRes is already the log object.
      setTodayLog(dailyRes);

      // SAFETY: Handle both the "Combined" object and a direct array
      const rawLogs = logRes?.days || logRes; 
      setLogs(Array.isArray(rawLogs) ? rawLogs : []);
      
      setStats(Array.isArray(statRes) ? statRes : []);

    } catch (e: any) {
      console.error("Attendance Data Load Error:", e);
      setError("Data currently unavailable. Please check backend connection.");
      setLogs([]); 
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
    try {
      const type = !todayLog?.punchIn ? 'IN' : 'OUT';
      await punchAttendance(type); 
      // Refresh with current user ID
      await loadData(user?.employeeId); 
    } catch (e: any) {
      setError(e.message || "Punch action failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchId) setTargetEmployeeId(Number(searchId));
  };

  if (!user) return <div className="p-10 text-center">Loading user session...</div>;

  return (
    <div className="space-y-6">
      {isAdmin && (
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-sm font-semibold text-slate-500 uppercase mb-3">Admin Controls</h3>
          <form onSubmit={handleSearch} className="flex gap-4 items-center">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
              <input 
                type="number" 
                placeholder="Enter Employee ID" 
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                className="pl-10 w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button type="submit" className="bg-slate-800 text-white px-4 py-2 rounded-lg hover:bg-slate-700">
              View Records
            </button>
          </form>
        </div>
      )}

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-xl flex items-center border border-red-100">
          <AlertCircle className="h-5 w-5 mr-2" />
          {error}
        </div>
      )}

      {/* Stats Graph */}
      {stats.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center gap-2 mb-6">
            <BarChart3 className="text-blue-600 h-5 w-5" />
            <h3 className="text-lg font-semibold">Attendance Overview</h3>
          </div>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="hours" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-6">
        {isEmployee && (
          <div className="w-full md:w-1/3">
            <div className="bg-white rounded-xl shadow-sm border p-6 flex flex-col items-center justify-center min-h-[350px]">
              <h3 className="text-lg font-semibold text-slate-700 mb-1">Mark Attendance</h3>
              <p className="text-slate-400 text-sm mb-8">{format(new Date(), 'EEEE, MMMM do')}</p>
              
              <button
                onClick={handlePunch}
                disabled={loading || (todayLog?.punchIn && todayLog?.punchOut)}
                className={`w-48 h-48 rounded-full border-8 flex flex-col items-center justify-center transition-all shadow-lg
                  ${(todayLog?.punchIn && todayLog?.punchOut) 
                    ? 'border-slate-100 bg-slate-50 text-slate-300 cursor-not-allowed' 
                    : !todayLog?.punchIn 
                      ? 'border-green-100 bg-green-50 text-green-600 hover:scale-105' 
                      : 'border-orange-100 bg-orange-50 text-orange-600 hover:scale-105'}
                `}
              >
                <div className="text-xl font-bold text-center">
                  {todayLog?.punchIn && todayLog?.punchOut ? 'COMPLETED' : !todayLog?.punchIn ? 'PUNCH IN' : 'PUNCH OUT'}
                </div>
                <div className="text-xs opacity-60 mt-1">{format(new Date(), 'hh:mm a')}</div>
              </button>

              <div className="mt-8 flex gap-10">
                <div className="text-center">
                  <p className="text-[10px] text-slate-400 uppercase font-bold">In</p>
                  <p className="font-semibold">{safeFormat(todayLog?.punchIn, 'HH:mm')}</p>
                </div>
                <div className="text-center">
                  <p className="text-[10px] text-slate-400 uppercase font-bold">Out</p>
                  <p className="font-semibold">{safeFormat(todayLog?.punchOut, 'HH:mm')}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className={`w-full ${isEmployee ? 'md:w-2/3' : 'md:w-full'}`}>
          <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
            <div className="p-4 border-b bg-slate-50">
              <h3 className="font-bold text-slate-700">Recent Activity</h3>
            </div>
            <div className="overflow-y-auto max-h-[400px]">
              <table className="w-full text-left text-sm">
                <thead className="bg-white sticky top-0 border-b">
                  <tr>
                    <th className="p-4 text-slate-500 font-medium">Date</th>
                    <th className="p-4 text-slate-500 font-medium">Status</th>
                    <th className="p-4 text-slate-500 font-medium">Hours</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {logs.length > 0 ? logs.map((log, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="p-4 font-medium">{log.date}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${
                          log.status === 'PRESENT' || log.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                        }`}>
                          {log.status || 'PENDING'}
                        </span>
                      </td>
                      <td className="p-4 text-slate-600 font-mono">
                        {(log.workedMinutes / 60).toFixed(1)} hrs
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={3} className="p-10 text-center text-slate-400 italic">
                        No activity records found for this month.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Attendance;