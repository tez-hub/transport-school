
import React from 'react';
import { NavLink } from 'react-router-dom';
import { ADMIN_NAV, TEACHER_NAV, STUDENT_NAV, PARENT_NAV, BUS_DRIVER_NAV } from '../constants';
import { LogOut, X, Home, Sparkles } from 'lucide-react';
import { UserRole } from '../types';

interface SidebarProps {
  onLogout?: () => void;
  role: UserRole;
  isOpen?: boolean;
  onClose?: () => void;
  isRestricted?: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ onLogout, role, isOpen, onClose, isRestricted }) => {
  const getNavItems = () => {
    let items;
    switch (role) {
      case 'Admin': items = ADMIN_NAV; break;
      case 'Teacher': items = TEACHER_NAV; break;
      case 'Student': items = STUDENT_NAV; break;
      case 'Parent': items = PARENT_NAV; break;
      case 'BusDriver': items = BUS_DRIVER_NAV; break;
      default: items = ADMIN_NAV;
    }

    if (isRestricted && role === 'Teacher') {
      // Only keep non-sensitive items for restricted teachers
      const allowedPaths = ['/', '/create-timetable', '/notices'];
      return items.filter(item => allowedPaths.includes(item.path));
    }
    return items;
  };

  const navItems = getNavItems();

  return (
    <>
      {/* Backdrop for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-blue-600/20 backdrop-blur-sm z-[60] lg:hidden animate-in fade-in duration-200"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <div className={`
        fixed inset-y-0 left-0 z-[70] w-72 bg-white text-black flex flex-col h-full border-r-4 border-black transition-transform duration-300 transform lg:relative lg:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl border-2 border-black flex items-center justify-center font-black text-white text-xl rotate-6 shadow-[3px_3px_0_0_#000]">E</div>
            <h1 className="text-2xl font-black tracking-tight">EduControl</h1>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-2 text-black hover:text-blue-600 bouncy-btn"
          >
            <X size={24} />
          </button>
        </div>

        <div className="px-8 mb-6">
          <div className="px-4 py-2 bg-blue-50 border-2 border-blue-200 rounded-full inline-flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-blue-700">{role} Portal</span>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-2 overflow-y-auto custom-scrollbar">
          <NavLink
            to="/"
            className="flex items-center gap-4 px-6 py-4 text-black hover:bg-blue-50 rounded-[2rem] transition-all duration-200 font-black text-sm uppercase tracking-widest group border-2 border-transparent hover:border-black shadow-none hover:shadow-[4px_4px_0_0_#000]"
          >
            <div className="p-2 bg-gray-100 rounded-xl border-2 border-black group-hover:bg-white"><Home size={20} /></div>
            <span>Home Website</span>
          </NavLink>

          <div className="h-1 bg-gray-100 my-6 mx-6 rounded-full"></div>

          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={`/portal${item.path === '/' ? '' : item.path}`}
              end={item.path === '/'}
              onClick={() => onClose?.()}
              className={({ isActive }) =>
                `flex items-center gap-4 px-6 py-4 rounded-[2rem] transition-all duration-200 font-black text-sm uppercase tracking-widest group border-2 ${isActive
                  ? 'bg-blue-600 text-white border-black shadow-[6px_6px_0_0_#000] translate-x-1'
                  : 'text-black hover:bg-blue-50 hover:border-black hover:shadow-[4px_4px_0_0_#000]'
                }`
              }
            >
              <div className={`p-2 rounded-xl border-2 border-black transition-colors ${'bg-white text-black'
                }`}>
                {item.icon}
              </div>
              <span className="truncate">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-6 border-t-4 border-black space-y-6 bg-blue-50/30">
          <div className="flex items-center gap-4 px-2">
            <div className="w-14 h-14 rounded-2xl bg-black border-2 border-white text-white flex items-center justify-center font-black text-lg rotate-3 shadow-[4px_4px_0_0_#2563eb]">
              {role[0]}{role[1]}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-black truncate">Hello, {role}</p>
              <p className="text-[10px] text-blue-600 font-black uppercase tracking-widest">Master Key</p>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-white border-4 border-black rounded-[2rem] font-black text-xs uppercase tracking-widest hover:bg-black hover:text-white transition-all shadow-[6px_6px_0_0_#000] bouncy-btn"
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
