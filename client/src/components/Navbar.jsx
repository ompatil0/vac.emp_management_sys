import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Menu, Bell, User as UserIcon } from 'lucide-react';

const Navbar = ({ toggleSidebar }) => {
  const { user } = useContext(AuthContext);

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white px-6 shadow-sm">
      {/* Left side: Hamburger menu toggle for mobile */}
      <div className="flex items-center space-x-4">
        <button
          onClick={toggleSidebar}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden focus:outline-none"
          aria-label="Toggle sidebar"
        >
          <Menu className="h-6 w-6" />
        </button>
        <div>
          <h2 className="text-lg font-semibold text-slate-800 hidden md:block">
            Welcome back, {user?.username}!
          </h2>
          <span className="text-xs text-slate-500 md:hidden font-medium">
            Portal &gt; {user?.role}
          </span>
        </div>
      </div>

      {/* Right side: Bell icon + Profile widget */}
      <div className="flex items-center space-x-4">
        <button
          className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors focus:outline-none"
          aria-label="View notifications"
        >
          <Bell className="h-5 w-5" />
        </button>

        <div className="h-8 w-px bg-slate-200" />

        {/* User Badge display */}
        <div className="flex items-center space-x-3">
          <div className="hidden text-right lg:block">
            <p className="text-sm font-semibold text-slate-700">{user?.username}</p>
            <p className="text-xs font-medium text-slate-400">{user?.email}</p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-100 text-primary-600 font-semibold border border-primary-200">
            <UserIcon className="h-4 w-4" />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
