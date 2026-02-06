
import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import { BUS_ROUTES, getGradeName } from '../constants';
import { parentService } from '../services/parentService';
import { authService } from '../services/authService';
import { adminService } from '../services/adminService';
import { teacherService } from '../services/teacherService'
import {
  ArrowLeft,
  Mail,
  Phone,
  Bus,
  Trash2,
  FileText,
  CreditCard,
  CheckCircle,
  Award,
  Calendar,
  ChevronRight,
  ChevronDown,
  ShieldCheck,
  Save,
  Download,
  Clock,
  MapPin,
  Printer,
  User as UserIcon,
  MessageSquare,
  GraduationCap,
  ArrowUpCircle,
  Loader2
} from 'lucide-react';
import { socketService } from '../services/socketService';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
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

// Child component to update map view when position changes
const RecenterMap = ({ lat, lng }: { lat: number; lng: number }) => {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], map.getZoom());
  }, [lat, lng]);
  return null;
};

// Map click handler for picking location
const LocationPicker = ({ onLocationSelect, currentPos }: { onLocationSelect: (lat: number, lng: number) => void, currentPos?: { lat: number, lng: number } }) => {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });

  return currentPos ? (
    <Marker position={[currentPos.lat, currentPos.lng]} />
  ) : null;
};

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

interface StudentDetailProps {
  onDelete?: (id: string) => void; // Made optional as we might handle delete internally or via parent
  onUpdate?: (student: any) => void;
}

const StudentDetail: React.FC<StudentDetailProps> = ({ onDelete, onUpdate }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [student, setStudent] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  // Independent State for Grades and Timetable
  const [performance, setPerformance] = useState<any[]>([]);
  const [expandedSemesters, setExpandedSemesters] = useState<Record<string, boolean>>({});
  const [editingPerformanceId, setEditingPerformanceId] = useState<string | null>(null);
  const [editResultsData, setEditResultsData] = useState<any[]>([]);
  const [isSavingResults, setIsSavingResults] = useState(false);
  const [timetable, setTimetable] = useState<any[]>([]);
  const [classTeacher, setClassTeacher] = useState<any>(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [academicYear] = useState(new Date().getFullYear());
  const [term] = useState(1);

  // Transport editing state
  const [isEditingTransport, setIsEditingTransport] = useState(false);
  const [transportPaid, setTransportPaid] = useState(false);
  const [busRouteId, setBusRouteId] = useState('');

  // Payment recording state
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [isRecordingPayment, setIsRecordingPayment] = useState(false);

  // Bus Tracking State
  const [busInfo, setBusInfo] = useState<any>(null);
  const [isLoadingBus, setIsLoadingBus] = useState(false);

  // Parent Location Management
  const [isSettingLocation, setIsSettingLocation] = useState(false);
  const [locationType, setLocationType] = useState<'pickup' | 'dropoff' | null>(null);
  const [tempLocation, setTempLocation] = useState<{ lat: number, lng: number } | null>(null);
  const [isSavingLocation, setIsSavingLocation] = useState(false);

  // Promise to pay state
  const [showPromiseModal, setShowPromiseModal] = useState(false);
  const [promiseDate, setPromiseDate] = useState('');
  const [isSettingPromise, setIsSettingPromise] = useState(false);

  // Enrollment data
  const [buses, setBuses] = useState<any[]>([]);
  const [dropOffPoints, setDropOffPoints] = useState<any[]>([]);
  const [selectedBus, setSelectedBus] = useState('');
  const [selectedDropOff, setSelectedDropOff] = useState('');
  const [isUpdatingTransport, setIsUpdatingTransport] = useState(false);

  // Academic Info editing
  const [isEditingAcademic, setIsEditingAcademic] = useState(false);
  const [selectedTerm, setSelectedTerm] = useState<number>(1);
  const [isUpdatingAcademic, setIsUpdatingAcademic] = useState(false);
  const [isPromotingIndividual, setIsPromotingIndividual] = useState(false);

  const currentUser = authService.getCurrentUser();
  const isParent = currentUser?.role === 'parent';
  const isTeacher = currentUser?.role === 'teacher';
  const isAdminOrTeacher = currentUser?.role === 'admin' || currentUser?.role === 'teacher';

  // Bus Tracking State
  // const [busInfo, setBusInfo] = useState<any>(null);
  // const [isLoadingBus, setIsLoadingBus] = useState(false);

  // Attendance editing state
  const [editingAttendanceDate, setEditingAttendanceDate] = useState<string | null>(null);
  const [editAttendanceStatus, setEditAttendanceStatus] = useState<string>('');
  const [isUpdatingAttendance, setIsUpdatingAttendance] = useState(false);

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        if (id) {
          const data = await parentService.getStudentById(id);
          setStudent(data);
          setTransportPaid(data.transportPaid || false);
          setBusRouteId(data.busRouteId || '');
          setSelectedTerm(data.term || 1);
        }
      } catch (err) {
        setError('Failed to load student details');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchStudent();
  }, [id]);

  useEffect(() => {
    const fetchTeacher = async () => {
      if (isParent && student?.classLevel) {
        try {
          const teacherData = await adminService.getTeacherByClass(student.classLevel, student.stream);
          setClassTeacher(teacherData);
        } catch (err) {
          console.error('Error fetching class teacher:', err);
        }
      }
    };
    if (student) fetchTeacher();
  }, [isParent, student]);

  useEffect(() => {
    const fetchData = async () => {
      if (isAdminOrTeacher) {
        try {
          const [busesData, dropOffData] = await Promise.all([
            adminService.getAllBuses(),
            adminService.getDropOffPoints()
          ]);
          setBuses(busesData);
          setDropOffPoints(dropOffData);
        } catch (err) {
          console.error('Error fetching enrollment data:', err);
        }
      }
    };
    fetchData();
  }, [isAdminOrTeacher]);

  useEffect(() => {
    const fetchBusData = async () => {
      if (student?.busEnrolled && !busInfo) {
        setIsLoadingBus(true);
        try {
          const busData = await adminService.getAssignedBus(student._id);
          if (busData) {
            setBusInfo({
              busNumber: busData.busNumber,
              busId: busData._id,
              currentLocation: busData.currentLocation,
              driverName: busData.driver?.name
            });
            if (busData._id) {
              socketService.connect();
              socketService.joinBusRoom(busData._id);
            }
          }
        } catch (err) {
          console.error("Error fetching bus info", err);
        } finally {
          setIsLoadingBus(false);
        }
      }
    };
    fetchBusData();

    // Listen for socket updates
    socketService.onLocationUpdate((data) => {
      const { busId, location } = data;
      if (busInfo && busInfo.busId === busId) {
        setBusInfo((prev: any) => ({
          ...prev,
          currentLocation: location
        }));
      }
    });

    return () => {
      socketService.offLocationUpdate();
    }

  }, [student, busInfo?.busId]);

  useEffect(() => {
    if (activeTab === 'grades' && student && performance.length === 0) {
      const fetchPerformance = async () => {
        setDataLoading(true);
        try {
          const data = await parentService.getStudentPerformance(student._id);
          const results = Array.isArray(data) ? data : (data ? [data] : []);

          // Sort results by academic year and term descending
          const sortedResults = results.sort((a, b) => {
            if (b.academicYear !== a.academicYear) {
              return parseInt(b.academicYear) - parseInt(a.academicYear);
            }
            if (b.term !== a.term) {
              return b.term - a.term;
            }
            // Sort by exam type (Final Exam usually stays at bottom for chronological feeling)
            const typeOrder: Record<string, number> = { 'Opening Exam': 0, 'Mid-Term': 1, 'Final Exam': 2, 'Assignment': 3, 'Project': 4, 'Continuous Assessment': 5 };
            return (typeOrder[a.examType] ?? 99) - (typeOrder[b.examType] ?? 99);
          });

          setPerformance(sortedResults);

          // Expand the first one by default
          if (sortedResults.length > 0) {
            const firstId = sortedResults[0]._id;
            setExpandedSemesters({ [firstId]: true });
          }
        } catch (err) {
          console.error(err);
        } finally {
          setDataLoading(false);
        }
      };
      fetchPerformance();
    }
  }, [activeTab, student?._id, performance.length]);

  useEffect(() => {
    if (activeTab === 'timetable' && student && timetable.length === 0) {
      const fetchTimetable = async () => {
        setDataLoading(true);
        try {
          const data = await parentService.getClassTimetable(student.classLevel, student.stream);
          if (Array.isArray(data)) {
            setTimetable(data);
          }
        } catch (err) {
          console.error(err);
        } finally {
          setDataLoading(false);
        }
      };
      fetchTimetable();
    }
  }, [activeTab, student?._id, timetable.length]);

  const filteredAttendance = React.useMemo(() => {
    if (!student?.attendance) return [];
    return student.attendance.filter((a: any) =>
      a.term === term && a.academicYear === academicYear
    );
  }, [student?.attendance, term, academicYear]);

  if (loading) {
    return <div className="flex justify-center p-12">Loading student profile...</div>;
  }

  if (error || !student) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-500">
        <p className="text-lg font-semibold">{error || 'Student not found'}</p>
        <Link to="/portal" className="mt-4 text-blue-600 flex items-center gap-2 hover:underline">
          <ArrowLeft size={18} /> Back to Dashboard
        </Link>
      </div>
    );
  }

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to remove this student?')) {
      if (onDelete && student?._id) {
        onDelete(student._id);
        navigate('/portal/students');
      }
    }
  };

  const handleEnrollBus = async () => {
    if (!selectedBus) {
      alert('Please select a bus');
      return;
    }
    setIsUpdatingTransport(true);
    try {
      await adminService.assignBusToStudent(student?._id, selectedBus, selectedDropOff || undefined);
      const data = await parentService.getStudentById(id!);
      setStudent(data);
      setIsEditingTransport(false);
    } catch (err) {
      console.error(err);
      alert('Failed to enroll student in bus');
    } finally {
      setIsUpdatingTransport(false);
    }
  };

  const handleUnenrollBus = async () => {
    if (window.confirm('Are you sure you want to unenroll this student from the bus?')) {
      setIsUpdatingTransport(true);
      try {
        await adminService.removeStudentFromBus(student?._id);
        const data = await parentService.getStudentById(id!);
        setStudent(data);
        setIsEditingTransport(false);
      } catch (err) {
        console.error(err);
        alert('Failed to unenroll student from bus');
      } finally {
        setIsUpdatingTransport(false);
      }
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <FileText size={18} /> },
    { id: 'fees', label: 'Fee Reports', icon: <CreditCard size={18} /> },
    { id: 'attendance', label: 'Attendance', icon: <CheckCircle size={18} /> },
    { id: 'grades', label: 'Grades & Academic', icon: <Award size={18} /> },
    { id: 'timetable', label: 'Timetable', icon: <Calendar size={18} /> },
  ];

  if (student?.busEnrolled) {
    tabs.push({ id: 'tracking', label: 'Bus Tracking', icon: <MapPin size={18} /> });
  }


  const handleDownloadReceipt = (txn: any) => {
    const doc = new jsPDF();
    doc.setFillColor(0, 0, 0);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text('EDUCONTROL PRO', 20, 25);
    doc.setFontSize(10);
    doc.text('OFFICIAL PAYMENT RECEIPT', 20, 32);
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.text(`Receipt ID: ${txn.id || ''}`, 20, 55);
    doc.text(`Date: ${txn.date ? new Date(txn.date).toLocaleDateString() : ''}`, 140, 55);
    doc.line(20, 60, 190, 60);
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text('STUDENT INFORMATION', 20, 70);
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(11);
    doc.text(`Name: ${student.name || ''}`, 20, 78);
    doc.text(`Student ID: ${student._id ? student._id.slice(-6) : ''}`, 20, 84);
    doc.text(`Grade: ${student.grade || ''}`, 20, 90);
    doc.line(20, 100, 190, 100);
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text('TRANSACTION DETAILS', 20, 110);
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(11);
    doc.text('Description:', 20, 118);
    doc.text(String(txn.desc || ''), 60, 118);
    doc.text('Amount Paid:', 20, 126);
    doc.text(String(txn.amount || '0'), 60, 126);
    doc.text('Status:', 20, 134);
    doc.text('PAID', 60, 134);
    doc.setFillColor(245, 245, 245);
    doc.rect(20, 150, 170, 20, 'F');
    doc.setFontSize(14);
    doc.text(`TOTAL PAID: ${String(txn.amount || '0')}`, 85, 163);
    doc.setFontSize(9);
    doc.setTextColor(150, 150, 150);
    doc.text('This is a computer-generated document. No signature required.', 105, 280, { align: 'center' });
    doc.text('Thank you for choosing EduControl Pro School Management Systems.', 105, 285, { align: 'center' });
    doc.save(`receipt-${txn.id || 'download'}.pdf`);
  };

  const timetableData = [
    { day: 'Monday', classes: [{ time: '08:30 AM', name: 'Mathematics', room: '302-A' }, { time: '10:15 AM', name: 'History', room: '105-B' }, { time: '01:00 PM', name: 'Physics Lab', room: 'Lab-2' }] },
    { day: 'Tuesday', classes: [{ time: '09:00 AM', name: 'English', room: '201' }, { time: '11:00 AM', name: 'Geography', room: '102' }, { time: '02:00 PM', name: 'Art', room: 'Studio-1' }] },
    { day: 'Wednesday', classes: [{ time: '08:30 AM', name: 'Mathematics', room: '302-A' }, { time: '10:15 AM', name: 'Biology', room: 'Lab-1' }, { time: '01:00 PM', name: 'Physical Ed', room: 'Gym' }] },
    { day: 'Thursday', classes: [{ time: '09:00 AM', name: 'Chemistry', room: 'Lab-3' }, { time: '11:00 AM', name: 'Computer Science', room: 'Comp-Lab' }, { time: '02:00 PM', name: 'Literature', room: '205' }] },
    { day: 'Friday', classes: [{ time: '08:30 AM', name: 'Mathematics', room: '302-A' }, { time: '10:15 AM', name: 'Philosophy', room: '108' }, { time: '01:00 PM', name: 'Music', room: 'Music-Rm' }] },
  ];

  const getExpectationStyle = (exp: string) => {
    switch (exp) {
      case 'EE': return { color: 'text-green-700 bg-green-100 border-green-200', label: 'Exceeding Expectations' };
      case 'ME': return { color: 'text-blue-700 bg-blue-100 border-blue-200', label: 'Meeting Expectations' };
      case 'AE': return { color: 'text-yellow-700 bg-yellow-100 border-yellow-200', label: 'Approaching Expectations' };
      case 'BE': return { color: 'text-red-700 bg-red-100 border-red-200', label: 'Below Expectations' };
      default: return { color: 'text-gray-700 bg-gray-100 border-gray-200', label: exp };
    }
  };

  const handleUpdateAttendance = async (date: string) => {
    if (!student?._id) return;
    setIsUpdatingAttendance(true);
    try {
      const success = await teacherService.updateAttendance(student._id, {
        date,
        status: editAttendanceStatus
      });
      if (success) {
        // Update local state
        setStudent((prev: any) => ({
          ...prev,
          attendance: prev.attendance.map((a: any) =>
            new Date(a.date).toISOString().split('T')[0] === new Date(date).toISOString().split('T')[0]
              ? { ...a, status: editAttendanceStatus }
              : a
          )
        }));
        setEditingAttendanceDate(null);
      } else {
        alert('Failed to update attendance');
      }
    } catch (err) {
      console.error(err);
      alert('Error updating attendance');
    } finally {
      setIsUpdatingAttendance(false);
    }
  };

  const startEditingResults = (record: any) => {
    setEditingPerformanceId(record._id);
    setEditResultsData([...record.subjects]);
  };

  const handleResultChange = (index: number, field: string, value: any) => {
    const updatedData = [...editResultsData];
    updatedData[index] = { ...updatedData[index], [field]: value };
    setEditResultsData(updatedData);
  };

  const handleSaveResults = async (performanceId: string) => {
    if (!student?._id) return;
    setIsSavingResults(true);
    try {
      const success = await teacherService.updatePerformance(student._id, performanceId, {
        subjects: editResultsData
      });
      if (success) {
        // Update local state
        setPerformance(prev => prev.map(p =>
          p._id === performanceId ? { ...p, subjects: editResultsData } : p
        ));
        setEditingPerformanceId(null);
      } else {
        alert('Failed to update academic results');
      }
    } catch (err) {
      console.error(err);
      alert('Error saving changes');
    } finally {
      setIsSavingResults(false);
    }
  };

  const handleRecordPayment = async () => {
    if (!paymentAmount || isNaN(Number(paymentAmount)) || Number(paymentAmount) <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    if (!student?.feeId) {
      // If feeId is missing, it might mean no fee record exists yet.
      // We could handle this by creating one first, or alerting.
      // For now, assuming fee record logic handles creation or we alert.
      alert('No fee record found for this term. Please assign fees first.');
      return;
    }

    setIsRecordingPayment(true);
    try {
      await adminService.recordPayment({
        studentId: student._id,
        feeId: student.feeId,
        amount: Number(paymentAmount)
      });

      alert('Payment recorded successfully');
      setShowPaymentModal(false);
      setPaymentAmount('');

      // Refresh student data
      const data = await parentService.getStudentById(id!);
      setStudent(data);
      setTransportPaid(data.transportPaid || false);

    } catch (err) {
      console.error(err);
      alert('Failed to record payment');
    } finally {
      setIsRecordingPayment(false);
    }
  };

  const handleSetPromise = async () => {
    if (!promiseDate) return alert('Please select a date');
    if (!student?.feeId) return alert('No fee record found for this student. Please ensure fees are set.');

    setIsSettingPromise(true);
    try {
      await adminService.setPromiseToPay(student.feeId, new Date(promiseDate));
      alert('Promise to pay date recorded');
      setShowPromiseModal(false);
      // Refresh
      const data = await parentService.getStudentById(id!);
      setStudent(data);
    } catch (err: any) {
      console.error(err);
      alert('Failed to set promise date: ' + (err.message || 'Unknown error'));
    } finally {
      setIsSettingPromise(false);
    }
  };


  const handleUpdateAcademic = async () => {
    setIsUpdatingAcademic(true);
    try {
      await adminService.updateStudent(student?._id, { term: selectedTerm });
      const data = await parentService.getStudentById(id!);
      setStudent(data);
      setIsEditingAcademic(false);
    } catch (err) {
      console.error(err);
      alert('Failed to update term');
    } finally {
      setIsUpdatingAcademic(false);
    }
  };

  const handleProgressStudent = async () => {
    const nextStep = student.term === 3 ? "next GRADE" : "next TERM";
    if (!window.confirm(`Are you sure you want to promote ${student.name} to the ${nextStep}?`)) return;

    try {
      setIsPromotingIndividual(true);
      await adminService.progressStudent(student._id);
      const data = await parentService.getStudentById(id!);
      setStudent(data);
      alert(`${student.name} promoted successfully!`);
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Failed to promote student');
    } finally {
      setIsPromotingIndividual(false);
    }
  };

  const handleSaveLocation = async () => {
    if (!tempLocation || !locationType) return;
    setIsSavingLocation(true);
    try {
      const field = locationType === 'pickup' ? 'pickupLocation' : 'dropoffLocation';
      await parentService.updateStudentLocation(student._id, { [field]: tempLocation });

      // Update local state
      setStudent((prev: any) => ({
        ...prev,
        [field]: tempLocation
      }));

      setIsSettingLocation(false);
      setTempLocation(null);
      alert(`${locationType === 'pickup' ? 'Pick-up' : 'Drop-off'} location saved successfully`);
    } catch (err: any) {
      alert('Failed to save location: ' + err.message);
    } finally {
      setIsSavingLocation(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <nav className="flex items-center gap-2 text-sm text-gray-500">
        <Link to="/portal/students" className="hover:text-blue-600 transition-colors">Students</Link>
        <ChevronRight size={14} />
        <span className="text-gray-900 font-medium">{student.name}</span>
      </nav>

      <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-2xl bg-blue-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-blue-200">
              {student.name.split(' ').map((n: string) => n[0]).join('')}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold text-gray-900">{student.name}</h1>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${student.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                  {student.status}
                </span>
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">
                  Term {student.term}
                </span>
              </div>
              <p className="text-lg text-gray-500 font-medium mt-1">{getGradeName(student.classLevel)} • ID: #{student._id.slice(-6)}</p>

              <div className="flex flex-wrap gap-4 mt-4">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Mail size={16} className="text-gray-400" />
                  {student.email || student.parent?.email || 'No email'}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone size={16} className="text-gray-400" />
                  {student.parent?.phone || '+1 (555) 012-3456'}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600 text-blue-600 font-bold">
                  <Bus size={16} />
                  {student.busEnrolled ? (student.transportPaid ? `Bus ${student.busRouteId || 'Assigned'}` : 'Payment Pending') : 'No Transport'}
                </div>
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => navigate(`/portal/students/${student._id}/edit`)}
              className="px-4 py-2 border border-gray-200 rounded-lg font-bold text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
            >
              Edit Profile
            </button>
            <button
              onClick={handleDelete}
              className="px-4 py-2 border border-red-200 text-red-600 rounded-lg font-bold text-sm hover:bg-red-50 transition-colors flex items-center gap-2"
            >
              <Trash2 size={16} /> Delete
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <GraduationCap size={20} className="text-blue-600" />
            Academic Settings
          </h3>
          {!isEditingAcademic ? (
            <button
              onClick={() => setIsEditingAcademic(true)}
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              Update Registration Info
            </button>
          ) : (
            <button
              onClick={() => setIsEditingAcademic(false)}
              className="text-xs font-bold text-gray-500 hover:underline"
            >
              Cancel
            </button>
          )}
        </div>

        {!isEditingAcademic ? (
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-1 p-4 bg-gray-50 rounded-xl border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Current Term</p>
              <p className="font-bold text-gray-900">Term {student.term}</p>
            </div>
            <div className="flex-1 p-4 bg-gray-50 rounded-xl border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Academic Year</p>
              <p className="font-bold text-gray-900">{student.academicYear}</p>
            </div>
            {!isTeacher && (
              <div className="md:flex-none flex items-center">
                <button
                  onClick={handleProgressStudent}
                  disabled={isPromotingIndividual}
                  className="w-full md:w-auto px-6 py-4 bg-black text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-gray-900 transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
                >
                  {isPromotingIndividual ? <Loader2 className="animate-spin" size={16} /> : <ArrowUpCircle size={16} />}
                  Promote to {student.term === 3 ? 'Next Grade' : 'Next Term'}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500">Select Current Term</label>
                <select
                  value={selectedTerm}
                  onChange={(e) => setSelectedTerm(Number(e.target.value))}
                  className="w-full p-2.5 bg-white border border-gray-200 rounded-lg text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value={1}>Term 1</option>
                  <option value={2}>Term 2</option>
                  <option value={3}>Term 3</option>
                </select>
              </div>
              <div className="flex items-end">
                <button
                  onClick={handleUpdateAcademic}
                  disabled={isUpdatingAcademic}
                  className="w-full py-2.5 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {isUpdatingAcademic ? 'Saving...' : 'Update Term'}
                </button>
              </div>
            </div>
            <p className="text-[10px] text-gray-400 font-medium italic">
              * Updating the term will affect which fee structures and attendance records are shown by default.
            </p>
          </div>
        )}
      </div>
      <div className="flex border-b border-gray-200 overflow-x-auto whitespace-nowrap scrollbar-hide">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all border-b-2 ${activeTab === tab.id
              ? 'border-blue-600 text-blue-600 bg-blue-50/50'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl">
            <h3 className="text-xl font-bold mb-4">Record Fee Payment</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Amount (KES)</label>
                <input
                  type="number"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  className="w-full mt-1 p-3 border border-gray-200 rounded-xl font-bold text-lg outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="0.00"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRecordPayment}
                  disabled={isRecordingPayment}
                  className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                >
                  {isRecordingPayment ? 'Processing...' : 'Confirm Payment'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold">Academic Summary</h3>
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                    <ShieldCheck size={14} /> Verified Records
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <p className="text-xs font-bold text-gray-500 uppercase mb-1">Current Score</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {performance?.[0]?.subjects?.length > 0
                        ? `${Math.round(performance[0].subjects.reduce((acc: number, s: any) => acc + s.score, 0) / performance[0].subjects.length)}%`
                        : student.gpa || '0%'}
                    </p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <p className="text-xs font-bold text-gray-500 uppercase mb-1">Fee Balance</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'KES' }).format(student.feeBalance || 0)}
                    </p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <p className="text-xs font-bold text-gray-500 uppercase mb-1">Attendance</p>
                    <p className="text-2xl font-bold text-green-600">{student.attendancePercentage || '0%'}</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <p className="text-xs font-bold text-gray-500 uppercase mb-1">Subjects</p>
                    <p className="text-2xl font-bold text-gray-900">{performance?.[0]?.subjects?.length || 0}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <UserIcon size={20} className="text-blue-600" />
                    Personal Information
                  </h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center py-2 border-b border-gray-50">
                      <span className="text-xs font-bold text-gray-400 uppercase">Admission No</span>
                      <span className="text-sm font-bold text-gray-900">{student.admissionNumber || 'Not Assigned'}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-50">
                      <span className="text-xs font-bold text-gray-400 uppercase">Date of Birth</span>
                      <span className="text-sm font-bold text-gray-900">
                        {student.dob ? new Date(student.dob).toLocaleDateString() : 'Not Set'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-50">
                      <span className="text-xs font-bold text-gray-400 uppercase">Gender</span>
                      <span className="text-sm font-bold text-gray-900">{student.gender === 'M' ? 'Male' : 'Female'}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <ShieldCheck size={20} className="text-red-600" />
                    Medical Information
                  </h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center py-2 border-b border-gray-50">
                      <span className="text-xs font-bold text-gray-400 uppercase">Blood Group</span>
                      <span className="text-sm font-bold text-red-600 px-2 py-0.5 bg-red-50 rounded">
                        {student.bloodGroup || 'Unknown'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-50">
                      <span className="text-xs font-bold text-gray-400 uppercase">Allergies</span>
                      <span className="text-sm font-bold text-gray-900">{student.allergies || 'None Reported'}</span>
                    </div>
                    <div>
                      <span className="text-xs font-bold text-gray-400 uppercase block mb-2">Medical History/Notes</span>
                      <div className="p-3 bg-gray-50 rounded-lg text-xs text-gray-600 leading-relaxed min-h-[60px]">
                        {student.medicalReport || 'No medical notes registered for this student.'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <Bus size={20} className="text-blue-600" />
                    Transport Management
                  </h3>
                  {!isEditingTransport ? (
                    <button
                      onClick={() => {
                        setSelectedBus(student.bus?._id || '');
                        setSelectedDropOff(student.dropOffPoint?._id || '');
                        setIsEditingTransport(true);
                      }}
                      className="text-xs font-bold text-blue-600 hover:underline"
                    >
                      Update Details
                    </button>
                  ) : (
                    <button onClick={() => setIsEditingTransport(false)} className="text-xs font-bold text-gray-500">Cancel</button>
                  )}
                </div>

                {!isEditingTransport ? (
                  <div className="flex flex-col md:flex-row gap-6">
                    <div className="flex-1 p-4 bg-gray-50 rounded-xl border border-gray-100">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Fee Status</p>
                      <div className="flex items-center gap-2">
                        {student.busEnrolled ? (
                          <>
                            <CheckCircle size={18} className="text-green-500" />
                            <span className="font-bold text-gray-900">Enrolled in Bus</span>
                          </>
                        ) : (
                          <>
                            <Clock size={18} className="text-gray-400" />
                            <span className="font-bold text-gray-400">Not Enrolled</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex-1 p-4 bg-gray-50 rounded-xl border border-gray-100">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Assigned Bus & Stop</p>
                      <div className="flex items-center gap-2">
                        <MapPin size={18} className="text-blue-600" />
                        <span className="font-bold text-gray-900">
                          {student.bus?.busNumber ? `Bus ${student.bus.busNumber}` : 'No Bus'}
                          {student.dropOffPoint?.location ? ` • ${student.dropOffPoint.location}` : ''}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-blue-50/30 rounded-xl border border-blue-100">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500">Select Bus</label>
                        <select
                          value={selectedBus}
                          onChange={(e) => setSelectedBus(e.target.value)}
                          className="w-full p-2.5 bg-white border border-gray-200 rounded-lg text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600"
                        >
                          <option value="">Choose a Bus...</option>
                          {buses.map(bus => (
                            <option key={bus._id} value={bus._id}>
                              {bus.busNumber} ({bus.assignedStudents?.length || 0}/{bus.capacity} seats)
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500">Select Drop-Off Point</label>
                        <select
                          value={selectedDropOff}
                          onChange={(e) => setSelectedDropOff(e.target.value)}
                          className="w-full p-2.5 bg-white border border-gray-200 rounded-lg text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600"
                        >
                          <option value="">Choose a Point...</option>
                          {dropOffPoints.map(point => (
                            <option key={point._id} value={point._id}>
                              {point.location} - KES {point.busFee}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      {student.busEnrolled && (
                        <button
                          onClick={handleUnenrollBus}
                          disabled={isUpdatingTransport}
                          className="px-4 py-2 bg-red-50 text-red-600 text-xs font-bold rounded-lg hover:bg-red-100 transition-colors"
                        >
                          {isUpdatingTransport ? 'Updating...' : 'Unenroll from Bus'}
                        </button>
                      )}
                      <div className="flex gap-2 ml-auto">
                        <button
                          onClick={handleEnrollBus}
                          disabled={isUpdatingTransport}
                          className="px-6 py-2 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100 flex items-center gap-2"
                        >
                          <Save size={14} /> {isUpdatingTransport ? 'Saving...' : 'Confirm Enrollment/Update'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-6">
                {isAdminOrTeacher && student.parent && (
                  <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                      <UserIcon size={20} className="text-blue-600" />
                      Parent Information
                    </h3>
                    <div className="space-y-3">
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Full Name</p>
                        <p className="text-sm font-bold text-gray-900">{student.parent.firstName} {student.parent.lastName}</p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Phone Number</p>
                        <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
                          <Phone size={14} className="text-gray-400" />
                          {student.parent.phone}
                        </div>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Email Address</p>
                        <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
                          <Mail size={14} className="text-gray-400" />
                          {student.parent.email}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {isParent && classTeacher && (
                  <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                      <Award size={20} className="text-blue-600" />
                      Class Teacher
                    </h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold border border-blue-100">
                          {classTeacher.user.firstName[0]}{classTeacher.user.lastName[0]}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">{classTeacher.user.firstName} {classTeacher.user.lastName}</p>
                          <p className="text-[10px] font-black text-blue-600 uppercase tracking-tight">Lead Instructor</p>
                        </div>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Phone Number</p>
                        <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
                          <Phone size={14} className="text-gray-400" />
                          {classTeacher.user.phone}
                        </div>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Email Address</p>
                        <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
                          <Mail size={14} className="text-gray-400" />
                          {classTeacher.user.email}
                        </div>
                      </div>
                      <button className="w-full mt-2 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-black flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100">
                        <MessageSquare size={14} /> Message Teacher
                      </button>
                    </div>
                  </div>
                )}

                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                  <h3 className="text-lg font-bold mb-4">Quick Links</h3>
                  <div className="space-y-2">
                    <button className="w-full py-2.5 bg-black text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2">
                      <Download size={16} /> Export Transcript
                    </button>
                    {isAdminOrTeacher && (
                      <button className="w-full py-2.5 border border-gray-200 text-gray-700 rounded-xl text-sm font-bold flex items-center justify-center gap-2">
                        <Mail size={16} /> Contact Parents
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {
          activeTab === 'fees' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                  <p className="text-xs font-bold text-gray-500 uppercase mb-1">Term Fee Total</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'KES' }).format(student.totalFee || 0)}
                  </p>
                </div>
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                  <p className="text-xs font-bold text-gray-500 uppercase mb-1">Paid Amount</p>
                  <p className="text-3xl font-bold text-green-600">
                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'KES' }).format(student.amountPaid || 0)}
                  </p>
                </div>
                <div className="bg-white p-6 rounded-xl border border-red-100 shadow-sm">
                  <div className='flex justify-between items-start'>
                    <div>
                      <p className="text-xs font-bold text-gray-500 uppercase mb-1">Outstanding Balance</p>
                      <p className="text-3xl font-bold text-red-600">
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'KES' }).format(student.feeBalance || 0)}
                      </p>
                    </div>
                    {isAdminOrTeacher && student.feeBalance > 0 && (
                      <button
                        onClick={() => setShowPromiseModal(true)}
                        className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded font-bold hover:bg-red-200"
                      >
                        Promise to Pay
                      </button>
                    )}
                  </div>
                  {student.promiseToPayDate && (
                    <p className="text-xs font-bold text-orange-600 mt-2">
                      Promised: {new Date(student.promiseToPayDate).toLocaleDateString()}
                    </p>
                  )}
                </div>

                {showPromiseModal && (
                  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl">
                      <h3 className="text-xl font-bold mb-4">Set Promise to Pay Date</h3>
                      <p className="text-sm text-gray-500 mb-4">A reminder will be sent to the parent on this date.</p>
                      <input
                        type="date"
                        className="w-full p-3 border rounded-xl mb-4"
                        value={promiseDate}
                        onChange={e => setPromiseDate(e.target.value)}
                      />
                      <div className="flex gap-3">
                        <button onClick={() => setShowPromiseModal(false)} className="flex-1 py-3 bg-gray-100 font-bold rounded-xl">Cancel</button>
                        <button onClick={handleSetPromise} disabled={isSettingPromise} className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl">
                          {isSettingPromise ? 'Saving...' : 'Set Date'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <h3 className="text-lg font-bold">Payment History</h3>
                    {isAdminOrTeacher && (
                      <button
                        onClick={() => setShowPaymentModal(true)}
                        className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg font-bold hover:bg-blue-700 transition-colors flex items-center gap-1"
                      >
                        <CreditCard size={14} /> Record Payment
                      </button>
                    )}
                  </div>
                  <span className="text-xs font-bold text-gray-400 uppercase">Downloads available in PDF</span>
                </div>
                {(!student.payments || student.payments.length === 0) ? (
                  <div className="p-12 text-center text-gray-500 font-medium">No fee payments recorded for this academic year.</div>
                ) : (
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider">
                        <th className="px-6 py-4">Transaction ID</th>
                        <th className="px-6 py-4">Date</th>
                        <th className="px-6 py-4">Description</th>
                        <th className="px-6 py-4">Amount</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-right">Receipt</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {student.payments.map((txn: any, idx: number) => (
                        <tr key={idx} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">#{txn._id ? txn._id.toString().slice(-8).toUpperCase() : `TXN-${idx}`}</td>
                          <td className="px-6 py-4 text-sm text-gray-500">{new Date(txn.date).toLocaleDateString()}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">Tuition Payment</td>
                          <td className="px-6 py-4 text-sm font-bold text-gray-900">
                            {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'KES' }).format(txn.amount)}
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-2.5 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-bold">
                              Paid
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => handleDownloadReceipt({ ...txn, id: txn._id || `TXN-${idx}`, desc: 'Tuition Payment', status: 'Paid' })}
                              className="text-blue-600 hover:text-blue-800 transition-colors p-2 hover:bg-blue-50 rounded-lg flex items-center gap-2 ml-auto"
                            >
                              <Printer size={18} />
                              <span className="text-xs font-bold">PDF</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )
        }

        {/* Attendance Tab Placeholder */}
        {
          activeTab === 'attendance' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                <div className="flex items-center gap-3">
                  <Clock size={16} className="text-blue-600" />
                  <span className="text-sm font-black text-blue-900 uppercase">Current Term Focus:</span>
                </div>
                <span className="px-4 py-1.5 bg-blue-600 text-white rounded-full text-xs font-black">
                  TERM {term}, {academicYear}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                  <p className="text-xs font-bold text-gray-500 uppercase mb-1">Days Present</p>
                  <div className="flex items-end gap-2">
                    <p className="text-3xl font-bold text-gray-900">
                      {filteredAttendance.filter((a: any) => a.status === 'Present').length}
                    </p>
                    <span className="text-sm font-bold text-gray-400 mb-1">days</span>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-xl border border-red-100 shadow-sm">
                  <p className="text-xs font-bold text-gray-500 uppercase mb-1">Days Absent</p>
                  <div className="flex items-end gap-2">
                    <p className="text-3xl font-bold text-red-600">
                      {filteredAttendance.filter((a: any) => a.status === 'Absent').length}
                    </p>
                    <span className="text-sm font-bold text-red-200 mb-1">days</span>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-xl border border-blue-100 shadow-sm">
                  <p className="text-xs font-bold text-gray-500 uppercase mb-1">Attendance Rate</p>
                  <div className="flex items-end gap-2">
                    <p className="text-3xl font-bold text-blue-600">
                      {filteredAttendance.length > 0
                        ? `${((filteredAttendance.filter((a: any) => a.status === 'Present').length / filteredAttendance.length) * 100).toFixed(1)}%`
                        : '0%'
                      }
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                  <h3 className="text-lg font-bold">Attendance History</h3>
                  <span className="text-xs font-bold text-gray-400 uppercase">Recent Activity</span>
                </div>
                {filteredAttendance.length === 0 ? (
                  <div className="p-12 text-center text-gray-500 font-medium">No attendance records found for this term.</div>
                ) : (
                  <div className="max-h-[500px] overflow-y-auto">
                    <table className="w-full text-left">
                      <thead className="sticky top-0 bg-white">
                        <tr className="border-b border-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider">
                          <th className="px-6 py-4">Date</th>
                          <th className="px-6 py-4">Term/Year</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4">Remark</th>
                          {isAdminOrTeacher && <th className="px-6 py-4 text-right">Action</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {[...filteredAttendance].sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((record: any, idx: number) => (
                          <tr key={idx} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 text-sm font-medium text-gray-900">
                              {new Date(record.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-col">
                                <span className="text-xs font-bold text-gray-700">Term {record.term || 'N/A'}</span>
                                <span className="text-[10px] text-gray-400 font-bold uppercase">{record.academicYear || 'N/A'}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              {editingAttendanceDate === record.date ? (
                                <select
                                  value={editAttendanceStatus}
                                  onChange={(e) => setEditAttendanceStatus(e.target.value)}
                                  className="p-1.5 bg-white border border-gray-200 rounded text-xs font-bold outline-none focus:ring-1 focus:ring-blue-600"
                                >
                                  <option value="Present">Present</option>
                                  <option value="Late">Late</option>
                                  <option value="Absent">Absent</option>
                                </select>
                              ) : (
                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold inline-flex items-center gap-1 ${record.status === 'Present' ? 'bg-green-100 text-green-700' :
                                  record.status === 'Late' ? 'bg-yellow-100 text-yellow-700' :
                                    'bg-red-100 text-red-700'
                                  }`}>
                                  <div className={`w-1.5 h-1.5 rounded-full ${record.status === 'Present' ? 'bg-green-500' :
                                    record.status === 'Late' ? 'bg-yellow-500' :
                                      'bg-red-500'
                                    }`}></div>
                                  {record.status}
                                </span>
                              )}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-400">
                              {record.status === 'Absent' ? 'Unexcused Absence' : record.status === 'Late' ? 'Tardy' : '-'}
                            </td>
                            {isAdminOrTeacher && (
                              <td className="px-6 py-4 text-right">
                                {editingAttendanceDate === record.date ? (
                                  <div className="flex items-center justify-end gap-2">
                                    <button
                                      onClick={() => handleUpdateAttendance(record.date)}
                                      disabled={isUpdatingAttendance}
                                      className="text-blue-600 hover:text-blue-800 text-xs font-black uppercase disabled:opacity-50"
                                    >
                                      {isUpdatingAttendance ? 'Saving...' : 'Save'}
                                    </button>
                                    <button
                                      onClick={() => setEditingAttendanceDate(null)}
                                      className="text-gray-400 hover:text-gray-600 text-xs font-black uppercase"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => {
                                      setEditingAttendanceDate(record.date);
                                      setEditAttendanceStatus(record.status);
                                    }}
                                    className="text-blue-600 hover:underline text-xs font-black uppercase"
                                  >
                                    Edit
                                  </button>
                                )}
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )
        }

        {
          activeTab === 'grades' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold">Academic Achievement History</h3>
                <div className="text-xs font-bold text-gray-400 uppercase">
                  {performance.length} Records Found
                </div>
              </div>

              {dataLoading ? (
                <div className="p-12 text-center text-gray-500 font-medium">Loading academic history...</div>
              ) : performance.length === 0 ? (
                <div className="p-12 text-center text-gray-500 font-medium">No performance records found for this student.</div>
              ) : (
                <div className="space-y-4">
                  {performance.map((semesterRecord: any) => {
                    const isExpanded = expandedSemesters[semesterRecord._id];
                    const avgScore = semesterRecord.subjects.length > 0
                      ? Math.round(semesterRecord.subjects.reduce((acc: number, s: any) => acc + s.score, 0) / semesterRecord.subjects.length)
                      : 0;

                    return (
                      <div key={semesterRecord._id} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                        <div className={`w-full px-6 py-4 flex items-center justify-between transition-colors ${isExpanded ? 'bg-blue-50/30' : 'hover:bg-gray-50'}`}>
                          <button
                            onClick={() => setExpandedSemesters(prev => ({ ...prev, [semesterRecord._id]: !isExpanded }))}
                            className="flex items-center gap-4 flex-1 text-left"
                          >
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isExpanded ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                              {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                            </div>
                            <div>
                              <p className="font-bold text-gray-900">Term {semesterRecord.term} - {semesterRecord.examType || 'Final Exam'}</p>
                              <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Academic Year {semesterRecord.academicYear}</p>
                            </div>
                          </button>
                          <div className="flex items-center gap-6">
                            <div className="text-right hidden sm:block">
                              <p className="text-xs font-bold text-gray-500 uppercase leading-none mb-1">Avg Score</p>
                              <p className="text-lg font-black text-blue-600">{avgScore}%</p>
                            </div>
                            {isAdminOrTeacher && (
                              <div className="flex gap-2">
                                {editingPerformanceId === semesterRecord._id ? (
                                  <>
                                    <button
                                      onClick={() => handleSaveResults(semesterRecord._id)}
                                      disabled={isSavingResults}
                                      className="px-3 py-1.5 bg-blue-600 text-white text-[10px] font-black uppercase rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-1 shadow-lg shadow-blue-100 disabled:opacity-50"
                                    >
                                      <Save size={12} /> {isSavingResults ? 'Saving...' : 'Save All'}
                                    </button>
                                    <button
                                      onClick={() => setEditingPerformanceId(null)}
                                      className="px-3 py-1.5 bg-white border border-gray-200 text-gray-500 text-[10px] font-black uppercase rounded-lg hover:bg-gray-50 transition-colors"
                                    >
                                      Cancel
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (!isExpanded) {
                                        setExpandedSemesters(prev => ({ ...prev, [semesterRecord._id]: true }));
                                      }
                                      startEditingResults(semesterRecord);
                                    }}
                                    className="px-3 py-1.5 bg-gray-100 text-gray-600 text-[10px] font-black uppercase rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2"
                                  >
                                    <Award size={12} /> Edit Results
                                  </button>
                                )}
                              </div>
                            )}
                            <div className="px-3 py-1 bg-gray-100 rounded-lg text-[10px] font-black uppercase text-gray-500">
                              {semesterRecord.subjects.length} Subjects
                            </div>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="p-6 border-t border-gray-100 bg-white space-y-3">
                            {semesterRecord.subjects.map((course: any, idx: number) => {
                              const isEditing = editingPerformanceId === semesterRecord._id;
                              const currentSubject = isEditing ? editResultsData[idx] : course;
                              const style = getExpectationStyle(currentSubject.expectation);

                              return (
                                <div key={idx} className="p-4 bg-gray-50 rounded-xl flex flex-col md:flex-row md:items-center justify-between border border-transparent hover:border-blue-100 transition-all gap-4">
                                  <div className="flex items-center gap-4">
                                    {isEditing ? (
                                      <div className="flex flex-col gap-1">
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Expectation</p>
                                        <select
                                          value={currentSubject.expectation}
                                          onChange={(e) => handleResultChange(idx, 'expectation', e.target.value)}
                                          className="w-24 p-2 bg-white border border-gray-200 rounded-lg text-sm font-bold outline-none focus:ring-2 focus:ring-blue-600"
                                        >
                                          <option value="EE">EE</option>
                                          <option value="ME">ME</option>
                                          <option value="AE">AE</option>
                                          <option value="BE">BE</option>
                                        </select>
                                      </div>
                                    ) : (
                                      <div className={`w-14 h-14 rounded-xl border flex flex-col items-center justify-center font-black text-lg ${style.color}`}>
                                        {currentSubject.expectation}
                                      </div>
                                    )}
                                    <div>
                                      <p className="font-bold text-gray-900">{currentSubject.subject}</p>
                                      <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">{style.label}</p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-8">
                                    <div className="w-full md:w-48">
                                      <div className="flex justify-between text-[10px] font-bold text-gray-400 uppercase mb-1.5">
                                        <span>Performance Score</span>
                                        {isEditing ? (
                                          <div className="flex items-center gap-1">
                                            <input
                                              type="number"
                                              min="0"
                                              max="100"
                                              value={currentSubject.score}
                                              onChange={(e) => handleResultChange(idx, 'score', parseInt(e.target.value) || 0)}
                                              className="w-16 p-1 bg-white border border-gray-200 rounded text-right text-gray-900 font-bold focus:ring-1 focus:ring-blue-600 outline-none"
                                            />
                                            <span>%</span>
                                          </div>
                                        ) : (
                                          <span className="text-gray-900">{currentSubject.score}%</span>
                                        )}
                                      </div>
                                      <div className="h-2 bg-white rounded-full overflow-hidden shadow-inner border border-gray-100">
                                        <div
                                          className={`h-full transition-all duration-500 rounded-full ${currentSubject.score >= 80 ? 'bg-green-500' :
                                            currentSubject.score >= 60 ? 'bg-blue-600' :
                                              currentSubject.score >= 40 ? 'bg-yellow-500' : 'bg-red-500'
                                            }`}
                                          style={{ width: `${currentSubject.score}%` }}
                                        ></div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )
        }

        {
          activeTab === 'timetable' && (
            <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Weekly Timetable</h3>
                  <p className="text-sm text-gray-500">Schedule for Term {student.term}</p>
                </div>
                <button className="flex items-center gap-2 text-sm font-bold text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg transition-colors">
                  <Download size={18} /> Download
                </button>
              </div>

              {dataLoading ? (
                <div className="p-12 text-center text-gray-500 font-medium">Loading timetable...</div>
              ) : (!timetable || timetable.length === 0) ? (
                <div className="p-12 text-center text-gray-500 font-medium">No timetable available for this class stream.</div>
              ) : (
                <div className="space-y-6">
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(day => {
                    const daySchedule = timetable.find((t: any) => t.day === day);
                    if (!daySchedule) return null;

                    return (
                      <div key={day}>
                        <h4 className="text-xs font-bold text-gray-400 uppercase mb-3">{day}</h4>
                        <div className="space-y-2">
                          {daySchedule.schedule.map((slot: any, idx: number) => (
                            <div key={idx} className="flex p-3 rounded-lg bg-gray-50 border border-transparent hover:border-gray-200 transition-colors">
                              <span className="w-24 text-xs font-bold text-gray-500 pt-1">{slot.startTime}</span>
                              <div className="flex-1">
                                <p className="text-sm font-bold text-gray-900">{slot.subject}</p>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className="text-xs text-blue-600 font-medium bg-blue-50 px-2 py-0.5 rounded">
                                    {slot.teacher?.firstName} {slot.teacher?.lastName}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )
        }

        {/* Bus Tracking Tab */}
        {/* Bus Tracking Tab */}
        {
          activeTab === 'tracking' && (
            isLoadingBus ? (
              <div className="bg-white p-12 rounded-xl border border-gray-200 shadow-sm text-center">
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                  <Bus size={32} />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Locating Bus Details...</h3>
                <p className="text-gray-500 max-w-sm mx-auto">
                  Fetching live location data...
                </p>
              </div>
            ) : !busInfo ? (
              <div className="bg-white p-12 rounded-xl border border-gray-200 shadow-sm text-center">
                <div className="w-16 h-16 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MapPin size={32} />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">No Bus Assigned</h3>
                <p className="text-gray-500 max-w-md mx-auto mb-4">
                  This student is enrolled for transport but has not been assigned a specific bus route yet.
                </p>
                {isAdminOrTeacher && (
                  <p className="text-sm text-blue-600 font-bold">Please assign a bus in the Transport Management section above.</p>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                {isParent && (
                  <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-bold flex items-center gap-2">
                        <MapPin size={20} className="text-blue-600" />
                        Pick-up & Drop-off Points
                      </h3>
                      {!isSettingLocation && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setLocationType('pickup');
                              setIsSettingLocation(true);
                              setTempLocation(student.pickupLocation || null);
                            }}
                            className="px-4 py-2 bg-green-50 text-green-700 border border-green-100 rounded-lg text-xs font-bold hover:bg-green-100 transition-all flex items-center gap-2"
                          >
                            <MapPin size={14} /> {student.pickupLocation ? 'Update Pick-up' : 'Set Pick-up'}
                          </button>
                          <button
                            onClick={() => {
                              setLocationType('dropoff');
                              setIsSettingLocation(true);
                              setTempLocation(student.dropoffLocation || null);
                            }}
                            className="px-4 py-2 bg-red-50 text-red-700 border border-red-100 rounded-lg text-xs font-bold hover:bg-red-100 transition-all flex items-center gap-2"
                          >
                            <MapPin size={14} /> {student.dropoffLocation ? 'Update Drop-off' : 'Set Drop-off'}
                          </button>
                        </div>
                      )}
                    </div>

                    {isSettingLocation ? (
                      <div className="space-y-4">
                        <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl">
                          <p className="text-sm font-bold text-blue-900">
                            Setting {locationType === 'pickup' ? 'Pick-up' : 'Drop-off'} Point
                          </p>
                          <p className="text-xs text-blue-700 mt-1">
                            Click on the map below to select the exact location.
                          </p>
                        </div>
                        <div className="h-96 w-full rounded-xl overflow-hidden border border-gray-200 z-0 relative">
                          <MapContainer
                            center={tempLocation ? [tempLocation.lat, tempLocation.lng] : [-1.286389, 36.817223]}
                            zoom={13}
                            style={{ height: '100%', width: '100%' }}
                          >
                            <TileLayer
                              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
                            />
                            <LocationPicker
                              onLocationSelect={(lat, lng) => setTempLocation({ lat, lng })}
                              currentPos={tempLocation || undefined}
                            />
                            {tempLocation && <RecenterMap lat={tempLocation.lat} lng={tempLocation.lng} />}
                          </MapContainer>
                        </div>
                        <div className="flex gap-3 justify-end">
                          <button
                            onClick={() => {
                              setIsSettingLocation(false);
                              setTempLocation(null);
                            }}
                            className="px-6 py-2 bg-gray-100 text-gray-700 rounded-xl font-bold text-sm hover:bg-gray-200 transition-colors"
                          >
                            Cancel
                          </button>
                          <button
                            disabled={!tempLocation || isSavingLocation}
                            onClick={handleSaveLocation}
                            className="px-8 py-2 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                          >
                            {isSavingLocation && <Loader2 className="animate-spin" size={16} />}
                            Save Location
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-4">
                        <div className={`p-4 rounded-xl border ${student.pickupLocation ? 'bg-green-50 border-green-100' : 'bg-gray-50 border-gray-100'}`}>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Pick-up Location</p>
                          <p className={`text-sm font-bold ${student.pickupLocation ? 'text-green-700' : 'text-gray-400 italic'}`}>
                            {student.pickupLocation ? `${student.pickupLocation.lat.toFixed(4)}, ${student.pickupLocation.lng.toFixed(4)}` : 'Not Set'}
                          </p>
                        </div>
                        <div className={`p-4 rounded-xl border ${student.dropoffLocation ? 'bg-red-50 border-red-100' : 'bg-gray-50 border-gray-100'}`}>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Drop-off Location</p>
                          <p className={`text-sm font-bold ${student.dropoffLocation ? 'text-red-700' : 'text-gray-400 italic'}`}>
                            {student.dropoffLocation ? `${student.dropoffLocation.lat.toFixed(4)}, ${student.dropoffLocation.lng.toFixed(4)}` : 'Not Set'}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold flex items-center gap-2">
                      <Bus size={20} className="text-blue-600" />
                      Live Bus Tracking
                    </h3>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                      <span className="text-[10px] font-bold text-green-600 uppercase">Live Updates</span>
                    </div>
                  </div>

                  <div className="flex flex-col md:flex-row gap-6 mb-6">
                    <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 flex-1">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Bus Number</p>
                      <p className="text-xl font-black text-gray-900">{busInfo.busNumber}</p>
                    </div>
                    <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 flex-1">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Driver</p>
                      <p className="text-xl font-black text-gray-900">{busInfo.driverName || 'N/A'}</p>
                    </div>
                  </div>

                  {busInfo.currentLocation ? (
                    <div className="h-[500px] w-full rounded-xl overflow-hidden border border-gray-200 shadow-inner relative z-0">
                      <MapContainer
                        center={[busInfo.currentLocation.lat, busInfo.currentLocation.lng]}
                        zoom={15}
                        style={{ height: '100%', width: '100%' }}
                      >
                        <TileLayer
                          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
                        />
                        <Marker position={[busInfo.currentLocation.lat, busInfo.currentLocation.lng]}>
                          <Popup>
                            Current Bus Location: {busInfo.busNumber}
                          </Popup>
                        </Marker>

                        {student.pickupLocation && (
                          <Marker position={[student.pickupLocation.lat, student.pickupLocation.lng]} icon={pickupIcon}>
                            <Popup>Pick-up Point: {student.name}</Popup>
                          </Marker>
                        )}

                        {student.dropoffLocation && (
                          <Marker position={[student.dropoffLocation.lat, student.dropoffLocation.lng]} icon={dropoffIcon}>
                            <Popup>Drop-off Point: {student.name}</Popup>
                          </Marker>
                        )}

                        <RecenterMap lat={busInfo.currentLocation.lat} lng={busInfo.currentLocation.lng} />
                      </MapContainer>
                    </div>
                  ) : (
                    <div className="h-[400px] w-full rounded-xl bg-gray-50 border border-gray-200 flex flex-col items-center justify-center text-gray-400">
                      <MapPin size={48} className="mb-4 opacity-50" />
                      <p className="text-sm font-bold uppercase tracking-widest">Waiting for GPS Signal</p>
                      <p className="text-xs text-gray-500 mt-2">The driver has not started the route yet.</p>
                    </div>
                  )}
                </div>
              </div>
            )
          )
        }
      </div>
    </div >
  );
};

export default StudentDetail;
