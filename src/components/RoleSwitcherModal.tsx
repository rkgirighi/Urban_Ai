import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { UserRole, UserSession } from '../types';
import {
  Shield,
  User,
  Building,
  Key,
  CheckCircle,
  X,
  Sparkles,
  Lock,
  ArrowRight,
} from 'lucide-react';

interface RoleSwitcherModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RoleSwitcherModal: React.FC<RoleSwitcherModalProps> = ({ isOpen, onClose }) => {
  const { user, demoUsers, switchDemoUser, login } = useAuth();
  const [customEmail, setCustomEmail] = useState('');
  const [customPassword, setCustomPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  if (!isOpen) return null;

  const handleCustomLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setIsLoggingIn(true);
    const success = await login(customEmail, customPassword);
    setIsLoggingIn(false);
    if (success) {
      onClose();
    } else {
      setAuthError('Invalid credentials. Try demo users below.');
    }
  };

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case 'ADMIN':
        return <Shield className="w-5 h-5 text-purple-600" />;
      case 'OFFICER':
        return <Building className="w-5 h-5 text-blue-600" />;
      case 'CITIZEN':
        return <User className="w-5 h-5 text-emerald-600" />;
    }
  };

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'OFFICER':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'CITIZEN':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-xl w-full overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-indigo-600 text-white">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold">Role-Based Access Control (RBAC)</h3>
              <p className="text-xs text-slate-400">
                Switch authenticated persona to evaluate role-specific capabilities
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* Active Session Info */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-700">
                {user?.name.charAt(0) || 'U'}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">{user?.name || 'Guest'}</span>
                  {user && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getRoleBadge(
                        user.role
                      )}`}
                    >
                      {user.role}
                    </span>
                  )}
                </div>
                <span className="text-xs text-slate-500">{user?.email || 'No active session'}</span>
              </div>
            </div>
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5" /> Authenticated
            </span>
          </div>

          {/* 1-Click Demo Personas */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                Select Instant Demo Persona
              </h4>
              <span className="text-[11px] text-slate-400">Zero setup required</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {demoUsers.map((dUser) => {
                const isCurrent = user?.id === dUser.id;
                return (
                  <button
                    key={dUser.id}
                    onClick={async () => {
                      await switchDemoUser(dUser.id);
                      onClose();
                    }}
                    className={`p-3.5 text-left rounded-xl border transition-all flex flex-col justify-between ${
                      isCurrent
                        ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500/20'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        {getRoleIcon(dUser.role)}
                        <div>
                          <strong className="text-xs font-bold text-slate-900 block leading-tight">
                            {dUser.name}
                          </strong>
                          <span className="text-[11px] text-slate-500">{dUser.email}</span>
                        </div>
                      </div>
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${getRoleBadge(
                          dUser.role
                        )}`}
                      >
                        {dUser.role}
                      </span>
                    </div>

                    <div className="mt-1 pt-2 border-t border-slate-100/80 text-[11px] text-slate-600 flex items-center justify-between">
                      <span className="truncate max-w-[170px]">
                        {dUser.department_name || dUser.district || 'Public Citizen'}
                      </span>
                      <span className="text-indigo-600 font-bold text-[10px] flex items-center gap-0.5">
                        {isCurrent ? 'Active' : 'Switch'} <ArrowRight className="w-2.5 h-2.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Role Capabilities Reference */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
            <h5 className="font-bold text-slate-800">Authorization Matrix:</h5>
            <ul className="space-y-1.5 text-[11px] text-slate-600 list-disc pl-4">
              <li>
                <strong>CITIZEN:</strong> Can lodge civic reports, view their own tickets, and monitor public map. Administrative actions and internal notes are blocked.
              </li>
              <li>
                <strong>OFFICER:</strong> Access to department work orders, SLA countdown timers, official field notes, manual verification, and department reassignment.
              </li>
              <li>
                <strong>ADMIN:</strong> Apex command center, automated Level 0-3 Escalation Hub, SLA configuration manager, and immutable system audit logs.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
