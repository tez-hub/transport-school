import React, { useState, useEffect, useMemo } from 'react';
import { adminService } from '../services/adminService';
import {
  Settings2,
  UserCircle,
  Save,
  CheckCircle,
  HelpCircle,
  TrendingUp,
  School,
  Loader2,
  AlertCircle,
  Plus,
  Trash2,
  X,
  ChevronRight
} from 'lucide-react';

interface FeeItem {
  _id?: string;
  name: string;
  amount: number;
}

interface ClassSetting {
  classLevel: number;
  grade: string;
  teacherId: string;
  items: FeeItem[];
  stream: string;
}

const FeeItemsModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  grade: string;
  items: FeeItem[];
  onSave: (items: FeeItem[]) => void;
}> = ({ isOpen, onClose, grade, items: initialItems, onSave }) => {
  const [items, setItems] = useState<FeeItem[]>(initialItems);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  if (!isOpen) return null;

  const addItem = () => {
    setItems([...items, { name: '', amount: 0 }]);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: keyof FeeItem, value: any) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const total = items.reduce((acc, item) => acc + (Number(item.amount) || 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div>
            <h3 className="text-xl font-black text-gray-900 leading-none">Fee Breakdown</h3>
            <p className="text-xs font-bold text-blue-600 mt-1 uppercase tracking-wider">{grade}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white rounded-xl transition-colors text-gray-400 hover:text-gray-900 border border-transparent hover:border-gray-100 shadow-sm">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 max-h-[400px] overflow-y-auto space-y-4">
          {items.map((item, index) => (
            <div key={index} className="flex gap-3 items-start animate-in slide-in-from-top-2 duration-200">
              <div className="flex-1 space-y-2">
                <input
                  placeholder="Item Name (e.g. Tuition)"
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none"
                  value={item.name}
                  onChange={(e) => updateItem(index, 'name', e.target.value)}
                />
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-gray-400">KES</span>
                  <input
                    type="number"
                    placeholder="Amount"
                    className="w-full pl-12 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none text-right"
                    value={item.amount}
                    onChange={(e) => updateItem(index, 'amount', parseFloat(e.target.value) || 0)}
                  />
                </div>
              </div>
              <button
                onClick={() => removeItem(index)}
                className="mt-1 p-2.5 text-red-500 hover:bg-red-50 rounded-xl transition-all hover:scale-105 active:scale-95"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}

          {items.length === 0 && (
            <div className="text-center py-8 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
              <p className="text-sm font-bold text-gray-400">No fee items added yet</p>
            </div>
          )}
        </div>

        <div className="p-6 bg-gray-50/50 border-t border-gray-100 space-y-4">
          <div className="flex items-center justify-between px-2">
            <span className="text-sm font-black text-gray-900">Total Term Fee</span>
            <span className="text-2xl font-black text-blue-600">KES {total.toLocaleString()}</span>
          </div>

          <div className="flex gap-3">
            <button
              onClick={addItem}
              className="flex-1 bg-white border-2 border-gray-200 text-gray-900 px-4 py-3 rounded-2xl font-black text-sm hover:border-blue-600 hover:text-blue-600 transition-all flex items-center justify-center gap-2"
            >
              <Plus size={18} /> Add Item
            </button>
            <button
              onClick={() => onSave(items)}
              className="flex-1 bg-black text-white px-6 py-3 rounded-2xl font-black text-sm hover:bg-gray-800 transition-all shadow-lg shadow-gray-200"
            >
              Save Breakdown
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const ClassManagement: React.FC = () => {
  const [teachers, setTeachers] = useState<any[]>([]);
  const [classSettings, setClassSettings] = useState<ClassSetting[]>([]);
  const [originalSettings, setOriginalSettings] = useState<ClassSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Modal state
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    classLevel: number | null;
    grade: string;
    items: FeeItem[];
  }>({
    isOpen: false,
    classLevel: null,
    grade: '',
    items: []
  });

  const academicYear = new Date().getFullYear();
  const term = 1;

  const fetchData = async () => {
    try {
      setLoading(true);
      const [teachersRes, feesRes] = await Promise.all([
        adminService.getAllTeachers(),
        adminService.getAllClassFees()
      ]);

      const transformedTeachers = teachersRes.map((t: any) => ({
        id: t._id,
        name: `${t.firstName || ''} ${t.lastName || t.name || ''}`.trim(),
        assignedClass: t.teacherInfo ? { level: t.teacherInfo.classLevel, stream: t.teacherInfo.stream } : null
      }));
      setTeachers(transformedTeachers);

      const levels = [-2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
      const settings: ClassSetting[] = levels.map(level => {
        const gradeName = level === -2 ? 'PG' : level === -1 ? 'PP1' : level === 0 ? 'PP2' : `Grade ${level}`;
        const feeRecord = (feesRes || []).find((f: any) => f.classLevel === level && f.term === term && f.academicYear === academicYear);
        const assignedTeacher = transformedTeachers.find(t => t.assignedClass?.level === level);

        return {
          classLevel: level,
          grade: gradeName,
          teacherId: assignedTeacher?.id || '',
          items: feeRecord ? feeRecord.items : [{ name: 'Tuition', amount: 0 }],
          stream: 'A'
        };
      });

      setClassSettings(settings);
      setOriginalSettings(JSON.parse(JSON.stringify(settings)));
    } catch (err) {
      console.error('Error fetching class management data:', err);
      setError('Failed to load settings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const updateTeacher = (classLevel: number, teacherId: string) => {
    setClassSettings(prev => prev.map(s => s.classLevel === classLevel ? { ...s, teacherId } : s));
  };

  const openFeeModal = (setting: ClassSetting) => {
    setModalState({
      isOpen: true,
      classLevel: setting.classLevel,
      grade: setting.grade,
      items: setting.items
    });
  };

  const handleFeeSave = (items: FeeItem[]) => {
    if (modalState.classLevel !== null) {
      setClassSettings(prev => prev.map(s =>
        s.classLevel === modalState.classLevel ? { ...s, items } : s
      ));
    }
    setModalState({ ...modalState, isOpen: false });
  };

  const handleSave = async () => {
    setSaveStatus('Saving changes...');
    setError(null);
    try {
      const changedSettings = classSettings.filter(setting => {
        const original = originalSettings.find(o => o.classLevel === setting.classLevel);
        const itemsChanged = JSON.stringify(setting.items) !== JSON.stringify(original?.items);
        return !original || original.teacherId !== setting.teacherId || itemsChanged;
      });

      if (changedSettings.length === 0) {
        setSaveStatus('No changes to save.');
        setTimeout(() => setSaveStatus(null), 2000);
        return;
      }

      await Promise.all(changedSettings.map(async (setting) => {
        const original = originalSettings.find(o => o.classLevel === setting.classLevel);
        const promises = [];

        if (setting.teacherId !== original?.teacherId) {
          if (setting.teacherId) {
            promises.push(adminService.assignClassTeacher({
              userId: setting.teacherId,
              classLevel: setting.classLevel,
              stream: setting.stream
            }));
          } else {
            promises.push(adminService.unassignClassTeacher({
              classLevel: setting.classLevel,
              stream: setting.stream
            }));
          }
        }

        const itemsChanged = JSON.stringify(setting.items) !== JSON.stringify(original?.items);
        if (itemsChanged) {
          promises.push(adminService.createFee({
            classLevel: setting.classLevel,
            term: term,
            academicYear: academicYear,
            items: setting.items
          }));
        }

        return Promise.all(promises);
      }));

      setSaveStatus('Settings updated successfully!');
      setTimeout(() => setSaveStatus(null), 3000);
      fetchData();
    } catch (err: any) {
      console.error('Error saving class settings:', err);
      setError(err.message || 'Failed to save settings');
      setSaveStatus(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <Loader2 className="animate-spin text-blue-600" size={40} />
        <p className="text-gray-500 font-medium tracking-wide">Initializing Management Console...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Class Management</h2>
          <p className="text-gray-500 font-medium">Configure class teachers and itemized fee structures.</p>
        </div>
        <div className="flex items-center gap-4">
          {error && (
            <div className="flex items-center gap-2 text-red-600 bg-red-50 px-4 py-2 rounded-xl text-sm font-bold border border-red-100">
              <AlertCircle size={16} /> {error}
            </div>
          )}
          {saveStatus && (
            <span className="text-sm font-bold text-blue-600 animate-pulse bg-blue-50 px-3 py-1 rounded-full border border-blue-100 shadow-sm">
              {saveStatus}
            </span>
          )}
          <button
            onClick={handleSave}
            disabled={saveStatus !== null}
            className="bg-black text-white px-6 py-2 rounded-xl font-black text-sm hover:bg-gray-800 transition-all active:scale-95 flex items-center gap-2 shadow-lg shadow-gray-200 disabled:opacity-50"
          >
            <Save size={18} /> Save Settings
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
                  <th className="px-6 py-5">Grade Level</th>
                  <th className="px-6 py-5">Class Teacher</th>
                  <th className="px-6 py-5">Term Fee</th>
                  <th className="px-6 py-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {classSettings.map((setting) => {
                  const totalFee = setting.items.reduce((acc, i) => acc + (Number(i.amount) || 0), 0);
                  return (
                    <tr key={setting.classLevel} className="group hover:bg-blue-50/30 transition-all duration-200">
                      <td className="px-6 py-6">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center text-white font-black text-xs shadow-md shadow-blue-100 group-hover:scale-110 transition-transform">
                            {setting.grade[0]}
                          </div>
                          <span className="font-black text-gray-900 tracking-tight">{setting.grade}</span>
                        </div>
                      </td>
                      <td className="px-6 py-6">
                        <div className="relative max-w-[200px]">
                          <UserCircle className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-blue-500 transition-colors" size={16} />
                          <select
                            className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-black focus:ring-2 focus:ring-blue-500 outline-none appearance-none cursor-pointer group-hover:border-blue-200 transition-all"
                            value={setting.teacherId}
                            onChange={(e) => updateTeacher(setting.classLevel, e.target.value)}
                          >
                            <option value="">Vacant</option>
                            {teachers.map(t => (
                              <option key={t.id} value={t.id}>{t.name}</option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="px-6 py-6">
                        <div
                          onClick={() => openFeeModal(setting)}
                          className="flex items-center gap-2 cursor-pointer group/fee"
                        >
                          <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-2xl group-hover/fee:bg-white group-hover/fee:border-blue-200 transition-all flex items-center gap-1.5 shadow-sm">
                            <span className="text-[10px] font-black text-gray-400 group-hover/fee:text-blue-500">KES</span>
                            <span className="text-sm font-black text-gray-900">{totalFee.toLocaleString()}</span>
                          </div>
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider group-hover/fee:text-blue-400 transition-colors">
                            {setting.items.length} {setting.items.length === 1 ? 'item' : 'items'}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-6 text-right">
                        <button
                          onClick={() => openFeeModal(setting)}
                          className="p-2.5 text-blue-600 hover:bg-blue-600 hover:text-white rounded-2xl transition-all shadow-sm hover:shadow-lg hover:shadow-blue-100 inline-flex items-center gap-1 group/btn"
                        >
                          <Settings2 size={16} />
                          <span className="text-[10px] font-black uppercase tracking-widest hidden group-hover/btn:inline-block pl-1">Configure</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full blur-3xl -mr-16 -mt-16 transition-all group-hover:scale-110" />
            <h3 className="font-black text-gray-900 mb-6 flex items-center gap-2 relative">
              <TrendingUp className="text-blue-600" size={20} />
              Financial Outlook
            </h3>
            <div className="space-y-6 relative">
              <div className="p-6 bg-gray-900 rounded-3xl shadow-xl shadow-gray-200">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2">Projected Revenue</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-xs font-black text-blue-400">KES</span>
                  <p className="text-3xl font-black text-white">
                    {classSettings.reduce((acc, s) => acc + (s.items.reduce((sum, i) => sum + (Number(i.amount) || 0), 0) * 25), 0).toLocaleString()}
                  </p>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <span className="px-2 py-0.5 bg-green-500/20 text-green-400 text-[10px] font-black rounded-lg uppercase tracking-tighter">Est. Capacity 25/cls</span>
                </div>
              </div>
              <div className="p-6 bg-blue-50 rounded-3xl border border-blue-100">
                <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] mb-2">Weighted Average Fee</p>
                <div className="flex items-baseline gap-1 text-blue-900">
                  <span className="text-xs font-black">KES</span>
                  <p className="text-2xl font-black">
                    {(classSettings.reduce((acc, s) => acc + s.items.reduce((sum, i) => sum + (Number(i.amount) || 0), 0), 0) / classSettings.length).toFixed(0)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm">
            <h3 className="font-black text-gray-900 mb-6 flex items-center gap-2">
              <School size={20} className="text-blue-600" />
              Faculty Distribution
            </h3>
            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {teachers.map(teacher => {
                const assignedCount = classSettings.filter(s => s.teacherId === teacher.id).length;
                return (
                  <div key={teacher.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl hover:bg-blue-50 transition-colors border border-transparent hover:border-blue-100">
                    <div className="flex flex-col">
                      <span className="text-sm font-black text-gray-900 leading-tight">{teacher.name}</span>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mt-0.5">Primary Educator</span>
                    </div>
                    <div className={`px-3 py-1.5 rounded-xl font-black text-[10px] uppercase tracking-widest ${assignedCount === 0 ? 'bg-gray-200 text-gray-600' :
                        assignedCount > 2 ? 'bg-red-50 text-red-600 border border-red-100' :
                          'bg-blue-100 text-blue-700 border border-blue-200'
                      }`}>
                      {assignedCount} {assignedCount === 1 ? 'Class' : 'Classes'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <FeeItemsModal
        isOpen={modalState.isOpen}
        onClose={() => setModalState({ ...modalState, isOpen: false })}
        grade={modalState.grade}
        items={modalState.items}
        onSave={handleFeeSave}
      />
    </div>
  );
};

export default ClassManagement;
