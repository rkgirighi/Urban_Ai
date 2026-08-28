import React from 'react';
import { RiskLevel, TicketStatus, TrustStatus } from '../types';

interface StatusBadgeProps {
  status?: TicketStatus;
  riskLevel?: RiskLevel;
  trustStatus?: TrustStatus;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  riskLevel,
  trustStatus,
  size = 'md',
}) => {
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 font-medium',
    md: 'text-xs px-2.5 py-1 font-semibold',
    lg: 'text-sm px-3 py-1.5 font-bold',
  }[size];

  if (status) {
    switch (status) {
      case 'SUBMITTED':
        return (
          <span className={`inline-flex items-center gap-1.5 rounded-full bg-blue-50 text-blue-700 ring-1 ring-blue-600/20 ${sizeClasses}`}>
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-pulse" />
            Submitted
          </span>
        );
      case 'UNDER_REVIEW':
        return (
          <span className={`inline-flex items-center gap-1.5 rounded-full bg-amber-50 text-amber-800 ring-1 ring-amber-600/20 ${sizeClasses}`}>
            <span className="h-1.5 w-1.5 rounded-full bg-amber-600" />
            Under Review
          </span>
        );
      case 'ASSIGNED':
        return (
          <span className={`inline-flex items-center gap-1.5 rounded-full bg-purple-50 text-purple-700 ring-1 ring-purple-600/20 ${sizeClasses}`}>
            <span className="h-1.5 w-1.5 rounded-full bg-purple-600" />
            Assigned
          </span>
        );
      case 'IN_PROGRESS':
        return (
          <span className={`inline-flex items-center gap-1.5 rounded-full bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600/20 ${sizeClasses}`}>
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-600 animate-spin" />
            In Progress
          </span>
        );
      case 'RESOLVED':
        return (
          <span className={`inline-flex items-center gap-1.5 rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20 ${sizeClasses}`}>
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
            Resolved
          </span>
        );
    }
  }

  if (riskLevel) {
    switch (riskLevel) {
      case 'CRITICAL':
        return (
          <span className={`inline-flex items-center gap-1 rounded-full bg-rose-50 text-rose-700 ring-1 ring-rose-600/20 ${sizeClasses}`}>
            <span className="h-2 w-2 rounded-full bg-rose-600" />
            Critical Risk
          </span>
        );
      case 'HIGH':
        return (
          <span className={`inline-flex items-center gap-1 rounded-full bg-orange-50 text-orange-800 ring-1 ring-orange-600/20 ${sizeClasses}`}>
            <span className="h-2 w-2 rounded-full bg-orange-600" />
            High Risk
          </span>
        );
      case 'MODERATE':
        return (
          <span className={`inline-flex items-center gap-1 rounded-full bg-amber-50 text-amber-800 ring-1 ring-amber-600/20 ${sizeClasses}`}>
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            Moderate Risk
          </span>
        );
      case 'LOW':
        return (
          <span className={`inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20 ${sizeClasses}`}>
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Low Risk
          </span>
        );
    }
  }

  if (trustStatus) {
    switch (trustStatus) {
      case 'HIGH_CONFIDENCE':
        return (
          <span className={`inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-800 ring-1 ring-emerald-600/20 ${sizeClasses}`}>
            High Confidence
          </span>
        );
      case 'REVIEW':
        return (
          <span className={`inline-flex items-center gap-1 rounded-full bg-amber-50 text-amber-800 ring-1 ring-amber-600/20 ${sizeClasses}`}>
            Verification Required
          </span>
        );
      case 'LOW_CONFIDENCE':
        return (
          <span className={`inline-flex items-center gap-1 rounded-full bg-rose-50 text-rose-800 ring-1 ring-rose-600/20 ${sizeClasses}`}>
            Suspicious Report
          </span>
        );
    }
  }

  return null;
};
