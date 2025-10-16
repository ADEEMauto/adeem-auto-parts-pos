
import React, { useState } from 'react';
import { useAuth } from '../App';
import { SHOP_NAME } from '../constants';
import { UserRole } from '../types';
import POSView from './POSView';
import InventoryView from './InventoryView';
import AdminView from './AdminView';
import { LogoutIcon } from './shared/Icons';

type View = 'pos' | 'inventory' | 'admin';

// Header Component
const Header: React.FC<{ activeView: View; setActiveView: (view: View) => void }> = ({ activeView, setActiveView }) => {
  const { currentUser, logout } = useAuth();
  
  const NavButton: React.FC<{ view: View; label: string }> = ({ view, label }) => (
    <button
      onClick={() => setActiveView(view)}
      className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
        activeView === view
          ? 'bg-white text-red-700 shadow-sm'
          : 'text-red-100 hover:bg-red-700'
      }`}
    >
      {label}
    </button>
  );

  return (
    <header className="bg-red-600 text-white shadow-md">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <h1 className="text-xl font-bold">{SHOP_NAME}</h1>
        <nav className="flex items-center space-x-2 bg-red-800 p-1 rounded-lg">
          <NavButton view="pos" label="POS" />
          {currentUser?.role === UserRole.MASTER && (
            <>
              <NavButton view="inventory" label="Inventory" />
              <NavButton view="admin" label="Admin" />
            </>
          )}
        </nav>
        <div className="flex items-center">
          <span className="text-sm mr-4">Welcome, {currentUser?.username}</span>
          <button onClick={logout} className="p-2 rounded-full hover:bg-red-700 transition-colors" title="Logout">
            <LogoutIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};


// Main Dashboard Component
const Dashboard: React.FC = () => {
  const [activeView, setActiveView] = useState<View>('pos');
  const { currentUser } = useAuth();

  // Master users can see everything, sub-users are locked to POS.
  const currentView = currentUser?.role === UserRole.SUB ? 'pos' : activeView;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header activeView={currentView} setActiveView={setActiveView} />
      <main className="container mx-auto p-4">
        {currentView === 'pos' && <POSView />}
        {currentView === 'inventory' && <InventoryView />}
        {currentView === 'admin' && <AdminView />}
      </main>
    </div>
  );
};

export default Dashboard;
