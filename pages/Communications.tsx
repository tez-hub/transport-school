import React, { useState, useEffect } from 'react';
import { messagingService, MessageLog } from '../services/messagingService';
import { adminService } from '../services/adminService';
import {
  MessageSquare,
  Bell,
  Send,
  Sparkles,
  Users,
  History,
  ShieldCheck,
  Smartphone,
  Info,
  Loader2,
  CheckCircle2,
  Trash2
} from 'lucide-react';

const Communications: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'sms' | 'push' | 'history'>('sms');
  const [classes, setClasses] = useState<any[]>([]);
  const [recipientGroup, setRecipientGroup] = useState('All Parents');
  const [content, setContent] = useState('');
  const [pushTitle, setPushTitle] = useState('');
  const [isDrafting, setIsDrafting] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [logs, setLogs] = useState<any[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  useEffect(() => {
    const fetchClasses = async () => {
      const data = await adminService.getClassGroups();
      setClasses(data);
    };
    fetchClasses();
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setLoadingLogs(true);
    const history = await messagingService.getHistory();
    setLogs(history);
    setLoadingLogs(false);
  };

  const handleDeleteLog = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this notification record?')) {
      const success = await messagingService.deleteLog(id);
      if (success) {
        setLogs(logs.filter(log => log.id !== id));
      } else {
        alert('Failed to delete notification');
      }
    }
  };

  const handleAIDraft = async () => {
    setIsDrafting(true);
    const context = activeTab === 'sms' ? "Meeting tomorrow at 4 PM" : "Emergency closure due to weather";
    const draft = await messagingService.generateMessageDraft(content || context);
    if (activeTab === 'sms') {
      setContent(draft || "");
    } else {
      setPushTitle("School Alert");
      setContent(draft || "");
    }
    setIsDrafting(false);
  };

  const handleSend = async () => {
    setIsSending(true);
    let success = false;
    if (activeTab === 'sms') {
      success = await messagingService.sendBulkSMS(recipientGroup, content);
    } else {
      success = await messagingService.sendPushNotification(pushTitle, content, recipientGroup);
    }

    if (success) {
      setSentSuccess(true);
      setContent('');
      setPushTitle('');
      setTimeout(() => setSentSuccess(false), 3000);
    }
    setIsSending(false);
    fetchLogs(); // Refresh logs after sending
  };



  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-gray-900 flex items-center gap-2">
            <MessageSquare className="text-blue-600" /> Communication Hub
          </h2>
          <p className="text-gray-500 font-medium">Bulk SMS and Real-time Push Notifications center.</p>
        </div>
        <div className="p-3 bg-white border border-gray-200 rounded-xl shadow-sm flex items-center gap-4">
          <div className="text-center px-4">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">SMS Credits</p>
            <p className="text-xl font-black text-blue-600">4,820</p>
          </div>
        </div>
      </div>

      <div className="flex bg-white rounded-xl border border-gray-200 p-1 shadow-sm w-fit">
        <button
          onClick={() => setActiveTab('sms')}
          className={`px-6 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'sms' ? 'bg-black text-white shadow-lg' : 'text-gray-500 hover:bg-gray-50'}`}
        >
          <Smartphone size={16} /> Bulk SMS
        </button>
        <button
          onClick={() => setActiveTab('push')}
          className={`px-6 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'push' ? 'bg-black text-white shadow-lg' : 'text-gray-500 hover:bg-gray-50'}`}
        >
          <Bell size={16} /> Push Alerts
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-6 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'history' ? 'bg-black text-white shadow-lg' : 'text-gray-500 hover:bg-gray-50'}`}
        >
          <History size={16} /> Logs
        </button>
      </div>

      {activeTab !== 'history' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-sm p-8 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">New {activeTab.toUpperCase()} Campaign</h3>
              <button
                onClick={handleAIDraft}
                disabled={isDrafting}
                className="flex items-center gap-2 text-xs font-bold text-blue-600 bg-blue-50 px-3 py-2 rounded-xl hover:bg-blue-100 transition-colors"
              >
                {isDrafting ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                {isDrafting ? 'Drafting...' : 'Gemini AI Draft'}
              </button>
            </div>

            <div className="space-y-4">
              {activeTab === 'push' && (
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Notification Title</label>
                  <input
                    type="text"
                    value={pushTitle}
                    onChange={(e) => setPushTitle(e.target.value)}
                    placeholder="e.g. Emergency Alert"
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-600 outline-none"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Recipient Group</label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <select
                    value={recipientGroup}
                    onChange={(e) => setRecipientGroup(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-600 outline-none appearance-none"
                  >
                    <optgroup label="General Groups">
                      <option>All Parents</option>
                      <option>All Teachers</option>
                      <option>Staff Only</option>
                    </optgroup>

                    <optgroup label="Target Specific Grades">
                      {Array.from(new Set(classes.map(c => Number(c.classLevel))))
                        .map(n => Number(n))
                        .filter(n => !isNaN(n))
                        .sort((a, b) => a - b)
                        .map(level => (
                          <option key={`grade-${level}`}>Grade {level} Parents</option>
                        ))}
                    </optgroup>

                    <optgroup label="Specific Classes (by Stream)">
                      {[...classes]
                        .filter(cls => cls.stream)
                        .sort((a, b) => (Number(a.classLevel) || 0) - (Number(b.classLevel) || 0))
                        .map((cls, idx) => (
                          <option key={`class-${idx}`}>Grade {cls.classLevel} {cls.stream} Parents</option>
                        ))}
                    </optgroup>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center px-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Message Content</label>
                  <span className={`text-[10px] font-bold ${content.length > 160 ? 'text-red-500' : 'text-gray-400'}`}>
                    {content.length} / 160 Characters
                  </span>
                </div>
                <textarea
                  rows={5}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Type your message here..."
                  className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-blue-600 outline-none resize-none"
                ></textarea>
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between">
              {sentSuccess && (
                <div className="flex items-center gap-2 text-green-600 font-bold text-sm">
                  <CheckCircle2 size={18} /> Dispatched Successfully
                </div>
              )}
              <button
                onClick={handleSend}
                disabled={isSending || !content}
                className={`ml-auto px-8 py-3 bg-black text-white rounded-xl font-black text-sm hover:bg-gray-800 transition-all flex items-center gap-2 shadow-xl shadow-gray-200 active:scale-95 disabled:bg-gray-300 disabled:cursor-not-allowed`}
              >
                {isSending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                {isSending ? 'Sending...' : `Send ${activeTab.toUpperCase()}`}
              </button>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-blue-600 text-white p-6 rounded-2xl shadow-xl shadow-blue-100">
              <ShieldCheck className="mb-4" size={28} />
              <h4 className="font-bold mb-2">Compliance Alert</h4>
              <p className="text-xs text-blue-100 leading-relaxed font-medium">
                Ensure all messages comply with educational data privacy laws. Promotional content is prohibited through the school portal.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
              <h4 className="font-bold text-sm mb-4 flex items-center gap-2"><Info size={16} className="text-blue-600" /> Carrier Status</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500 font-bold">SMS Gateway</span>
                  <span className="text-green-600 font-bold flex items-center gap-1"><div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div> Online</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500 font-bold">Push Server</span>
                  <span className="text-green-600 font-bold flex items-center gap-1"><div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div> Online</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-2">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Recipient Group</th>
                <th className="px-6 py-4">Message Summary</th>
                <th className="px-6 py-4">Timestamp</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loadingLogs ? (
                <tr><td colSpan={5} className="p-8 text-center text-gray-500">Loading history...</td></tr>
              ) : logs.length > 0 ? logs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${log.type === 'SMS' ? 'bg-blue-100 text-blue-600' : 'bg-black text-white'}`}>
                      {log.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs font-bold text-gray-900">{log.recipient}</td>
                  <td className="px-6 py-4 text-xs text-gray-500 max-w-xs truncate">{log.content}</td>
                  <td className="px-6 py-4 text-xs font-bold text-gray-400">{log.timestamp}</td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleDeleteLog(log.id)}
                      className="text-red-500 hover:text-red-700 p-2 hover:bg-red-50 rounded-full transition-colors"
                      title="Delete Record"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="py-20 text-center text-gray-400 italic">No message history available.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Communications;
