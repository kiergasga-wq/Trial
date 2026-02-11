import React, { useState } from 'react';
import { MOCK_USERS, PROGRAM_AREAS, COLLEGES } from '../constants';
import type { User } from '../types';
import { UserRole } from '../types';
import Button from './Button';
import PlusIcon from './icons/PlusIcon';
import TrashIcon from './icons/TrashIcon';
import EditIcon from './icons/EditIcon';

interface UserFormProps {
    user: User | null;
    onSave: (user: User) => void;
    onCancel: () => void;
}

const UserForm: React.FC<UserFormProps> = ({ user, onSave, onCancel }) => {
    const [name, setName] = useState(user?.name || '');
    const [email, setEmail] = useState(user?.email || '');
    const [role, setRole] = useState<UserRole>(user?.role || UserRole.SUBMISSION);
    const [college, setCollege] = useState(user?.college || (role === UserRole.SUBMISSION ? COLLEGES[0] : ''));
    const [assignedProgramAreaIds, setAssignedProgramAreaIds] = useState<string[]>(user?.assignedProgramAreaIds || []);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !email) {
            alert("Name and email are required.");
            return;
        }
        const savedUser: User = {
            id: user?.id || `new_${Date.now()}`,
            name,
            email,
            role,
            college: role === UserRole.SUBMISSION ? college : undefined,
            assignedProgramAreaIds: role === UserRole.VALIDATOR ? assignedProgramAreaIds : undefined,
            avatarUrl: user?.avatarUrl || `https://i.pravatar.cc/150?u=${email}`
        };
        onSave(savedUser);
    };

    const handleProgramAreaChange = (programAreaId: string) => {
        const newIds = assignedProgramAreaIds.includes(programAreaId)
            ? assignedProgramAreaIds.filter(id => id !== programAreaId)
            : [...assignedProgramAreaIds, programAreaId];
        setAssignedProgramAreaIds(newIds);
    }
    
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm mt-6 animate-fade-in-down">
        <form onSubmit={handleSave}>
            <h3 className="text-xl font-semibold text-gray-700 border-b pb-3 mb-6">{user ? 'Edit User' : 'Add New User'}</h3>
            <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Full Name</label>
                        <input type="text" name="name" id="name" value={name} onChange={(e) => setName(e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-psu-blue focus:ring-psu-blue sm:text-sm" />
                    </div>
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email Address</label>
                        <input type="email" name="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-psu-blue focus:ring-psu-blue sm:text-sm" />
                    </div>
                </div>
                <div>
                    <label htmlFor="role" className="block text-sm font-medium text-gray-700">User Role</label>
                    <select id="role" name="role" value={role} onChange={(e) => setRole(e.target.value as UserRole)} className="mt-1 block w-full rounded-md border-gray-300 py-2 pl-3 pr-10 text-base focus:border-psu-blue focus:outline-none focus:ring-psu-blue sm:text-sm">
                        {Object.values(UserRole).map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                </div>
                {role === UserRole.SUBMISSION && (
                    <div className="animate-fade-in-down">
                        <label htmlFor="college" className="block text-sm font-medium text-gray-700">College Assignment</label>
                        <select id="college" name="college" value={college} onChange={(e) => setCollege(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 py-2 pl-3 pr-10 text-base focus:border-psu-blue focus:outline-none focus:ring-psu-blue sm:text-sm">
                            {COLLEGES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>
                )}
                {role === UserRole.VALIDATOR && (
                    <div className="animate-fade-in-down">
                        <label className="block text-sm font-medium text-gray-700">Validation Assignment (Program Areas)</label>
                        <div className="mt-2 space-y-2">
                            {PROGRAM_AREAS.map(pa => (
                                <div key={pa.id} className="flex items-start">
                                    <div className="flex items-center h-5">
                                        <input
                                            id={`pa-${pa.id}`}
                                            name="programAreas"
                                            type="checkbox"
                                            checked={assignedProgramAreaIds.includes(pa.id)}
                                            onChange={() => handleProgramAreaChange(pa.id)}
                                            className="focus:ring-psu-blue h-4 w-4 text-psu-blue border-gray-300 rounded"
                                        />
                                    </div>
                                    <div className="ml-3 text-sm">
                                        <label htmlFor={`pa-${pa.id}`} className="font-medium text-gray-700">{pa.name}</label>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
            <div className="flex justify-end space-x-2 mt-6">
                <Button variant="secondary" onClick={onCancel} type="button">Cancel</Button>
                <Button type="submit">{user ? 'Save Changes' : 'Create User'}</Button>
            </div>
        </form>
      </div>
    );
};

const Admin: React.FC = () => {
    const [users, setUsers] = useState<User[]>(MOCK_USERS);
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);

    const openForm = (user: User | null = null) => {
        setEditingUser(user);
        setIsFormVisible(true);
    }

    const closeForm = () => {
        setEditingUser(null);
        setIsFormVisible(false);
    }
  
    const handleSaveUser = (userToSave: User) => {
        if (editingUser) {
            setUsers(users.map(u => u.id === userToSave.id ? userToSave : u));
        } else {
            setUsers([...users, userToSave]);
        }
        closeForm();
    };

    const handleDeleteUser = (userId: string) => {
        const userToDelete = users.find(u => u.id === userId);
        if (userToDelete?.role === UserRole.ADMIN) {
            alert("Cannot delete an Admin account.");
            return;
        }
        if (window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) {
            setUsers(users.filter(u => u.id !== userId));
        }
    }

    const getProgramAreaNames = (ids: string[] | undefined) => {
        if (!ids || ids.length === 0) return 'N/A';
        return ids.map(id => PROGRAM_AREAS.find(pa => pa.id === id)?.name).filter(Boolean).join(', ');
    }
  
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold text-gray-800">User Management</h2>
                {!isFormVisible && <Button onClick={() => openForm(null)}><PlusIcon className="mr-2"/> Add New User</Button>}
            </div>

            {isFormVisible && <UserForm user={editingUser} onSave={handleSaveUser} onCancel={closeForm} />}

            <div className="bg-white p-6 rounded-lg shadow-sm mt-6">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">Current Users</h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assignment</th>
                                <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {users.map(user => (
                                <tr key={user.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0 h-10 w-10">
                                                <img className="h-10 w-10 rounded-full" src={user.avatarUrl} alt={user.name} />
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900">{user.name}</div>
                                                <div className="text-sm text-gray-500">{user.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                            user.role === UserRole.ADMIN ? 'bg-red-100 text-red-800' :
                                            user.role === UserRole.VALIDATOR ? 'bg-blue-100 text-blue-800' :
                                            'bg-green-100 text-green-800'
                                        }`}>{user.role}</span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 max-w-xs truncate">
                                        {user.role === UserRole.SUBMISSION ? user.college : 
                                         user.role === UserRole.VALIDATOR ? getProgramAreaNames(user.assignedProgramAreaIds) : 'System-wide'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button onClick={() => openForm(user)} className="p-1 text-gray-500 hover:text-psu-dark-blue rounded-full hover:bg-gray-100 mr-2">
                                            <EditIcon />
                                        </button>
                                        <button onClick={() => handleDeleteUser(user.id)} className="p-1 text-gray-500 hover:text-red-800 rounded-full hover:bg-red-100">
                                            <TrashIcon />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Admin;