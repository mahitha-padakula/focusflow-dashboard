import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock,
  Sparkles,
  Timer,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { getLast7Days, getLocalDateISO } from '../utils/storage';

export function ProgressPage() {
  const { tasks, studySessions, pomodoroLogs, loadSampleData } = useData();
  const today = getLocalDateISO();

  const metrics = useMemo(() => {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.completed).length;
    const pendingTasks = totalTasks - completedTasks;
    const completionPct =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const completedToday = tasks.filter(
      (t) => t.completed && t.completedAt && getLocalDateISO(new Date(t.completedAt)) === today
    ).length;

    const studyMinutesTotal = studySessions
      .filter((s) => s.completed)
      .reduce((acc, s) => acc + s.durationMinutes, 0);

    const focusMinutesTotal = pomodoroLogs
      .filter((l) => l.mode === 'focus')
      .reduce((acc, l) => acc + l.durationMinutes, 0);

    const byPriority = (['High', 'Medium', 'Low'] as const).map((p) => {
      const list = tasks.filter((t) => t.priority === p);
      const done = list.filter((t) => t.completed).length;
      return {
        priority: p,
        total: list.length,
        done,
        pct: list.length > 0 ? Math.round((done / list.length) * 100) : 0,
      };
    });

    return {
      totalTasks,
      completedTasks,
      pendingTasks,
      completionPct,
      completedToday,
      studyMinutesTotal,
      focusMinutesTotal,
      byPriority,
    };
  }, [tasks, studySessions, pomodoroLogs, today]);

  const weeklyRows = useMemo(() => {
    const days = getLast7Days();
    return days.map((d) => {
      const tasksDone = tasks.filter(
        (t) => t.completed && t.completedAt && getLocalDateISO(new Date(t.completedAt)) === d.date
      ).length;
      const sessionsDone = studySessions.filter(
        (s) => s.completed && s.date === d.date
      ).length;
      const focusDone = pomodoroLogs.filter(
        (p) => p.mode === 'focus' && getLocalDateISO(new Date(p.completedAt)) === d.date
      ).length;

      return {
        ...d,
        tasksDone,
        sessionsDone,
        focusDone,
        total: tasksDone + sessionsDone + focusDone,
      };
    });
  }, [tasks, studySessions, pomodoroLogs]);

  const maxDailyTotal = Math.max(1, ...weeklyRows.map((r) => r.total));

  const motivationalMessage = useMemo(() => {
    if (metrics.totalTasks === 0 && metrics.focusMinutesTotal === 0) {
      return {
        headline: 'Ready to track your first milestone',
        detail:
          'Add your first assignment or run a 25-minute Pomodoro sprint to start building your productivity trend.',
      };
    }
    if (metrics.completionPct >= 85) {
      return {
        headline: 'Outstanding consistency across your workload',
        detail: `You have completed ${metrics.completionPct}% of your tasks and logged ${metrics.focusMinutesTotal} minutes of deep focus.`,
      };
    }
    if (metrics.completionPct >= 50) {
      return {
        headline: 'Strong momentum—more than halfway there',
        detail: `${metrics.completedTasks} tasks finished with ${metrics.pendingTasks} remaining. Keep stacking steady study blocks.`,
      };
    }
    return {
      headline: 'Every completed task builds momentum',
      detail: `You have ${metrics.pendingTasks} pending tasks. Pick one high-priority item and pair it with a 25-minute focus round.`,
    };
  }, [metrics]);

  // SVG Donut math
  const donutRadius = 58;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const donutOffset = donutCircumference * (1 - metrics.completionPct / 100);

  const hasAnyData =
    tasks.length > 0 || studySessions.length > 0 || pomodoroLogs.length > 0;

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#202033] tracking-tight">
            Productivity &amp; Progress
          </h1>
          <p className="mt-1 text-sm text-[#77788A]">
            Real-time analytics calculated directly from your tasks, study sessions, and focus
            rounds.
          </p>
        </div>

        {!hasAnyData && (
          <button
            type="button"
            onClick={loadSampleData}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#635BFF] bg-[#EEEAFE]/70 hover:bg-[#EEEAFE] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            Load Sample Study Plan
          </button>
        )}
      </div>

      {/* Motivational Progress Banner */}
      <section className="bg-white rounded-2xl border border-[#E6E8F0] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#EEEAFE] text-[#635BFF] flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-[#202033]">
              {motivationalMessage.headline}
            </h2>
            <p className="mt-1 text-sm text-[#77788A] leading-relaxed">
              {motivationalMessage.detail}
            </p>
          </div>
        </div>
        <Link
          to="/dashboard/timer"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#635BFF] hover:bg-[#5046E5] rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          <Timer className="w-4 h-4" />
          Start Focus Sprint
        </Link>
      </section>

      {/* Key Metrics Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#E6E8F0] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#77788A]">Tasks Completed</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-[#202033] tabular-nums">
            {metrics.completedTasks}
          </p>
          <p className="mt-1 text-xs text-[#77788A] tabular-nums">
            {metrics.completedToday} completed today
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E6E8F0] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#77788A]">Pending Tasks</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-[#202033] tabular-nums">
            {metrics.pendingTasks}
          </p>
          <p className="mt-1 text-xs text-[#77788A]">Remaining on your list</p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E6E8F0] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#77788A]">Completion Rate</span>
            <BarChart3 className="w-4 h-4 text-[#635BFF]" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-[#202033] tabular-nums">
            {metrics.completionPct}%
          </p>
          <p className="mt-1 text-xs text-[#77788A] tabular-nums">
            {metrics.completedTasks} of {metrics.totalTasks} total tasks
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E6E8F0] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#77788A]">Focus &amp; Study Time</span>
            <BookOpen className="w-4 h-4 text-[#635BFF]" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-[#202033] tabular-nums">
            {metrics.studyMinutesTotal + metrics.focusMinutesTotal}m
          </p>
          <p className="mt-1 text-xs text-[#77788A] tabular-nums">
            {metrics.studyMinutesTotal}m study · {metrics.focusMinutesTotal}m timer
          </p>
        </div>
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly Bar Chart */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E6E8F0] p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#202033]">
                Weekly Activity
              </h2>
              <p className="text-sm text-[#77788A]">
                Completed tasks, study blocks, and Pomodoro focus rounds per day.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-[#77788A]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#635BFF]" />
                Tasks
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" />
                Study / Focus
              </span>
            </div>
          </div>

          <div className="mt-8 h-56 flex items-end justify-between gap-2 sm:gap-4">
            {weeklyRows.map((row) => {
              const studyAndFocus = row.sessionsDone + row.focusDone;
              const totalHeightPct =
                row.total === 0
                  ? 4
                  : Math.max(14, Math.round((row.total / maxDailyTotal) * 100));
              const taskSharePct =
                row.total > 0 ? Math.round((row.tasksDone / row.total) * 100) : 0;
              const studySharePct = row.total > 0 ? 100 - taskSharePct : 0;

              return (
                <div
                  key={row.date}
                  className="flex-1 h-full flex flex-col items-center justify-end gap-2 group"
                  title={`${row.fullLabel}: ${row.tasksDone} tasks, ${row.sessionsDone} study sessions, ${row.focusDone} focus rounds`}
                >
                  <span className="text-xs font-mono text-[#77788A] tabular-nums">
                    {row.total}
                  </span>
                  <div className="w-full max-w-[44px] flex-1 flex items-end">
                    <div
                      className="w-full rounded-t-lg overflow-hidden flex flex-col justify-end transition-all duration-300 bg-[#F1F2F7]"
                      style={{ height: `${totalHeightPct}%` }}
                    >
                      {row.total > 0 && (
                        <>
                          {studyAndFocus > 0 && (
                            <div
                              className="w-full bg-emerald-500"
                              style={{ height: `${studySharePct}%` }}
                            />
                          )}
                          {row.tasksDone > 0 && (
                            <div
                              className="w-full bg-[#635BFF]"
                              style={{ height: `${taskSharePct}%` }}
                            />
                          )}
                        </>
                      )}
                    </div>
                  </div>
                  <span
                    className={`text-xs font-medium ${
                      row.date === today ? 'text-[#635BFF]' : 'text-[#77788A]'
                    }`}
                  >
                    {row.shortDay}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Task Completion Visualization */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E6E8F0] p-6 space-y-6">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#202033]">
              Task Completion Breakdown
            </h2>
            <p className="text-sm text-[#77788A]">
              Overall completion and progress by priority level.
            </p>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 140 140">
                <circle
                  cx="70"
                  cy="70"
                  r={donutRadius}
                  fill="none"
                  stroke="#EEEAFE"
                  strokeWidth="14"
                />
                <circle
                  cx="70"
                  cy="70"
                  r={donutRadius}
                  fill="none"
                  stroke="#635BFF"
                  strokeWidth="14"
                  strokeDasharray={donutCircumference}
                  strokeDashoffset={donutOffset}
                  strokeLinecap="round"
                  className="transition-[stroke-dashoffset] duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-2xl font-bold text-[#202033] tabular-nums">
                  {metrics.completionPct}%
                </span>
                <span className="text-[11px] text-[#77788A]">Complete</span>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div>
                <p className="text-xs text-[#77788A]">Completed</p>
                <p className="font-display font-semibold text-[#202033] tabular-nums">
                  {metrics.completedTasks} tasks
                </p>
              </div>
              <div>
                <p className="text-xs text-[#77788A]">Remaining</p>
                <p className="font-display font-semibold text-[#202033] tabular-nums">
                  {metrics.pendingTasks} tasks
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E6E8F0] space-y-3">
            {metrics.byPriority.map((item) => (
              <div key={item.priority} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#202033]">{item.priority} Priority</span>
                  <span className="font-mono text-[#77788A] tabular-nums">
                    {item.done}/{item.total} ({item.pct}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#F1F2F7] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      item.priority === 'High'
                        ? 'bg-red-500'
                        : item.priority === 'Medium'
                          ? 'bg-amber-500'
                          : 'bg-[#635BFF]'
                    }`}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
