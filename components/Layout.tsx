import React, { useState } from 'react';
import { 
  Users, 
  LayoutDashboard, 
  Clock, 
  DollarSign, 
  Briefcase, 
  LogOut, 
  Menu, 
  X,
  UserCircle
} from 'lucide-react';
import { User, Role } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  user: User;
  currentView: string;
  onNavigate: (view: string) => void;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, currentView, onNavigate, onLogout }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isAdmin = user.roles.includes(Role.ADMIN);

  // Added 'profile' to navItems logic (though we trigger it via the user card below)
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, show: true },
    { id: 'employees', label: 'Employees', icon: Users, show: true }, 
    { id: 'attendance', label: 'Attendance', icon: Clock, show: true },
    { id: 'payroll', label: 'Payroll', icon: DollarSign, show: true },
    { id: 'leaves', label: 'Leaves', icon: Briefcase, show: true },
  ];

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-30 w-64 bg-slate-900 text-white transform transition-transform duration-200 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex items-center justify-between h-16 px-6 bg-slate-800">
          <span className="text-xl font-bold tracking-wider">NEXUS HRMS</span>
          <button onClick={() => setIsMobileMenuOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <div className="p-4">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">
            {user.tenantId} Workspace
          </div>
          <nav className="space-y-1">
            {navItems.filter(item => item.show).map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  setIsMobileMenuOpen(false);
                }}
                className={`
                  w-full flex items-center px-4 py-3 text-sm font-medium rounded-md transition-colors
                  ${currentView === item.id 
                    ? 'bg-blue-600 text-white shadow-md' 
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'}
                `}
              >
                <item.icon className="mr-3 h-5 w-5" />
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        {/* User Identity Section - Now Clickable for Profile */}
        <div className="absolute bottom-0 w-full p-4 border-t border-slate-800 bg-slate-900">
          <button 
            onClick={() => {
              onNavigate('profile');
              setIsMobileMenuOpen(false);
            }}
            className={`
              flex items-center mb-4 px-2 w-full p-2 rounded-lg transition-colors text-left
              ${currentView === 'profile' ? 'bg-slate-800 ring-1 ring-blue-500' : 'hover:bg-slate-800'}
            `}
          >
            <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center text-sm font-bold shrink-0">
              {user.username.charAt(0).toUpperCase()}
            </div>
            <div className="ml-3 overflow-hidden">
              <p className="text-sm font-medium text-white truncate">{user.username}</p>
              <p className="text-xs text-slate-400 capitalize truncate">{user.roles.join(', ').toLowerCase().replace('role_', '')}</p>
            </div>
          </button>

          <button 
            onClick={onLogout}
            className="w-full flex items-center px-4 py-2 text-sm font-medium text-red-400 hover:bg-slate-800 hover:text-red-300 rounded-md transition-colors"
          >
            <LogOut className="mr-3 h-5 w-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white shadow-sm z-10 lg:hidden">
          <div className="flex items-center justify-between h-16 px-4">
            <button onClick={() => setIsMobileMenuOpen(true)} className="text-slate-500 hover:text-slate-700">
              <Menu size={24} />
            </button>
            <span className="font-semibold text-slate-700">Nexus HRMS</span>
            <div className="w-6" /> {/* Spacer */}
          </div>
        </header>

        <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;