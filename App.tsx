import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import PerformanceMatrix from './components/PerformanceMatrix';
import Admin from './components/Admin';
import Login from './components/Login';
import AccountSettings from './components/AccountSettings';
import NewSubmission from './components/NewSubmission';
import Analytics from './components/Analytics';
import { View, UserRole, User } from './types';
import { MOCK_USERS } from './constants';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD);
  const [selectedCollege, setSelectedCollege] = useState<string | null>(null);

  const handleLogin = () => {
    // In a real app, this would involve auth. Here we just pick a mock user.
    setUser(MOCK_USERS[1]); 
    setCurrentView(View.DASHBOARD);
  };

  const handleLogout = () => {
    setUser(null);
  };

  const handleNavigate = (view: View) => {
    if (view === View.PERFORMANCE_MATRIX && selectedCollege === null) {
        setSelectedCollege('UNIVERSITY'); // Default to university view if no college is selected
    }
    if (view !== View.PERFORMANCE_MATRIX) {
        setSelectedCollege(null); // Reset college selection when leaving matrix view
    }
    setCurrentView(view);
  };

  const handleViewCollege = (college: string) => {
    setSelectedCollege(college);
    setCurrentView(View.PERFORMANCE_MATRIX);
  };

  const handleBackToDashboard = () => {
    setSelectedCollege(null);
    setCurrentView(View.DASHBOARD);
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const renderContent = () => {
    switch (currentView) {
      case View.DASHBOARD:
        return <Dashboard onViewCollege={handleViewCollege} user={user} />;
      case View.NEW_SUBMISSION:
        return user.role === UserRole.SUBMISSION ? <NewSubmission user={user} /> : <p>Access Denied</p>;
      case View.PERFORMANCE_MATRIX:
        return <PerformanceMatrix college={selectedCollege || 'UNIVERSITY'} year={2024} userRole={user.role} onBackToDashboard={handleBackToDashboard}/>;
      case View.ANALYTICS:
        return <Analytics user={user} />;
      case View.ADMIN:
        return user.role === UserRole.ADMIN ? <Admin /> : <p>Access Denied</p>;
      case View.ACCOUNT_SETTINGS:
        return <AccountSettings user={user} onSave={() => { /* no-op */ }} />;
      default:
        return <Dashboard onViewCollege={handleViewCollege} user={user} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 font-sans">
      <Sidebar currentView={currentView} onNavigate={handleNavigate} userRole={user.role} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header user={user} onLogout={handleLogout} onNavigate={handleNavigate} />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-8">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;