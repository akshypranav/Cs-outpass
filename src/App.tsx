/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { UserSession, OutpassRequest } from './types';
import {
  getStoredRequests,
  getStoredSession,
  saveSession,
  createOutpassRequest,
  approveByTeacher,
  rejectByTeacher,
  approveByInCharge,
  rejectByInCharge,
  markParentArrived,
  markStudentHandedOver,
  resetDemoData
} from './services/storage';
import { Navbar } from './components/Navbar';
import { LoginModal } from './components/LoginModal';
import { ParentView } from './components/ParentView';
import { TeacherView } from './components/TeacherView';
import { InChargeView } from './components/InChargeView';
import { OutpassSlipModal } from './components/OutpassSlipModal';
import { ArrivalAlertBanner } from './components/ArrivalAlertBanner';
import { SCHOOL_CONFIG } from './data/initialData';
import { ShieldCheck, UserCheck, AlertCircle, CheckCircle2, Lock, School } from 'lucide-react';
import { CSAcademyLogo } from './components/CSAcademyLogo';

export default function App() {
  // 1. Session State (Loads from localStorage; defaults to null so it prompts for login initially)
  const [session, setSession] = useState<UserSession | null>(() => getStoredSession());
  const [showLoginModal, setShowLoginModal] = useState<boolean>(() => !getStoredSession());

  // 2. Outpass Requests State
  const [requests, setRequests] = useState<OutpassRequest[]>(() => getStoredRequests());

  // 3. Modals & Dialogs
  const [selectedOutpass, setSelectedOutpass] = useState<OutpassRequest | null>(null);
  const [dismissedArrivalIds, setDismissedArrivalIds] = useState<string[]>([]);
  const [globalFeedback, setGlobalFeedback] = useState<{ message: string; type: 'success' | 'info' } | null>(null);

  // Sync with localStorage across tabs & custom events
  useEffect(() => {
    const handleStorageUpdate = (e: Event) => {
      const customEvt = e as CustomEvent<OutpassRequest[]>;
      if (customEvt.detail) {
        setRequests(customEvt.detail);
      } else {
        setRequests(getStoredRequests());
      }
    };

    const handleNativeStorage = (e: StorageEvent) => {
      if (e.key === 'cs_outpass_requests_v1') {
        setRequests(getStoredRequests());
      }
      if (e.key === 'cs_outpass_user_session_v1') {
        setSession(getStoredSession());
      }
    };

    window.addEventListener('cs_outpass_updated', handleStorageUpdate);
    window.addEventListener('storage', handleNativeStorage);

    return () => {
      window.removeEventListener('cs_outpass_updated', handleStorageUpdate);
      window.removeEventListener('storage', handleNativeStorage);
    };
  }, []);

  const showNotification = (message: string, type: 'success' | 'info' = 'success') => {
    setGlobalFeedback({ message, type });
    setTimeout(() => {
      setGlobalFeedback(null);
    }, 4500);
  };

  // Auth Handlers
  const handleLoginSuccess = (newSession: UserSession) => {
    saveSession(newSession);
    setSession(newSession);
    setShowLoginModal(false);
    if (newSession.role === 'student') {
      showNotification(`Welcome ${newSession.studentName || newSession.name} • Class ${newSession.assignedSection} (CT: ${newSession.classTeacher})`);
    } else if (newSession.role === 'parent') {
      showNotification('Welcome to CS Academy Parent Portal');
    } else {
      showNotification(`Signed in successfully as ${newSession.name} (${newSession.role.toUpperCase()})`);
    }
  };

  const handleLogout = () => {
    saveSession(null);
    setSession(null);
    setShowLoginModal(true);
    showNotification('Signed out of CS Outpass portal', 'info');
  };

  // Workflow Handlers
  const handleSubmitNewRequest = (params: {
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
  }) => {
    const newReq = createOutpassRequest(params);
    setRequests(getStoredRequests());
    showNotification(`Outpass #${newReq.passNumber} submitted for ${newReq.studentName}!`);
  };

  const handleTeacherApprove = (requestId: string, remarks?: string) => {
    const teacherName = session?.name || 'Mr. Krishna Reddy (11-A)';
    approveByTeacher(requestId, teacherName, remarks);
    setRequests(getStoredRequests());
    showNotification('Class Teacher approval granted. Request forwarded to Grade Level In-Charge.');
  };

  const handleTeacherReject = (requestId: string, reason: string) => {
    const teacherName = session?.name || 'Mr. Krishna Reddy (11-A)';
    rejectByTeacher(requestId, teacherName, reason);
    setRequests(getStoredRequests());
    showNotification('Outpass request declined by Class Teacher.', 'info');
  };

  const handleInChargeApprove = (requestId: string, remarks?: string) => {
    const inchargeName = session?.name || 'Mr. Srikanth (Grade 11 Head)';
    approveByInCharge(requestId, inchargeName, remarks);
    setRequests(getStoredRequests());
    showNotification('Outpass fully authorized! Parent can now signal arrival at campus gate.');
  };

  const handleInChargeReject = (requestId: string, reason: string) => {
    const inchargeName = session?.name || 'Mr. Srikanth (Grade 11 Head)';
    rejectByInCharge(requestId, inchargeName, reason);
    setRequests(getStoredRequests());
    showNotification('Outpass authorization declined.', 'info');
  };

  const handleParentArrival = (requestId: string, arrivalNotes?: string) => {
    const updated = markParentArrived(requestId, arrivalNotes);
    setRequests(getStoredRequests());
    showNotification('Arrival signal broadcasted to CS Academy Gate & Staff!', 'success');
  };

  const handleMarkHandedOver = (requestId: string) => {
    const staffName = session?.name || 'Staff Member';
    const staffRole = session?.role === 'teacher' ? 'Class Teacher' : session?.role === 'incharge' ? 'Level In-Charge' : 'Campus Gate Officer';
    markStudentHandedOver(requestId, staffName, staffRole);
    setRequests(getStoredRequests());
    showNotification('Student successfully handed over and outpass marked Completed!');
  };

  const handleResetData = () => {
    if (window.confirm('Reset all demo outpass requests back to initial CS Academy sample records?')) {
      resetDemoData();
      setRequests(getStoredRequests());
      setDismissedArrivalIds([]);
      showNotification('Demo data reset to default CS Academy sample workflow.');
    }
  };

  // Find arrived requests that staff should see
  const arrivedRequests = requests.filter(
    r => r.status === 'Parent Arrived' && !dismissedArrivalIds.includes(r.id)
  );

  const totalArrivedCount = requests.filter(r => r.status === 'Parent Arrived').length;

  const handleViewOutpass = (req: OutpassRequest) => {
    if (session?.role === 'student') {
      const activeName = (session.studentName || session.name || '').trim().toLowerCase();
      const reqName = (req.studentName || '').trim().toLowerCase();
      if (activeName && reqName !== activeName && !reqName.startsWith(activeName) && !activeName.startsWith(reqName)) {
        showNotification("Access Denied: Student accounts cannot view another student's outpass.", 'info');
        return;
      }
    }
    setSelectedOutpass(req);
  };

  return (
    <div className="min-h-screen bg-zinc-100/70 text-zinc-900 flex flex-col font-sans antialiased selection:bg-emerald-500 selection:text-white">
      {/* Header & Navigation */}
      <Navbar
        session={session}
        onOpenLogin={() => setShowLoginModal(true)}
        onLogout={handleLogout}
        arrivedCount={totalArrivedCount}
        onResetData={handleResetData}
        onShowArrivedModal={() => {
          if (session?.role === 'teacher' || session?.role === 'incharge') {
            const first = requests.find(r => r.status === 'Parent Arrived');
            if (first) setSelectedOutpass(first);
          }
        }}
      />

      {/* Real-time Arrival Alert Banner (Visible to Staff: Teacher & In-Charge) */}
      {session && session.role !== 'parent' && session.role !== 'student' && (
        <ArrivalAlertBanner
          arrivedRequests={arrivedRequests}
          onSelectRequest={req => handleViewOutpass(req)}
          onDismiss={id => setDismissedArrivalIds(prev => [...prev, id])}
        />
      )}

      {/* Global Toast Feedback */}
      {globalFeedback && (
        <div className="fixed bottom-5 right-5 z-50 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-zinc-900 text-white shadow-xl border border-zinc-800 text-xs font-medium">
            {globalFeedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-sky-400 shrink-0" />
            )}
            <span>{globalFeedback.message}</span>
          </div>
        </div>
      )}

      {/* Main Role-Based Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {!session ? (
          /* Unauthenticated Landing / Invitation to Login */
          <div className="max-w-xl mx-auto my-12 bg-white rounded-3xl border border-zinc-200 shadow-sm p-8 text-center space-y-6">
            <div className="flex justify-center">
              <CSAcademyLogo size="xl" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-bold tracking-tight text-zinc-900 font-serif">
                {SCHOOL_CONFIG.name} — CS Outpass
              </h2>
              <p className="text-xs font-semibold text-emerald-700 uppercase tracking-widest">
                Student Early Leave & Parent Arrival System
              </p>
              <p className="text-sm text-zinc-600 max-w-md mx-auto leading-relaxed mt-2">
                This portal requires confidential authentication. Please sign in with your authorized <strong>Student</strong>, <strong>Parent</strong>, <strong>Class Teacher</strong>, or <strong>Level In-Charge</strong> credentials to continue.
              </p>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setShowLoginModal(true)}
                id="landing-signin-btn"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all cursor-pointer"
              >
                <Lock className="w-4 h-4 text-emerald-400" />
                <span>Open Authentication Portal</span>
              </button>
            </div>
          </div>
        ) : session.role === 'parent' || session.role === 'student' ? (
          /* 1. Student / Parent Portal View */
          <ParentView
            session={session}
            requests={requests}
            onSubmitRequest={handleSubmitNewRequest}
            onParentArrived={handleParentArrival}
            onViewOutpass={req => handleViewOutpass(req)}
          />
        ) : session.role === 'teacher' ? (
          /* 2. Class Teacher View */
          <TeacherView
            session={session}
            requests={requests}
            onApprove={handleTeacherApprove}
            onReject={handleTeacherReject}
            onMarkHandedOver={handleMarkHandedOver}
            onViewOutpass={req => handleViewOutpass(req)}
          />
        ) : (
          /* 3. Level In-Charge View */
          <InChargeView
            session={session}
            requests={requests}
            onApprove={handleInChargeApprove}
            onReject={handleInChargeReject}
            onMarkHandedOver={handleMarkHandedOver}
            onViewOutpass={req => handleViewOutpass(req)}
          />
        )}
      </main>

      {/* Official Outpass Slip Modal */}
      <OutpassSlipModal
        request={selectedOutpass}
        isOpen={Boolean(selectedOutpass)}
        onClose={() => setSelectedOutpass(null)}
      />

      {/* Login / Switch Account Modal */}
      <LoginModal
        isOpen={showLoginModal}
        currentSession={session}
        onLoginSuccess={handleLoginSuccess}
        onClose={session ? () => setShowLoginModal(false) : undefined}
      />

      {/* Institutional Footer */}
      <footer className="bg-white border-t border-zinc-200 py-6 text-center text-xs text-zinc-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-zinc-800">{SCHOOL_CONFIG.name}</span>
            <span>•</span>
            <span>{SCHOOL_CONFIG.systemName}</span>
            <span>•</span>
            <span className="text-zinc-400">Academic Year {SCHOOL_CONFIG.academicYear}</span>
          </div>

          <div className="flex items-center gap-4 text-zinc-400 text-[11px]">
            <span>Campus Gate Security & Arrival Beacon</span>
            <span>•</span>
            <button
              onClick={() => setShowLoginModal(true)}
              className="text-emerald-700 hover:underline font-medium"
            >
              Switch Role
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
