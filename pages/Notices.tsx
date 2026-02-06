import React, { useState, useEffect } from 'react';
import { Bell, Info, Calendar, User, Search, Filter } from 'lucide-react';
import { parentService } from '../services/parentService';

interface Notice {
    _id: string;
    title: string;
    content: string;
    sender: {
        firstName: string;
        lastName: string;
    };
    createdAt: string;
}

const Notices: React.FC = () => {
    const [notices, setNotices] = useState<Notice[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [expandedId, setExpandedId] = useState<string | null>(null);

    useEffect(() => {
        const fetchNotices = async () => {
            try {
                const data = await parentService.getAnnouncements();
                setNotices(data);
            } catch (error) {
                console.error('Error fetching notices:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchNotices();
    }, []);

    const filteredNotices = notices.filter(n =>
        n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        n.content.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8 max-w-5xl mx-auto">
            {/* Header Section */}
            <div className="bg-black text-white p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 border-4 border-black">
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600 rounded-full blur-[100px] opacity-20 -mr-32 -mt-32"></div>

                <div className="relative z-10 text-center md:text-left">
                    <h2 className="text-4xl font-black mb-3 tracking-tight">Notice Board</h2>
                    <p className="text-gray-400 font-bold uppercase tracking-widest text-sm">
                        Updates, Alerts & Announcements
                    </p>
                </div>

                <div className="relative z-10 p-5 bg-white/10 backdrop-blur-md rounded-3xl border border-white/20">
                    <Bell size={48} className="text-blue-500 animate-bounce" />
                </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:w-96 group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors" size={20} />
                    <input
                        type="text"
                        placeholder="Search notices..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-4 bg-white border-4 border-black rounded-2xl focus:outline-none focus:shadow-[4px_4px_0_0_#2563eb] transition-all font-bold"
                    />
                </div>

                <div className="flex gap-2">
                    <button className="px-6 py-4 bg-blue-50 border-4 border-blue-200 rounded-2xl flex items-center gap-2 font-black text-blue-600 hover:bg-blue-100 transition-all">
                        <Filter size={18} />
                        <span>All Notices</span>
                    </button>
                </div>
            </div>

            {/* Notices List */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    <p className="font-black text-gray-400 uppercase tracking-widest">Fetching your updates...</p>
                </div>
            ) : filteredNotices.length === 0 ? (
                <div className="text-center py-20 bg-gray-50 rounded-[2.5rem] border-4 border-dashed border-gray-200">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Bell size={32} className="text-gray-300" />
                    </div>
                    <h3 className="text-2xl font-black text-gray-900 mb-2">Silent at the moment</h3>
                    <p className="text-gray-500 font-bold">There are no notices to show right now.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {filteredNotices.map((notice) => (
                        <div
                            key={notice._id}
                            onClick={() => setExpandedId(expandedId === notice._id ? null : notice._id)}
                            className="bg-white rounded-[2rem] border-4 border-black p-5 hover:shadow-[8px_8px_0_0_#2563eb] hover:-translate-y-1 transition-all group cursor-pointer"
                        >
                            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-[10px] font-black uppercase tracking-widest">
                                            Official Notice
                                        </span>
                                        <span className="flex items-center gap-1 text-[10px] font-bold text-gray-400 uppercase">
                                            <Calendar size={12} />
                                            {new Date(notice.createdAt).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
                                        </span>
                                    </div>
                                    <h3 className="text-2xl font-black text-gray-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight">
                                        {notice.title}
                                    </h3>
                                </div>

                                <div className="flex items-center gap-3 p-2 bg-gray-50 rounded-2xl border-2 border-gray-100">
                                    <div className="w-10 h-10 rounded-xl bg-black text-white flex items-center justify-center font-black">
                                        {notice.sender?.firstName?.[0]}
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase">Posted By</p>
                                        <p className="text-xs font-black">{notice.sender?.firstName} {notice.sender?.lastName}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="prose prose-blue max-w-none">
                                <p className={`text-gray-700 font-medium leading-relaxed whitespace-pre-wrap transition-all duration-300 ${expandedId === notice._id ? '' : 'line-clamp-2'}`}>
                                    {notice.content}
                                </p>
                                {expandedId !== notice._id && notice.content.length > 100 && (
                                    <button className="text-blue-600 text-[10px] font-black uppercase tracking-widest mt-2 hover:underline">
                                        Read More
                                    </button>
                                )}
                            </div>

                            <div className="mt-4 pt-4 border-t-2 border-dashed border-gray-100 flex items-center gap-4 text-blue-600">
                                <Info size={18} />
                                <p className="text-xs font-bold uppercase tracking-widest">Important information for all concerned parties</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Notices;
