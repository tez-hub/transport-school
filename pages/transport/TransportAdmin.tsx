import React, { useState, useEffect } from 'react';
import { Student } from '../types';
import { adminService } from '../services/adminService';
import { getGradeName } from '../constants';
import { Bus as BusIcon, Search, CheckCircle, XCircle, Users, ArrowRight, ShieldCheck, Loader2, Mail, MapPin, Plus, Edit2, Trash2, AlertTriangle } from 'lucide-react';

const TransportAdmin: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [buses, setBuses] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'students' | 'drivers' | 'drop-off'>('students');
  const [dropOffPoints, setDropOffPoints] = useState<any[]>([]);
  const [routeFilter, setRouteFilter] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');

  // Add Driver State
  const [showAddDriver, setShowAddDriver] = useState(false);
  const [newDriver, setNewDriver] = useState({ firstName: '', lastName: '', email: '', phone: '', idNo: '', password: '' });
  const [isSubmittingDriver, setIsSubmittingDriver] = useState(false);

  // DropOff State
  const [showAddDropOff, setShowAddDropOff] = useState(false);
  const [editingDropOff, setEditingDropOff] = useState<any>(null);
  const [dropOffForm, setDropOffForm] = useState({ location: '', busFee: '', address: '' });
  const [isSubmittingDropOff, setIsSubmittingDropOff] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [studentsData, busesData, driversData, dropOffData] = await Promise.all([
        adminService.getAllStudents(),
        adminService.getAllBuses(),
        adminService.getAllDrivers(),
        adminService.getDropOffPoints()
      ]);

      const transformedStudents: Student[] = studentsData.map((s: any) => ({
        id: s._id,
        name: s.name,
        grade: `Grade ${s.classLevel}`,
        stream: s.stream,
        status: s.alumniStatus ? 'Graduated' : 'Active',
        email: s.email || (s.parent?.email || 'N/A'),
        gpa: s.gpa || 0,
        transportPaid: s.busEnrolled || false,
        busRouteId: s.bus?._id || s.bus
      }));

      setStudents(transformedStudents);
      setBuses(busesData);
      setDrivers(driversData);
      setDropOffPoints(dropOffData);
    } catch (error) {
      console.error('Error fetching transport data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRoute = routeFilter === 'All' || student.busRouteId === routeFilter;
    const matchesPayment = paymentFilter === 'All' ||
      (paymentFilter === 'Paid' && student.transportPaid) ||
      (paymentFilter === 'Unpaid' && !student.transportPaid);
    return matchesSearch && matchesRoute && matchesPayment;
  });

  const assignRoute = async (student: Student, busId: string) => {
    try {
      if (busId) {
        await adminService.assignBusToStudent(student.id, busId);
      } else {
        await adminService.removeStudentFromBus(student.id);
      }
      fetchData(); // Refresh data
    } catch (error) {
      console.error('Error updating bus assignment:', error);
      alert('Failed to update bus assignment');
    }
  };

  const handleAddDriver = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingDriver(true);
    try {
      await adminService.registerDriver(newDriver);
      alert('Driver registered successfully');
      setShowAddDriver(false);
      setNewDriver({ firstName: '', lastName: '', email: '', phone: '', idNo: '', password: '' });
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to add driver');
    } finally {
      setIsSubmittingDriver(false);
    }
  };

  const handleAddDropOff = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingDropOff(true);
    try {
      if (editingDropOff) {
        await adminService.updateDropOffPoint(editingDropOff._id, dropOffForm);
      } else {
        await adminService.createDropOffPoint(dropOffForm);
      }
      alert(`Drop-off point ${editingDropOff ? 'updated' : 'created'} successfully`);
      setShowAddDropOff(false);
      setEditingDropOff(null);
      setDropOffForm({ location: '', busFee: '', address: '' });
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to save drop-off point');
    } finally {
      setIsSubmittingDropOff(false);
    }
  };

  const handleDeleteDropOff = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this drop-off point?')) return;
    try {
      await adminService.deleteDropOffPoint(id);
      alert('Drop-off point deleted');
      fetchData();
    } catch (err: any) {
      alert('Failed to delete drop-off point');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <BusIcon className="text-blue-600" />
            Transport Administration
          </h2>
          <p className="text-gray-500">Manage route assignments and transport fee compliance.</p>
        </div>
        <div className="p-3 bg-white border border-gray-200 rounded-xl shadow-sm flex items-center gap-4">
          <div className="text-center px-4 border-r border-gray-100">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Active Buses</p>
            <p className="text-xl font-black text-gray-900">{buses.length}</p>
          </div>
          <div className="text-center px-4">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Users</p>
            <p className="text-xl font-black text-blue-600">{students.filter(s => s.transportPaid).length}</p>
          </div>
          <button
            onClick={async () => {
              if (window.confirm('Send SMS reminders to all parents with outstanding bus fees?')) {
                try {
                  const res = await adminService.sendBusReminders(1, new Date().getFullYear()); // Defaulting to term 1 for now, should be dynamic
                  alert(res.message);
                } catch (err) {
                  alert('Error sending reminders');
                }
              }
            }}
            className="ml-2 px-4 py-2 bg-red-50 text-red-600 border border-red-100 rounded-lg text-xs font-bold hover:bg-red-100 transition-colors flex items-center gap-2"
          >
            <Mail size={16} /> Send Reminders
          </button>
        </div>
      </div>

      <div className="flex gap-4 border-b border-gray-200 mb-4">
        <button
          onClick={() => setActiveTab('students')}
          className={`pb-2 px-1 text-sm font-bold transition-colors border-b-2 ${activeTab === 'students' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          Student Assignments
        </button>
        <button
          onClick={() => setActiveTab('drivers')}
          className={`pb-2 px-1 text-sm font-bold transition-colors border-b-2 ${activeTab === 'drivers' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          Bus Drivers
        </button>
        <button
          onClick={() => setActiveTab('drop-off')}
          className={`pb-2 px-1 text-sm font-bold transition-colors border-b-2 ${activeTab === 'drop-off' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          Drop-off Points
        </button>
      </div>

      {activeTab === 'students' && (
        <>
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search student by name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-600 outline-none"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={routeFilter}
                onChange={(e) => setRouteFilter(e.target.value)}
                className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="All">All Buses</option>
                {buses.map(b => <option key={b._id} value={b._id}>{b.busNumber}</option>)}
              </select>
              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="All">All Status</option>
                <option value="Paid">Bus Enrolled</option>
                <option value="Unpaid">Not Enrolled</option>
              </select>
            </div>
          </div>
        </>
      )}

      {activeTab === 'drivers' && (
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
          <h3 className="font-bold text-gray-700">Manage Drivers</h3>
          <button
            onClick={() => setShowAddDriver(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <Users size={16} /> Add New Driver
          </button>
        </div>
      )}

      {activeTab === 'drop-off' && (
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
          <h3 className="font-bold text-gray-700">Manage Drop-off Points</h3>
          <button
            onClick={() => {
              setEditingDropOff(null);
              setDropOffForm({ location: '', busFee: '', address: '' });
              setShowAddDropOff(true);
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <MapPin size={16} /> Add New Point
          </button>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {activeTab === 'students' ? (
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Bus Assignment</th>
                <th className="px-6 py-4 text-right">Records</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredStudents.length > 0 ? filteredStudents.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-black text-white flex items-center justify-center font-bold text-xs uppercase">
                        {student.name[0]}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900">{student.name}</p>
                        <p className="text-[10px] text-gray-500 font-bold uppercase">{getGradeName((student as any).classLevel || student.grade)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-black uppercase transition-all shadow-sm w-fit ${student.transportPaid
                      ? 'bg-green-600 text-white'
                      : 'bg-yellow-500 text-white'
                      }`}
                    >
                      {student.transportPaid ? <CheckCircle size={14} /> : <XCircle size={14} />}
                      {student.transportPaid ? 'Enrolled' : 'Not Enrolled'}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={student.busRouteId || ''}
                      onChange={(e) => assignRoute(student, e.target.value)}
                      className="p-2 bg-gray-50 border border-gray-200 rounded-lg text-xs font-bold focus:ring-2 focus:ring-blue-600 outline-none appearance-none transition-all"
                    >
                      <option value="">Unassigned</option>
                      {buses.map(bus => (
                        <option key={bus._id} value={bus._id}>{bus.busNumber} - {bus.driver?.name || 'No Driver'}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-[10px] font-black text-blue-600 hover:text-blue-800 uppercase tracking-widest flex items-center gap-1 ml-auto">
                      Details <ArrowRight size={12} />
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="py-20 text-center text-gray-400 font-medium italic">
                    No students found matching current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        ) : activeTab === 'drivers' ? (
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                <th className="px-6 py-4">Driver Name</th>
                <th className="px-6 py-4">Contact</th>
                <th className="px-6 py-4">ID Number</th>
                <th className="px-6 py-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {drivers.length > 0 ? drivers.map((driver) => (
                <tr key={driver._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs uppercase">
                        {driver.firstName[0]}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900">{driver.firstName} {driver.lastName}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-xs">
                      <p className="font-bold text-gray-900">{driver.phone}</p>
                      <p className="text-gray-500">{driver.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs font-bold text-gray-600">
                    {driver.idNo}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-[10px] font-black uppercase">Active</span>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="py-20 text-center text-gray-400 font-medium italic">
                    No drivers registered. Add a new driver to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                <th className="px-6 py-4">Point Name</th>
                <th className="px-6 py-4">Full Address</th>
                <th className="px-6 py-4">Monthly Fee</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {dropOffPoints.length > 0 ? dropOffPoints.map((point) => (
                <tr key={point._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs uppercase">
                        <MapPin size={16} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900">{point.location}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs text-gray-500 font-medium">
                    {point.address || 'Not set'}
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-gray-900">
                    KES {point.busFee || 0}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => {
                          setEditingDropOff(point);
                          setDropOffForm({ location: point.location, busFee: point.busFee || '', address: point.address || '' });
                          setShowAddDropOff(true);
                        }}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDeleteDropOff(point._id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="py-20 text-center text-gray-400 font-medium italic">
                    No drop-off points defined. Create points to assign them to students.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {
        showAddDriver && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold">Register New Driver</h3>
                <button onClick={() => setShowAddDriver(false)} className="p-2 hover:bg-gray-100 rounded-full"><XCircle size={20} className="text-gray-400" /></button>
              </div>

              <form onSubmit={handleAddDriver} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase">First Name</label>
                    <input
                      required
                      type="text"
                      value={newDriver.firstName}
                      onChange={(e) => setNewDriver({ ...newDriver, firstName: e.target.value })}
                      className="w-full mt-1 p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase">Last Name</label>
                    <input
                      required
                      type="text"
                      value={newDriver.lastName}
                      onChange={(e) => setNewDriver({ ...newDriver, lastName: e.target.value })}
                      className="w-full mt-1 p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase">Phone Number</label>
                  <input
                    required
                    type="text"
                    value={newDriver.phone}
                    onChange={(e) => setNewDriver({ ...newDriver, phone: e.target.value })}
                    className="w-full mt-1 p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase">Email Address (Optional)</label>
                  <input
                    type="email"
                    value={newDriver.email}
                    onChange={(e) => setNewDriver({ ...newDriver, email: e.target.value })}
                    className="w-full mt-1 p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase">ID Number</label>
                    <input
                      required
                      type="text"
                      value={newDriver.idNo}
                      onChange={(e) => setNewDriver({ ...newDriver, idNo: e.target.value })}
                      className="w-full mt-1 p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase">Temp Password</label>
                    <input
                      required
                      type="text"
                      value={newDriver.password}
                      onChange={(e) => setNewDriver({ ...newDriver, password: e.target.value })}
                      className="w-full mt-1 p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowAddDriver(false)}
                    className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingDriver}
                    className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors disabled:bg-blue-400"
                  >
                    {isSubmittingDriver ? 'Registering...' : 'Register Driver'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )
      }

      {showAddDropOff && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold">{editingDropOff ? 'Edit' : 'Add New'} Drop-off Point</h3>
              <button
                onClick={() => {
                  setShowAddDropOff(false);
                  setEditingDropOff(null);
                }}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <XCircle size={20} className="text-gray-400" />
              </button>
            </div>

            <form onSubmit={handleAddDropOff} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Point Name</label>
                <input
                  required
                  type="text"
                  value={dropOffForm.location}
                  onChange={(e) => setDropOffForm({ ...dropOffForm, location: e.target.value })}
                  placeholder="Street name or landmark"
                  className="w-full mt-1 p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Monthly Fee (KES)</label>
                <input
                  required
                  type="number"
                  value={dropOffForm.busFee}
                  onChange={(e) => setDropOffForm({ ...dropOffForm, busFee: e.target.value })}
                  placeholder="3500"
                  className="w-full mt-1 p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Address (Optional)</label>
                <input
                  type="text"
                  value={dropOffForm.address}
                  onChange={(e) => setDropOffForm({ ...dropOffForm, address: e.target.value })}
                  placeholder="Google Maps address"
                  className="w-full mt-1 p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddDropOff(false);
                    setEditingDropOff(null);
                  }}
                  className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingDropOff}
                  className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors disabled:bg-blue-400 flex items-center justify-center gap-2"
                >
                  {isSubmittingDropOff && <Loader2 className="animate-spin" size={16} />}
                  {editingDropOff ? 'Update Point' : 'Create Point'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-blue-600 text-white p-6 rounded-2xl flex items-center justify-between shadow-xl shadow-blue-100">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/20 rounded-xl">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h4 className="font-bold">Administrative Security</h4>
            <p className="text-sm text-blue-100 font-medium">Assignment updates are pushed live to the Driver's manifest instantly.</p>
          </div>
        </div>
      </div>

      {buses.some(b => b.status !== 'Active') && (
        <div className="bg-red-50 border-2 border-red-200 p-8 rounded-3xl space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-red-900 flex items-center gap-3">
              <AlertTriangle className="text-red-600" size={28} /> Fleet Emergency Alerts
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {buses.filter(b => b.status !== 'Active').map(bus => (
              <div key={bus._id} className="bg-white p-6 rounded-2xl border border-red-100 shadow-sm flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center text-red-600 font-black">
                    {bus.busNumber}
                  </div>
                  <div>
                    <p className="text-sm font-black text-gray-900 leading-none mb-1">Bus #{bus.busNumber}</p>
                    <p className="text-[10px] font-bold text-red-600 uppercase tracking-widest">{bus.status}</p>
                    <p className="text-xs text-gray-500 mt-2 font-medium italic">"{bus.alertMessage}"</p>
                  </div>
                </div>
                <button
                  onClick={async () => {
                    if (window.confirm(`Clear alert for Bus ${bus.busNumber}?`)) {
                      await adminService.updateBusStatus(bus._id, 'Active', '');
                      fetchData();
                    }
                  }}
                  className="px-4 py-2 bg-gray-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-colors"
                >
                  Resolve
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TransportAdmin;
