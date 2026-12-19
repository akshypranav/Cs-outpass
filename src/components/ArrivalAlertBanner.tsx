import React, { useState, useEffect } from 'react';
import { OutpassRequest } from '../types';
import { Bell, UserCheck, X, Volume2, ArrowRight } from 'lucide-react';
import { playArrivalChime } from '../services/storage';

interface ArrivalAlertBannerProps {
  arrivedRequests: OutpassRequest[];
  onSelectRequest: (request: OutpassRequest) => void;
  onDismiss: (requestId: string) => void;
}

export const ArrivalAlertBanner: React.FC<ArrivalAlertBannerProps> = ({
  arrivedRequests,
  onSelectRequest,
  onDismiss
}) => {
  const [soundEnabled, setSoundEnabled] = useState(true);

  useEffect(() => {
    if (arrivedRequests.length > 0 && soundEnabled) {
      playArrivalChime();
    }
  }, [arrivedRequests.length, soundEnabled]);

  if (arrivedRequests.length === 0) return null;

  const latest = arrivedRequests[0];

  return (
    <div
      id="arrival-alert-banner"
      className="sticky top-16 z-40 w-full bg-gradient-to-r from-sky-600 via-sky-700 to-indigo-700 text-white shadow-lg border-b border-sky-400/30 animate-in fade-in slide-in-from-top-2 duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center text-white">
              <Bell className="w-5 h-5 animate-bounce" />
            </div>
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-300"></span>
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-sky-400/30 text-sky-100 text-[11px] font-bold uppercase tracking-wider border border-sky-300/40">
                Gate Arrival Alert
              </span>
              <span className="text-xs text-sky-200">
                {arrivedRequests.length > 1 ? `+${arrivedRequests.length} Parents Waiting` : 'Just Now'}
              </span>
            </div>
            <p className="text-sm font-semibold text-white mt-0.5">
              <span className="text-amber-200 font-bold">{latest.parentName || 'Parent / Guardian'}</span> has arrived at School Main Gate for{' '}
              <span className="underline decoration-sky-300 font-bold">{latest.studentName}</span> ({latest.classSection})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            title={soundEnabled ? 'Arrival chime sound active' : 'Sound muted'}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors text-xs"
          >
            <Volume2 className={`w-4 h-4 ${!soundEnabled ? 'opacity-40' : ''}`} />
          </button>

          <button
            onClick={() => onSelectRequest(latest)}
            id="view-arrival-btn"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-sky-900 hover:bg-sky-50 text-xs font-bold shadow-xs transition-all hover:scale-102"
          >
            <UserCheck className="w-3.5 h-3.5 text-sky-700" />
            <span>Process Handover</span>
            <ArrowRight className="w-3 h-3 text-sky-600" />
          </button>

          <button
            onClick={() => onDismiss(latest.id)}
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Dismiss banner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
