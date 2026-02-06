
import React, { useEffect, useState } from 'react';
import { Users, CreditCard, Bell, ChevronRight, Activity, MapPin, Phone, Mail, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { authService } from '../services/authService';
import { parentService } from '../services/parentService';
import { adminService } from '../services/adminService';
import { socketService } from '../services/socketService';
import { Student as StudentType } from '../types';
import { getGradeName } from '../constants';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet marker icon issue
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

const pickupIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const dropoffIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Child component to update map view when position changes
const RecenterMap = ({ lat, lng }: { lat: number; lng: number }) => {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], map.getZoom());
  }, [lat, lng]);
  return null;
};

interface DashboardStudent {
  _id: string;
  name: string;
  grade: string;
  status: string;
  attendance: string;
  feeBalance: string;
  stream: string;
  busInfo?: {
    busId?: string; // Added busId for socket room
    busNumber: string;
    currentLocation?: { lat: number; lng: number };
    driverName?: string;
    status?: string;
    alertMessage?: string;
  } | null;
  pickupLocation?: { lat: number, lng: number };
  dropoffLocation?: { lat: number, lng: number };
}

const ParentDashboard: React.FC = () => {
  const [children, setChildren] = useState<DashboardStudent[]>([]);
  const [notices, setNotices] = useState<any[]>([]);
  // const [loading, setLoading] = useState(true);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Connect socket
    socketService.connect();

    // Join parent notification room
    const user = authService.getCurrentUser();
    if (user && user._id) {
      socketService.joinParentRoom(user._id);
    }

    return () => {
      socketService.disconnect();
    }
  }, []);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const user = authService.getCurrentUser();
        if (user && user._id) {
          // Fetch Children
          const students = await parentService.getParentStudents(user._id);
          const mappedChildren = await Promise.all(students.map(async (s: any) => {
            const feeFormatter = new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: 'KES',
            });

            let busInfo = null;
            if (s.busEnrolled) {
              const busData = await adminService.getAssignedBus(s._id);
              if (busData) {
                busInfo = {
                  busNumber: busData.busNumber,
                  busId: busData._id,
                  currentLocation: busData.currentLocation,
                  driverName: busData.driver?.name,
                  status: busData.status,
                  alertMessage: busData.alertMessage
                };

                // Join bus room for updates
                if (busData._id) {
                  socketService.joinBusRoom(busData._id);
                }
              }
            }

            return {
              _id: s._id,
              name: s.name,
              grade: `${getGradeName(s.classLevel)} ${s.stream}`,
              status: s.status || "Active",
              attendance: s.attendance || "0%",
              feeBalance: feeFormatter.format(s.feeBalance || 0),
              busInfo,
              pickupLocation: s.pickupLocation,
              dropoffLocation: s.dropoffLocation
            };
          }));
          setChildren(mappedChildren);

          // Fetch Notices
          const announcements = await parentService.getAnnouncements();
          setNotices(announcements);
        }
      } catch (error) {
        console.error("Failed to load dashboard data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();

    // Listen for socket updates
    socketService.onLocationUpdate((data) => {
      const { busId, location } = data;
      setChildren(prev => prev.map(child => {
        if (child.busInfo && child.busInfo.busId === busId) {
          return {
            ...child,
            busInfo: {
              ...child.busInfo,
              currentLocation: location
            }
          };
        }
        return child;
      }));
    });

    socketService.onBusAlert((data) => {
      const { busId, status, alertMessage } = data;
      setChildren(prev => prev.map(child => {
        if (child.busInfo && child.busInfo.busId === busId) {
          return {
            ...child,
            busInfo: {
              ...child.busInfo,
              status,
              alertMessage
            }
          };
        }
        return child;
      }));
    });

    return () => {
      socketService.offLocationUpdate();
      socketService.offBusAlert();
    }
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading family dashboard...</div>;
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-gray-900">Family Overview</h2>
          <p className="text-gray-500">Monitoring {children.length} student{children.length !== 1 && 's'} at EduControl Academy.</p>
        </div>
        <button className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg shadow-blue-100">
          <CreditCard size={18} /> Pay School Fees
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {children.length === 0 ? (
          <div className="col-span-full p-12 text-center bg-gray-50 rounded-3xl border border-dashed border-gray-300">
            <p className="text-gray-500 font-medium">No students linked to your account.</p>
          </div>
        ) : (
          children.map(child => (
            <div key={child._id} className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden hover:border-blue-300 transition-all group">
              <div className="p-8">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-black text-white flex items-center justify-center font-black text-2xl shadow-xl">
                      {child.name[0]}
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-gray-900 group-hover:text-blue-600 transition-colors">{child.name}</h3>
                      <p className="text-sm font-bold text-gray-400">{child.grade}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${child.status === 'Graduated' ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'
                      }`}>
                      {child.status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 border-y border-gray-100 py-6 mb-6">
                  <div className="text-center">
                    <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Class</p>
                    <p className="text-xl font-black text-gray-900">{child.grade}</p>
                  </div>
                  <div className="text-center border-x border-gray-100">
                    <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Attendance</p>
                    <p className="text-xl font-black text-gray-900">{child.attendance}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Fee Balance</p>
                    <p className="text-xl font-black text-red-600">{child.feeBalance}</p>
                  </div>
                </div>

                {child.busInfo && (
                  <div className="mb-6 p-4 bg-blue-50 rounded-2xl border border-blue-100 flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-600 text-white rounded-lg">
                          <MapPin size={16} />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-blue-600 uppercase tracking-tight">Active Bus Tracking</p>
                          <p className="text-sm font-bold text-gray-900">{child.busInfo.busNumber} • {child.busInfo.driverName || 'Driver'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                        <span className="text-[10px] font-bold text-green-600 uppercase">Live</span>
                      </div>
                    </div>

                    {child.busInfo.status && child.busInfo.status !== 'Active' && (
                      <div className="p-4 bg-red-100 border border-red-200 rounded-xl flex items-start gap-3 animate-pulse">
                        <AlertTriangle className="text-red-600 shrink-0" size={20} />
                        <div>
                          <p className="text-xs font-black text-red-900 uppercase">{child.busInfo.status === 'Broken Down' ? '⚠️ VEHICLE BREAKDOWN' : '⏳ TRIP DELAY'}</p>
                          <p className="text-[10px] font-bold text-red-700 leading-tight mt-0.5">{child.busInfo.alertMessage || "We're experiencing issues with this route. Please contact the school for more info."}</p>
                        </div>
                      </div>
                    )}

                    {/* Map Visual */}
                    {child.busInfo.currentLocation ? (
                      <div className="h-48 w-full rounded-xl overflow-hidden border border-blue-200 shadow-inner relative z-0">
                        <MapContainer
                          center={[child.busInfo.currentLocation.lat, child.busInfo.currentLocation.lng]}
                          zoom={15}
                          style={{ height: '100%', width: '100%' }}
                          dragging={false}
                          zoomControl={false}
                        >
                          <TileLayer
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
                          />
                          <Marker position={[child.busInfo.currentLocation.lat, child.busInfo.currentLocation.lng]}>
                            <Popup>
                              {child.busInfo.busNumber}
                            </Popup>
                          </Marker>
                          {child.pickupLocation && (
                            <Marker position={[child.pickupLocation.lat, child.pickupLocation.lng]} icon={pickupIcon}>
                              <Popup>Pick-up Point: {child.name}</Popup>
                            </Marker>
                          )}
                          {child.dropoffLocation && (
                            <Marker position={[child.dropoffLocation.lat, child.dropoffLocation.lng]} icon={dropoffIcon}>
                              <Popup>Drop-off Point: {child.name}</Popup>
                            </Marker>
                          )}
                          <RecenterMap lat={child.busInfo.currentLocation.lat} lng={child.busInfo.currentLocation.lng} />
                        </MapContainer>
                      </div>
                    ) : (
                      <div className="h-48 w-full rounded-xl bg-gray-100 border border-gray-200 flex flex-col items-center justify-center text-gray-400">
                        <MapPin size={32} className="mb-2 opacity-50" />
                        <p className="text-xs font-bold uppercase tracking-widest">GPS Signal Wait</p>
                        <p className="text-[10px] text-gray-500">Waiting for driver to start route...</p>
                      </div>
                    )}
                  </div>
                )}

                <Link
                  to={`/portal/students/${child._id}`}
                  className="w-full py-4 bg-gray-50 rounded-2xl flex items-center justify-center gap-2 text-sm font-bold text-gray-600 hover:bg-black hover:text-white transition-all"
                >
                  View Detailed Progress <ChevronRight size={18} />
                </Link>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-bold flex items-center gap-2"><Bell size={18} className="text-blue-600" /> Recent Notices</h3>
            <span className="text-xs font-bold text-gray-400 uppercase">{notices.length} New</span>
          </div>
          <div className="p-6 space-y-4 flex-1 overflow-y-auto max-h-[400px]">
            {notices.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-8">
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                  <Bell size={20} className="text-gray-400" />
                </div>
                <p className="text-sm font-medium text-gray-500">No new announcements</p>
                <p className="text-xs text-gray-400 mt-1">Check back later for school updates.</p>
              </div>
            ) : (
              notices.map((note, i) => (
                <div key={note._id || i} className="p-5 bg-gray-50 rounded-2xl border border-gray-100 hover:border-blue-200 transition-all">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-gray-900 line-clamp-1">{note.title}</h4>
                    <span className="text-[10px] font-bold text-gray-400 uppercase whitespace-nowrap ml-2">
                      {new Date(note.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 font-medium leading-relaxed line-clamp-3">{note.content}</p>
                  <div className="mt-3 flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase">
                    <span>From: {note.sender?.firstName || 'Admin'}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-black text-white p-8 rounded-3xl shadow-xl flex flex-col justify-between border border-gray-800 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600 rounded-full blur-[80px] opacity-20 -mr-16 -mt-16 pointer-events-none"></div>

          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-blue-600/20 flex items-center justify-center text-blue-500">
                <Activity size={20} />
              </div>
              <h3 className="text-xl font-black">Emergency Hub</h3>
            </div>

            <p className="text-sm text-gray-400 font-medium leading-relaxed mb-8">
              Immediate access to school security and medical services. Tap below to dial directly.
            </p>

            <div className="space-y-3">
              <a href="tel:+15551234567" className="flex items-center justify-between p-4 rounded-xl bg-gray-900 border border-gray-800 hover:bg-gray-800 transition-all group/item">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                  <span className="font-bold text-sm">School Security</span>
                </div>
                <div className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center opacity-0 group-hover/item:opacity-100 transition-all">
                  <Phone size={14} className="fill-current" />
                </div>
              </a>

              <a href="tel:+15559876543" className="flex items-center justify-between p-4 rounded-xl bg-gray-900 border border-gray-800 hover:bg-gray-800 transition-all group/item">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                  <span className="font-bold text-sm">Medical Center</span>
                </div>
                <div className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center opacity-0 group-hover/item:opacity-100 transition-all">
                  <Phone size={14} className="fill-current" />
                </div>
              </a>

              <a href="mailto:principal@educontrol.com" className="flex items-center justify-between p-4 rounded-xl bg-gray-900 border border-gray-800 hover:bg-gray-800 transition-all group/item">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                  <span className="font-bold text-sm">Principal's Office</span>
                </div>
                <div className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center opacity-0 group-hover/item:opacity-100 transition-all">
                  <Mail size={14} className="fill-current" />
                </div>
              </a>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-800 text-center">
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Available 24/7</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ParentDashboard;
