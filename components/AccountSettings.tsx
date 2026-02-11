import React, { useState } from 'react';
import type { User } from '../types';
import Button from './Button';
import UserCircleIcon from './icons/UserCircleIcon';
import KeyIcon from './icons/KeyIcon';
import IdentificationIcon from './icons/IdentificationIcon';

interface AccountSettingsProps {
  user: User;
  onSave: (updatedUser: Partial<User>) => void;
}

const AccountSettings: React.FC<AccountSettingsProps> = ({ user, onSave }) => {
  const [activeTab, setActiveTab] = useState('profile');
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ name, email });
    alert('Profile updated successfully!');
  };

  const TabButton: React.FC<{tabId: string; label: string; icon: React.ReactNode}> = ({tabId, label, icon}) => (
    <button
        onClick={() => setActiveTab(tabId)}
        className={`flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors w-full text-left ${
            activeTab === tabId
            ? 'bg-psu-blue text-white'
            : 'text-gray-600 hover:bg-gray-200'
        }`}
    >
       {icon} <span className="ml-2">{label}</span>
    </button>
  );

  return (
    <div className="space-y-6">
        <div>
            <h2 className="text-3xl font-bold text-gray-800">Account Settings</h2>
            <p className="text-md text-gray-500 mt-1">Manage your profile and security settings.</p>
        </div>
        <div className="flex flex-col md:flex-row">
            <div className="w-full md:w-1/4 md:pr-8 mb-6 md:mb-0">
                <div className="bg-white p-4 rounded-lg shadow-sm space-y-2">
                    <TabButton tabId="profile" label="Profile" icon={<UserCircleIcon />} />
                    <TabButton tabId="security" label="Security" icon={<KeyIcon />} />
                    <TabButton tabId="role" label="Role & Permissions" icon={<IdentificationIcon />} />
                </div>
            </div>
            <div className="w-full md:w-3/4">
                <div className="bg-white p-6 rounded-lg shadow-sm animate-fade-in">
                    {activeTab === 'profile' && (
                        <form onSubmit={handleSaveProfile} className="space-y-6">
                            <h3 className="text-xl font-semibold text-gray-700">Public Profile</h3>
                            <div className="flex items-center space-x-4">
                                <img src={user.avatarUrl} alt={user.name} className="h-20 w-20 rounded-full" />
                                <Button variant="secondary">Change Avatar</Button>
                            </div>
                            <div>
                                <label htmlFor="name" className="block text-sm font-medium text-gray-700">Full Name</label>
                                <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-psu-blue focus:ring-psu-blue sm:text-sm" />
                            </div>
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email Address</label>
                                <input type="email" id="email" value={email} onChange={e => setEmail(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-psu-blue focus:ring-psu-blue sm:text-sm" />
                            </div>
                            <div className="text-right">
                                <Button type="submit">Save Changes</Button>
                            </div>
                        </form>
                    )}
                    {activeTab === 'security' && (
                        <div className="space-y-6">
                            <h3 className="text-xl font-semibold text-gray-700">Password</h3>
                             <div>
                                <label className="block text-sm font-medium text-gray-700">Current Password</label>
                                <input type="password" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm" />
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-700">New Password</label>
                                <input type="password" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm" />
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-700">Confirm New Password</label>
                                <input type="password" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm" />
                            </div>
                             <div className="text-right">
                                <Button>Update Password</Button>
                            </div>
                        </div>
                    )}
                    {activeTab === 'role' && (
                         <div className="space-y-4">
                            <h3 className="text-xl font-semibold text-gray-700">Your Role</h3>
                            <p className="text-gray-600">Your current role is <span className="font-semibold text-psu-blue">{user.role}</span>.</p>
                            <p className="text-sm text-gray-500">Role changes must be performed by another system administrator.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    </div>
  );
};

export default AccountSettings;
