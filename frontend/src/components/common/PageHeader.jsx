import { useState, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';

const PageHeader = ({ title, subtitle, role, onLogout }) => {
  const [showMenu, setShowMenu] = useState(false);
  const { isDarkMode, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const getUserInitial = () => {
    const userId = localStorage.getItem('userId');
    return userId?.charAt(0).toUpperCase() || 'U';
  };

  const getUserName = () => {
    return localStorage.getItem('userName') || localStorage.getItem('userId') || 'User';
  };

  const roleColors = {
    'Administrator': { light: 'bg-gradient-to-r from-red-500 to-pink-500', dark: 'bg-gradient-to-r from-red-600 to-pink-600', text: 'Administrator' },
    'Admin': { light: 'bg-gradient-to-r from-red-500 to-pink-500', dark: 'bg-gradient-to-r from-red-600 to-pink-600', text: 'Admin' },
    'Operator': { light: 'bg-gradient-to-r from-green-500 to-emerald-500', dark: 'bg-gradient-to-r from-green-600 to-emerald-600', text: 'Operator' },
    'Citizen': { light: 'bg-gradient-to-r from-blue-500 to-cyan-500', dark: 'bg-gradient-to-r from-blue-600 to-cyan-600', text: 'Citizen' }
  };

  const roleConfig = roleColors[role] || roleColors['Citizen'];

  if (!mounted) return null;

  return (
    <header className="sticky top-0 z-50 glass-card border-b border-white/10 dark:border-gray-800/50 backdrop-blur-xl animate-slide-up">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left side - Title with animated gradient */}
          <div className="flex items-center space-x-4">
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-indigo-600 to-blue-500 rounded-lg blur opacity-30 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-pulse-glow"></div>
              <div className="relative w-10 h-10 bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-900/40 dark:to-blue-900/40 rounded-xl flex items-center justify-center shadow-lg border border-indigo-100 dark:border-indigo-800/40">
                <img src="/ALIS_logo.png" alt="ALIS" style={{ width:'30px', height:'30px', objectFit:'contain' }} />
              </div>
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                {title}
              </h1>
              {subtitle && (
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 animate-fade-in">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {/* Right side - Theme toggle, role badge, and user menu */}
          <div className="flex items-center space-x-4">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="relative p-2 rounded-xl bg-gradient-to-br from-gray-100 to-white dark:from-gray-800 dark:to-gray-900 
                       shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 group"
              aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              <div className="absolute -inset-0.5 bg-gradient-to-r from-amber-400 to-yellow-300 rounded-xl blur opacity-0 group-hover:opacity-30 transition duration-500"></div>
              {isDarkMode ? (
                <svg className="relative w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="relative w-5 h-5 text-gray-700 dark:text-gray-300" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                </svg>
              )}
            </button>

            {/* Role Badge - Desktop */}
            <div className="hidden md:flex items-center space-x-2">
              <div className={`relative px-4 py-2 rounded-xl ${roleConfig.light} dark:${roleConfig.dark} shadow-lg`}>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                  <span className="text-sm font-semibold text-white">{roleConfig.text}</span>
                </div>
              </div>
            </div>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="flex items-center space-x-3 focus:outline-none group"
              >
                <div className="relative">
                  <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full blur opacity-30 group-hover:opacity-100 transition duration-300"></div>
                  <div className="relative w-10 h-10 bg-gradient-to-br from-indigo-600 to-blue-500 rounded-full flex items-center justify-center shadow-lg">
                    <span className="text-white font-bold text-lg">
                      {getUserInitial()}
                    </span>
                  </div>
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    {getUserName()}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Active Session</p>
                </div>
                <svg
                  className={`w-5 h-5 text-gray-400 dark:text-gray-500 transition-transform duration-300 ${showMenu ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* Dropdown Menu */}
              {showMenu && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowMenu(false)}
                  ></div>
                  <div className="absolute right-0 mt-2 w-56 glass-card rounded-2xl shadow-2xl border border-white/20 dark:border-gray-700/30 z-20 animate-slide-up overflow-hidden">
                    <div className="p-4 border-b border-white/10 dark:border-gray-700/30">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        {getUserName()}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {role} • ID: {localStorage.getItem('userId')?.substring(0, 8)}...
                      </p>
                    </div>
                    <div className="py-2">
                      <button className="w-full text-left px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-colors flex items-center">
                        <svg className="w-4 h-4 mr-3 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        Profile Settings
                      </button>
                      <button className="w-full text-left px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-colors flex items-center">
                        <svg className="w-4 h-4 mr-3 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                        Help & Support
                      </button>
                      <div className="border-t border-white/10 dark:border-gray-700/30 my-1"></div>
                      <button
                        onClick={onLogout}
                        className="w-full text-left px-4 py-3 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex items-center"
                      >
                        <svg className="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Sign Out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Mobile role badge */}
        <div className="md:hidden mt-4 mb-2 animate-fade-in">
          <div className={`inline-flex items-center space-x-2 px-4 py-2 rounded-xl ${roleConfig.light} dark:${roleConfig.dark} shadow-lg`}>
            <div className="w-2 h-2 bg-white rounded-full"></div>
            <span className="text-sm font-semibold text-white">{roleConfig.text}</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default PageHeader;