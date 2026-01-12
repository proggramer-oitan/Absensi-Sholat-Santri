
import React from 'react';
import { Bell } from 'lucide-react';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

const Header: React.FC<HeaderProps> = ({ title, subtitle }) => {
  return (
    <header className="bg-emerald-800 text-white p-6 rounded-b-[2rem] shadow-lg mb-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
          {subtitle && <p className="text-emerald-100 text-sm mt-1">{subtitle}</p>}
        </div>
        <button className="bg-emerald-700 p-2 rounded-full relative">
          <Bell size={20} />
          <span className="absolute top-1 right-1 w-2 h-2 bg-amber-500 rounded-full border-2 border-emerald-700"></span>
        </button>
      </div>
      <div className="mt-4 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
        {['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].map((p) => (
          <div key={p} className="bg-emerald-700/50 border border-emerald-600 px-3 py-1 rounded-full text-xs whitespace-nowrap">
            {p}
          </div>
        ))}
      </div>
    </header>
  );
};

export default Header;
