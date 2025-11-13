import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Academic from './pages/Academic';
import Students from './pages/Students';
import Attendance from './pages/Attendance';
import Grades from './pages/Grades';
import Notes from './pages/Notes';
import Settings from './pages/Settings';
import Results from './pages/Results';
import Login from './pages/Login';
import AgentManagement from './pages/AgentManagement';
import DataInitializer from './components/TestData/DataInitializer';
import ProtectedRoute from './components/ProtectedRoute';
import { useStore } from './store';

function App() {
  const [currentPage, setCurrentPage] = useState('login');
  const isAuthenticated = useStore((state) => state.isAuthenticated);
  
  useEffect(() => {
    if (isAuthenticated && currentPage === 'login') {
      setCurrentPage('dashboard');
    } else if (!isAuthenticated && currentPage !== 'login') {
      setCurrentPage('login');
    }
  }, [isAuthenticated]);

  const renderPage = () => {
    if (currentPage === 'login') {
      return <Login onNavigate={setCurrentPage} />;
    }
    
    switch (currentPage) {
      case 'dashboard':
        return (
          <ProtectedRoute>
            <Dashboard onNavigate={setCurrentPage} />
          </ProtectedRoute>
        );
      case 'academic':
        return (
          <ProtectedRoute>
            <Academic />
          </ProtectedRoute>
        );
      case 'students':
        return (
          <ProtectedRoute>
            <Students />
          </ProtectedRoute>
        );
      case 'attendance':
        return (
          <ProtectedRoute>
            <Attendance />
          </ProtectedRoute>
        );
      case 'grades':
        return (
          <ProtectedRoute>
            <Grades />
          </ProtectedRoute>
        );
      case 'notes':
        return (
          <ProtectedRoute>
            <Notes />
          </ProtectedRoute>
        );
      case 'agents':
        return (
          <ProtectedRoute allowedRoles={['admin']}>
            <AgentManagement />
          </ProtectedRoute>
        );
      case 'settings':
        return (
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        );
      case 'results':
        return (
          <ProtectedRoute>
            <Results />
          </ProtectedRoute>
        );
      default:
        return (
          <div className="card">
            <p className="text-gray-600">Select a section from the sidebar to get started.</p>
          </div>
        );
    }
  };

  if (currentPage === 'login') {
    return (
      <>
        {renderPage()}
        <DataInitializer />
      </>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar onNavigate={setCurrentPage} />
      <main className="flex-1 lg:ml-64 p-4 lg:p-8 pt-16 lg:pt-8">
        <div className="max-w-7xl mx-auto">
          <header className="mb-8">
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 capitalize">{currentPage}</h1>
            <p className="text-gray-600 mt-2">Manage your classroom with ease</p>
          </header>
          {renderPage()}
        </div>
      </main>
      <DataInitializer />
    </div>
  );
}

export default App;