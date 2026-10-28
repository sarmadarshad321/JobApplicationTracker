import React from 'react';
import { Menu, Briefcase } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = ({ onOpenMobileMenu }) => {
  const { user } = useAuth();

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'U';

  return (
    <header className="h-14 sm:h-16 bg-white border-b border-slate-200/80 px-3 sm:px-6 flex items-center justify-between md:justify-end sticky top-0 z-30 safe-top">
      {/* Mobile brand & hamburger */}
      <div className="flex items-center gap-2 md:hidden">
        <button
          onClick={onOpenMobileMenu}
          className="p-2 -ml-1 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors touch-target flex items-center justify-center"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-sm">
            <Briefcase className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
          <span className="font-bold text-slate-900 tracking-tight text-sm sm:text-base">JobTrack</span>
        </div>
      </div>

      {/* Top right quick info */}
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-semibold text-slate-800 leading-none">
            {user?.name || 'Welcome'}
          </p>
          <p className="text-xs text-slate-400 mt-1">Logged in</p>
        </div>
        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-500 text-white flex items-center justify-center font-bold text-xs shadow-sm shrink-0">
          {initials}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
