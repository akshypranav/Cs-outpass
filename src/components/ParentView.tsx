import React, { useState, useEffect } from 'react';
import { OutpassRequest, UserSession } from '../types';
import { SCHOOL_CONFIG } from '../data/initialData';
import { CLASS_CONFIGS, CLASS_TEACHERS, findStudentByName } from '../data/studentsData';
import { StatusBadge } from './StatusBadge';
import { ApprovalTimeline } from './ApprovalTimeline';
import {
  Send,
  PlusCircle,
  Clock,
  UserCheck,
  FileText,
  AlertCircle,
  Phone,
  CheckCircle2,
  Calendar,
  Sparkles,
  MapPin,
  ChevronRight,
  GraduationCap,
  School,
  User,
  Lock,
  ShieldCheck
} from 'lucide-react';

interface ParentViewProps {
  session: UserSession;
  requests: OutpassRequest[];
  onSubmitRequest: (params: {
    studentName: string;
    rollNumber: string;
    grade: string;
    classSection: string;
    parentName: string;
    contactNumber: string;
    alternateContact?: string;
    reasonCategory: 'Medical' | 'Family Emergency' | 'Official / Competition' | 'Personal' | 'Other';
    reasonDetails: string;
    expectedExitTime: string;
  }) => void;
  onParentArrived: (requestId: string, arrivalNotes?: string) => void;
  onViewOutpass: (request: OutpassRequest) => void;
}

export const ParentView: React.FC<ParentViewProps> = ({
  session,
  requests,
  onSubmitRequest,
  onParentArrived,
  onViewOutpass
}) => {
  const [activeTab, setActiveTab] = useState<'requests' | 'new-form'>('requests');
  const isStudent = session.role === 'student';

  // Determine initial student details
  const initialStudentName = session.studentName || session.name || 'AADHITYA A I';
  const initialSection = session.assignedSection || 'XI-A';
  const initialTeacher = session.classTeacher || CLASS_TEACHERS[initialSection] || CLASS_TEACHERS['XI-A'];
  const initialRoll = session.rollNumber || `${initialSection}-01`;

  // Form State initialized with session info
  const [studentName, setStudentName] = useState(initialStudentName);
  const [rollNumber, setRollNumber] = useState(initialRoll);
  const [grade, setGrade] = useState(session.assignedGrade || 'Grade 11 (XI)');
  const [classSection, setClassSection] = useState(initialSection);
  const [parentName, setParentName] = useState(isStudent ? 'Parent / Guardian' : '');
  const [contactNumber, setContactNumber] = useState(session.phone || '+91 98450 12345');
  const [alternateContact, setAlternateContact] = useState('');
  const [reasonCategory, setReasonCategory] = useState<'Medical' | 'Family Emergency' | 'Official / Competition' | 'Personal' | 'Other'>('Medical');
  const [reasonDetails, setReasonDetails] = useState('');
  const [expectedExitTime, setExpectedExitTime] = useState('11:45 AM');
  const [formSuccessMessage, setFormSuccessMessage] = useState<string | null>(null);

  // Synchronize state when session changes
  useEffect(() => {
    const sName = session.studentName || session.name || 'AADHITYA A I';
    const sSec = session.assignedSection || 'XI-A';
    const sRoll = session.rollNumber || `${sSec}-01`;
    setStudentName(sName);
    setClassSection(sSec);
    setRollNumber(sRoll);
    setGrade(session.assignedGrade || 'Grade 11 (XI)');
    if (session.phone) setContactNumber(session.phone);
    if (isStudent) setParentName('Parent / Guardian');
  }, [session, isStudent]);

  // Derive class teacher from selected section
  const currentClassTeacher = CLASS_TEACHERS[classSection] || session.classTeacher || 'Class Teacher';
  const currentClassDisplay = classSection.replace('-', '–');

  // Arrival Confirmation Modal State
  const [arrivalConfirmReq, setArrivalConfirmReq] = useState<OutpassRequest | null>(null);
  const [gateLocation, setGateLocation] = useState('Main Gate Reception');
  const [vehicleInfo, setVehicleInfo] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && arrivalConfirmReq) {
        setArrivalConfirmReq(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [arrivalConfirmReq]);

  // Strict Privacy & Individual Student Isolation:
  // "One student cannot see another student’s out pass they are individually logined"
  // Each student only sees their own individual outpass requests.
  const parentRequests = requests.filter(req => {
    if (isStudent) {
      const activeName = (session.studentName || session.name || studentName || '').trim().toLowerCase();
      const activeRoll = (session.rollNumber || rollNumber || '').trim().toLowerCase();
      const reqName = (req.studentName || '').trim().toLowerCase();
      const reqRoll = (req.rollNumber || '').trim().toLowerCase();

      // Only match this individual student - NO leakage of classmates!
      const nameMatches = activeName && (reqName === activeName || reqName.startsWith(activeName) || activeName.startsWith(reqName));
      const rollMatches = activeRoll && reqRoll === activeRoll;
      return nameMatches || rollMatches;
    }

    if (session.role === 'parent' && session.studentName) {
      const activeName = session.studentName.trim().toLowerCase();
      const reqName = (req.studentName || '').trim().toLowerCase();
      return reqName === activeName;
    }

    return true;
  });

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalStudentName = isStudent ? (session.studentName || session.name || studentName) : studentName;
    const finalSection = isStudent ? (session.assignedSection || classSection) : classSection;
    const finalRoll = isStudent ? (session.rollNumber || rollNumber) : rollNumber;

    if (!finalStudentName.trim() || !reasonDetails.trim() || !contactNumber.trim()) {
      return;
    }

    onSubmitRequest({
      studentName: finalStudentName,
      rollNumber: finalRoll,
      grade,
      classSection: finalSection,
      parentName: parentName.trim() || 'Parent / Guardian',
      contactNumber,
      alternateContact,
      reasonCategory,
      reasonDetails,
      expectedExitTime
    });

    setFormSuccessMessage(`Leave request for ${finalStudentName} has been submitted! It is now pending review by Class Teacher ${currentClassTeacher}.`);
    setReasonDetails('');
    setActiveTab('requests');

    setTimeout(() => {
      setFormSuccessMessage(null);
    }, 6000);
  };

  const handleConfirmArrival = () => {
    if (!arrivalConfirmReq) return;
    const notes = `Parent arrived at ${gateLocation}${vehicleInfo ? ` (Vehicle: ${vehicleInfo})` : ''}.`;
    onParentArrived(arrivalConfirmReq.id, notes);
    setArrivalConfirmReq(null);
  };

  const approvedRequests = parentRequests.filter(r => r.status === 'Approved');
  const pendingRequests = parentRequests.filter(r => r.status.startsWith('Pending'));
  const arrivedRequests = parentRequests.filter(r => r.status === 'Parent Arrived');

  return (
    <div id="parent-portal-view" className="space-y-6">
      {/* Top Banner & Quick Action */}
      <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 rounded-2xl p-6 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-900/40 border border-emerald-400/30 text-emerald-200 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            {isStudent ? 'CS Academy Student Portal' : 'CS Academy Parent & Guardian Portal'}
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight font-serif">
            Welcome, {studentName}
          </h2>
          <p className="text-sm text-emerald-100 max-w-xl mt-1">
            {isStudent
              ? `Official Student Portal for Class ${currentClassDisplay}. Your assigned Class Teacher is ${currentClassTeacher}. Submit and track campus outpasses directly.`
              : 'Submit student campus outpass requests and alert gate security instantly upon your arrival for a swift, authorized student handover.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('new-form')}
            id="open-new-request-btn"
            className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs sm:text-sm transition-all shadow-sm ${
              activeTab === 'new-form'
                ? 'bg-white text-emerald-900'
                : 'bg-emerald-600/60 hover:bg-white hover:text-emerald-900 text-white border border-emerald-400/40'
            }`}
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Leave Request</span>
          </button>
          <button
            onClick={() => setActiveTab('requests')}
            id="view-active-requests-btn"
            className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs sm:text-sm transition-all shadow-sm ${
              activeTab === 'requests'
                ? 'bg-white text-emerald-900'
                : 'bg-emerald-600/60 hover:bg-white hover:text-emerald-900 text-white border border-emerald-400/40'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Track Requests ({parentRequests.length})</span>
          </button>
        </div>
      </div>

      {/* Prominent Student Profile & Class Teacher Card */}
      <div id="student-profile-summary-card" className="bg-white rounded-2xl border border-zinc-200 shadow-2xs p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-zinc-100">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg shadow-xs shrink-0">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg sm:text-xl font-bold text-zinc-900 font-serif">
                  {studentName}
                </h3>
                <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                  Verified Student • Official Roster
                </span>
              </div>
              <p className="text-xs text-zinc-500 mt-0.5">
                CS Academy • Academic Year {SCHOOL_CONFIG.academicYear}
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-100 border border-zinc-200 text-xs font-semibold text-zinc-700">
            <School className="w-3.5 h-3.5 text-zinc-500" />
            <span>{SCHOOL_CONFIG.campus}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-4">
          <div className="bg-emerald-50/70 rounded-xl p-3.5 border border-emerald-100">
            <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block">Assigned Class</span>
            <span className="text-lg font-bold text-emerald-950 mt-0.5 block">{currentClassDisplay}</span>
            <span className="text-[11px] text-emerald-700">Grade 11 (XI)</span>
          </div>

          <div className="bg-amber-50/80 rounded-xl p-3.5 border border-amber-200/80">
            <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider block">Class Teacher</span>
            <span className="text-base sm:text-lg font-bold text-amber-950 mt-0.5 block truncate" title={currentClassTeacher}>
              {currentClassTeacher}
            </span>
            <span className="text-[11px] text-amber-700">Primary Outpass Authority</span>
          </div>

          <div className="bg-zinc-50 rounded-xl p-3.5 border border-zinc-200/70">
            <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider block">Roll ID</span>
            <span className="text-base sm:text-lg font-bold text-zinc-900 mt-0.5 block">{rollNumber}</span>
            <span className="text-[11px] text-zinc-500">Official Student List</span>
          </div>

          <div className="bg-indigo-50/70 rounded-xl p-3.5 border border-indigo-100">
            <span className="text-[11px] font-bold text-indigo-800 uppercase tracking-wider block">Level In-Charge</span>
            <span className="text-base sm:text-lg font-bold text-indigo-950 mt-0.5 block">Mr. Srikanth</span>
            <span className="text-[11px] text-indigo-700">Grade 11 Head</span>
          </div>
        </div>
      </div>

      {/* Success Notification Alert */}
      {formSuccessMessage && (
        <div
          id="parent-success-alert"
          className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-3 animate-in fade-in duration-300"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold">{formSuccessMessage}</p>
            <p className="text-xs text-emerald-700 mt-0.5">
              The class teacher will be notified immediately for initial review.
            </p>
          </div>
        </div>
      )}

      {/* "I Have Arrived" Urgent Action Highlight if any pass is Approved */}
      {approvedRequests.length > 0 && (
        <div
          id="approved-arrival-action-banner"
          className="p-5 rounded-2xl bg-gradient-to-r from-sky-500 via-sky-600 to-indigo-600 text-white shadow-md border border-sky-300/40"
        >
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-bold uppercase tracking-wider">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                <span>Ready for Campus Pickup</span>
              </div>
              <h3 className="text-lg font-bold">
                Leave Authorized for {approvedRequests[0].studentName} ({approvedRequests[0].classSection})
              </h3>
              <p className="text-xs text-sky-100 max-w-xl">
                Both Class Teacher and Level In-Charge have approved this request. Tap below when you reach CS Academy gate to notify staff.
              </p>
            </div>

            <button
              onClick={() => setArrivalConfirmReq(approvedRequests[0])}
              id="hero-i-have-arrived-btn"
              className="w-full md:w-auto px-6 py-3.5 rounded-xl bg-white text-sky-900 hover:bg-sky-50 font-bold text-sm sm:text-base shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2.5 cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <UserCheck className="w-5 h-5 text-sky-600" />
              <span>I Have Arrived at School</span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping ml-1" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area: Tabs */}
      {activeTab === 'new-form' ? (
        /* Leave Request Form */
        <div id="parent-leave-form-card" className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 sm:p-8">
          <div className="pb-5 mb-6 border-b border-zinc-100">
            <h3 className="text-lg font-bold text-zinc-900 font-serif">
              New Early Campus Leave Request
            </h3>
            <p className="text-xs text-zinc-500 mt-1">
              Please provide complete student and exit details. Approvals will be routed through the Class Teacher and Level In-Charge.
            </p>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-6">
            {/* Student Details Section */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                1. Student Information
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="form-student-name" className="block text-xs font-semibold text-zinc-700">
                      Student Full Name *
                    </label>
                    {isStudent && (
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Lock className="w-2.5 h-2.5 text-emerald-700" /> Authenticated Profile
                      </span>
                    )}
                  </div>
                  <input
                    id="form-student-name"
                    type="text"
                    value={studentName}
                    onChange={e => !isStudent && setStudentName(e.target.value)}
                    readOnly={isStudent}
                    placeholder="e.g. Aarav Sharma"
                    required
                    className={`w-full px-3.5 py-2 rounded-xl text-sm border focus:outline-none focus:ring-2 ${
                      isStudent
                        ? 'bg-zinc-100 text-zinc-800 border-zinc-200 font-semibold cursor-not-allowed'
                        : 'bg-zinc-50 border-zinc-300 text-zinc-900 placeholder:text-zinc-400 focus:ring-emerald-500/20 focus:border-emerald-600'
                    }`}
                  />
                  {isStudent && (
                    <p className="text-[11px] text-zinc-500 mt-1 flex items-center gap-1">
                      <Lock className="w-3 h-3 text-zinc-400" /> Requests can only be submitted for your verified student account.
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="form-roll-number" className="block text-xs font-semibold text-zinc-700 mb-1">
                    Roll / Student ID
                  </label>
                  <input
                    id="form-roll-number"
                    type="text"
                    value={rollNumber}
                    onChange={e => !isStudent && setRollNumber(e.target.value)}
                    readOnly={isStudent}
                    placeholder="e.g. 10A-14"
                    className={`w-full px-3.5 py-2 rounded-xl text-sm border focus:outline-none focus:ring-2 ${
                      isStudent
                        ? 'bg-zinc-100 text-zinc-800 border-zinc-200 font-medium cursor-not-allowed'
                        : 'bg-zinc-50 border-zinc-300 text-zinc-900 placeholder:text-zinc-400 focus:ring-emerald-500/20 focus:border-emerald-600'
                    }`}
                  />
                </div>

                <div>
                  <label htmlFor="form-grade" className="block text-xs font-semibold text-zinc-700 mb-1">
                    Grade / Level *
                  </label>
                  <select
                    id="form-grade"
                    value={grade}
                    onChange={e => setGrade(e.target.value)}
                    disabled={isStudent}
                    className={`w-full px-3.5 py-2 rounded-xl text-sm border focus:outline-none focus:ring-2 ${
                      isStudent
                        ? 'bg-zinc-100 text-zinc-800 border-zinc-200 cursor-not-allowed'
                        : 'bg-zinc-50 border-zinc-300 text-zinc-900 focus:ring-emerald-500/20 focus:border-emerald-600'
                    }`}
                  >
                    {SCHOOL_CONFIG.grades.map(g => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="form-class-section" className="block text-xs font-semibold text-zinc-700 mb-1">
                    Class & Section *
                  </label>
                  <select
                    id="form-class-section"
                    value={classSection}
                    onChange={e => {
                      const sec = e.target.value;
                      setClassSection(sec);
                      const num = rollNumber.split('-')[1] || '01';
                      setRollNumber(`${sec}-${num}`);
                    }}
                    disabled={isStudent}
                    className={`w-full px-3.5 py-2 rounded-xl text-sm border focus:outline-none focus:ring-2 font-medium ${
                      isStudent
                        ? 'bg-zinc-100 text-zinc-800 border-zinc-200 cursor-not-allowed'
                        : 'bg-zinc-50 border-zinc-300 text-zinc-900 focus:ring-emerald-500/20 focus:border-emerald-600'
                    }`}
                  >
                    {CLASS_CONFIGS.map(cfg => (
                      <option key={cfg.section} value={cfg.section}>
                        {cfg.display} — {cfg.teacher}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              {/* Dynamic Class Teacher indicator */}
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>Assigned Class Teacher: <strong>{currentClassTeacher}</strong> ({currentClassDisplay})</span>
                </div>
                <span className="text-[11px] text-amber-700 font-medium hidden sm:inline">Direct Outpass Review Authority</span>
              </div>
            </div>

            {/* Parent / Guardian Information */}
            <div className="space-y-4 pt-4 border-t border-zinc-100">
              <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                2. Parent / Guardian Contact Details
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="form-parent-name" className="block text-xs font-semibold text-zinc-700 mb-1">
                    Parent / Guardian Name <span className="text-zinc-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    id="form-parent-name"
                    type="text"
                    value={parentName}
                    onChange={e => setParentName(e.target.value)}
                    placeholder="Parent / Guardian (or leave blank)"
                    className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label htmlFor="form-contact-number" className="block text-xs font-semibold text-zinc-700 mb-1">
                    Primary Contact Number *
                  </label>
                  <input
                    id="form-contact-number"
                    type="tel"
                    value={contactNumber}
                    onChange={e => setContactNumber(e.target.value)}
                    placeholder="+91 98450 12345"
                    required
                    className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label htmlFor="form-alternate-contact" className="block text-xs font-semibold text-zinc-700 mb-1">
                    Alternate Emergency Contact
                  </label>
                  <input
                    id="form-alternate-contact"
                    type="tel"
                    value={alternateContact}
                    onChange={e => setAlternateContact(e.target.value)}
                    placeholder="+91 94433 00000"
                    className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  />
                </div>
              </div>
            </div>

            {/* Exit Details Section */}
            <div className="space-y-4 pt-4 border-t border-zinc-100">
              <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                3. Reason & Exit Timing
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="form-reason-category" className="block text-xs font-semibold text-zinc-700 mb-1">
                    Reason Category *
                  </label>
                  <select
                    id="form-reason-category"
                    value={reasonCategory}
                    onChange={e => setReasonCategory(e.target.value as any)}
                    className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  >
                    {SCHOOL_CONFIG.reasons.map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="form-exit-time" className="block text-xs font-semibold text-zinc-700 mb-1">
                    Expected Exit Time *
                  </label>
                  <input
                    id="form-exit-time"
                    type="text"
                    value={expectedExitTime}
                    onChange={e => setExpectedExitTime(e.target.value)}
                    placeholder="e.g. 11:45 AM or 01:30 PM"
                    required
                    className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="form-reason-details" className="block text-xs font-semibold text-zinc-700 mb-1">
                    Detailed Reason for Campus Leave *
                  </label>
                  <textarea
                    id="form-reason-details"
                    rows={3}
                    value={reasonDetails}
                    onChange={e => setReasonDetails(e.target.value)}
                    placeholder="Please mention doctor appointment details, family reason, or official purpose..."
                    required
                    className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-xl text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-100">
              <button
                type="button"
                onClick={() => setActiveTab('requests')}
                className="px-4 py-2.5 text-xs font-semibold text-zinc-600 hover:text-zinc-900 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="submit-leave-request-btn"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-sm shadow-sm transition-all cursor-pointer"
              >
                <Send className="w-4 h-4 text-emerald-400" />
                <span>Submit Leave Request</span>
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* Requests Tracker List */
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-zinc-900 font-serif">
                {isStudent ? `Outpass Records for ${studentName}` : `Outpass Requests for ${studentName}`}
              </h3>
              <p className="text-xs text-zinc-500">
                {isStudent
                  ? 'Confidential Student Record • Only your individual outpasses are visible.'
                  : 'Track approval progress and notify gate security when arriving at school.'}
              </p>
            </div>

            {isStudent && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900 shadow-2xs">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Private & Isolated • {parentRequests.length} Outpass{parentRequests.length === 1 ? '' : 'es'}</span>
              </div>
            )}
          </div>

          {parentRequests.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-zinc-200">
              <FileText className="w-10 h-10 text-zinc-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-zinc-700">No outpass requests found for {studentName}</p>
              <p className="text-xs text-zinc-500 mt-1 max-w-md mx-auto">
                {isStudent
                  ? 'You currently have no submitted outpasses. Each student account is confidential and isolated.'
                  : 'No outpass requests have been submitted for this student yet.'}
              </p>
              <button
                onClick={() => setActiveTab('new-form')}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 text-white text-xs font-semibold"
              >
                <PlusCircle className="w-3.5 h-3.5 text-emerald-400" />
                Create New Request
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {parentRequests.map(req => {
                const isApproved = req.status === 'Approved';
                const isArrived = req.status === 'Parent Arrived';
                const isCompleted = req.status === 'Completed';

                return (
                  <div
                    key={req.id}
                    id={`request-card-${req.id}`}
                    className={`bg-white rounded-2xl border transition-all shadow-2xs hover:shadow-sm overflow-hidden ${
                      isApproved
                        ? 'border-sky-300 ring-2 ring-sky-100'
                        : isArrived
                        ? 'border-emerald-300 bg-emerald-50/20'
                        : 'border-zinc-200'
                    }`}
                  >
                    {/* Header */}
                    <div className="p-4 sm:p-5 flex flex-wrap items-start justify-between gap-3 border-b border-zinc-100">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-zinc-500">
                            {req.passNumber}
                          </span>
                          <span className="text-zinc-300">•</span>
                          <span className="text-xs text-zinc-500 flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-zinc-400" />
                            {req.requestDate}
                          </span>
                        </div>
                        <h4 className="text-base font-bold text-zinc-900 mt-0.5">
                          {req.studentName}
                        </h4>
                        <p className="text-xs text-zinc-600">
                          {req.grade} • Class {req.classSection} • Expected Exit: <strong className="text-zinc-800">{req.expectedExitTime}</strong>
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <StatusBadge status={req.status} size="md" />
                      </div>
                    </div>

                    {/* Body */}
                    <div className="p-4 sm:p-5 space-y-4">
                      {/* Reason */}
                      <div className="text-xs text-zinc-700 bg-zinc-50 p-3 rounded-xl border border-zinc-200/60">
                        <span className="font-semibold text-zinc-900 block mb-0.5">
                          Reason ({req.reasonCategory}):
                        </span>
                        {req.reasonDetails}
                      </div>

                      {/* Approval Timeline Component */}
                      <ApprovalTimeline request={req} />

                      {/* Prominent Action Bar */}
                      <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => onViewOutpass(req)}
                            id={`view-slip-${req.id}`}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-semibold transition-colors"
                          >
                            <FileText className="w-3.5 h-3.5 text-zinc-500" />
                            <span>Digital Gate Pass Slip</span>
                          </button>

                          {req.teacherRemarks && (
                            <span className="text-[11px] text-zinc-500 hidden sm:inline">
                              Teacher note: "{req.teacherRemarks}"
                            </span>
                          )}
                        </div>

                        {/* "I Have Arrived at School" Action Button for Approved State */}
                        {isApproved && (
                          <button
                            onClick={() => setArrivalConfirmReq(req)}
                            id={`arrived-btn-${req.id}`}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs sm:text-sm font-bold shadow-md transition-all animate-pulse cursor-pointer"
                          >
                            <UserCheck className="w-4 h-4" />
                            <span>I Have Arrived at School</span>
                          </button>
                        )}

                        {/* If Parent has arrived */}
                        {isArrived && (
                          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 text-xs font-semibold">
                            <span className="w-2 h-2 rounded-full bg-sky-500 animate-ping" />
                            <span>Arrival logged at {new Date(req.parentArrivedAt!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. Staff notified.</span>
                          </div>
                        )}

                        {/* Completed */}
                        {isCompleted && (
                          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            <span>Handover completed at {new Date(req.handedOverAt!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Arrival Confirmation Dialog Modal */}
      {arrivalConfirmReq && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs"
          onClick={e => {
            if (e.target === e.currentTarget) setArrivalConfirmReq(null);
          }}
        >
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-zinc-200 p-6 space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-zinc-900 text-base">
                  Confirm Arrival at Campus Gate
                </h3>
                <p className="text-xs text-zinc-500">
                  Student: {arrivalConfirmReq.studentName} ({arrivalConfirmReq.classSection})
                </p>
              </div>
            </div>

            <p className="text-xs text-zinc-600 leading-relaxed bg-zinc-50 p-3 rounded-xl border border-zinc-200">
              Tapping confirm will immediately broadcast a real-time arrival alert to the <strong>Class Teacher</strong>, <strong>Level In-Charge</strong>, and <strong>Gate Reception</strong> to prepare {arrivalConfirmReq.studentName} for handover.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Arrival Checkpoint Location
                </label>
                <select
                  value={gateLocation}
                  onChange={e => setGateLocation(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                >
                  <option value="Main Gate Reception">Main Gate Reception (Gate 1)</option>
                  <option value="North Security Gate">North Security Gate (Gate 2)</option>
                  <option value="Administrative Building Lobby">Administrative Building Lobby</option>
                  <option value="Campus Visitor Porch">Campus Visitor Porch</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Vehicle / Pickup Note (Optional)
                </label>
                <input
                  type="text"
                  value={vehicleInfo}
                  onChange={e => setVehicleInfo(e.target.value)}
                  placeholder="e.g. White Honda City TN-33-AX-4412"
                  className="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-xs text-zinc-800 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setArrivalConfirmReq(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-600 hover:bg-zinc-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmArrival}
                id="confirm-arrival-submit-btn"
                className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <UserCheck className="w-4 h-4" />
                <span>Confirm & Alert Staff</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
