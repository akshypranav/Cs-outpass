import React from 'react';
import { OutpassStatus } from '../types';
import { Clock, ShieldCheck, CheckCircle2, AlertCircle, UserCheck, XCircle } from 'lucide-react';

interface StatusBadgeProps {
  status: OutpassStatus;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'md',
  showIcon = true
}) => {
  const getBadgeConfig = () => {
    switch (status) {
      case 'Pending Class Teacher':
        return {
          label: 'Pending Class Teacher',
          icon: Clock,
          bg: 'bg-amber-50 text-amber-800 border-amber-200 ring-amber-500/10',
          dot: 'bg-amber-500'
        };
      case 'Pending Level In-Charge':
        return {
          label: 'Pending Level In-Charge',
          icon: ShieldCheck,
          bg: 'bg-indigo-50 text-indigo-800 border-indigo-200 ring-indigo-500/10',
          dot: 'bg-indigo-600'
        };
      case 'Approved':
        return {
          label: 'Approved (Awaiting Arrival)',
          icon: CheckCircle2,
          bg: 'bg-emerald-50 text-emerald-800 border-emerald-200 ring-emerald-500/10',
          dot: 'bg-emerald-600'
        };
      case 'Parent Arrived':
        return {
          label: 'Parent Arrived at Gate',
          icon: UserCheck,
          bg: 'bg-sky-50 text-sky-800 border-sky-300 ring-sky-500/20',
          dot: 'bg-sky-600 animate-ping'
        };
      case 'Completed':
        return {
          label: 'Completed & Departed',
          icon: CheckCircle2,
          bg: 'bg-zinc-100 text-zinc-700 border-zinc-200 ring-zinc-500/10',
          dot: 'bg-zinc-500'
        };
      case 'Rejected':
        return {
          label: 'Rejected',
          icon: XCircle,
          bg: 'bg-rose-50 text-rose-800 border-rose-200 ring-rose-500/10',
          dot: 'bg-rose-500'
        };
      default:
        return {
          label: status,
          icon: AlertCircle,
          bg: 'bg-zinc-50 text-zinc-700 border-zinc-200',
          dot: 'bg-zinc-400'
        };
    }
  };

  const config = getBadgeConfig();
  const Icon = config.icon;

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1.5',
    md: 'text-xs sm:text-sm px-2.5 py-1 gap-1.5 font-medium',
    lg: 'text-sm sm:text-base px-3.5 py-1.5 gap-2 font-semibold'
  }[size];

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-3.5 h-3.5',
    lg: 'w-4 h-4'
  }[size];

  return (
    <span
      id={`status-badge-${status.toLowerCase().replace(/\s+/g, '-')}`}
      className={`inline-flex items-center rounded-full border shadow-xs transition-all ${config.bg} ${sizeClasses}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {showIcon && <Icon className={iconSizes} />}
      <span className="whitespace-nowrap">{config.label}</span>
    </span>
  );
};
