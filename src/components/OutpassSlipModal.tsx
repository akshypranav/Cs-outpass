import React, { useEffect } from 'react';
import { OutpassRequest } from '../types';
import { SCHOOL_CONFIG } from '../data/initialData';
import { StatusBadge } from './StatusBadge';
import { X, Printer, ShieldCheck, CheckCircle2, User, Phone, School, Clock, Calendar } from 'lucide-react';
import { CSAcademyLogo } from './CSAcademyLogo';

interface OutpassSlipModalProps {
  request: OutpassRequest | null;
  isOpen: boolean;
  onClose: () => void;
}

export const OutpassSlipModal: React.FC<OutpassSlipModalProps> = ({ request, isOpen, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !request) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      id="outpass-slip-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-zinc-950/60 backdrop-blur-xs overflow-y-auto"
      onClick={onClose}
    >
      <div
        id="outpass-slip-modal-content"
        className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-zinc-200 overflow-hidden my-6 transition-all"
        onClick={e => e.stopPropagation()}
      >
        {/* Header bar */}
        <div className="bg-zinc-900 text-white px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-sm">
              CS
            </div>
            <div>
              <span className="font-semibold text-sm tracking-wide">CS ACADEMY • DIGITAL OUTPASS SLIP</span>
              <p className="text-[11px] text-zinc-400">Official Student Campus Leave Authorization</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              id="print-outpass-btn"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-200 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Slip</span>
            </button>
            <button
              onClick={onClose}
              id="close-outpass-modal-btn"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Pass Body */}
        <div id="printable-outpass-slip" className="p-6 sm:p-8 bg-white">
          {/* Institutional Top Header */}
          <div className="text-center pb-5 border-b border-zinc-200">
            <div className="flex justify-center mb-2.5">
              <CSAcademyLogo size="lg" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 font-serif">
              {SCHOOL_CONFIG.name}
            </h2>
            <p className="text-xs text-zinc-500 font-medium tracking-wide uppercase mt-0.5">
              {SCHOOL_CONFIG.motto} • {SCHOOL_CONFIG.campus}
            </p>
            <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 bg-zinc-100 rounded-full border border-zinc-200 text-xs font-semibold text-zinc-800">
              <span>OUTPASS ID:</span>
              <span className="font-mono text-emerald-700">{request.passNumber}</span>
            </div>
          </div>

          {/* Status & Date Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 py-4 border-b border-zinc-100 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-zinc-500 font-medium">Authorization Status:</span>
              <StatusBadge status={request.status} size="sm" />
            </div>
            <div className="flex items-center gap-3 text-zinc-600">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                {request.requestDate}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-zinc-400" />
                Exit Time: <strong className="text-zinc-800">{request.expectedExitTime}</strong>
              </span>
            </div>
          </div>

          {/* Student & Leave Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-5 p-4 rounded-xl bg-zinc-50 border border-zinc-200/80">
            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                Student Details
              </div>
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-zinc-900 leading-tight">
                    {request.studentName}
                  </h3>
                  <p className="text-xs text-zinc-600 mt-0.5 font-medium">
                    {request.grade} • Section {request.classSection} (Roll: {request.rollNumber})
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                Authorized Parent / Pickup
              </div>
              <div className="text-xs space-y-1">
                <p className="font-bold text-zinc-900 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-zinc-400" />
                  {request.parentName || 'Parent / Guardian'}
                </p>
                <p className="text-zinc-600 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-zinc-400" />
                  Primary: <span className="font-mono text-zinc-800">{request.contactNumber}</span>
                </p>
                {request.alternateContact && (
                  <p className="text-zinc-500 text-[11px] pl-5">
                    Alt: {request.alternateContact}
                  </p>
                )}
              </div>
            </div>

            <div className="sm:col-span-2 pt-2 border-t border-zinc-200/60">
              <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                Reason for Campus Exit ({request.reasonCategory})
              </div>
              <p className="text-xs text-zinc-800 bg-white p-2.5 rounded-lg border border-zinc-200">
                {request.reasonDetails}
              </p>
            </div>
          </div>

          {/* Multi-Tier Authorization Verification Sign-offs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-5">
            {/* Tier 1: Class Teacher */}
            <div className="p-3 rounded-xl border border-zinc-200 bg-white flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold tracking-wider uppercase text-zinc-400 block mb-1">
                  1. Class Teacher Verification
                </span>
                {request.teacherApprovedAt ? (
                  <div className="flex items-center gap-1.5 text-emerald-700 text-xs font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>VERIFIED</span>
                  </div>
                ) : (
                  <span className="text-xs text-amber-600 font-medium">Pending Review</span>
                )}
                <p className="text-xs font-medium text-zinc-800 mt-1">
                  {request.teacherName || 'Assigned Teacher'}
                </p>
              </div>
              {request.teacherRemarks && (
                <p className="text-[11px] text-zinc-500 italic mt-2 border-t border-zinc-100 pt-1">
                  "{request.teacherRemarks}"
                </p>
              )}
            </div>

            {/* Tier 2: Level In-Charge */}
            <div className="p-3 rounded-xl border border-zinc-200 bg-white flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold tracking-wider uppercase text-zinc-400 block mb-1">
                  2. Level Head Authorization
                </span>
                {request.inchargeApprovedAt ? (
                  <div className="flex items-center gap-1.5 text-emerald-700 text-xs font-semibold">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>AUTHORIZED</span>
                  </div>
                ) : (
                  <span className="text-xs text-zinc-400 font-medium">Awaiting Authorization</span>
                )}
                <p className="text-xs font-medium text-zinc-800 mt-1">
                  {request.inchargeName || 'Grade 10 In-Charge'}
                </p>
              </div>
              {request.inchargeRemarks && (
                <p className="text-[11px] text-zinc-500 italic mt-2 border-t border-zinc-100 pt-1">
                  "{request.inchargeRemarks}"
                </p>
              )}
            </div>

            {/* Tier 3: Gate Reception & Handover */}
            <div className="p-3 rounded-xl border border-zinc-200 bg-white flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold tracking-wider uppercase text-zinc-400 block mb-1">
                  3. Gate Checkpoint
                </span>
                {request.status === 'Parent Arrived' ? (
                  <div className="flex items-center gap-1 text-sky-700 text-xs font-semibold">
                    <span className="w-2 h-2 rounded-full bg-sky-500 animate-ping inline-block" />
                    <span>Parent at Gate</span>
                  </div>
                ) : request.status === 'Completed' ? (
                  <div className="flex items-center gap-1.5 text-zinc-700 text-xs font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-zinc-600" />
                    <span>Handed Over</span>
                  </div>
                ) : (
                  <span className="text-xs text-zinc-400 font-medium">Awaiting Arrival</span>
                )}
                <p className="text-xs font-medium text-zinc-800 mt-1">
                  {request.handedOverBy || 'Main Gate Security'}
                </p>
              </div>
              {request.parentArrivedAt && (
                <p className="text-[11px] text-zinc-500 mt-2 border-t border-zinc-100 pt-1">
                  Arrival: {new Date(request.parentArrivedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              )}
            </div>
          </div>

          {/* Security QR Code & Gate Stamp */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl border border-dashed border-zinc-300 bg-zinc-50/50">
            {/* Simulated QR Code */}
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 bg-white p-1.5 rounded-lg border border-zinc-300 shadow-2xs shrink-0 flex items-center justify-center">
                <svg className="w-full h-full text-zinc-900" viewBox="0 0 100 100" fill="currentColor">
                  {/* Outer corner squares */}
                  <rect x="0" y="0" width="30" height="30" rx="3" />
                  <rect x="6" y="6" width="18" height="18" fill="white" />
                  <rect x="10" y="10" width="10" height="10" />

                  <rect x="70" y="0" width="30" height="30" rx="3" />
                  <rect x="76" y="6" width="18" height="18" fill="white" />
                  <rect x="80" y="10" width="10" height="10" />

                  <rect x="0" y="70" width="30" height="30" rx="3" />
                  <rect x="6" y="76" width="18" height="18" fill="white" />
                  <rect x="10" y="80" width="10" height="10" />

                  {/* QR Pattern dots */}
                  <rect x="36" y="6" width="6" height="6" />
                  <rect x="48" y="12" width="8" height="6" />
                  <rect x="40" y="24" width="10" height="8" />
                  <rect x="10" y="40" width="6" height="12" />
                  <rect x="24" y="44" width="8" height="6" />
                  <rect x="40" y="40" width="16" height="16" />
                  <rect x="64" y="40" width="8" height="8" />
                  <rect x="80" y="44" width="12" height="6" />
                  <rect x="40" y="66" width="6" height="12" />
                  <rect x="52" y="74" width="14" height="6" />
                  <rect x="74" y="70" width="6" height="16" />
                  <rect x="86" y="84" width="8" height="8" />
                </svg>
              </div>
              <div className="text-left">
                <div className="text-[11px] font-bold text-zinc-900 tracking-wide">
                  DIGITAL SECURITY GATE VERIFICATION
                </div>
                <p className="text-[11px] text-zinc-500 max-w-xs mt-0.5">
                  Scan at CS Academy Main Gate Security Scanner for instant campus outpass validation.
                </p>
                <div className="text-[10px] font-mono text-zinc-400 mt-1">
                  HASH: {btoa(request.passNumber + request.studentName).slice(0, 16)}...
                </div>
              </div>
            </div>

            {/* Official School Security Stamp Badge */}
            <div className="w-24 h-24 rounded-full border-2 border-dashed border-emerald-600 text-emerald-800 flex flex-col items-center justify-center text-center p-1 rotate-[-8deg] bg-emerald-50/40 shrink-0">
              <span className="text-[7.5px] font-black tracking-widest uppercase">CS ACADEMY • ERODE</span>
              <span className="text-[11px] font-black tracking-wider text-emerald-700 my-0.5">
                {request.status === 'Completed' ? 'DEPARTED' : 'AUTHORIZED'}
              </span>
              <span className="text-[8px] font-semibold text-emerald-600">CAMPUS GATE</span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-400">
            <span>Valid only on {request.requestDate} for authorized pickup.</span>
            <span>Generated via CS Outpass v1.0</span>
          </div>
        </div>
      </div>
    </div>
  );
};
