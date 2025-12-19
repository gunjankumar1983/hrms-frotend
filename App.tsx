import React, { useState } from 'react';
import { User, Role, Employee } from './types';
import Auth from './components/Auth';
import Layout from './components/Layout';
import EmployeeForm from './components/EmployeeForm';
import Attendance from './components/Attendance';
import Payroll from './components/Payroll';
import { getEmployees } from './services/api';
import { Users, Briefcase, Calendar } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState('dashboard');
  const [employees, setEmployees] = useState<Employee[]>([]);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentView('dashboard');
  };

  const loadEmployees = async () => {
    const data = await getEmployees();
    setEmployees(data);
  };

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  const renderDashboard = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl p-8 text-white shadow-lg">
        <h1 className="text-3xl font-bold mb-2">Welcome back, {user.username}!</h1>
        <p className="opacity-90">Have a productive day at {user.tenantId} Corporation.</p>
      </div>
      
      {/* Dashboard Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         {user.roles.includes(Role.ADMIN) ? (
           <>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-slate-500 text-sm font-medium uppercase">Total Employees</h3>
                  <Users className="text-blue-500 h-5 w-5" />
                </div>
                <p className="text-3xl font-bold text-slate-800">24</p>
                <p className="text-xs text-green-600 mt-1">+2 this month</p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-slate-500 text-sm font-medium uppercase">Pending Leaves</h3>
                  <Calendar className="text-orange-500 h-5 w-5" />
                </div>
                <p className="text-3xl font-bold text-slate-800">5</p>
                <p className="text-xs text-slate-400 mt-1">Requires approval</p>
              </div>
               <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-slate-500 text-sm font-medium uppercase">Open Positions</h3>
                  <Briefcase className="text-purple-500 h-5 w-5" />
                </div>
                <p className="text-3xl font-bold text-slate-800">3</p>
                <p className="text-xs text-slate-400 mt-1">Engineering Dept</p>
              </div>
           </>
         ) : (
             <>
               <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-slate-500 text-sm font-medium uppercase">Leave Balance</h3>
                  <Calendar className="text-green-500 h-5 w-5" />
                </div>
                <p className="text-3xl font-bold text-slate-800">12 <span className="text-sm font-normal text-slate-500">days</span></p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-slate-500 text-sm font-medium uppercase">Next Holiday</h3>
                  <Users className="text-pink-500 h-5 w-5" />
                </div>
                <p className="text-xl font-bold text-slate-800">Republic Day</p>
                <p className="text-xs text-slate-400 mt-1">Jan 26, 2025</p>
              </div>
             </>
         )}
      </div>
    </div>
  );

  const renderEmployees = () => {
    // Load list on render if empty
    if (employees.length === 0) loadEmployees();

    return (
      <div className="space-y-8">
        {user.roles.includes(Role.ADMIN) && (
          <EmployeeForm onSuccess={() => {
            loadEmployees();
            alert('Employee saved!');
          }} />
        )}

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h3 className="text-lg font-bold text-slate-800">Employee Directory</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-xs font-medium text-slate-500 uppercase">Code</th>
                  <th className="px-6 py-3 text-xs font-medium text-slate-500 uppercase">Name</th>
                  <th className="px-6 py-3 text-xs font-medium text-slate-500 uppercase">Department</th>
                  <th className="px-6 py-3 text-xs font-medium text-slate-500 uppercase">Role</th>
                  <th className="px-6 py-3 text-xs font-medium text-slate-500 uppercase">Location</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {employees.map(emp => (
                  <tr key={emp.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 text-sm font-medium text-slate-900">{emp.employeeCode}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{emp.firstName} {emp.lastName}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{emp.jobDetails.department}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{emp.jobDetails.jobTitle}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{emp.jobDetails.workLocation}</td>
                  </tr>
                ))}
                {employees.length === 0 && (
                   <tr>
                     <td colSpan={5} className="text-center py-8 text-slate-400">No employees found. Create one above.</td>
                   </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch(currentView) {
      case 'dashboard': return renderDashboard();
      case 'employees': return renderEmployees();
      case 'attendance': return <Attendance user={user} />;
      case 'payroll': return <Payroll user={user} />;
      default: return <div className="p-12 text-center text-slate-400">Module under construction</div>;
    }
  };

  return (
    <Layout 
      user={user} 
      currentView={currentView} 
      onNavigate={setCurrentView}
      onLogout={handleLogout}
    >
      {renderContent()}
    </Layout>
  );
};

export default App;