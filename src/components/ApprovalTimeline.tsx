import React from 'react';
import { OutpassRequest } from '../types';
import { CheckCircle, Clock, AlertTriangle, UserCheck, ShieldCheck, LogOut } from 'lucide-react';

interface ApprovalTimelineProps {
  request: OutpassRequest;
  compact?: boolean;
}

export const ApprovalTimeline: React.FC<ApprovalTimelineProps> = ({ request, compact = false }) => {
  const isRejected = request.status === 'Rejected';

  const stages = [
    {
      key: 'submitted',
      name: 'Leave Request',
      subtext: request.createdAt ? new Date(request.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
      isCompleted: true,
      isCurrent: false,
      icon: Clock,
      actor: request.parentName
    },
    {
      key: 'teacher',
      name: 'Class Teacher',
      subtext: request.teacherApprovedAt 
        ? new Date(request.teacherApprovedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : (isRejected && request.rejectedBy?.includes('Teacher') ? 'Rejected' : 'Pending'),
      isCompleted: Boolean(request.teacherApprovedAt),
      isCurrent: request.status === 'Pending Class Teacher',
      icon: ShieldCheck,
      actor: request.teacherName || 'Assigned Class Teacher'
    },
    {
      key: 'incharge',
      name: 'Level In-Charge',
      subtext: request.inchargeApprovedAt
        ? new Date(request.inchargeApprovedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : (isRejected && request.rejectedBy?.includes('In-Charge') ? 'Rejected' : 'Pending'),
      isCompleted: Boolean(request.inchargeApprovedAt),
      isCurrent: request.status === 'Pending Level In-Charge',
      icon: ShieldCheck,
      actor: request.inchargeName || 'Grade Head'
    },
    {
      key: 'arrival',
      name: 'Parent Arrived',
      subtext: request.parentArrivedAt
        ? new Date(request.parentArrivedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : (request.status === 'Approved' ? 'Ready to Tap' : 'Awaiting'),
      isCompleted: Boolean(request.parentArrivedAt),
      isCurrent: request.status === 'Parent Arrived',
      icon: UserCheck,
      actor: 'Main Gate Reception'
    },
    {
      key: 'completed',
      name: 'Student Handover',
      subtext: request.handedOverAt
        ? new Date(request.handedOverAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : 'Pending Handover',
      isCompleted: request.status === 'Completed',
      isCurrent: false,
      icon: LogOut,
      actor: request.handedOverBy || 'Campus Security'
    }
  ];

  if (compact) {
    return (
      <div className="flex items-center gap-1.5 w-full py-2">
        {stages.map((stage, idx) => {
          const isDone = stage.isCompleted;
          const isCurrent = stage.isCurrent;
          return (
            <React.Fragment key={stage.key}>
              <div
                className={`h-2 flex-1 rounded-full transition-all ${
                  isDone
                    ? 'bg-emerald-500'
                    : isCurrent
                    ? 'bg-sky-500 animate-pulse'
                    : isRejected && !isDone
                    ? 'bg-rose-200'
                    : 'bg-zinc-200'
                }`}
                title={`${stage.name}: ${stage.subtext}`}
              />
              {idx < stages.length - 1 && <span className="text-zinc-300 text-xs">›</span>}
            </React.Fragment>
          );
        })}
      </div>
    );
  }

  return (
    <div id="approval-timeline" className="w-full bg-zinc-50/80 rounded-xl p-4 border border-zinc-200/80">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Approval & Handover Pipeline
        </h4>
        {isRejected && (
          <span className="text-xs font-medium text-rose-600 flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" />
            Declined ({request.rejectedBy})
          </span>
        )}
      </div>

      <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-1">
        {stages.map((stage, idx) => {
          const isDone = stage.isCompleted;
          const isCurrent = stage.isCurrent;
          const Icon = stage.icon;

          return (
            <div key={stage.key} className="flex sm:flex-col items-center gap-3 sm:gap-1.5 flex-1 w-full sm:w-auto relative">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 transition-all ${
                  isDone
                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                    : isCurrent
                    ? 'bg-sky-50 border-sky-500 text-sky-600 ring-4 ring-sky-100 animate-pulse'
                    : isRejected && !isDone
                    ? 'bg-zinc-100 border-zinc-300 text-zinc-400'
                    : 'bg-white border-zinc-300 text-zinc-400'
                }`}
              >
                {isDone ? <CheckCircle className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
              </div>

              <div className="flex flex-col sm:items-center sm:text-center">
                <span
                  className={`text-xs font-medium leading-tight ${
                    isDone ? 'text-zinc-900 font-semibold' : isCurrent ? 'text-sky-700 font-semibold' : 'text-zinc-500'
                  }`}
                >
                  {stage.name}
                </span>
                <span className="text-[11px] text-zinc-400 mt-0.5">
                  {stage.subtext}
                </span>
              </div>

              {idx < stages.length - 1 && (
                <div className="hidden sm:block absolute top-4 left-1/2 w-full h-0.5 -z-0">
                  <div
                    className={`h-full mx-5 ${
                      isDone && stages[idx + 1].isCompleted ? 'bg-emerald-500' : 'bg-zinc-200'
                    }`}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
