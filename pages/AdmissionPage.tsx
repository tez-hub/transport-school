
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Student, Parent } from '../types';
import {
  User,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Users,
  ShieldCheck,
  CreditCard,
  Hash,
  AlertCircle
} from 'lucide-react';
import { adminService } from '../services/adminService';
import { GRADE_MAPPING, getGradeName } from '../constants';

interface AdmissionPageProps {
  onSave: (student: any) => void;
}

const AdmissionPage: React.FC<AdmissionPageProps> = ({ onSave }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [parentData, setParentData] = useState<Parent>({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    idNo: '',
    password: '',
    relation: 'Father',
    address: ''
  });

  const [studentData, setStudentData] = useState({
    name: '',
    classLevel: 1,
    stream: 'A',
    term: 1,
    gender: 'M',
    academicYear: new Date().getFullYear().toString(),
    busEnrolled: false,
    dropOffPoint: '',
    admissionNumber: '',
    dob: '',
    bloodGroup: '',
    allergies: '',
    medicalReport: ''
  });

  const [isExistingParent, setIsExistingParent] = useState(false);
  const [existingParents, setExistingParents] = useState<any[]>([]);
  const [selectedParentId, setSelectedParentId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [dropOffPoints, setDropOffPoints] = useState<any[]>([]);

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const [points, parents] = await Promise.all([
          adminService.getDropOffPoints(),
          adminService.getAllParents()
        ]);
        setDropOffPoints(points);
        setExistingParents(parents);
      } catch (err) {
        console.error('Failed to fetch data', err);
      }
    };
    fetchData();
  }, []);

  const nextStep = () => {
    setError(null);
    setStep(step + 1);
  };
  const prevStep = () => {
    setError(null);
    setStep(step - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      let parentId = selectedParentId;

      // 1. Register Parent if not using existing
      if (!isExistingParent) {
        const parentRes = await adminService.registerParent({
          firstName: parentData.firstName,
          lastName: parentData.lastName,
          idNo: parseInt(parentData.idNo),
          email: parentData.email,
          phone: parentData.phone,
          password: parentData.password
        });
        parentId = parentRes.parent._id;
      }

      if (!parentId) {
        throw new Error('Please select or register a parent.');
      }

      // 2. Add Student using the parent ID
      const studentRes = await adminService.addStudent({
        ...studentData,
        parent: parentId
      });

      console.log('Admission Successful:', studentRes);
      onSave(studentRes);
      setStep(3); // Success step
    } catch (err: any) {
      console.error('Admission Failed:', err);
      setError(err.message || 'An error occurred during the admission process.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <div className="mb-12 text-center text-blue-600">
        <GraduationCap size={64} className="mx-auto mb-4" />
        <h2 className="text-4xl font-black text-gray-900 uppercase tracking-tight">Student Admission</h2>
        <p className="text-gray-500 font-bold uppercase tracking-widest text-sm mt-2">New student registration portal</p>
      </div>

      {/* Progress Stepper */}
      <div className="flex items-center justify-center mb-16 relative">
        <div className="absolute top-5 left-1/4 right-1/4 h-1 bg-gray-200 -z-10"></div>
        <div className="absolute top-5 left-1/4 right-1/4 h-1 bg-blue-600 -z-10 transition-all duration-500" style={{ width: step === 1 ? '0%' : step === 2 ? '50%' : '100%' }}></div>

        <div className="flex justify-between w-full max-w-2xl">
          <StepIndicator step={1} currentStep={step} label="Guardian" />
          <StepIndicator step={2} currentStep={step} label="Student" />
          <StepIndicator step={3} currentStep={step} label="Finished" />
        </div>
      </div>

      {error && (
        <div className="mb-8 p-4 bg-red-50 border-4 border-red-600 text-red-600 rounded-2xl flex items-center gap-3 animate-shake">
          <AlertCircle size={24} />
          <p className="font-black text-xs uppercase tracking-widest">{error}</p>
        </div>
      )}

      {step === 1 && (
        <div className="bg-white rounded-[2.5rem] border-4 border-black shadow-[12px_12px_0_0_#000] p-10 animate-in fade-in slide-in-from-bottom-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <h3 className="text-2xl font-black flex items-center gap-3 uppercase">
              <ShieldCheck className="text-blue-600" size={32} />
              Parent / Guardian Information
            </h3>
            <button
              type="button"
              onClick={() => {
                setIsExistingParent(!isExistingParent);
                if (!isExistingParent) {
                  setSelectedParentId(null);
                }
              }}
              className={`px-6 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest border-4 border-black transition-all ${isExistingParent ? 'bg-blue-600 text-white shadow-[4px_4px_0_0_#000]' : 'bg-white text-black'}`}
            >
              {isExistingParent ? 'Use New Parent' : 'Search Existing Parent'}
            </button>
          </div>

          {isExistingParent ? (
            <div className="space-y-6">
              <div className="relative">
                <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search by name, ID, phone or email..."
                  className="w-full p-4 pl-12 bg-gray-50 border-4 border-black rounded-2xl text-base font-black focus:bg-white outline-none transition-all"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="max-h-[300px] overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                {existingParents
                  .filter(p => {
                    const searchStr = `${p.firstName} ${p.lastName} ${p.phone} ${p.email} ${p.idNo}`.toLowerCase();
                    return searchStr.includes(searchQuery.toLowerCase());
                  })
                  .map(parent => (
                    <div
                      key={parent._id}
                      onClick={() => {
                        setSelectedParentId(parent._id);
                        setParentData({
                          ...parentData,
                          firstName: parent.firstName,
                          lastName: parent.lastName,
                          phone: parent.phone,
                          email: parent.email || '',
                          idNo: parent.idNo.toString()
                        });
                      }}
                      className={`p-4 border-4 border-black rounded-2xl cursor-pointer transition-all flex items-center justify-between ${selectedParentId === parent._id ? 'bg-blue-50 border-blue-600 shadow-[4px_4px_0_0_#2563eb]' : 'bg-white hover:bg-gray-50'}`}
                    >
                      <div>
                        <p className="font-black uppercase tracking-tight">{parent.firstName} {parent.lastName}</p>
                        <div className="flex gap-4 mt-1">
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
                            <Phone size={10} /> {parent.phone}
                          </p>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
                            <Mail size={10} /> {parent.email || 'N/A'}
                          </p>
                        </div>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-4 border-black flex items-center justify-center ${selectedParentId === parent._id ? 'bg-blue-600' : 'bg-white'}`}>
                        {selectedParentId === parent._id && <CheckCircle2 size={12} className="text-white" />}
                      </div>
                    </div>
                  ))}
              </div>

              {selectedParentId && (
                <div className="flex justify-end pt-4">
                  <button
                    onClick={nextStep}
                    className="px-12 py-4 bg-black text-white rounded-2xl font-black uppercase tracking-widest hover:bg-blue-600 transition-all flex items-center gap-2 shadow-[8px_8px_0_0_#2563eb]"
                  >
                    Next Step <ArrowRight size={20} />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">First Name</label>
                  <input
                    type="text"
                    placeholder="John"
                    className="w-full p-4 bg-gray-50 border-4 border-black rounded-2xl text-base font-black focus:bg-white outline-none transition-all focus:-translate-y-1 focus:shadow-[4px_4px_0_0_#000]"
                    value={parentData.firstName}
                    onChange={e => setParentData({ ...parentData, firstName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Last Name</label>
                  <input
                    type="text"
                    placeholder="Doe"
                    className="w-full p-4 bg-gray-50 border-4 border-black rounded-2xl text-base font-black focus:bg-white outline-none transition-all focus:-translate-y-1 focus:shadow-[4px_4px_0_0_#000]"
                    value={parentData.lastName}
                    onChange={e => setParentData({ ...parentData, lastName: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">National ID / Passport</label>
                  <input
                    type="text"
                    placeholder="12345678"
                    className="w-full p-4 bg-gray-50 border-4 border-black rounded-2xl text-base font-black focus:bg-white outline-none transition-all focus:-translate-y-1 focus:shadow-[4px_4px_0_0_#000]"
                    value={parentData.idNo}
                    onChange={e => setParentData({ ...parentData, idNo: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Relationship</label>
                  <select
                    className="w-full p-4 bg-gray-50 border-4 border-black rounded-2xl text-base font-black focus:bg-white outline-none transition-all focus:-translate-y-1 focus:shadow-[4px_4px_0_0_#000]"
                    value={parentData.relation}
                    onChange={e => setParentData({ ...parentData, relation: e.target.value })}
                  >
                    <option>Father</option>
                    <option>Mother</option>
                    <option>Legal Guardian</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Phone Number</label>
                  <input
                    type="tel"
                    placeholder="+254 700 000 000"
                    className="w-full p-4 bg-gray-50 border-4 border-black rounded-2xl text-base font-black focus:bg-white outline-none transition-all focus:-translate-y-1 focus:shadow-[4px_4px_0_0_#000]"
                    value={parentData.phone}
                    onChange={e => setParentData({ ...parentData, phone: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Email Address</label>
                  <input
                    type="email"
                    placeholder="parent@email.com"
                    className="w-full p-4 bg-gray-50 border-4 border-black rounded-2xl text-base font-black focus:bg-white outline-none transition-all focus:-translate-y-1 focus:shadow-[4px_4px_0_0_#000]"
                    value={parentData.email}
                    onChange={e => setParentData({ ...parentData, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Set Password (Optional - SMS will send generated one if empty)</label>
                <input
                  type="password"
                  placeholder="********"
                  className="w-full p-4 bg-gray-50 border-4 border-black rounded-2xl text-base font-black focus:bg-white outline-none transition-all focus:-translate-y-1 focus:shadow-[4px_4px_0_0_#000]"
                  value={parentData.password}
                  onChange={e => setParentData({ ...parentData, password: e.target.value })}
                />
              </div>

              <div className="flex justify-end pt-8">
                <button
                  onClick={nextStep}
                  disabled={!parentData.firstName || !parentData.lastName || !parentData.phone || !parentData.idNo}
                  className="px-12 py-4 bg-black text-white rounded-2xl font-black uppercase tracking-widest hover:bg-blue-600 transition-all flex items-center gap-2 shadow-[8px_8px_0_0_#2563eb] disabled:opacity-50 disabled:shadow-none"
                >
                  Next Step <ArrowRight size={20} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {step === 2 && (
        <div className="bg-white rounded-[2.5rem] border-4 border-black shadow-[12px_12px_0_0_#000] p-10 animate-in fade-in slide-in-from-bottom-4">
          <h3 className="text-2xl font-black mb-8 flex items-center gap-3 uppercase">
            <User className="text-blue-600" size={32} />
            Student Personal Details
          </h3>
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Full Name</label>
                <input
                  required
                  type="text"
                  placeholder="Student's Legal Name"
                  className="w-full p-4 bg-gray-50 border-4 border-black rounded-2xl text-base font-black focus:bg-white outline-none transition-all focus:-translate-y-1 focus:shadow-[4px_4px_0_0_#000]"
                  value={studentData.name}
                  onChange={e => setStudentData({ ...studentData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Date of Birth</label>
                <input
                  type="date"
                  className="w-full p-4 bg-gray-50 border-4 border-black rounded-2xl text-base font-black focus:bg-white outline-none transition-all focus:-translate-y-1 focus:shadow-[4px_4px_0_0_#000]"
                  value={studentData.dob}
                  onChange={e => setStudentData({ ...studentData, dob: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Admission Number (Optional)</label>
                <input
                  type="text"
                  placeholder="ADM-001"
                  className="w-full p-4 bg-gray-50 border-4 border-black rounded-2xl text-base font-black focus:bg-white outline-none transition-all focus:-translate-y-1 focus:shadow-[4px_4px_0_0_#000]"
                  value={studentData.admissionNumber}
                  onChange={e => setStudentData({ ...studentData, admissionNumber: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Gender</label>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setStudentData({ ...studentData, gender: 'M' })}
                    className={`flex-1 p-4 border-4 border-black rounded-2xl font-black transition-all ${studentData.gender === 'M' ? 'bg-blue-600 text-white shadow-[4px_4px_0_0_#000]' : 'bg-gray-50 text-gray-500'}`}
                  >
                    MALE
                  </button>
                  <button
                    type="button"
                    onClick={() => setStudentData({ ...studentData, gender: 'F' })}
                    className={`flex-1 p-4 border-4 border-black rounded-2xl font-black transition-all ${studentData.gender === 'F' ? 'bg-blue-600 text-white shadow-[4px_4px_0_0_#000]' : 'bg-gray-50 text-gray-500'}`}
                  >
                    FEMALE
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Grade</label>
                <select
                  className="w-full p-4 bg-gray-50 border-4 border-black rounded-2xl text-base font-black focus:bg-white outline-none transition-all focus:-translate-y-1 focus:shadow-[4px_4px_0_0_#000]"
                  value={studentData.classLevel}
                  onChange={e => setStudentData({ ...studentData, classLevel: parseInt(e.target.value) })}
                >
                  {Object.entries(GRADE_MAPPING).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Stream</label>
                <select
                  className="w-full p-4 bg-gray-50 border-4 border-black rounded-2xl text-base font-black focus:bg-white outline-none transition-all focus:-translate-y-1 focus:shadow-[4px_4px_0_0_#000]"
                  value={studentData.stream}
                  onChange={e => setStudentData({ ...studentData, stream: e.target.value })}
                >
                  <option>A</option>
                  <option>B</option>
                  <option>C</option>
                  <option>D</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Term</label>
                <select
                  className="w-full p-4 bg-gray-50 border-4 border-black rounded-2xl text-base font-black focus:bg-white outline-none transition-all focus:-translate-y-1 focus:shadow-[4px_4px_0_0_#000]"
                  value={studentData.term}
                  onChange={e => setStudentData({ ...studentData, term: parseInt(e.target.value) })}
                >
                  <option value={1}>Term 1</option>
                  <option value={2}>Term 2</option>
                  <option value={3}>Term 3</option>
                </select>
              </div>
            </div>

            <div className="bg-white p-8 rounded-[2rem] border-4 border-black shadow-[8px_8px_0_0_#000] space-y-6">
              <h4 className="text-lg font-black uppercase tracking-widest flex items-center gap-2">
                <ShieldCheck className="text-red-600" size={20} />
                Medical Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Blood Group</label>
                  <select
                    className="w-full p-4 bg-gray-50 border-4 border-black rounded-2xl text-base font-black focus:bg-white outline-none transition-all"
                    value={studentData.bloodGroup}
                    onChange={e => setStudentData({ ...studentData, bloodGroup: e.target.value })}
                  >
                    <option value="">Unknown</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Allergies (If any)</label>
                  <input
                    type="text"
                    placeholder="e.g. Peanuts, Penicillin"
                    className="w-full p-4 bg-gray-50 border-4 border-black rounded-2xl text-base font-black focus:bg-white outline-none transition-all"
                    value={studentData.allergies}
                    onChange={e => setStudentData({ ...studentData, allergies: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Medical History / Notes</label>
                <textarea
                  placeholder="Provide any critical medical information here..."
                  className="w-full p-4 bg-gray-50 border-4 border-black rounded-2xl text-base font-black focus:bg-white outline-none transition-all min-h-[100px]"
                  value={studentData.medicalReport}
                  onChange={e => setStudentData({ ...studentData, medicalReport: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-6 bg-gray-50 border-4 border-black rounded-2xl">
                <div className="flex items-center gap-3">
                  <CreditCard className="text-blue-600" />
                  <div>
                    <p className="font-black uppercase text-xs tracking-widest">Enroll for School Bus</p>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Transport fees apply based on location</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStudentData({ ...studentData, busEnrolled: !studentData.busEnrolled })}
                  className={`w-16 h-8 rounded-full border-4 border-black relative transition-all ${studentData.busEnrolled ? 'bg-green-500' : 'bg-gray-200'}`}
                >
                  <div className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-black transition-all ${studentData.busEnrolled ? 'right-2' : 'left-2'}`}></div>
                </button>
              </div>

              {studentData.busEnrolled && (
                <div className="space-y-2 animate-in slide-in-from-top-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Select Drop-off Point</label>
                  <select
                    required={studentData.busEnrolled}
                    className="w-full p-4 bg-gray-50 border-4 border-black rounded-2xl text-base font-black focus:bg-white outline-none transition-all focus:-translate-y-1 focus:shadow-[4px_4px_0_0_#000]"
                    value={studentData.dropOffPoint}
                    onChange={e => setStudentData({ ...studentData, dropOffPoint: e.target.value })}
                  >
                    <option value="">Choose a location...</option>
                    {dropOffPoints.map(point => (
                      <option key={point._id} value={point._id}>{point.location} (KES {point.busFee})</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="bg-blue-50 p-6 rounded-[1.5rem] border-4 border-dashed border-blue-200">
              <div className="flex items-center gap-4 text-sm font-bold text-blue-900 uppercase tracking-widest">
                <Users size={24} className="text-blue-600" />
                <span>Guardian: <span className="text-black">{parentData.firstName} {parentData.lastName}</span></span>
              </div>
            </div>

            <div className="flex justify-between pt-8">
              <button
                type="button"
                onClick={prevStep}
                className="px-8 py-4 border-4 border-black rounded-2xl font-black text-gray-900 uppercase tracking-widest hover:bg-gray-100 transition-all flex items-center gap-2"
              >
                <ArrowLeft size={20} /> Back
              </button>
              <button
                type="submit"
                disabled={loading}
                className={`px-12 py-4 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest transition-all flex items-center gap-2 shadow-[8px_8px_0_0_#000] hover:-translate-y-1 ${loading ? 'opacity-50' : 'hover:shadow-[12px_12px_0_0_#000]'}`}
              >
                {loading ? 'Processing...' : 'Complete Admission'}
                {loading ? <div className="w-5 h-5 border-4 border-white border-t-transparent rounded-full animate-spin"></div> : <CheckCircle2 size={20} />}
              </button>
            </div>
          </form>
        </div>
      )}

      {step === 3 && (
        <div className="bg-white rounded-[3.5rem] border-4 border-black shadow-[20px_20px_0_0_#000] p-16 text-center animate-in zoom-in-95 duration-500 overflow-hidden relative">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-green-100 rounded-full opacity-50 blur-3xl"></div>
          <div className="w-24 h-24 bg-green-500 text-white rounded-[2rem] border-4 border-black flex items-center justify-center mx-auto mb-8 shadow-[8px_8px_0_0_#000] rotate-12">
            <CheckCircle2 size={56} />
          </div>
          <h3 className="text-4xl font-black text-gray-900 mb-4 uppercase tracking-tighter">Admission Successful!</h3>
          <p className="text-gray-500 font-bold mb-12 max-w-sm mx-auto uppercase text-sm tracking-widest leading-relaxed">
            {studentData.name} has been enrolled in {getGradeName(studentData.classLevel)} {studentData.stream}. Parent {parentData.firstName} will receive confirmation shortly.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <button
              onClick={() => navigate('/students')}
              className="px-8 py-5 bg-black text-white rounded-2xl font-black uppercase tracking-widest hover:bg-blue-600 transition-all shadow-[8px_8px_0_0_#2563eb]"
            >
              Go to Directory
            </button>
            <button
              onClick={() => {
                setStep(1);
                setParentData({ firstName: '', lastName: '', idNo: '', phone: '', email: '', relation: 'Father', address: '' });
                setStudentData({ name: '', classLevel: 1, stream: 'A', term: 1, gender: 'M', academicYear: '2024', busEnrolled: false });
              }}
              className="px-8 py-5 border-4 border-black rounded-2xl font-black text-gray-900 uppercase tracking-widest hover:bg-gray-100 transition-all"
            >
              Admit Another
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const StepIndicator: React.FC<{ step: number, currentStep: number, label: string }> = ({ step, currentStep, label }) => {
  const isActive = currentStep === step;
  const isCompleted = currentStep > step;

  return (
    <div className={`flex flex-col items-center relative z-10 transition-all duration-300 ${isActive || isCompleted ? 'scale-110' : 'opacity-40'}`}>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center border-4 font-black text-lg transition-all ${isCompleted
        ? 'bg-green-500 border-black text-white'
        : isActive
          ? 'bg-blue-600 border-black text-white shadow-[4px_4px_0_0_#000]'
          : 'bg-white border-gray-200 text-gray-200'
        }`}>
        {isCompleted ? <CheckCircle2 size={24} /> : step}
      </div>
      <span className={`text-[10px] font-black uppercase tracking-tighter mt-3 ${isActive ? 'text-black' : isCompleted ? 'text-green-600' : 'text-gray-300'}`}>
        {label}
      </span>
    </div>
  );
};

export default AdmissionPage;
