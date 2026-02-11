

import React from 'react';
import DashboardIcon from './icons/DashboardIcon';
import SubmissionsIcon from './icons/SubmissionsIcon';
import AnalyticsIcon from './icons/AnalyticsIcon';
import AdminIcon from './icons/AdminIcon';
import PlusCircleIcon from './icons/PlusCircleIcon';
import { View, UserRole } from '../types';
import { PSU_LOGO_BASE64 } from '../assets';

interface SidebarProps {
  currentView: View;
  onNavigate: (view: View) => void;
  userRole: UserRole;
}

const NavItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ icon, label, isActive, onClick }) => (
  <li>
    <a
      href="#"
      onClick={(e) => {
        e.preventDefault();
        onClick();
      }}
      className={`flex items-center p-3 my-1 rounded-lg text-white hover:bg-psu-dark-blue transition-colors duration-200 ${
        isActive ? 'bg-psu-dark-blue font-semibold' : ''
      }`}
    >
      {icon}
      <span className="ml-3">{label}</span>
    </a>
  </li>
);

const Sidebar: React.FC<SidebarProps> = ({ currentView, onNavigate, userRole }) => {
  return (
    <aside className="w-64 flex-shrink-0 bg-psu-blue p-4 flex flex-col">
      <div className="flex items-center justify-center py-4 mb-4">
        <div className="bg-white p-1 rounded-full">
            <img src={PSU_LOGO_BASE64} alt="Partido State University Logo" className="h-16 w-16" />
        </div>
        <div className="ml-3 text-white">
            <h2 className="text-lg font-bold">Partido State</h2>
            <p className="text-sm">University</p>
        </div>
      </div>
      <nav className="flex-1">
        <ul>
          <NavItem
            icon={<DashboardIcon />}
            label="Dashboard"
            isActive={currentView === View.DASHBOARD}
            onClick={() => onNavigate(View.DASHBOARD)}
          />
          {userRole === UserRole.SUBMISSION && (
             <NavItem
              icon={<PlusCircleIcon />}
              label="New Submission"
              isActive={currentView === View.NEW_SUBMISSION}
              onClick={() => onNavigate(View.NEW_SUBMISSION)}
            />
          )}
          <NavItem
            icon={<SubmissionsIcon />}
            label="Performance Matrix"
            isActive={currentView === View.PERFORMANCE_MATRIX}
            onClick={() => onNavigate(View.PERFORMANCE_MATRIX)}
          />
          <NavItem
            icon={<AnalyticsIcon />}
            label="Analytics"
            isActive={currentView === View.ANALYTICS}
            onClick={() => onNavigate(View.ANALYTICS)}
          />
        </ul>
      </nav>
      {userRole === UserRole.ADMIN && (
        <div className="mt-auto">
          <ul>
            <NavItem
              icon={<AdminIcon />}
              label="User Management"
              isActive={currentView === View.ADMIN}
              onClick={() => onNavigate(View.ADMIN)}
            />
          </ul>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;