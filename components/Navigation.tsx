
import React from 'react';
import { Home, QrCode, ClipboardList, User as UserIcon, LogOut } from 'lucide-react';
import { Role } from '../types';

interface NavigationProps {
  role: Role;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onLogout: () => void;
}

const Navigation: React.FC<NavigationProps> = ({ role, activeTab, onTabChange, onLogout }) => {
  const tabs = role === 'ADMIN' 
    ? [
        { id: 'dashboard', label: 'Home', icon: Home },
        { id: 'scanner', label: 'QR', icon: QrCode },
        { id: 'reports', label: 'Laporan', icon: ClipboardList },
        { id: 'profile', label: 'Profil', icon: UserIcon },
      ]
    : [
        { id: 'dashboard', label: 'Home', icon: Home },
        { id: 'scan', label: 'Absen', icon: QrCode },
        { id: 'history', label: 'Riwayat', icon: ClipboardList },
        { id: 'profile', label: 'Profil', icon: UserIcon },
      ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-4 py-2 flex justify-around items-center z-50">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`flex flex-col items-center p-2 rounded-lg transition-colors ${
            activeTab === tab.id ? 'text-emerald-700' : 'text-slate-400'
          }`}
        >
          <tab.icon size={24} />
          <span className="text-xs mt-1">{tab.label}</span>
        </button>
      ))}
      <button 
        onClick={onLogout}
        className="flex flex-col items-center p-2 rounded-lg text-red-400"
      >
        <LogOut size={24} />
        <span className="text-xs mt-1">Keluar</span>
      </button>
    </nav>
  );
};

export default Navigation;
