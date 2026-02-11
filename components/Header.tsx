import React, { useState, useRef, useEffect } from 'react';
import type { User } from '../types';
import { View } from '../types';
import LogoutIcon from './icons/LogoutIcon';
import ChevronDownIcon from './icons/ChevronDownIcon';
import UserCircleIcon from './icons/UserCircleIcon';

interface HeaderProps {
  user: User;
  onLogout: () => void;
  onNavigate: (view: View) => void;
}

const Header: React.FC<HeaderProps> = ({ user, onLogout, onNavigate }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);


  return (
    <header className="bg-white shadow-sm p-4 flex justify-end items-center">
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="flex items-center space-x-2 p-2 rounded-md hover:bg-gray-100 focus:outline-none"
        >
          <img className="h-9 w-9 rounded-full" src={user.avatarUrl} alt={user.name} />
          <div className="text-left hidden md:block">
            <p className="text-sm font-semibold text-gray-800">{user.name}</p>
            <p className="text-xs text-gray-500">{user.role}</p>
          </div>
          <ChevronDownIcon className="h-5 w-5 text-gray-500" />
        </button>
        {dropdownOpen && (
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 animate-fade-in-down">
            <a
              href="#"
              onClick={(e) => { e.preventDefault(); onNavigate(View.ACCOUNT_SETTINGS); setDropdownOpen(false); }}
              className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              <UserCircleIcon className="mr-3"/>
              Account Settings
            </a>
            <a
              href="#"
              onClick={(e) => { e.preventDefault(); onLogout(); }}
              className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
             <LogoutIcon className="mr-3"/>
              Logout
            </a>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
