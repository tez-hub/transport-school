import React, { useState, useEffect } from 'react';
import { Search, Bell, Mail, Calendar, X, Menu, Star } from 'lucide-react';
import { messagingService } from '../services/messagingService';
import { parentService } from '../services/parentService';
import { useNavigate } from 'react-router-dom';

interface HeaderProps {
  onMenuClick?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchNotifications = async () => {
      const data = await parentService.getAnnouncements();
      setNotifications(data);
    };
    fetchNotifications();

    // Refresh every minute
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-24 bg-white border-b-4 border-black flex items-center justify-between px-6 md:px-12 sticky top-0 z-50">
      <div className="flex items-center gap-6 flex-1">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-3 bg-white border-2 border-black rounded-2xl hover:bg-blue-50 transition-colors bouncy-btn"
        >
          <Menu size={24} />
        </button>

        <div className="hidden md:flex items-center flex-1 max-w-lg">
          <div className="relative w-full">
            <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400">
              <Search size={20} />
            </span>
            <input
              type="text"
              className="block w-full pl-12 pr-4 py-4 border-4 border-black rounded-[2rem] leading-5 bg-gray-50 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-4 focus:ring-blue-100 sm:text-sm transition-all font-bold"
              placeholder="Find a friend or classroom..."
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 md:gap-6">
        <button className="hidden sm:flex w-12 h-12 items-center justify-center bg-white border-2 border-black rounded-2xl text-black hover:bg-blue-50 transition-colors bouncy-btn">
          <Calendar size={20} />
        </button>

        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className={`w-12 h-12 flex items-center justify-center border-2 border-black rounded-2xl transition-all bouncy-btn ${showNotifications ? 'bg-blue-600 text-white' : 'bg-white text-black hover:bg-blue-50'}`}
          >
            <Bell size={20} />
            {notifications.length > 0 && (
              <span className="absolute -top-1 -right-1 block h-4 w-4 rounded-full bg-red-500 border-2 border-black"></span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-6 w-80 bg-white border-4 border-black rounded-[2.5rem] shadow-[12px_12px_0_0_#000] z-50 animate-in fade-in zoom-in-95 origin-top-right overflow-hidden">
              <div className="p-4 border-b-4 border-black bg-blue-50 flex items-center justify-between">
                <h4 className="font-black text-base">Alerts!</h4>
                <button onClick={() => setShowNotifications(false)} className="text-black hover:text-blue-600">
                  <X size={18} />
                </button>
              </div>
              <div className="max-h-[60vh] overflow-y-auto divide-y-2 divide-gray-100 p-2">
                {notifications.length > 0 ? notifications.map((note) => (
                  <div
                    key={note._id}
                    onClick={() => {
                      setShowNotifications(false);
                      navigate('/portal/notices');
                    }}
                    className="p-4 hover:bg-blue-50 transition-colors rounded-2xl mb-1 cursor-pointer"
                  >
                    <p className="text-sm font-black text-gray-900 mb-0.5">{note.title}</p>
                    <p className="text-sm text-gray-500 font-medium leading-relaxed line-clamp-2">{note.content}</p>
                    <p className="text-[10px] text-gray-400 mt-2 font-black uppercase tracking-widest">
                      {new Date(note.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                )) : (
                  <div className="p-12 text-center text-gray-400">
                    <Star size={32} className="mx-auto mb-4 opacity-20" />
                    <p className="text-sm font-black uppercase">No magic news yet.</p>
                  </div>
                )}
              </div>
              <div className="p-4 bg-gray-50 text-center border-t-2 border-gray-100">
                <button
                  onClick={() => {
                    setShowNotifications(false);
                    navigate('/portal/notices');
                  }}
                  className="text-xs font-black text-blue-600 uppercase tracking-widest hover:underline"
                >
                  View All Notices
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="h-10 w-1 bg-gray-200 mx-2 hidden sm:block rounded-full"></div>

        <div className="flex items-center gap-4">
          <div className="hidden lg:block text-right">
            <p className="text-sm font-black text-gray-900">EduControl</p>
            <div className="flex items-center justify-end gap-2">
              <span className="text-[10px] text-blue-600 font-black uppercase tracking-widest">Active Adventure</span>
              <div className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></div>
            </div>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-black text-white flex items-center justify-center font-black text-xl border-2 border-white rotate-3 shadow-[4px_4px_0_0_#2563eb]">
            A
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
