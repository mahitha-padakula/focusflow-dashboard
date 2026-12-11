import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock,
  ListChecks,
  Plus,
  Sparkles,
  Timer,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import {
  formatReadableDate,
  formatTime12h,
  getLast7Days,
  getLocalDateISO,
} from '../utils/storage';

const MOTIVATIONAL_QUOTES = [
  'Small, consistent study blocks beat marathon cramming every time.',
  'Clarity comes from choosing the next concrete task and starting a 25-minute sprint.',
  'Protect your focus hours like appointments with your future self.',
  'Progress is built one completed assignment and one calm evening at a time.',
  'Focus on direction over speed—steady daily habits compound across the semester.',
];

export function DashboardOverview() {
  const { tasks, studySessions, pomodoroLogs, toggleTaskComplete, loadSampleData } = useData();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const today = getLocalDateISO();
  const quoteIndex = new Date().getDate() % MOTIVATIONAL_QUOTES.length;
  const quote = MOTIVATIONAL_QUOTES[quoteIndex];

  // Dynamic statistics calculated strictly from stored tasks
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const pending = total - completed;

    const todaysTasks = tasks.filter((t) => t.dueDate === today);
    const dailyTotal = todaysTasks.length > 0 ? todaysTasks.length : total;
    const dailyDone =
      todaysTasks.length > 0 ? todaysTasks.filter((t) => t.completed).length : completed;
    const dailyRate = dailyTotal > 0 ? Math.round((dailyDone / dailyTotal) * 100) : 0;

    return {
      total,
      completed,
      pending,
      dailyRate,
      usingTodaysScope: todaysTasks.length > 0,
      dailyDone,
      dailyTotal,
    };
  }, [tasks, today]);

  // Weekly 7-day productivity data from actual completed tasks, study sessions, and pomodoros
  const weeklyActivity = useMemo(() => {
    const days = getLast7Days();
    return days.map((d) => {
      const tasksCompleted = tasks.filter(
        (t) => t.completed && t.completedAt && getLocalDateISO(new Date(t.completedAt)) === d.date
      ).length;
      const sessionsCompleted = studySessions.filter(
        (s) => s.completed && s.date === d.date
      ).length;
      const focusSessions = pomodoroLogs.filter(
        (p) => p.mode === 'focus' && getLocalDateISO(new Date(p.completedAt)) === d.date
      ).length;
      const totalScore = tasksCompleted + sessionsCompleted + focusSessions;
      return {
        ...d,
        tasksCompleted,
        sessionsCompleted,
        focusSessions,
        totalScore,
      };
    });
  }, [tasks, studySessions, pomodoroLogs]);

  const maxWeeklyScore = Math.max(1, ...weeklyActivity.map((d) => d.totalScore));

  const recentTasks = useMemo(() => tasks.slice(0, 5), [tasks]);
  const todaysStudySessions = useMemo(
    () =>
      studySessions
        .filter((s) => s.date === today)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [studySessions, today]
  );

  const handleQuickToggleTask = (id: string, currentlyCompleted: boolean) => {
    toggleTaskComplete(id);
    showToast(
      currentlyCompleted ? 'Task marked as pending.' : 'Task marked as completed!',
      'success'
    );
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Welcome Banner + Quick Actions */}
      <section className="bg-white rounded-2xl border border-[#E6E8F0] p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#202033] tracking-tight">
            Ready to make today count?
          </h1>
          <p className="text-sm sm:text-base text-[#77788A] leading-relaxed">
            &ldquo;{quote}&rdquo;
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/dashboard/tasks?new=1')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#635BFF] hover:bg-[#5046E5] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add New Task
          </button>
          <button
            type="button"
            onClick={() => navigate('/dashboard/planner?new=1')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#202033] bg-[#F8F9FC] border border-[#E6E8F0] hover:bg-[#EEEAFE]/60 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <CalendarPlus className="w-4 h-4 text-[#635BFF]" />
            Plan Study Session
          </button>
          <button
            type="button"
            onClick={() => navigate('/dashboard/timer')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#635BFF] bg-[#EEEAFE]/70 hover:bg-[#EEEAFE] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Timer className="w-4 h-4" />
            Start Focus Timer
          </button>
        </div>
      </section>

      {/* First-Time Empty Workspace Prompt */}
      {tasks.length === 0 && studySessions.length === 0 && (
        <section className="bg-[#EEEAFE]/60 border border-[#635BFF]/20 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-display text-base font-semibold text-[#202033]">
              Your workspace is ready for your semester plan
            </p>
            <p className="text-sm text-[#77788A]">
              Add your own assignments and study blocks, or load a sample college schedule to
              explore all charts right away.
            </p>
          </div>
          <button
            type="button"
            onClick={loadSampleData}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#635BFF] bg-white border border-[#635BFF]/30 hover:bg-[#EEEAFE] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Load Sample Study Plan
          </button>
        </section>
      )}

      {/* Four Statistics Cards */}
      <section aria-label="Task statistics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#E6E8F0] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#77788A]">Total Tasks</span>
            <ListChecks className="w-4 h-4 text-[#635BFF]" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-[#202033] tabular-nums">
            {stats.total}
          </p>
          <p className="mt-1 text-xs text-[#77788A]">All recorded tasks</p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E6E8F0] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#77788A]">Completed Tasks</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-[#202033] tabular-nums">
            {stats.completed}
          </p>
          <p className="mt-1 text-xs text-emerald-700">Finished and checked off</p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E6E8F0] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#77788A]">Pending Tasks</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-[#202033] tabular-nums">
            {stats.pending}
          </p>
          <p className="mt-1 text-xs text-amber-700">Waiting for your focus</p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E6E8F0] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#77788A]">Daily Completion Rate</span>
            <span className="text-xs font-mono font-medium text-[#635BFF] tabular-nums">
              {stats.dailyDone}/{stats.dailyTotal}
            </span>
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-[#202033] tabular-nums">
            {stats.dailyRate}%
          </p>
          <p className="mt-1 text-xs text-[#77788A]">
            {stats.usingTodaysScope ? "Based on today's due tasks" : 'Overall task completion'}
          </p>
        </div>
      </section>

      {/* Productivity Overview & Weekly Chart */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Daily Task Progress & Summary */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E6E8F0] p-6 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#202033]">
                Daily Completion
              </h2>
              <Link
                to="/dashboard/progress"
                className="text-xs font-medium text-[#635BFF] hover:text-[#5046E5] inline-flex items-center gap-1"
              >
                Full analytics
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <p className="mt-1 text-sm text-[#77788A]">
              Live snapshot of your task progress and completed focus blocks.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-[#202033]">
                {stats.usingTodaysScope ? "Today's Tasks" : 'Overall Progress'}
              </span>
              <span className="font-mono text-lg font-semibold text-[#635BFF] tabular-nums">
                {stats.dailyRate}%
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-[#EEEAFE] overflow-hidden">
              <div
                className="h-full bg-[#635BFF] rounded-full transition-all duration-300"
                style={{ width: `${stats.dailyRate}%` }}
              />
            </div>
            <p className="text-xs text-[#77788A] tabular-nums">
              {stats.dailyDone} of {stats.dailyTotal} tasks completed
            </p>
          </div>

          <div className="pt-4 border-t border-[#E6E8F0] grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-[#77788A]">Study Sessions Today</p>
              <p className="mt-1 font-display text-xl font-bold text-[#202033] tabular-nums">
                {todaysStudySessions.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#77788A]">Focus Rounds Logged</p>
              <p className="mt-1 font-display text-xl font-bold text-[#202033] tabular-nums">
                {pomodoroLogs.filter((l) => l.mode === 'focus').length}
              </p>
            </div>
          </div>
        </div>

        {/* Weekly Productivity Bar Chart */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E6E8F0] p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#202033]">
                Weekly Productivity
              </h2>
              <p className="text-sm text-[#77788A]">
                Completed tasks, study blocks, and focus rounds over the last 7 days.
              </p>
            </div>
            <span className="text-xs text-[#77788A] tabular-nums">
              {weeklyActivity.reduce((acc, d) => acc + d.totalScore, 0)} total actions
            </span>
          </div>

          <div className="mt-6 h-48 flex items-end justify-between gap-2 sm:gap-4 pt-4">
            {weeklyActivity.map((day) => {
              const heightPct =
                day.totalScore === 0
                  ? 6
                  : Math.max(14, Math.round((day.totalScore / maxWeeklyScore) * 100));
              const isToday = day.date === today;

              return (
                <div
                  key={day.date}
                  className="flex-1 h-full flex flex-col items-center justify-end gap-2 group"
                  title={`${day.fullLabel}: ${day.tasksCompleted} tasks, ${day.sessionsCompleted} study sessions, ${day.focusSessions} focus rounds`}
                >
                  <span className="text-xs font-mono text-[#77788A] tabular-nums">
                    {day.totalScore}
                  </span>
                  <div className="w-full max-w-[40px] flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t-lg transition-all duration-300 ${
                        day.totalScore === 0
                          ? 'bg-[#F1F2F7]'
                          : isToday
                            ? 'bg-[#635BFF]'
                            : 'bg-[#635BFF]/45 group-hover:bg-[#635BFF]/75'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span
                    className={`text-xs font-medium ${
                      isToday ? 'text-[#635BFF]' : 'text-[#77788A]'
                    }`}
                  >
                    {day.shortDay}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recent Tasks & Today's Study Schedule */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Tasks */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E6E8F0] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E6E8F0] flex items-center justify-between gap-4">
            <h2 className="font-display text-lg font-semibold text-[#202033]">Recent Tasks</h2>
            <Link
              to="/dashboard/tasks"
              className="text-xs font-medium text-[#635BFF] hover:text-[#5046E5] inline-flex items-center gap-1"
            >
              Manage all
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentTasks.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <p className="text-sm font-medium text-[#202033]">No tasks added yet</p>
              <p className="text-xs text-[#77788A]">
                Create your first assignment or reading task to start tracking progress.
              </p>
              <button
                type="button"
                onClick={() => navigate('/dashboard/tasks?new=1')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#635BFF] hover:bg-[#5046E5] rounded-xl cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add First Task
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E6E8F0]">
              {recentTasks.map((task) => {
                const priorityTextColor =
                  task.priority === 'High'
                    ? 'text-red-600'
                    : task.priority === 'Medium'
                      ? 'text-amber-700'
                      : 'text-[#77788A]';

                return (
                  <div
                    key={task.id}
                    className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-[#F8F9FC]/70 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => handleQuickToggleTask(task.id, task.completed)}
                      className="flex items-center gap-3.5 min-w-0 text-left cursor-pointer flex-1"
                    >
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          task.completed
                            ? 'bg-[#635BFF] border-[#635BFF] text-white'
                            : 'border-[#CBD0E0] bg-white hover:border-[#635BFF]'
                        }`}
                      >
                        {task.completed && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium truncate ${
                            task.completed ? 'line-through text-[#77788A]' : 'text-[#202033]'
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="text-xs text-[#77788A] mt-0.5">
                          <span className={priorityTextColor}>{task.priority} priority</span>
                          <span aria-hidden="true"> · </span>
                          <span>{formatReadableDate(task.dueDate)}</span>
                        </p>
                      </div>
                    </button>

                    <span
                      className={`text-xs font-medium shrink-0 ${
                        task.completed ? 'text-emerald-700' : 'text-[#77788A]'
                      }`}
                    >
                      {task.completed ? 'Completed' : 'Pending'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Today's Study Schedule */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E6E8F0] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E6E8F0] flex items-center justify-between gap-4">
            <h2 className="font-display text-lg font-semibold text-[#202033]">
              Today&apos;s Study Plan
            </h2>
            <Link
              to="/dashboard/planner"
              className="text-xs font-medium text-[#635BFF] hover:text-[#5046E5] inline-flex items-center gap-1"
            >
              Open planner
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {todaysStudySessions.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <p className="text-sm font-medium text-[#202033]">No study sessions today</p>
              <p className="text-xs text-[#77788A]">
                Reserve a focused study block for one of your subjects.
              </p>
              <button
                type="button"
                onClick={() => navigate('/dashboard/planner?new=1')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#635BFF] bg-[#EEEAFE]/70 hover:bg-[#EEEAFE] rounded-xl cursor-pointer"
              >
                <CalendarPlus className="w-3.5 h-3.5" />
                Plan a Session
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E6E8F0]">
              {todaysStudySessions.map((session) => (
                <div key={session.id} className="px-6 py-4 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#635BFF]">{session.subject}</span>
                    <span className="text-xs font-mono text-[#77788A] tabular-nums">
                      {formatTime12h(session.startTime)} · {session.durationMinutes}m
                    </span>
                  </div>
                  <p
                    className={`text-sm font-medium ${
                      session.completed ? 'line-through text-[#77788A]' : 'text-[#202033]'
                    }`}
                  >
                    {session.title}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
