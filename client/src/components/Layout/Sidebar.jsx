import React from 'react';
import { NavLink } from 'react-router-dom';
import * as Icons from 'react-icons/md';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const menuItems = [
    { path: '/', name: 'Dashboard', icon: <Icons.MdDashboard className="text-xl" /> },
    { path: '/employees', name: 'Data Karyawan', icon: <Icons.MdPeople className="text-xl" /> },
    { path: '/criteria', name: 'Kriteria Penilaian', icon: <Icons.MdAssignment className="text-xl" /> },
    { path: '/ahp', name: 'Matriks AHP', icon: <Icons.MdAssessment className="text-xl" /> },
    { path: '/evaluations', name: 'Evaluasi', icon: <Icons.MdStar className="text-xl" /> },
    { path: '/reports', name: 'Laporan & Ranking', icon: <Icons.MdInsertChart className="text-xl" /> }
  ];

  return (
    <aside 
      className={`fixed top-0 left-0 h-screen bg-secondary border-r border-[var(--glass-border)] transition-all duration-300 z-20 
        ${isOpen ? 'w-64' : 'w-20'} 
        flex flex-col`}
    >
      <div className="h-16 flex items-center justify-center border-b border-[var(--glass-border)]">
        <h2 className={`font-bold text-gradient text-xl transition-all ${isOpen ? 'block' : 'hidden'}`}>
          AHP Eval
        </h2>
        <h2 className={`font-bold text-gradient text-xl transition-all ${!isOpen ? 'block' : 'hidden'}`}>
          AE
        </h2>
      </div>

      <nav className="flex-1 py-4 flex flex-col gap-2 px-3 overflow-y-auto">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => 
              `flex items-center p-3 rounded-md transition-all duration-200 group
              ${isActive 
                ? 'bg-gradient text-primary shadow-lg' 
                : 'text-secondary hover:bg-[var(--glass-hover)] hover:text-primary'
              }`
            }
          >
            <div className={`${isOpen ? 'mr-3' : 'mx-auto'} transition-all`}>
              {item.icon}
            </div>
            
            <span className={`whitespace-nowrap transition-all ${isOpen ? 'opacity-100 block' : 'opacity-0 hidden'}`}>
              {item.name}
            </span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
