import React, { useState } from 'react';
import {
  GraduationCap,
  Users,
  Calendar,
  ClipboardList,
  BookOpen,
  Settings,
  Home,
  Menu,
  X,
  Award,
  UserCog,
  LogOut,
  User,
} from 'lucide-react';
import { useStore } from '../store';

interface NavItem {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
}

interface SidebarProps {
  onNavigate: (page: string) => void;
}

export default function Sidebar({ onNavigate }: SidebarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const currentUser = useStore((state) => state.currentUser);
  const logout = useStore((state) => state.logout);

  const navItems: NavItem[] = [
    { label: 'Dashboard', icon: <Home size={20} />, onClick: () => handleNavClick('dashboard') },
    { label: 'Students', icon: <Users size={20} />, onClick: () => handleNavClick('students') },
    { label: 'Attendance', icon: <Calendar size={20} />, onClick: () => handleNavClick('attendance') },
    { label: 'Grades', icon: <GraduationCap size={20} />, onClick: () => handleNavClick('grades') },
    { label: 'Results', icon: <Award size={20} />, onClick: () => handleNavClick('results') },
    { label: 'Notes', icon: <ClipboardList size={20} />, onClick: () => handleNavClick('notes') },
    { label: 'Academic', icon: <BookOpen size={20} />, onClick: () => handleNavClick('academic') },
    ...(currentUser?.role === 'admin' ? [{ label: 'Agent Management', icon: <UserCog size={20} />, onClick: () => handleNavClick('agents') }] : []),
    { label: 'Settings', icon: <Settings size={20} />, onClick: () => handleNavClick('settings') },
  ];

  const handleNavClick = (page: string) => {
    onNavigate(page);
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-gray-900 text-white"
      >
        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <div
        className={`${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 fixed left-0 top-0 w-64 h-screen bg-gray-900 text-white p-4 transition-transform duration-200 ease-in-out z-40 flex flex-col`}
      >
        <div className="flex items-center space-x-2 mb-8 mt-4 lg:mt-0">
          <GraduationCap size={32} className="text-blue-400" />
          <h1 className="text-xl font-bold">EduManager</h1>
        </div>
        
        {currentUser && (
          <div className="mb-6 p-3 bg-gray-800 rounded-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center font-semibold">
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{currentUser.name}</p>
                <p className="text-xs text-gray-400 capitalize">{currentUser.role}</p>
              </div>
            </div>
          </div>
        )}
        
        <nav className="space-y-2 flex-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={item.onClick}
              className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-gray-800 transition-colors"
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        
        <div className="mt-4 pt-4 border-t border-gray-800">
          <button
            onClick={() => {
              logout();
              handleNavClick('login');
            }}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-red-900 transition-colors text-red-400"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </>
  );
}