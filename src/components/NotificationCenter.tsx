import React, { useState, useEffect } from 'react';
import { InAppNotification } from '../types';
import { useAuth } from '../context/AuthContext';
import { Bell, Check, ExternalLink, ShieldAlert, AlertCircle, Info, X } from 'lucide-react';

interface NotificationCenterProps {
  onNavigateTicket?: (ticketId: string) => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ onNavigateTicket }) => {
  const { authFetch, user, role } = useAuth();
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = async () => {
    try {
      const res = await authFetch('/api/notifications');
      if (res.ok) {
        const data: InAppNotification[] = await res.json();
        // normalize read status
        const normalized = data.map((n) => ({
          ...n,
          is_read: n.is_read !== undefined ? n.is_read : n.read,
          read: n.read !== undefined ? n.read : n.is_read || false,
        }));
        setNotifications(normalized);
        setUnreadCount(normalized.filter((n) => !n.is_read && !n.read).length);
      }
    } catch (e) {
      console.warn('Error fetching notifications:', e);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000); // Polling every 15s
    return () => clearInterval(interval);
  }, [user, role]);

  const handleMarkAsRead = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      await authFetch(`/api/notifications/${id}/read`, { method: 'PATCH' });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true, read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await authFetch('/api/notifications/read-all', { method: 'PATCH' });
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true, read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error(err);
    }
  };

  const getSeverityIcon = (severity?: string, type?: string) => {
    if (type === 'ESCALATION' || severity === 'CRITICAL') {
      return <ShieldAlert className="w-4 h-4 text-rose-600" />;
    }
    if (severity === 'WARNING') {
      return <AlertCircle className="w-4 h-4 text-amber-600" />;
    }
    return <Info className="w-4 h-4 text-blue-600" />;
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-all"
        title="Notifications"
        aria-label="View notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white shadow-sm ring-2 ring-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          {/* Backdrop on mobile */}
          <div
            className="fixed inset-0 z-40 bg-black/20 md:hidden"
            onClick={() => setIsOpen(false)}
          />

          <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white shadow-2xl border border-slate-200 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-3.5 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-indigo-400" />
                <h4 className="text-xs font-bold tracking-tight">System & SLA Notifications</h4>
                {unreadCount > 0 && (
                  <span className="bg-rose-500 text-white text-[10px] font-extrabold px-1.5 py-0.2 rounded-full">
                    {unreadCount} new
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-[11px] text-slate-300 hover:text-white underline underline-offset-2"
                  >
                    Mark all read
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  No notifications at this time.
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => {
                      if (!n.is_read) handleMarkAsRead(n.id);
                      if (n.ticket_id && onNavigateTicket) {
                        setIsOpen(false);
                        onNavigateTicket(n.ticket_id);
                      }
                    }}
                    className={`p-3 text-xs transition-all cursor-pointer hover:bg-slate-50 flex items-start gap-3 ${
                      !n.is_read ? 'bg-indigo-50/40 font-medium' : 'text-slate-600'
                    }`}
                  >
                    <div className="mt-0.5 flex-shrink-0">
                      {getSeverityIcon(n.severity, n.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-slate-900 truncate text-[11px]">
                          {n.title}
                        </span>
                        <time className="text-[10px] text-slate-400 font-mono flex-shrink-0">
                          {new Date(n.created_at).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </time>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-2 leading-relaxed">
                        {n.message}
                      </p>
                      {n.ticket_id && (
                        <div className="mt-1.5 flex items-center gap-2">
                          <span className="text-[10px] font-mono px-1.5 py-0.5 bg-slate-200/80 rounded text-slate-700 font-bold">
                            #{n.ticket_id}
                          </span>
                          <span className="text-[10px] text-indigo-600 hover:underline flex items-center gap-0.5">
                            View Ticket <ExternalLink className="w-2.5 h-2.5" />
                          </span>
                        </div>
                      )}
                    </div>
                    {!n.is_read && (
                      <button
                        onClick={(e) => handleMarkAsRead(n.id, e)}
                        className="text-slate-400 hover:text-slate-700 p-1"
                        title="Mark as read"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
