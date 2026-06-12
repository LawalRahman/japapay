/**
 * @fileoverview Layout.tsx provides the global application shell, sidebar navigation, and user context headers.
 */
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { getSocket } from '../utils/socket';
import { fundWithFriendbot } from '../utils/stellar';
import {
  LayoutDashboard,
  FileSpreadsheet,
  MessageSquare,
  User,
  LogOut,
  Bell,
  Coins,
  Menu,
  X,
  Loader2,
  Check,
} from 'lucide-react';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Notification States
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isNotifDropdownOpen, setIsNotifDropdownOpen] = useState(false);

  // Faucet States
  const [isFaucetOpen, setIsFaucetOpen] = useState(false);
  const [faucetAddress, setFaucetAddress] = useState('');
  const [faucetLoading, setFaucetLoading] = useState(false);
  const [faucetSuccess, setFaucetSuccess] = useState(false);

  useEffect(() => {
    if (!user) return;
    
    // Fetch notifications
    const fetchNotifications = async () => {
      try {
        const res = await api.get('/notifications');
        setNotifications(res.data);
        setUnreadCount(res.data.filter((n: any) => !n.isRead).length);
      } catch (err) {
        console.error('Failed to load notifications');
      }
    };

    fetchNotifications();

    // Listen to real-time events via Socket.IO
    const socket = getSocket(user.id);
    
    socket.on('messageReceived', () => {
      fetchNotifications();
    });

    return () => {
      socket.off('messageReceived');
    };
  }, [user]);

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error(err);
    }
  };

  const markOneRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error(err);
    }
  };

  const handleFaucetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!faucetAddress) return;
    setFaucetLoading(true);
    setFaucetSuccess(false);
    
    const success = await fundWithFriendbot(faucetAddress);
    setFaucetLoading(false);
    if (success) {
      setFaucetSuccess(true);
      setTimeout(() => {
        setIsFaucetOpen(false);
        setFaucetSuccess(false);
        setFaucetAddress('');
      }, 2000);
    } else {
      alert('Failed to fund account. Friendbot might be rate-limited. Try again shortly.');
    }
  };

  const getNavigationLinks = () => {
    if (!user) return [];
    
    const links = [
      {
        name: 'Dashboard',
        path: user.role === 'FREELANCER' ? '/dashboard/freelancer' : user.role === 'CLIENT' ? '/dashboard/client' : '/dashboard/admin',
        icon: LayoutDashboard
      },
      {
        name: 'Invoices',
        path: '/invoices',
        icon: FileSpreadsheet
      },
      {
        name: 'Chat Room',
        path: '/chat',
        icon: MessageSquare
      },
      {
        name: 'Profile Settings',
        path: '/profile',
        icon: User
      }
    ];

    return links;
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* SIDEBAR FOR DESKTOP */}
      <aside className="hidden md:flex md:flex-col md:w-64 bg-slate-900 border-r border-slate-800 text-slate-400 flex-shrink-0">
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800">
          <Link to="/" className="flex items-center space-x-2">
            <span className="text-xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              AfriPay
            </span>
            <span className="text-[10px] bg-slate-800 text-slate-300 font-semibold px-2 py-0.5 rounded-full border border-slate-700">
              TESTNET
            </span>
          </Link>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {getNavigationLinks().map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.name}
                to={link.path}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-medium ${
                  isActive
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-900/30'
                    : 'hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`} />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-800 space-y-2">
          {/* Faucet Trigger Button */}
          <button
            onClick={() => {
              if (user?.role === 'FREELANCER' && user.profile?.walletAddress) {
                setFaucetAddress(user.profile.walletAddress);
              }
              setIsFaucetOpen(true);
            }}
            className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-purple-900/40 to-blue-900/40 hover:from-purple-900/60 hover:to-blue-900/60 border border-purple-500/20 hover:border-purple-500/40 text-purple-200 text-xs py-2 px-3 rounded-xl transition-all"
          >
            <Coins className="h-4 w-4 text-purple-400" />
            <span>Fund Wallet Faucet</span>
          </button>
          
          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-red-950/20 hover:text-red-300 text-slate-400 text-sm font-medium transition-colors"
          >
            <LogOut className="h-5 w-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MOBILE NAV OVERLAY */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden bg-slate-900/60 backdrop-blur-sm animate-fade-in" onClick={() => setIsMobileMenuOpen(false)}>
          <aside className="w-64 max-w-xs bg-slate-900 text-slate-400 p-6 flex flex-col h-full space-y-6 animate-fade-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <span className="text-xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">AfriPay</span>
              <button onClick={() => setIsMobileMenuOpen(false)} className="p-1 rounded-lg hover:bg-slate-800 text-slate-300">
                <X className="h-6 w-6" />
              </button>
            </div>

            <nav className="flex-1 space-y-1">
              {getNavigationLinks().map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.name}
                    to={link.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-md'
                        : 'hover:bg-slate-800 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-slate-800 space-y-2">
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsFaucetOpen(true);
                }}
                className="w-full flex items-center justify-center space-x-2 bg-slate-800 hover:bg-slate-700 text-purple-300 text-xs py-2 px-3 rounded-xl"
              >
                <Coins className="h-4 w-4" />
                <span>Wallet Faucet</span>
              </button>
              <button
                onClick={handleLogout}
                className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-red-950/20 hover:text-red-300 text-sm font-medium"
              >
                <LogOut className="h-5 w-5" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* TOP NAVBAR */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between flex-shrink-0 relative z-30">
          <div className="flex items-center space-x-4">
            {/* Mobile menu trigger */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-1 rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <Menu className="h-6 w-6" />
            </button>
            
            {/* Page title */}
            <h1 className="text-lg font-semibold text-slate-800 capitalize hidden sm:block">
              {location.pathname.split('/').pop()?.replace('-', ' ')}
            </h1>
          </div>

          <div className="flex items-center space-x-4">
            {/* Notification Bell with Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsNotifDropdownOpen(!isNotifDropdownOpen)}
                className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-full transition-colors relative"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-4 w-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[9px] font-bold">
                    {unreadCount}
                  </span>
                )}
              </button>

              {isNotifDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700">Notifications</span>
                    {unreadCount > 0 && (
                      <button onClick={markAllRead} className="text-[10px] text-purple-600 hover:text-purple-700 font-medium">
                        Mark all as read
                      </button>
                    )}
                  </div>
                  
                  <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-400">No notifications yet</div>
                    ) : (
                      notifications.map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => markOneRead(notif.id)}
                          className={`p-3 text-xs transition-colors cursor-pointer ${
                            notif.isRead ? 'bg-white hover:bg-slate-50' : 'bg-purple-50/50 hover:bg-purple-50'
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <span className="font-semibold text-slate-800">{notif.title}</span>
                            {!notif.isRead && (
                              <span className="h-2 w-2 bg-purple-600 rounded-full flex-shrink-0 mt-1" />
                            )}
                          </div>
                          <p className="text-slate-500 mt-1">{notif.body}</p>
                          <span className="text-[9px] text-slate-400 mt-1 block">
                            {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile widget */}
            <div className="flex items-center space-x-3 border-l border-slate-200 pl-4">
              <div className="h-9 w-9 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white font-bold shadow-md shadow-purple-500/20">
                {user?.name.charAt(0)}
              </div>
              <div className="text-left hidden sm:block">
                <div className="text-sm font-semibold text-slate-800">{user?.name}</div>
                <div className="text-xs text-slate-400 font-medium capitalize">{user?.role.toLowerCase()}</div>
              </div>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT CONTAINER */}
        <main className="flex-1 overflow-y-auto p-6 bg-slate-50 relative">
          {children}
        </main>
      </div>

      {/* FAUCET MODAL */}
      {isFaucetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                <Coins className="h-5 w-5 text-purple-600" />
                <span>Stellar Faucet XLM</span>
              </h3>
              <button
                onClick={() => setIsFaucetOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-100 rounded-lg"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <p className="text-slate-500 text-xs mb-4">
              Submit your Stellar Testnet wallet address below to instantly fund it with 10,000 testnet XLM.
            </p>
            
            <form onSubmit={handleFaucetSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Stellar Public Key (Wallet Address)
                </label>
                <input
                  type="text"
                  required
                  placeholder="G..."
                  value={faucetAddress}
                  onChange={(e) => setFaucetAddress(e.target.value)}
                  disabled={faucetLoading || faucetSuccess}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent text-sm bg-slate-50 font-mono disabled:opacity-50"
                />
              </div>

              <button
                type="submit"
                disabled={faucetLoading || faucetSuccess || !faucetAddress}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-2 px-4 rounded-xl text-sm transition-all shadow-md shadow-purple-600/20 flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                {faucetLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Funding Account...</span>
                  </>
                ) : faucetSuccess ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Account Funded!</span>
                  </>
                ) : (
                  <span>Fund Address</span>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
