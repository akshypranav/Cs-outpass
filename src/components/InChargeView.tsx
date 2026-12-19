import React, { useState } from 'react';
import { OutpassRequest, UserSession } from '../types';
import { StatusBadge } from './StatusBadge';
import { ApprovalTimeline } from './ApprovalTimeline';
import { CLASS_CONFIGS } from '../data/studentsData';
import {
  ShieldCheck,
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
  Layers,
  School
} from 'lucide-react';

interface InChargeViewProps {
  session: UserSession;
  requests: OutpassRequest[];
  onApprove: (requestId: string, remarks?: string) => void;
  onReject: (requestId: string, reason: string) => void;
  onMarkHandedOver: (requestId: string) => void;
  onViewOutpass: (request: OutpassRequest) => void;
}

export const InChargeView: React.FC<InChargeViewProps> = ({
  session,
  requests,
  onApprove,
  onReject,
  onMarkHandedOver,
  onViewOutpass
}) => {
  const gradeLevel = session.assignedGrade || 'Grade 11 (XI)';
  const [selectedSection, setSelectedSection] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  // Approval Modal State
  const [reviewingRequest, setReviewingRequest] = useState<OutpassRequest | null>(null);
  const [approvalNotes, setApprovalNotes] = useState('Authorized for student campus exit.');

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

  // Filter requests for Grade 11
  const gradeRequests = requests.filter(r => 
    r.grade.includes('11') || r.grade.includes('XI') || r.classSection.startsWith('XI-') || r.classSection.startsWith('11-')
  );

  const filteredRequests = gradeRequests.filter(req => {
    if (selectedSection !== 'all' && !matchSection(req.classSection, selectedSection)) {
      return false;
    }
    if (selectedStatus === 'pending-incharge' && req.status !== 'Pending Level In-Charge') return false;
    if (selectedStatus === 'pending-teacher' && req.status !== 'Pending Class Teacher') return false;
    if (selectedStatus === 'approved' && req.status !== 'Approved') return false;
    if (selectedStatus === 'arrived' && req.status !== 'Parent Arrived') return false;
    if (selectedStatus === 'completed' && req.status !== 'Completed') return false;
    return true;
  });

  const pendingInChargeCount = gradeRequests.filter(r => r.status === 'Pending Level In-Charge').length;
  const pendingTeacherCount = gradeRequests.filter(r => r.status === 'Pending Class Teacher').length;
  const arrivedCount = gradeRequests.filter(r => r.status === 'Parent Arrived').length;
  const approvedCount = gradeRequests.filter(r => r.status === 'Approved').length;

  const handleConfirmApproval = () => {
    if (!reviewingRequest) return;
    onApprove(reviewingRequest.id, approvalNotes.trim());
    setReviewingRequest(null);
  };

  const handleConfirmRejection = () => {
    if (!rejectingRequest || !rejectionReason.trim()) return;
    onReject(rejectingRequest.id, rejectionReason.trim());
    setRejectingRequest(null);
    setRejectionReason('');
  };

  return (
    <div id="incharge-portal-view" className="space-y-6">
      {/* Grade Level Head Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 rounded-2xl p-6 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-indigo-950/60 border border-indigo-400/30 text-indigo-200 text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-300" />
            Secondary Level Authorization • {gradeLevel} Head
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight font-serif">
            Welcome, {session.name}
          </h2>
          <p className="text-sm text-indigo-100/90 max-w-xl mt-1">
            Secondary approval authority for all sections under {gradeLevel}. Review teacher-approved outpasses, grant gate authorizations, and monitor campus departures.
          </p>
        </div>

        {/* Quick KPI stats */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <div className="flex-1 sm:flex-initial bg-black/30 backdrop-blur-xs px-3.5 py-2.5 rounded-xl border border-white/10 text-center">
            <div className="text-xl font-bold text-indigo-300">{pendingInChargeCount}</div>
            <div className="text-[11px] text-zinc-300 font-medium whitespace-nowrap">Pending You</div>
          </div>
          <div className="flex-1 sm:flex-initial bg-black/30 backdrop-blur-xs px-3.5 py-2.5 rounded-xl border border-white/10 text-center">
            <div className="text-xl font-bold text-sky-400">{arrivedCount}</div>
            <div className="text-[11px] text-zinc-300 font-medium whitespace-nowrap">At Gate</div>
          </div>
          <div className="flex-1 sm:flex-initial bg-black/30 backdrop-blur-xs px-3.5 py-2.5 rounded-xl border border-white/10 text-center">
            <div className="text-xl font-bold text-emerald-400">{approvedCount}</div>
            <div className="text-[11px] text-zinc-300 font-medium whitespace-nowrap">Approved</div>
          </div>
        </div>
      </div>

      {/* Filter and Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white rounded-2xl border border-zinc-200 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-zinc-500 flex items-center gap-1.5 mr-1">
            <Layers className="w-3.5 h-3.5" />
            Sections:
          </span>
          <button
            onClick={() => setSelectedSection('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              selectedSection === 'all'
                ? 'bg-zinc-900 text-white'
                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
            }`}
          >
            All Sections ({gradeRequests.length})
          </button>
          {CLASS_CONFIGS.map(cfg => {
            const secCount = gradeRequests.filter(r => matchSection(r.classSection, cfg.section)).length;
            return (
              <button
                key={cfg.section}
                onClick={() => setSelectedSection(cfg.section)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  matchSection(selectedSection, cfg.section)
                    ? 'bg-zinc-900 text-white'
                    : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                }`}
              >
                {cfg.display} ({cfg.teacher}) {secCount > 0 ? `• ${secCount}` : ''}
              </button>
            );
          })}
        </div>

        {/* Status Filter */}
        <div className="flex flex-wrap items-center gap-1 bg-zinc-100 p-1 rounded-xl text-xs">
          <button
            onClick={() => setSelectedStatus('all')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
              selectedStatus === 'all' ? 'bg-white text-zinc-900 shadow-2xs font-semibold' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setSelectedStatus('pending-incharge')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
              selectedStatus === 'pending-incharge' ? 'bg-white text-zinc-900 shadow-2xs font-semibold' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Awaiting Head ({pendingInChargeCount})
          </button>
          <button
            onClick={() => setSelectedStatus('arrived')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
              selectedStatus === 'arrived' ? 'bg-white text-zinc-900 shadow-2xs font-semibold' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            At Gate ({arrivedCount})
          </button>
        </div>
      </div>

      {/* Requests List */}
      <div className="space-y-4">
        {filteredRequests.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-zinc-200">
            <Clock className="w-10 h-10 text-zinc-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-zinc-700">No requests found</p>
            <p className="text-xs text-zinc-500 mt-1">
              Select "All Sections" or reset filters to display more student leave requests.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredRequests.map(req => {
              const isPendingInCharge = req.status === 'Pending Level In-Charge';
              const isParentArrived = req.status === 'Parent Arrived';
              const isCompleted = req.status === 'Completed';

              return (
                <div
                  key={req.id}
                  id={`incharge-req-${req.id}`}
                  className={`bg-white rounded-2xl border transition-all shadow-2xs hover:shadow-sm overflow-hidden ${
                    isPendingInCharge
                      ? 'border-indigo-300 ring-2 ring-indigo-100/80 bg-indigo-50/10'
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
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                          {req.grade} • Section {req.classSection}
                        </span>
                        <span className="text-zinc-300">•</span>
                        <span className="text-xs text-zinc-500">
                          Exit: <strong className="text-zinc-800">{req.expectedExitTime}</strong>
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-zinc-900 mt-1">
                        {req.studentName}
                        <span className="text-xs text-zinc-500 font-normal ml-2">
                          (Roll: {req.rollNumber})
                        </span>
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <StatusBadge status={req.status} size="md" />
                    </div>
                  </div>

                  {/* Body Details */}
                  <div className="p-4 sm:p-5 space-y-4">
                    {/* Reason, Teacher Review & Parent Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      {/* Reason */}
                      <div className="bg-zinc-50 p-3 rounded-xl border border-zinc-200/60">
                        <span className="font-semibold text-zinc-900 block mb-0.5">
                          Reason ({req.reasonCategory}):
                        </span>
                        <p className="text-zinc-700">{req.reasonDetails}</p>
                      </div>

                      {/* Tier 1 Class Teacher Review */}
                      <div className="bg-zinc-50 p-3 rounded-xl border border-zinc-200/60">
                        <span className="font-semibold text-zinc-900 block mb-0.5">
                          Class Teacher Review:
                        </span>
                        {req.teacherApprovedAt ? (
                          <div className="text-emerald-700 font-medium">
                            <span className="flex items-center gap-1 font-bold">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              Approved by {req.teacherName}
                            </span>
                            {req.teacherRemarks && (
                              <p className="text-zinc-600 text-[11px] italic mt-1">
                                "{req.teacherRemarks}"
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="text-amber-600 font-medium">Pending Class Teacher</span>
                        )}
                      </div>

                      {/* Parent & Arrival */}
                      <div className="bg-zinc-50 p-3 rounded-xl border border-zinc-200/60">
                        <span className="font-semibold text-zinc-900 block mb-0.5">
                          Parent Contact:
                        </span>
                        <p className="text-zinc-800 font-medium">{req.parentName}</p>
                        <p className="text-zinc-600 flex items-center gap-1 mt-0.5">
                          <Phone className="w-3 h-3 text-zinc-400" />
                          {req.contactNumber}
                        </p>
                        {req.parentArrivedAt && (
                          <p className="text-sky-700 font-semibold text-[11px] mt-1">
                            At Gate: {new Date(req.parentArrivedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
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
                        <span>View Outpass Pass</span>
                      </button>

                      {/* Level In-Charge Actions */}
                      <div className="flex items-center gap-2">
                        {isPendingInCharge && (
                          <>
                            <button
                              onClick={() => {
                                setRejectingRequest(req);
                                setRejectionReason('');
                              }}
                              id={`reject-incharge-btn-${req.id}`}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Decline</span>
                            </button>
                            <button
                              onClick={() => {
                                setReviewingRequest(req);
                                setApprovalNotes('Authorized for student campus exit.');
                              }}
                              id={`approve-incharge-btn-${req.id}`}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
                            >
                              <ShieldCheck className="w-4 h-4" />
                              <span>Grant Final Authorization</span>
                            </button>
                          </>
                        )}

                        {isParentArrived && (
                          <button
                            onClick={() => onMarkHandedOver(req.id)}
                            id={`incharge-handover-btn-${req.id}`}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer"
                          >
                            <UserCheck className="w-4 h-4" />
                            <span>Mark Student Handed Over</span>
                          </button>
                        )}

                        {isCompleted && (
                          <span className="text-xs font-semibold text-zinc-500 flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            Handover complete ({req.handedOverBy})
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

      {/* In-Charge Approval Modal */}
      {reviewingRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs"
          onClick={e => {
            if (e.target === e.currentTarget) setReviewingRequest(null);
          }}
        >
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-zinc-200 p-6 space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-800 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-zinc-900 text-base">
                  Authorize Student Campus Leave
                </h3>
                <p className="text-xs text-zinc-500">
                  {reviewingRequest.studentName} ({reviewingRequest.classSection})
                </p>
              </div>
            </div>

            <p className="text-xs text-zinc-600 leading-relaxed bg-zinc-50 p-3 rounded-xl border border-zinc-200">
              Granting final authorization will update status to <strong>Approved</strong>, enable the Parent's <strong>"I Have Arrived"</strong> arrival trigger, and activate the digital gate pass with QR code verification.
            </p>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Grade Head Authorization Remarks
              </label>
              <input
                type="text"
                value={approvalNotes}
                onChange={e => setApprovalNotes(e.target.value)}
                placeholder="e.g. Authorized for medical exit. Gate security notified."
                className="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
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
                id="submit-incharge-approval-btn"
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Authorize & Activate Pass</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* In-Charge Rejection Modal */}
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
                  Decline Authorization
                </h3>
                <p className="text-xs text-zinc-500">
                  {rejectingRequest.studentName} ({rejectingRequest.classSection})
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Official Reason for Declining *
              </label>
              <textarea
                rows={3}
                value={rejectionReason}
                onChange={e => setRejectionReason(e.target.value)}
                placeholder="State official reason for declining authorization..."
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
                id="submit-incharge-reject-btn"
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-sm transition-all disabled:opacity-50 cursor-pointer"
              >
                Decline Outpass
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
