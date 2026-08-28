import React, { useState } from 'react';
import { OfficialNote } from '../types';
import { useAuth } from '../context/AuthContext';
import { MessageSquare, Lock, Send, User, ShieldCheck } from 'lucide-react';

interface OfficialNotesSectionProps {
  ticketId: string;
  notes?: OfficialNote[];
  onAddNote: (note: string, isInternal: boolean) => Promise<void>;
}

export const OfficialNotesSection: React.FC<OfficialNotesSectionProps> = ({
  ticketId,
  notes = [],
  onAddNote,
}) => {
  const { user, role } = useAuth();
  const [noteText, setNoteText] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canPostNotes = role === 'OFFICER' || role === 'ADMIN';

  // Citizens should only see non-internal notes
  const visibleNotes = notes.filter((n) => {
    if (role === 'CITIZEN') return !n.is_internal;
    return true;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim() || isSubmitting) return;

    try {
      setIsSubmitting(true);
      await onAddNote(noteText.trim(), isInternal);
      setNoteText('');
      setIsInternal(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-indigo-600" />
          <h3 className="text-sm font-bold text-slate-900">Official Municipal Notes & Field Logs</h3>
        </div>
        <span className="text-xs text-slate-500 font-medium">{visibleNotes.length} recorded</span>
      </div>

      {/* Notes List */}
      <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
        {visibleNotes.length === 0 ? (
          <div className="text-center py-6 bg-slate-50 rounded-lg text-xs text-slate-400 border border-dashed border-slate-200">
            No official notes recorded for this work order yet.
          </div>
        ) : (
          visibleNotes.map((n) => (
            <div
              key={n.id}
              className={`p-3.5 rounded-lg border text-xs leading-relaxed transition-all ${
                n.is_internal
                  ? 'bg-amber-50/70 border-amber-200 text-amber-950'
                  : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5 text-[11px]">
                <div className="flex items-center gap-1.5">
                  <strong className="font-semibold text-slate-900 flex items-center gap-1">
                    <User className="w-3 h-3 text-slate-500" />
                    {n.author}
                  </strong>
                  <span className="text-slate-400 font-mono">({n.role})</span>
                  {n.is_internal && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-200 text-amber-900 font-bold text-[9px]">
                      <Lock className="w-2.5 h-2.5" /> INTERNAL ONLY
                    </span>
                  )}
                </div>
                <time className="text-slate-400 font-mono">
                  {new Date(n.created_at).toLocaleString([], {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </time>
              </div>
              <p className="font-sans whitespace-pre-wrap">{n.note}</p>
            </div>
          ))
        )}
      </div>

      {/* Add Note Form (Officers and Admins Only) */}
      {canPostNotes ? (
        <form onSubmit={handleSubmit} className="pt-3 border-t border-slate-100 space-y-3">
          <div className="relative">
            <textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Add official progress update, inspection remark, or work order log..."
              className="w-full text-xs rounded-lg border border-slate-300 p-3 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 min-h-[70px] resize-y"
              required
            />
          </div>

          <div className="flex items-center justify-between flex-wrap gap-2">
            <label className="flex items-center gap-1.5 cursor-pointer text-xs text-slate-600 select-none">
              <input
                type="checkbox"
                checked={isInternal}
                onChange={(e) => setIsInternal(e.target.checked)}
                className="w-3.5 h-3.5 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
              />
              <span className="flex items-center gap-1 font-medium">
                <Lock className="w-3 h-3 text-slate-500" />
                Internal official note (hide from citizen)
              </span>
            </label>

            <button
              type="submit"
              disabled={isSubmitting || !noteText.trim()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold transition-all shadow-sm"
            >
              <Send className="w-3 h-3" />
              {isSubmitting ? 'Posting...' : 'Post Official Note'}
            </button>
          </div>
        </form>
      ) : (
        <div className="pt-2 text-[11px] text-slate-400 text-center flex items-center justify-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
          <span>Official notes are verified and appended by authorized municipal personnel.</span>
        </div>
      )}
    </div>
  );
};
