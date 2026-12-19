import React, { useState } from 'react';
import { OutpassRequest, UserSession } from '../types';
import { StatusBadge } from './StatusBadge';
import { ApprovalTimeline } from './ApprovalTimeline';
import { CLASS_CONFIGS } from '../data/studentsData';
import {
  CheckCircle2,
  XCircle,
  Clock,
  UserCheck,
  FileText,
  Filter,
  Check,
  X,
  Sparkles,
  Phone,
  AlertTriangle,
  User
} from 'lucide-react';

interface TeacherViewProps {
  session: UserSession;
  requests: OutpassRequest[];
  onApprove: (requestId: string, remarks?: string) => void;
  onReject: (requestId: string, reason: string) => void;
  onMarkHandedOver: (requestId: string) => void;
  onViewOutpass: (request: OutpassRequest) => void;
}

export const TeacherView: React.FC<TeacherViewProps> = ({
  session,
  requests,
  onApprove,
  onReject,
  onMarkHandedOver,
  onViewOutpass
}) => {
  const teacherSection = session.assignedSection || 'XI-A';
  const [sectionFilter, setSectionFilter] = useState<string>(teacherSection);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Approval Modal State
  const [reviewingRequest, setReviewingRequest] = useState<OutpassRequest | null>(null);
  const [reviewRemarks, setReviewRemarks] = useState('');

  // Rejection Modal State
  const [rejectingRequest, setRejectingRequest] = useState<OutpassRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (reviewingRequest) setReviewingRequest(null);
        if (rejectingRequest) setRejectingRequest(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [reviewingRequest, rejectingRequest]);

  const matchSection = (reqSec: string, targetSec: string) => {
    if (targetSec === 'all') return true;
    const r = reqSec.replace('11-', 'XI-').replace('–', '-');
    const t = targetSec.replace('11-', 'XI-').replace('–', '-');
    return r === t;
  };

  // Filter requests
  const filteredRequests = requests.filter(req => {
    // Class section filter: default to teacher's section, or 'all'
    if (sectionFilter !== 'all' && !matchSection(req.classSection, sectionFilter)) {
      return false;
    }
    // Status filter
    if (statusFilter === 'pending' && req.status !== 'Pending Class Teacher') return false;
    if (statusFilter === 'approved' && req.status !== 'Approved' && req.status !== 'Pending Level In-Charge') return false;
    if (statusFilter === 'arrived' && req.status !== 'Parent Arrived') return false;
    if (statusFilter === 'completed' && req.status !== 'Completed') return false;
    return true;
  });

  const pendingTeacherCount = requests.filter(
    r => matchSection(r.classSection, teacherSection) && r.status === 'Pending Class Teacher'
  ).length;

  const arrivedCount = requests.filter(
    r => matchSection(r.classSection, teacherSection) && r.status === 'Parent Arrived'
  ).length;

  const handleConfirmApproval = () => {
    if (!reviewingRequest) return;
    onApprove(reviewingRequest.id, reviewRemarks.trim());
    setReviewingRequest(null);
    setReviewRemarks('');
  };

  const handleConfirmRejection = () => {
    if (!rejectingRequest || !rejectionReason.trim()) return;
    onReject(rejectingRequest.id, rejectionReason.trim());
    setRejectingRequest(null);
    setRejectionReason('');
  };

  return (
    <div id="teacher-portal-view" className="space-y-6">
      {/* Top Banner & Quick Class Stats */}
      <div className="bg-gradient-to-r from-amber-700 via-amber-800 to-zinc-900 rounded-2xl p-6 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-amber-900/50 border border-amber-400/30 text-amber-200 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Class Teacher Review Portal • Class {teacherSection}
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight font-serif">
            Welcome, {session.name}
          </h2>
          <p className="text-sm text-amber-100/90 max-w-xl mt-1">
            Review student early leave applications for your class, forward verified requests to the Level In-Charge, and coordinate safe student handover at the campus gate.
          </p>
        </div>

        {/* Quick KPI counters */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="flex-1 sm:flex-initial bg-black/30 backdrop-blur-xs px-4 py-2.5 rounded-xl border border-white/10 text-center">
            <div className="text-xl font-bold text-amber-300">{pendingTeacherCount}</div>
            <div className="text-[11px] text-zinc-300 font-medium whitespace-nowrap">Pending You</div>
          </div>
          <div className="flex-1 sm:flex-initial bg-black/30 backdrop-blur-xs px-4 py-2.5 rounded-xl border border-white/10 text-center">
            <div className="text-xl font-bold text-sky-400">{arrivedCount}</div>
            <div className="text-[11px] text-zinc-300 font-medium whitespace-nowrap">At Gate</div>
          </div>
        </div>
      </div>

      {/* Filter and Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white rounded-2xl border border-zinc-200 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-zinc-500 flex items-center gap-1.5 mr-1">
            <Filter className="w-3.5 h-3.5" />
            Class:
          </span>
          {CLASS_CONFIGS.map(cfg => (
            <button
              key={cfg.section}
              onClick={() => setSectionFilter(cfg.section)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                matchSection(sectionFilter, cfg.section)
                  ? 'bg-zinc-900 text-white'
                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
              }`}
            >
              {cfg.display} ({cfg.teacher})
            </button>
          ))}
          <button
            onClick={() => setSectionFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              sectionFilter === 'all'
                ? 'bg-zinc-900 text-white'
                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
            }`}
          >
            All Grade 11 Classes
          </button>
        </div>

        {/* Status quick tabs */}
        <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-xl text-xs">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
              statusFilter === 'all' ? 'bg-white text-zinc-900 shadow-2xs font-semibold' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            All ({filteredRequests.length})
          </button>
          <button
            onClick={() => setStatusFilter('pending')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
              statusFilter === 'pending' ? 'bg-white text-zinc-900 shadow-2xs font-semibold' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Pending Review
          </button>
          <button
            onClick={() => setStatusFilter('arrived')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
              statusFilter === 'arrived' ? 'bg-white text-zinc-900 shadow-2xs font-semibold' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Parent at Gate
          </button>
        </div>
      </div>

      {/* Requests List */}
      <div className="space-y-4">
        {filteredRequests.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-zinc-200">
            <Clock className="w-10 h-10 text-zinc-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-zinc-700">No requests match current filters</p>
            <p className="text-xs text-zinc-500 mt-1">
              Select "All 11th Grade Classes" or clear status filters to view other requests.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredRequests.map(req => {
              const isPendingTeacher = req.status === 'Pending Class Teacher';
              const isParentArrived = req.status === 'Parent Arrived';
              const isCompleted = req.status === 'Completed';

              return (
                <div
                  key={req.id}
                  id={`teacher-req-${req.id}`}
                  className={`bg-white rounded-2xl border transition-all shadow-2xs hover:shadow-sm overflow-hidden ${
                    isPendingTeacher
                      ? 'border-amber-300 ring-2 ring-amber-100/70'
                      : isParentArrived
                      ? 'border-sky-300 ring-2 ring-sky-100 bg-sky-50/10'
                      : 'border-zinc-200'
                  }`}
                >
                  {/* Top Header */}
                  <div className="p-4 sm:p-5 flex flex-wrap items-start justify-between gap-3 border-b border-zinc-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-zinc-500">
                          {req.passNumber}
                        </span>
                        <span className="text-zinc-300">•</span>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-800">
                          Class {req.classSection}
                        </span>
                        <span className="text-zinc-300">•</span>
                        <span className="text-xs text-zinc-500">
                          Expected Exit: <strong className="text-zinc-800">{req.expectedExitTime}</strong>
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-zinc-900 mt-1 flex items-center gap-2">
                        <User className="w-4 h-4 text-zinc-400" />
                        {req.studentName}
                        <span className="text-xs text-zinc-500 font-normal">
                          (Roll: {req.rollNumber})
                        </span>
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <StatusBadge status={req.status} size="md" />
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-4 sm:p-5 space-y-4">
                    {/* Reason & Parent Info */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="bg-zinc-50 p-3 rounded-xl border border-zinc-200/60">
                        <span className="font-semibold text-zinc-900 block mb-0.5">
                          Reason ({req.reasonCategory}):
                        </span>
                        <p className="text-zinc-700">{req.reasonDetails}</p>
                      </div>

                      <div className="bg-zinc-50 p-3 rounded-xl border border-zinc-200/60 flex flex-col justify-between">
                        <div>
                          <span className="font-semibold text-zinc-900 block mb-0.5">
                            Parent / Guardian:
                          </span>
                          <p className="text-zinc-800 font-medium">{req.parentName}</p>
                          <p className="text-zinc-600 flex items-center gap-1 mt-0.5">
                            <Phone className="w-3 h-3 text-zinc-400" />
                            {req.contactNumber}
                          </p>
                        </div>
                        {req.parentArrivedAt && (
                          <div className="mt-2 pt-2 border-t border-zinc-200/60 text-[11px] text-sky-800 font-medium">
                            Arrival: {new Date(req.parentArrivedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({req.arrivalNotes})
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Timeline */}
                    <ApprovalTimeline request={req} />

                    {/* Action Bar */}
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100">
                      <button
                        onClick={() => onViewOutpass(req)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-medium transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5 text-zinc-500" />
                        <span>View Digital Outpass</span>
                      </button>

                      {/* Primary Actions based on State */}
                      <div className="flex items-center gap-2">
                        {/* Class Teacher Review Buttons */}
                        {isPendingTeacher && (
                          <>
                            <button
                              onClick={() => {
                                setRejectingRequest(req);
                                setRejectionReason('');
                              }}
                              id={`reject-teacher-btn-${req.id}`}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Decline</span>
                            </button>
                            <button
                              onClick={() => {
                                setReviewingRequest(req);
                                setReviewRemarks('');
                              }}
                              id={`approve-teacher-btn-${req.id}`}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
                            >
                              <Check className="w-4 h-4" />
                              <span>Verify & Forward to Grade Head</span>
                            </button>
                          </>
                        )}

                        {/* Handover Action button when Parent has arrived */}
                        {isParentArrived && (
                          <button
                            onClick={() => onMarkHandedOver(req.id)}
                            id={`handover-btn-${req.id}`}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer"
                          >
                            <UserCheck className="w-4 h-4" />
                            <span>Mark Student Handed Over</span>
                          </button>
                        )}

                        {isCompleted && (
                          <span className="text-xs font-semibold text-zinc-500 flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            Completed by {req.handedOverBy}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Teacher Approval Modal */}
      {reviewingRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs"
          onClick={e => {
            if (e.target === e.currentTarget) setReviewingRequest(null);
          }}
        >
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-zinc-200 p-6 space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                <Check className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-zinc-900 text-base">
                  Verify & Forward Outpass
                </h3>
                <p className="text-xs text-zinc-500">
                  {reviewingRequest.studentName} ({reviewingRequest.classSection})
                </p>
              </div>
            </div>

            <p className="text-xs text-zinc-600 leading-relaxed bg-zinc-50 p-3 rounded-xl border border-zinc-200">
              Confirming this leave request will stamp your Class Teacher approval and advance the status to <strong>Pending Level In-Charge</strong> for final authorization.
            </p>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Class Teacher Remarks / Notes (Optional)
              </label>
              <input
                type="text"
                value={reviewRemarks}
                onChange={e => setReviewRemarks(e.target.value)}
                placeholder="e.g. Verified with student. Parent contacted."
                className="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setReviewingRequest(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-600 hover:bg-zinc-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmApproval}
                id="submit-teacher-approval-btn"
                className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Approve & Forward</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Teacher Rejection Modal */}
      {rejectingRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs"
          onClick={e => {
            if (e.target === e.currentTarget) setRejectingRequest(null);
          }}
        >
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-zinc-200 p-6 space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-zinc-900 text-base">
                  Decline Leave Request
                </h3>
                <p className="text-xs text-zinc-500">
                  {rejectingRequest.studentName} ({rejectingRequest.classSection})
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Reason for Declining *
              </label>
              <textarea
                rows={3}
                value={rejectionReason}
                onChange={e => setRejectionReason(e.target.value)}
                placeholder="State reason (e.g. Scheduled examination session, unverified parent contact)..."
                required
                className="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setRejectingRequest(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-600 hover:bg-zinc-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!rejectionReason.trim()}
                onClick={handleConfirmRejection}
                id="submit-teacher-reject-btn"
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-sm transition-all disabled:opacity-50 cursor-pointer"
              >
                Decline Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
