
import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  ChevronRight,
  GraduationCap,
  CreditCard,
  ClipboardCheck,
  TrendingUp,
  History,
  Users
} from 'lucide-react';
import { parentService } from '../services/parentService';
import { authService } from '../services/authService';

interface Student {
  _id: string;
  name: string;
  classLevel: number;
  stream: string;
}

const Reports: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'academic' | 'fees' | 'attendance'>('academic');
  const [children, setChildren] = useState<Student[]>([]);
  const [selectedChildId, setSelectedChildId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [academicData, setAcademicData] = useState<any[]>([]);
  const [feeData, setFeeData] = useState<any[]>([]);
  const [childDetail, setChildDetail] = useState<any>(null);

  useEffect(() => {
    const init = async () => {
      try {
        const user = authService.getCurrentUser();
        if (user && user._id) {
          const students = await parentService.getParentStudents(user._id);
          setChildren(students);
          if (students.length > 0) {
            setSelectedChildId(students[0]._id);
          }
        }
      } catch (error) {
        console.error('Failed to init reports', error);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  useEffect(() => {
    if (!selectedChildId) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        if (activeTab === 'academic') {
          const perf = await parentService.getStudentPerformance(selectedChildId);
          setAcademicData(Array.isArray(perf) ? perf : [perf].filter(p => p && p.student));
        } else if (activeTab === 'fees') {
          const receipts = await parentService.getStudentReceipts(selectedChildId);
          setFeeData(receipts);
        } else if (activeTab === 'attendance') {
          const detail = await parentService.getStudentById(selectedChildId);
          setChildDetail(detail);
        }
      } catch (error) {
        console.error('Error fetching tab data', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedChildId, activeTab]);

  const selectedChild = children.find(c => c._id === selectedChildId);

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* Header Section */}
      <div className="bg-black text-white p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 border-4 border-black">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600 rounded-full blur-[100px] opacity-20 -mr-32 -mt-32"></div>

        <div className="relative z-10 flex flex-col items-center md:items-start text-center md:text-left">
          <h2 className="text-4xl font-black mb-3 tracking-tight uppercase">Performance Reports</h2>
          <p className="text-gray-400 font-bold uppercase tracking-widest text-sm mb-6">
            Detailed insights into your child's journey
          </p>

          <div className="flex gap-2">
            {children.map(child => (
              <button
                key={child._id}
                onClick={() => setSelectedChildId(child._id)}
                className={`px-4 py-2 rounded-xl text-xs font-black transition-all border-2 ${selectedChildId === child._id
                    ? 'bg-blue-600 border-white text-white rotate-2 scale-105 shadow-[4px_4px_0_0_#fff]'
                    : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
                  }`}
              >
                {child.name}
              </button>
            ))}
          </div>
        </div>

        <div className="relative z-10 p-6 bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 hidden lg:block">
          <FileText size={56} className="text-blue-500" />
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-4 bg-gray-100 p-2 rounded-[2.5rem] border-4 border-black">
        <button
          onClick={() => setActiveTab('academic')}
          className={`flex-1 flex items-center justify-center gap-2 py-4 px-6 rounded-[2rem] font-black uppercase tracking-widest text-sm transition-all ${activeTab === 'academic'
              ? 'bg-blue-600 text-white shadow-[4px_4px_0_0_#000] border-2 border-black'
              : 'text-gray-500 hover:bg-gray-200'
            }`}
        >
          <GraduationCap size={18} />
          <span>Academic</span>
        </button>
        <button
          onClick={() => setActiveTab('fees')}
          className={`flex-1 flex items-center justify-center gap-2 py-4 px-6 rounded-[2rem] font-black uppercase tracking-widest text-sm transition-all ${activeTab === 'fees'
              ? 'bg-blue-600 text-white shadow-[4px_4px_0_0_#000] border-2 border-black'
              : 'text-gray-500 hover:bg-gray-200'
            }`}
        >
          <CreditCard size={18} />
          <span>Financials</span>
        </button>
        <button
          onClick={() => setActiveTab('attendance')}
          className={`flex-1 flex items-center justify-center gap-2 py-4 px-6 rounded-[2rem] font-black uppercase tracking-widest text-sm transition-all ${activeTab === 'attendance'
              ? 'bg-blue-600 text-white shadow-[4px_4px_0_0_#000] border-2 border-black'
              : 'text-gray-500 hover:bg-gray-200'
            }`}
        >
          <ClipboardCheck size={18} />
          <span>Attendance</span>
        </button>
      </div>

      {/* Content Area */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <div className="w-16 h-16 border-8 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="font-black text-gray-400 uppercase tracking-widest animate-pulse">Scanning records...</p>
        </div>
      ) : (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          {activeTab === 'academic' && (
            <div className="space-y-6">
              {academicData.length === 0 ? (
                <EmptyState icon={<TrendingUp size={48} />} title="No Academic Data" message="Exam results haven't been published for this term yet." />
              ) : (
                academicData.map((term, idx) => (
                  <div key={idx} className="bg-white rounded-[2.5rem] border-4 border-black p-8 hover:shadow-[12px_12px_0_0_#000] transition-all overflow-hidden group">
                    <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
                      <div className="flex items-center gap-5">
                        <div className="w-16 h-16 bg-blue-600 rounded-3xl border-4 border-black flex items-center justify-center text-white shadow-[4px_4px_0_0_#000]">
                          <GraduationCap size={32} />
                        </div>
                        <div>
                          <h4 className="text-2xl font-black text-gray-900 uppercase">{term.term} Report Card</h4>
                          <p className="text-sm font-bold text-gray-500 tracking-wider">ACADEMIC YEAR {term.academicYear}</p>
                        </div>
                      </div>
                      <button className="px-8 py-3 bg-black text-white rounded-2xl font-black flex items-center gap-2 hover:bg-blue-600 transition-all shadow-[6px_6px_0_0_#2563eb]">
                        <Download size={18} /> PDF TRANSCRIPT
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {term.subjects.map((sub: any, sIdx: number) => (
                        <div key={sIdx} className="p-6 bg-gray-50 rounded-[1.5rem] border-2 border-black hover:bg-white transition-colors">
                          <div className="flex justify-between items-start mb-4">
                            <p className="font-black text-gray-900 group-hover:text-blue-600">{sub.subject}</p>
                            <span className="text-2xl font-black">{sub.score}%</span>
                          </div>
                          <div className="w-full h-3 bg-gray-200 rounded-full border border-black overflow-hidden mb-3">
                            <div className="h-full bg-blue-600 transition-all duration-1000" style={{ width: `${sub.score}%` }}></div>
                          </div>
                          <p className="text-[10px] font-black uppercase text-gray-400">Expectation: <span className="text-blue-600">{sub.expectation}</span></p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'fees' && (
            <div className="bg-white rounded-[2.5rem] border-4 border-black overflow-hidden shadow-[12px_12px_0_0_#000]">
              <div className="p-8 border-b-4 border-black bg-blue-50/50 flex items-center justify-between">
                <h3 className="text-xl font-black flex items-center gap-3">
                  <History size={24} className="text-blue-600" />
                  Payment History
                </h3>
                <button className="p-3 bg-white border-4 border-black rounded-2xl hover:bg-gray-50 flex items-center gap-2 font-black text-xs uppercase tracking-widest">
                  <FilterIcon size={16} /> Filter
                </button>
              </div>

              {feeData.length === 0 ? (
                <div className="p-20 text-center">
                  <CreditCard size={48} className="mx-auto text-gray-300 mb-6" />
                  <p className="text-xl font-black text-gray-900 uppercase mb-2">No Payments On Record</p>
                  <p className="text-gray-500 font-bold">Try paying via the dashboard to see your receipts here.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-black text-white">
                      <tr>
                        <th className="px-8 py-5 text-left text-xs font-black uppercase tracking-widest">Receipt #</th>
                        <th className="px-8 py-5 text-left text-xs font-black uppercase tracking-widest">Term</th>
                        <th className="px-8 py-5 text-left text-xs font-black uppercase tracking-widest">Date</th>
                        <th className="px-8 py-5 text-right text-xs font-black uppercase tracking-widest">Amount</th>
                        <th className="px-8 py-5 text-right text-xs font-black uppercase tracking-widest">Balance</th>
                        <th className="px-8 py-5"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y-4 divide-black">
                      {feeData.map((receipt) => (
                        <tr key={receipt._id} className="hover:bg-blue-50/30 transition-colors">
                          <td className="px-8 py-6 font-black text-blue-600">{receipt.receiptNumber}</td>
                          <td className="px-8 py-6 font-bold">{receipt.term}</td>
                          <td className="px-8 py-6 text-sm font-bold text-gray-500">{new Date(receipt.paymentDate).toLocaleDateString()}</td>
                          <td className="px-8 py-6 text-right font-black">KES {receipt.amountPaid.toLocaleString()}</td>
                          <td className="px-8 py-6 text-right font-black text-red-600">KES {receipt.balance.toLocaleString()}</td>
                          <td className="px-8 py-6 text-right">
                            <button className="p-3 bg-gray-100 border-2 border-black rounded-xl hover:bg-black hover:text-white transition-all">
                              <Download size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'attendance' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-1 bg-black text-white p-10 rounded-[2.5rem] border-4 border-black relative overflow-hidden flex flex-col items-center justify-center text-center">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 via-transparent to-blue-600"></div>
                <ClipboardCheck size={64} className="text-blue-500 mb-6" />
                <h4 className="text-xl font-black uppercase mb-1">Overall Attendance</h4>
                <p className="text-6xl font-black mb-4">{childDetail?.attendancePercentage || '0%'}</p>
                <div className="px-4 py-2 bg-white/10 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/20">
                  Based on this academic year
                </div>
              </div>

              <div className="lg:col-span-2 bg-white rounded-[2.5rem] border-4 border-black p-8 shadow-[12px_12px_0_0_#2563eb]">
                <h3 className="text-xl font-black flex items-center gap-3 mb-8 uppercase">
                  <Users size={24} className="text-blue-600" />
                  Student Log
                </h3>

                {(!childDetail?.attendance || Object.keys(childDetail.attendance).length === 0) ? (
                  <div className="py-20 text-center">
                    <ClipboardCheck size={48} className="mx-auto text-gray-200 mb-4" />
                    <p className="font-black text-gray-400">No attendance logs found.</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
                    {Object.entries(childDetail.attendance as Record<string, string>).reverse().map(([date, status], i) => (
                      <div key={i} className="flex items-center justify-between p-5 bg-gray-50 rounded-2xl border-2 border-black">
                        <div className="flex items-center gap-4">
                          <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                          <p className="font-black text-gray-900">{new Date(date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                        </div>
                        <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter border-2 ${status === 'Present' ? 'bg-green-100 text-green-700 border-green-700' :
                            status === 'Absent' ? 'bg-red-100 text-red-700 border-red-700' :
                              'bg-yellow-100 text-yellow-700 border-yellow-700'
                          }`}>
                          {status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const EmptyState: React.FC<{ icon: React.ReactNode, title: string, message: string }> = ({ icon, title, message }) => (
  <div className="bg-white rounded-[2.5rem] border-4 border-dashed border-gray-300 p-20 text-center">
    <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-8 text-gray-300 border-4 border-gray-100">
      {icon}
    </div>
    <h4 className="text-2xl font-black text-gray-900 uppercase mb-2">{title}</h4>
    <p className="text-gray-500 font-bold max-w-sm mx-auto">{message}</p>
  </div>
);

const FilterIcon = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>
);

export default Reports;
