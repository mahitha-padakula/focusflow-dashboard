import React, { useMemo } from 'react';
import { CheckCircle2, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useData } from '../context/DataContext';
import { PomodoroMode } from '../types';
import { getLocalDateISO, POMODORO_DURATIONS } from '../utils/storage';

const MODE_LABELS: Record<PomodoroMode, { label: string; minutes: number; hint: string }> = {
  focus: {
    label: 'Focus',
    minutes: 25,
    hint: 'Deep work sprint — silence distractions and focus on one task.',
  },
  shortBreak: {
    label: 'Short Break',
    minutes: 5,
    hint: 'Step back, stretch, and rest your eyes before the next round.',
  },
  longBreak: {
    label: 'Long Break',
    minutes: 15,
    hint: 'Take a full recharge after completing several focus sessions.',
  },
};

export function FocusTimerPage() {
  const {
    timerState,
    pomodoroLogs,
    startTimer,
    pauseTimer,
    resetTimer,
    switchTimerMode,
    toggleTimerSound,
    dismissTimerBanner,
  } = useData();

  const totalSeconds = POMODORO_DURATIONS[timerState.mode];
  const progressRatio = Math.min(
    1,
    Math.max(0, (totalSeconds - timerState.remainingSeconds) / totalSeconds)
  );

  const radius = 110;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progressRatio);

  const minutes = Math.floor(timerState.remainingSeconds / 60);
  const seconds = timerState.remainingSeconds % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const today = getLocalDateISO();

  const todaysFocusStats = useMemo(() => {
    const todaysFocus = pomodoroLogs.filter(
      (log) => log.mode === 'focus' && getLocalDateISO(new Date(log.completedAt)) === today
    );
    const totalMinutes = todaysFocus.reduce((acc, item) => acc + item.durationMinutes, 0);
    return {
      count: todaysFocus.length,
      totalMinutes,
      recentLogs: pomodoroLogs.slice(0, 6),
    };
  }, [pomodoroLogs, today]);

  const isCompletedZero = timerState.remainingSeconds === 0 && !timerState.isRunning;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#202033] tracking-tight">
          Focus Timer
        </h1>
        <p className="mt-1 text-sm text-[#77788A]">
          Stay locked in with 25-minute Pomodoro sprints, timed accurately even when switching
          browser tabs.
        </p>
      </div>

      {/* Completion Notification Banner */}
      {(isCompletedZero || timerState.lastCompletedAt) && (
        <div
          role="status"
          className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-display text-sm sm:text-base font-semibold text-[#202033]">
                {timerState.mode === 'focus'
                  ? 'Focus session complete!'
                  : 'Break session complete!'}
              </p>
              <p className="text-xs sm:text-sm text-[#77788A]">
                {timerState.mode === 'focus'
                  ? 'Great work. Start a 5-minute Short Break or begin another Focus round.'
                  : 'Ready to dive back in? Switch to Focus mode whenever you are ready.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {timerState.mode === 'focus' ? (
              <button
                type="button"
                onClick={() => {
                  switchTimerMode('shortBreak');
                  startTimer();
                }}
                className="px-3.5 py-2 text-xs sm:text-sm font-medium text-white bg-[#635BFF] hover:bg-[#5046E5] rounded-xl cursor-pointer"
              >
                Start Short Break (5m)
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  switchTimerMode('focus');
                  startTimer();
                }}
                className="px-3.5 py-2 text-xs sm:text-sm font-medium text-white bg-[#635BFF] hover:bg-[#5046E5] rounded-xl cursor-pointer"
              >
                Start Focus (25m)
              </button>
            )}
            <button
              type="button"
              onClick={dismissTimerBanner}
              className="px-3.5 py-2 text-xs sm:text-sm font-medium text-[#202033] bg-white border border-[#E6E8F0] hover:bg-[#F8F9FC] rounded-xl cursor-pointer"
            >
              Reset
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Timer Card */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E6E8F0] p-6 sm:p-8 flex flex-col items-center">
          {/* Mode Switcher */}
          <div className="flex flex-wrap items-center justify-center gap-1 p-1 bg-[#F8F9FC] border border-[#E6E8F0] rounded-xl">
            {(['focus', 'shortBreak', 'longBreak'] as PomodoroMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => switchTimerMode(mode)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  timerState.mode === mode
                    ? 'bg-white text-[#635BFF] shadow-2xs'
                    : 'text-[#77788A] hover:text-[#202033]'
                }`}
              >
                {MODE_LABELS[mode].label} ({MODE_LABELS[mode].minutes}m)
              </button>
            ))}
          </div>

          <p className="mt-4 text-xs sm:text-sm text-[#77788A] text-center max-w-md">
            {MODE_LABELS[timerState.mode].hint}
          </p>

          {/* Circular SVG Progress Ring + Countdown */}
          <div className="relative w-64 h-64 sm:w-72 sm:h-72 my-8 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 260 260">
              <circle
                cx="130"
                cy="130"
                r={radius}
                fill="none"
                stroke="#EEEAFE"
                strokeWidth="12"
              />
              <circle
                cx="130"
                cy="130"
                r={radius}
                fill="none"
                stroke="#635BFF"
                strokeWidth="12"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-[stroke-dashoffset] duration-300 ease-out"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xs font-medium text-[#635BFF] mb-1">
                {MODE_LABELS[timerState.mode].label}
              </span>
              <span
                className="font-mono text-5xl sm:text-6xl font-bold text-[#202033] tracking-tight tabular-nums"
                aria-live="off"
              >
                {formattedTime}
              </span>
              <span className="mt-2 text-xs text-[#77788A]">
                {timerState.isRunning
                  ? 'Session running'
                  : isCompletedZero
                    ? 'Completed'
                    : 'Paused'}
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {timerState.isRunning ? (
              <button
                type="button"
                onClick={pauseTimer}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm sm:text-base font-medium text-white bg-[#635BFF] hover:bg-[#5046E5] rounded-xl transition-colors cursor-pointer min-w-[140px] justify-center"
              >
                <Pause className="w-4 h-4" />
                Pause
              </button>
            ) : (
              <button
                type="button"
                onClick={startTimer}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm sm:text-base font-medium text-white bg-[#635BFF] hover:bg-[#5046E5] rounded-xl transition-colors cursor-pointer min-w-[140px] justify-center"
              >
                <Play className="w-4 h-4" />
                {isCompletedZero ? 'Start Again' : 'Start'}
              </button>
            )}

            <button
              type="button"
              onClick={resetTimer}
              className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-[#202033] bg-[#F8F9FC] border border-[#E6E8F0] hover:bg-[#EEEAFE]/50 rounded-xl transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>

            <button
              type="button"
              onClick={toggleTimerSound}
              className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-[#77788A] bg-white border border-[#E6E8F0] hover:text-[#202033] rounded-xl transition-colors cursor-pointer"
              aria-label={timerState.soundEnabled ? 'Mute completion sound' : 'Enable completion sound'}
              title={timerState.soundEnabled ? 'Chime enabled' : 'Chime muted'}
            >
              {timerState.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[#635BFF]" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">
                {timerState.soundEnabled ? 'Sound On' : 'Muted'}
              </span>
            </button>
          </div>
        </div>

        {/* Today's Focus History */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-[#E6E8F0] p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#202033]">
              Today&apos;s Focus Summary
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#F8F9FC] border border-[#E6E8F0]">
                <p className="text-xs text-[#77788A]">Focus Rounds</p>
                <p className="mt-1 font-display text-2xl font-bold text-[#202033] tabular-nums">
                  {todaysFocusStats.count}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#EEEAFE]/60 border border-[#635BFF]/20">
                <p className="text-xs text-[#635BFF] font-medium">Minutes Focused</p>
                <p className="mt-1 font-display text-2xl font-bold text-[#635BFF] tabular-nums">
                  {todaysFocusStats.totalMinutes}m
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E6E8F0] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E6E8F0]">
              <h2 className="font-display text-base font-semibold text-[#202033]">
                Recent Completed Sessions
              </h2>
            </div>

            {todaysFocusStats.recentLogs.length === 0 ? (
              <div className="p-6 text-sm text-[#77788A]">
                Complete a Focus or Break session to see your logged sprints here.
              </div>
            ) : (
              <div className="divide-y divide-[#E6E8F0]">
                {todaysFocusStats.recentLogs.map((log) => (
                  <div
                    key={log.id}
                    className="px-6 py-3.5 flex items-center justify-between gap-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-[#202033]">
                        {MODE_LABELS[log.mode].label} Session
                      </p>
                      <p className="text-xs text-[#77788A]">
                        {new Date(log.completedAt).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-medium text-[#635BFF] tabular-nums">
                      +{log.durationMinutes}m
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
