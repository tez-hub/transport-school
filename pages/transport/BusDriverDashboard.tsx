
import React, { useState, useMemo } from 'react';
import { MapPin, Users, Truck, Navigation, CheckCircle, Clock, AlertTriangle, ChevronRight, Search } from 'lucide-react';
import { Student } from '../types';
import { socketService } from '../services/socketService';
import { adminService } from '../services/adminService';
import { authService } from '../services/authService';
import { useLocation, useNavigate } from 'react-router-dom';
import { getGradeName } from '../constants';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default marker icon issue
const defaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = defaultIcon;

interface BusDriverDashboardProps {
  students: Student[];
}

const BusDriverDashboard: React.FC<BusDriverDashboardProps> = ({ students }) => {
  const [isDriving, setIsDriving] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  // Determine view based on URL
  const activeView = location.pathname.includes('manifest') ? 'manifest' : 'route';
  const [bus, setBus] = useState<any>(null);
  const [watchId, setWatchId] = useState<number | null>(null);

  const [busStudents, setBusStudents] = useState<any[]>([]);

  React.useEffect(() => {
    // Connect to socket
    socketService.connect();

    // Fetch real bus for this driver
    const fetchBus = async () => {
      const user = authService.getCurrentUser();
      const allBuses = await adminService.getAllBuses();
      // For demo purposes, if no bus assigned to user, grab the first one
      const myBus = allBuses.find((b: any) => b.driver?._id === user?._id) || allBuses[0];
      setBus(myBus);

      if (myBus && myBus._id) {
        const students = await adminService.getBusStudents(myBus._id);
        setBusStudents(students);
      }
    };
    fetchBus();

    return () => {
      socketService.disconnect();
      if (watchId) navigator.geolocation.clearWatch(watchId);
    }
  }, []);

  const toggleDriving = () => {
    if (!bus) return;

    const newDrivingState = !isDriving;
    setIsDriving(newDrivingState);

    if (newDrivingState) {
      // Start watching position
      socketService.joinBusRoom(bus._id);
      const id = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          socketService.emitLocationUpdate(bus._id, { lat: latitude, lng: longitude });
        },
        (err) => console.error(err),
        { enableHighAccuracy: true }
      );
      setWatchId(id);
    } else {
      // Stop watching
      if (watchId) navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
    }
  };

  // Derive unique stops from students' drop-off points (must be before any return)
  const derivedStops = useMemo(() => {
    const stopsMap = new Map<string, { name: string; coordinates: { lat: number; lng: number }; studentCount: number }>();
    busStudents.forEach((student: any) => {
      if (student.dropOffPoint && student.dropoffLocation) {
        // Validate coordinates exist and are valid numbers
        const lat = student.dropoffLocation.lat;
        const lng = student.dropoffLocation.lng;
        if (typeof lat === 'number' && typeof lng === 'number' && !isNaN(lat) && !isNaN(lng)) {
          const key = student.dropOffPoint._id || student.dropOffPoint;
          if (!stopsMap.has(key)) {
            stopsMap.set(key, {
              name: student.dropOffPoint.location || 'Unknown Stop',
              coordinates: { lat, lng },
              studentCount: 1
            });
          } else {
            stopsMap.get(key)!.studentCount++;
          }
        }
      }
    });
    return Array.from(stopsMap.values());
  }, [busStudents]);

  // Calculate map center from stops or use default
  const mapCenter = derivedStops.length > 0 && derivedStops[0].coordinates
    ? [derivedStops[0].coordinates.lat, derivedStops[0].coordinates.lng] as [number, number]
    : [-1.2921, 36.8219] as [number, number]; // Default: Nairobi

  if (!bus) return <div className="flex items-center justify-center h-64"><div className="text-center"><MapPin size={48} className="mx-auto mb-2 text-blue-600 opacity-50 animate-pulse" /><p className="text-sm font-black uppercase tracking-widest text-gray-900">Loading Bus Profile...</p></div></div>;

  // Use fetched students
  const assignedStudents = busStudents;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-gray-900 flex items-center gap-2">
            <Truck className="text-blue-600" /> Transport Hub
          </h2>
          <p className="text-gray-500 font-medium">Bus #{bus.busNumber} • Capacity: {bus.capacity}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => navigate(activeView === 'route' ? '/portal/bus-manifest' : '/portal')}
            className="px-4 py-2 bg-white border border-gray-200 rounded-xl font-bold text-sm text-gray-700 hover:bg-gray-50 transition-all flex items-center gap-2"
          >
            {activeView === 'route' ? <Users size={18} /> : <MapPin size={18} />}
            {activeView === 'route' ? 'View Manifest' : 'View Stops'}
          </button>
          <button
            onClick={toggleDriving}
            className={`px-8 py-2 rounded-xl font-black text-sm transition-all flex items-center gap-2 shadow-lg ${isDriving ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-black text-white hover:bg-gray-800'
              }`}
          >
            <Navigation size={18} />
            {isDriving ? 'FINISH TRIP' : 'START ROUTE'}
          </button>
        </div>
      </div>

      {activeView === 'route' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden h-[300px] relative">
              {derivedStops.length === 0 ? (
                <div className="absolute inset-0 bg-gray-100 flex items-center justify-center">
                  <div className="text-center">
                    <MapPin size={48} className="mx-auto mb-2 text-blue-600 opacity-50" />
                    <p className="text-sm font-black uppercase tracking-widest text-gray-900">No Stops Configured</p>
                    <p className="text-xs font-bold text-gray-500">Assign students with drop-off points to see the route</p>
                  </div>
                </div>
              ) : (
                <MapContainer center={mapCenter} zoom={13} style={{ height: '100%', width: '100%' }} className="z-0">
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap' />
                  {derivedStops.map((stop, i) => (
                    <Marker key={i} position={[stop.coordinates.lat, stop.coordinates.lng]}>
                      <Popup>
                        <strong>{stop.name}</strong><br />
                        {stop.studentCount} student(s)
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              )}
              {isDriving && (
                <div className="absolute top-4 left-4 bg-black text-white px-4 py-2 rounded-lg font-bold text-[10px] flex items-center gap-2 animate-pulse uppercase tracking-widest z-[1000]">
                  <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                  Broadcasting Live to Parent Portal
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                <h3 className="font-bold flex items-center gap-2">
                  <MapPin className="text-blue-600" size={18} /> Daily Pickup Sequence
                </h3>
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{derivedStops.length} Stop(s)</span>
              </div>
              <div className="divide-y divide-gray-100">
                {derivedStops.length > 0 ? derivedStops.map((stop, i) => (
                  <div key={i} className={`p-6 flex items-center justify-between transition-colors hover:bg-gray-50`}>
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-blue-100 border-2 border-blue-200 flex items-center justify-center font-black text-blue-600">
                        {i + 1}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">{stop.name}</p>
                        <p className="text-xs text-gray-500 flex items-center gap-1 font-medium"><Users size={12} /> {stop.studentCount} student(s)</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <button className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline">Mark Arrived</button>
                    </div>
                  </div>
                )) : (
                  <div className="p-6 text-center text-gray-400 font-bold italic">No students assigned to this bus yet.</div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-black text-white p-6 rounded-2xl shadow-xl border border-gray-800">
              <h3 className="font-bold mb-6 flex items-center gap-2 text-blue-400">
                <Users size={18} /> Quick Manifest
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-gray-800 pb-2">
                  <span className="text-gray-400 text-xs font-bold uppercase tracking-widest">Seats Available</span>
                  <span className="font-black text-lg">{Math.max(0, bus.capacity - assignedStudents.length)}</span>
                </div>
                <div className="flex justify-between items-center border-b border-gray-800 pb-2">
                  <span className="text-gray-400 text-xs font-bold uppercase tracking-widest">Total Students</span>
                  <span className="font-black text-lg text-blue-400">{assignedStudents.length}</span>
                </div>
              </div>
              <button
                onClick={() => navigate('/portal/bus-manifest')}
                className="w-full mt-6 py-3 bg-gray-900 text-white rounded-xl text-xs font-black uppercase tracking-widest border border-gray-800 hover:bg-gray-800 transition-colors"
              >
                View Student List
              </button>
            </div>

            <div className="bg-yellow-50 border border-yellow-100 p-6 rounded-2xl">
              <h3 className="font-bold text-yellow-800 mb-2 flex items-center gap-2">
                <AlertTriangle size={18} /> Safety Advisory
              </h3>
              <p className="text-xs text-yellow-700 leading-relaxed font-bold">
                * ENSURE ALL PASSENGERS ARE SEATED BEFORE DEPARTURE.
                * VERIFY ID BADGES FOR NEW RIDERS.
              </p>
            </div>

            <div className="bg-red-50 border border-red-100 p-6 rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-red-800 flex items-center gap-2">
                  <AlertTriangle size={18} /> Emergency Hub
                </h3>
                {bus.status !== 'Active' && (
                  <button
                    onClick={async () => {
                      const res = await adminService.updateBusStatus(bus._id, 'Active', '');
                      setBus(res.bus);
                      socketService.emitBusAlert(bus._id, 'Active', '');
                    }}
                    className="text-[10px] font-black text-green-600 uppercase tracking-widest hover:underline"
                  >
                    Clear Alert
                  </button>
                )}
              </div>
              <p className="text-[10px] font-bold text-red-700 uppercase tracking-tight">Report incidents immediately to notify parents and admins.</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={async () => {
                    const msg = "The bus has developed a mechanical problem. A backup is being arranged.";
                    const res = await adminService.updateBusStatus(bus._id, 'Broken Down', msg);
                    setBus(res.bus);
                    socketService.emitBusAlert(bus._id, 'Broken Down', msg);
                  }}
                  className={`p-3 rounded-xl border-2 font-black text-[10px] uppercase tracking-tighter transition-all ${bus.status === 'Broken Down' ? 'bg-red-600 border-black text-white' : 'bg-white border-red-200 text-red-600 hover:bg-red-50'}`}
                >
                  Breakdown
                </button>
                <button
                  onClick={async () => {
                    const msg = "Traffic congestion is causing a delay. We are 15-20 mins late.";
                    const res = await adminService.updateBusStatus(bus._id, 'Delayed', msg);
                    setBus(res.bus);
                    socketService.emitBusAlert(bus._id, 'Delayed', msg);
                  }}
                  className={`p-3 rounded-xl border-2 font-black text-[10px] uppercase tracking-tighter transition-all ${bus.status === 'Delayed' ? 'bg-orange-500 border-black text-white' : 'bg-white border-orange-200 text-orange-600 hover:bg-orange-50'}`}
                >
                  Heavy Traffic
                </button>
              </div>
              {bus.alertMessage && (
                <div className="p-3 bg-white/50 border border-red-200 rounded-lg">
                  <p className="text-[10px] font-black text-red-800 uppercase leading-relaxed">Active Alert:</p>
                  <p className="text-[10px] font-medium text-red-700">{bus.alertMessage}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-2">
          <div className="p-6 border-b border-gray-100 bg-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-black text-gray-900">Passenger Manifest</h3>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Confirmed riders for {bus.busNumber}</p>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input type="text" placeholder="Filter riders..." className="pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-xs font-bold focus:ring-2 focus:ring-blue-600 outline-none" />
            </div>
          </div>
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white border-b border-gray-100 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                <th className="px-6 py-4">Student Name</th>
                <th className="px-6 py-4">Class Level</th>
                <th className="px-6 py-4">Payment Status</th>
                <th className="px-6 py-4 text-right">Emergency Contact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {assignedStudents.length > 0 ? assignedStudents.map((student) => (
                <tr key={student._id || student.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-black text-xs uppercase">
                        {student.name[0]}
                      </div>
                      <span className="text-sm font-bold text-gray-900">{student.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs font-bold text-gray-500">
                    {student.grade || `${getGradeName((student as any).classLevel)} ${student.stream}`}
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-[10px] font-black uppercase">
                      {student.busEnrolled ? 'Enrolled' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {student.parent?.phone ? (
                      <a href={`tel:${student.parent.phone}`} className="text-[10px] font-black text-blue-600 hover:text-blue-800 uppercase tracking-widest">
                        Call {student.parent?.name?.split(' ')[0] || 'Parent'}
                      </a>
                    ) : (
                      <span className="text-gray-400 text-[10px] font-bold">No Contact</span>
                    )}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="py-20 text-center text-gray-400 font-medium italic">
                    No students are currently assigned to this bus.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          <div className="p-4 bg-gray-50 border-t border-gray-100">
            <button
              onClick={() => navigate('/portal')}
              className="text-xs font-black text-gray-500 hover:text-blue-600 uppercase tracking-widest flex items-center gap-2"
            >
              Back to Route Plan <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BusDriverDashboard;
