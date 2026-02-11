import React from 'react';
import { PSU_LOGO_BASE64 } from '../assets';
import Button from './Button';

interface LoginProps {
  onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col justify-center items-center">
      <div className="max-w-md w-full bg-white shadow-md rounded-lg p-8 space-y-6">
        <div className="text-center">
            <img src={PSU_LOGO_BASE64} alt="Partido State University Logo" className="h-24 w-24 mx-auto" />
            <h2 className="mt-4 text-3xl font-bold text-gray-800">
                Performance Management System
            </h2>
            <p className="mt-2 text-sm text-gray-600">Partido State University</p>
        </div>
        
        <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); onLogin(); }}>
            <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Email address
                </label>
                <div className="mt-1">
                    <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        defaultValue="evelyn.f@psu.edu.ph"
                        className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-psu-blue focus:border-psu-blue sm:text-sm"
                    />
                </div>
            </div>

            <div>
                <label htmlFor="password"  className="block text-sm font-medium text-gray-700">
                    Password
                </label>
                <div className="mt-1">
                    <input
                        id="password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        required
                        defaultValue="password"
                        className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-psu-blue focus:border-psu-blue sm:text-sm"
                    />
                </div>
            </div>
            
            <Button type="submit" className="w-full">
                Sign In
            </Button>
        </form>
         <p className="text-center text-xs text-gray-500">
            For demonstration purposes, you can sign in with the pre-filled credentials.
        </p>
      </div>
    </div>
  );
};

export default Login;
