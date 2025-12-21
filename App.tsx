import React, { useState, useEffect } from 'react';
import { User, Role, Employee } from './types';
import Auth from './components/Auth';
import Layout from './components/Layout';
import EmployeeForm from './components/EmployeeForm';
import Attendance from './components/Attendance';
import Payroll from './components/Payroll';
import Profile from './components/Profile'; 
import { getEmployees, deleteEmployee } from './services/api'; 
import { Users, Briefcase, Calendar, UserPlus, List, Trash2, Loader2, CheckCircle } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState('dashboard');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Robust Admin Check
  const isAdmin = user?.roles.some(role => 
    role === Role.ADMIN || 
    role.toUpperCase() === 'ROLE_ADMIN' || 
    role.toUpperCase() === 'ADMIN'
  );

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentView('dashboard');
    setShowForm(false);
    localStorage.removeItem('auth_token');
  };

  const loadEmployees = async () => {
    try {
      setIsLoading(true);
      const data = await getEmployees();
      setEmployees(data || []);
    } catch (error) {
      console.error("Failed to load employees", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-load employee count for Admin dashboard stats
  useEffect(() => {
    if (user && isAdmin) {
      loadEmployees();
    }
  }, [user, isAdmin]);

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this employee? This action cannot be undone.')) {
      try {
        await deleteEmployee(id);
        loadEmployees();
      } catch (error: any) {
        alert(error.message);
      }
    }
  };

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  const renderDashboard = () => (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Hero Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-8 text-white shadow-lg shadow-blue-100">
        <h1 className="text-3xl font-bold mb-2">Welcome back, {user.username}!</h1>
        <p className="opacity-90 flex items-center gap-2">
          <CheckCircle size={18} />
          {isAdmin ? 'Administrator Access' : 'Employee Portal'} — {user.tenantId} Workspace
        </p>
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         {isAdmin ? (
           <>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-slate-500 text-sm font-bold uppercase tracking-wider">Total Workforce</h3>
                  <Users className="text-blue-500 h-5 w-5" />
                </div>
                <p className="text-3xl font-black text-slate-800">{employees.length}</p>
                <p className="text-xs text-green-600 mt-2 font-medium">● All systems active</p>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-slate-500 text-sm font-bold uppercase tracking-wider">Payroll Status</h3>
                  <Briefcase className="text-indigo-500 h-5 w-5" />
                </div>
                <p className="text-3xl font-black text-slate-800">Active</p>
                <p className="text-xs text-slate-400 mt-2">Jan 2025 Period</p>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-slate-500 text-sm font-bold uppercase tracking-wider">System Health</h3>
                  <Calendar className="text-emerald-500 h-5 w-5" />
                </div>
                <p className="text-3xl font-black text-slate-800">100%</p>
                <p className="text-xs text-slate-400 mt-2">All modules synced</p>
              </div>
           </>
         ) : (
             <>
               <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-slate-500 text-sm font-bold uppercase tracking-wider">Leave Balance</h3>
                  <Calendar className="text-green-500 h-5 w-5" />
                </div>
                <p className="text-3xl font-black text-slate-800">12 <span className="text-sm font-normal text-slate-500">days</span></p>
                <p className="text-xs text-slate-400 mt-2">Annual quota remaining</p>
              </div>
              
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-slate-500 text-sm font-bold uppercase tracking-wider">Attendance</h3>
                  <Users className="text-pink-500 h-5 w-5" />
                </div>
                <p className="text-3xl font-black text-slate-800">98%</p>
                <p className="text-xs text-slate-400 mt-2">Monthly average</p>
              </div>
             </>
         )}
      </div>
    </div>
  );

  const renderEmployees = () => (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center px-2">
        <h2 className="text-2xl font-bold text-slate-800">
          {showForm ? 'Register New Employee' : 'Employee Directory'}
        </h2>
        
        {isAdmin && (
          <button 
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-200 active:scale-95"
          >
            {showForm ? <><List size={18}/> View Directory</> : <><UserPlus size={18}/> Add Employee</>}
          </button>
        )}
      </div>

      {isAdmin && showForm ? (
        <EmployeeForm 
          onSuccess={(newEmployee: Employee) => {
            alert(`Success! Employee record created for ${newEmployee.firstName}.`);
            loadEmployees();
            setShowForm(false);
          }} 
          onCancel={() => setShowForm(false)} 
        />
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">ID Code</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Full Name</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Department</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Designation</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="py-20 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <Loader2 className="animate-spin h-8 w-8 text-blue-500" />
                        <span className="text-slate-400 font-medium">Fetching directory...</span>
                      </div>
                    </td>
                  </tr>
                ) : employees.length > 0 ? (
                  employees.map(emp => (
                    <tr key={emp.id} className="hover:bg-slate-50/80 transition-colors group">
                      <td className="px-6 py-4 text-sm font-mono font-medium text-blue-600">{emp.employeeCode}</td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-bold text-slate-700">{emp.firstName} {emp.lastName}</div>
                        <div className="text-xs text-slate-400">{emp.contact?.officialEmail}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">{emp.jobDetails?.department || '—'}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{emp.jobDetails?.jobTitle || '—'}</td>
                      <td className="px-6 py-4 text-right">
                        {isAdmin && (
                          <button 
                            onClick={() => handleDelete(emp.id!)}
                            className="text-slate-300 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100"
                            title="Delete Employee"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="text-center py-20">
                      <div className="text-slate-400">
                         <Users size={40} className="mx-auto mb-4 opacity-20" />
                         <p>No employee records found in the directory.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );

  const renderContent = () => {
    switch(currentView) {
      case 'dashboard': return renderDashboard();
      case 'employees': return renderEmployees();
      case 'attendance': return <Attendance user={user} />;
      case 'payroll': return <Payroll user={user} />;
      case 'profile': return <Profile user={user} />;
      default: return <div className="p-12 text-center text-slate-400">Module coming soon.</div>;
    }
  };

  return (
    <Layout 
      user={user} 
      currentView={currentView} 
      onNavigate={(view) => {
        setCurrentView(view);
        if (view !== 'employees') setShowForm(false);
      }}
      onLogout={handleLogout}
    >
      <main className="min-h-[80vh]">
        {renderContent()}
      </main>
    </Layout>
  );
};

export default App;