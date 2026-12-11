import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  Calendar,
  Check,
  Clock,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { StudySession } from '../types';
import { formatReadableDate, formatTime12h, getLocalDateISO } from '../utils/storage';

export function StudyPlannerPage() {
  const {
    studySessions,
    addStudySession,
    toggleStudySessionComplete,
    deleteStudySession,
    loadSampleData,
  } = useData();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [modalOpen, setModalOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(getLocalDateISO());
  const [startTime, setStartTime] = useState('15:00');
  const [durationMinutes, setDurationMinutes] = useState('45');
  const [notes, setNotes] = useState('');
  const [formErrors, setFormErrors] = useState<{
    subject?: string;
    title?: string;
    date?: string;
    startTime?: string;
    duration?: string;
  }>({});

  const [sessionToDelete, setSessionToDelete] = useState<StudySession | null>(null);

  const today = getLocalDateISO();

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      openCreateModal();
      setSearchParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const openCreateModal = () => {
    setSubject('');
    setTitle('');
    setDate(getLocalDateISO());
    setStartTime('15:00');
    setDurationMinutes('45');
    setNotes('');
    setFormErrors({});
    setModalOpen(true);
  };

  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: {
      subject?: string;
      title?: string;
      date?: string;
      startTime?: string;
      duration?: string;
    } = {};

    if (subject.trim().length < 2) {
      errs.subject = 'Please enter a subject name.';
    }
    if (title.trim().length < 2) {
      errs.title = 'Please enter a session title.';
    }
    if (!date) {
      errs.date = 'Select a study date.';
    }
    if (!startTime) {
      errs.startTime = 'Select a start time.';
    }
    const dur = Number(durationMinutes);
    if (!Number.isFinite(dur) || dur < 5 || dur > 480) {
      errs.duration = 'Duration must be between 5 and 480 minutes.';
    }

    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    addStudySession({
      subject,
      title,
      date,
      startTime,
      durationMinutes: Math.round(dur),
      notes,
    });

    showToast('Study session scheduled!', 'success');
    setModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!sessionToDelete) return;
    deleteStudySession(sessionToDelete.id);
    showToast(`Deleted "${sessionToDelete.title}".`, 'info');
    setSessionToDelete(null);
  };

  const grouped = useMemo(() => {
    const sortChrono = (a: StudySession, b: StudySession) => {
      const dateCmp = a.date.localeCompare(b.date);
      if (dateCmp !== 0) return dateCmp;
      return a.startTime.localeCompare(b.startTime);
    };

    const todays = studySessions
      .filter((s) => !s.completed && s.date === today)
      .sort(sortChrono);

    const upcoming = studySessions
      .filter((s) => !s.completed && s.date !== today)
      .sort(sortChrono);

    const completed = studySessions.filter((s) => s.completed).sort(sortChrono).reverse();

    return { todays, upcoming, completed };
  }, [studySessions, today]);

  const totalPlannedMinutesToday = useMemo(
    () =>
      studySessions
        .filter((s) => s.date === today && !s.completed)
        .reduce((acc, s) => acc + s.durationMinutes, 0),
    [studySessions, today]
  );

  const renderSessionCard = (session: StudySession) => (
    <div
      key={session.id}
      className="bg-white rounded-2xl border border-[#E6E8F0] p-5 flex flex-col justify-between gap-4 hover:border-[#635BFF]/35 transition-colors"
    >
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-3">
          <span className="text-xs font-semibold text-[#635BFF]">{session.subject}</span>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                toggleStudySessionComplete(session.id);
                showToast(
                  session.completed ? 'Session moved back to schedule.' : 'Study session completed!',
                  'success'
                );
              }}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                session.completed
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-white border-[#E6E8F0] text-[#77788A] hover:border-[#635BFF] hover:text-[#635BFF]'
              }`}
              title={session.completed ? 'Mark as incomplete' : 'Mark session completed'}
              aria-label={session.completed ? 'Mark session incomplete' : 'Mark session completed'}
            >
              <Check className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setSessionToDelete(session)}
              className="p-1.5 rounded-lg text-[#77788A] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
              title="Delete session"
              aria-label={`Delete ${session.title}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <h3
          className={`font-display text-base font-semibold leading-snug ${
            session.completed ? 'line-through text-[#77788A]' : 'text-[#202033]'
          }`}
        >
          {session.title}
        </h3>

        {session.notes && (
          <p className="text-xs sm:text-sm text-[#77788A] leading-relaxed">{session.notes}</p>
        )}
      </div>

      <div className="pt-3 border-t border-[#E6E8F0] flex flex-wrap items-center justify-between gap-2 text-xs text-[#77788A]">
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-[#635BFF]" />
          {formatReadableDate(session.date)}
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
          <Clock className="w-3.5 h-3.5 text-[#77788A]" />
          {formatTime12h(session.startTime)} · {session.durationMinutes} min
        </span>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#202033] tracking-tight">
            Study Planner
          </h1>
          <p className="mt-1 text-sm text-[#77788A]">
            Schedule dedicated study sessions by subject, start time, and duration.
            {totalPlannedMinutesToday > 0 && (
              <span className="text-[#202033] font-medium tabular-nums">
                {' '}
                · {totalPlannedMinutesToday} min remaining today
              </span>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#635BFF] hover:bg-[#5046E5] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Study Session
        </button>
      </div>

      {studySessions.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E6E8F0] p-10 sm:p-14 text-center flex flex-col items-center">
          <div className="w-16 h-16 rounded-2xl bg-[#EEEAFE] text-[#635BFF] flex items-center justify-center mb-4">
            <BookOpen className="w-7 h-7" />
          </div>
          <h2 className="font-display text-lg font-semibold text-[#202033]">
            No study sessions planned yet
          </h2>
          <p className="mt-1.5 text-sm text-[#77788A] max-w-md">
            Block out time for lectures, problem sets, or exam review to build steady weekly study
            habits.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#635BFF] hover:bg-[#5046E5] rounded-xl cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Plan First Session
            </button>
            <button
              type="button"
              onClick={loadSampleData}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#635BFF] bg-[#EEEAFE]/70 hover:bg-[#EEEAFE] rounded-xl cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Load Sample Study Plan
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Today's Study Sessions */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#202033]">
                Today&apos;s Study Sessions
              </h2>
              <span className="text-xs font-mono text-[#77788A] tabular-nums">
                {grouped.todays.length} scheduled
              </span>
            </div>
            {grouped.todays.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E6E8F0] p-6 text-sm text-[#77788A]">
                No pending study sessions scheduled for today.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {grouped.todays.map(renderSessionCard)}
              </div>
            )}
          </section>

          {/* Upcoming Sessions */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#202033]">
                Upcoming Sessions
              </h2>
              <span className="text-xs font-mono text-[#77788A] tabular-nums">
                {grouped.upcoming.length} scheduled
              </span>
            </div>
            {grouped.upcoming.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E6E8F0] p-6 text-sm text-[#77788A]">
                No upcoming study sessions scheduled beyond today.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {grouped.upcoming.map(renderSessionCard)}
              </div>
            )}
          </section>

          {/* Completed Sessions */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#202033]">
                Completed Sessions
              </h2>
              <span className="text-xs font-mono text-[#77788A] tabular-nums">
                {grouped.completed.length} finished
              </span>
            </div>
            {grouped.completed.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E6E8F0] p-6 text-sm text-[#77788A]">
                Check off a study session once you finish it to log your progress here.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {grouped.completed.map(renderSessionCard)}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Add Study Session Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#202033]/40 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="session-modal-title"
        >
          <div className="bg-white w-full max-w-lg rounded-2xl border border-[#E6E8F0] shadow-xl p-6 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E6E8F0]">
              <h2
                id="session-modal-title"
                className="font-display text-lg font-semibold text-[#202033]"
              >
                Plan Study Session
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#77788A] hover:text-[#202033] hover:bg-[#F8F9FC]"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSession} noValidate className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="session-subject"
                  className="block text-sm font-medium text-[#202033] mb-1.5"
                >
                  Subject name <span className="text-red-600">*</span>
                </label>
                <input
                  id="session-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., Organic Chemistry"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#635BFF]/30 focus:border-[#635BFF]"
                />
                {formErrors.subject && (
                  <p className="mt-1 text-xs text-red-600">{formErrors.subject}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="session-title"
                  className="block text-sm font-medium text-[#202033] mb-1.5"
                >
                  Session title <span className="text-red-600">*</span>
                </label>
                <input
                  id="session-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Chapter 6 Practice Problems"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#635BFF]/30 focus:border-[#635BFF]"
                />
                {formErrors.title && (
                  <p className="mt-1 text-xs text-red-600">{formErrors.title}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="session-date"
                    className="block text-sm font-medium text-[#202033] mb-1.5"
                  >
                    Date <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="session-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#E6E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#635BFF]/30 focus:border-[#635BFF]"
                  />
                  {formErrors.date && (
                    <p className="mt-1 text-xs text-red-600">{formErrors.date}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="session-time"
                    className="block text-sm font-medium text-[#202033] mb-1.5"
                  >
                    Start time <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="session-time"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#E6E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#635BFF]/30 focus:border-[#635BFF]"
                  />
                  {formErrors.startTime && (
                    <p className="mt-1 text-xs text-red-600">{formErrors.startTime}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="session-duration"
                    className="block text-sm font-medium text-[#202033] mb-1.5"
                  >
                    Duration (min)
                  </label>
                  <input
                    id="session-duration"
                    type="number"
                    min={5}
                    max={480}
                    step={5}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#E6E8F0] rounded-xl tabular-nums focus:outline-none focus:ring-2 focus:ring-[#635BFF]/30 focus:border-[#635BFF]"
                  />
                  {formErrors.duration && (
                    <p className="mt-1 text-xs text-red-600">{formErrors.duration}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="session-notes"
                  className="block text-sm font-medium text-[#202033] mb-1.5"
                >
                  Notes <span className="text-xs font-normal text-[#77788A]">(optional)</span>
                </label>
                <textarea
                  id="session-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Topics to cover, textbook pages, or goals for this block..."
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#635BFF]/30 focus:border-[#635BFF]"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#E6E8F0]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-[#202033] border border-[#E6E8F0] rounded-xl hover:bg-[#F8F9FC] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-medium text-white bg-[#635BFF] hover:bg-[#5046E5] rounded-xl cursor-pointer"
                >
                  Save Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(sessionToDelete)}
        title="Delete study session?"
        message={
          sessionToDelete
            ? `Are you sure you want to remove "${sessionToDelete.title}" (${sessionToDelete.subject}) from your planner?`
            : ''
        }
        confirmLabel="Delete Session"
        onConfirm={handleConfirmDelete}
        onCancel={() => setSessionToDelete(null)}
      />
    </div>
  );
}
