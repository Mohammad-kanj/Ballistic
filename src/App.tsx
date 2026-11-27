import { Smartphone, WifiOff } from 'lucide-react';
import { useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { DynamicBoxBackground } from './components/DynamicBoxBackground';
import { Header } from './components/Header';
import { LibraryView } from './components/LibraryView';
import { ProgressView } from './components/ProgressView';
import { SettingsView } from './components/SettingsView';
import { StretchView } from './components/StretchView';
import { WorkoutView } from './components/WorkoutView';
import { useFitnessStore } from './hooks/useFitnessStore';
import { useOnlineStatus } from './hooks/usePWAInstall';
import { NavTab, SplitId } from './types/fitness';

function getDefaultSplitForToday(schedule: Record<number, SplitId | 'rest'>): SplitId {
  const dayOfWeek = new Date().getDay();
  const scheduled = schedule[dayOfWeek];
  if (scheduled && scheduled !== 'rest') {
    return scheduled;
  }
  return 'push';
}

export default function App() {
  const {
    data,
    user,
    authLoading,
    authError,
    signIn,
    signOut,
    setTheme,
    toggleIncludeAbs,
    markWarmupDone,
    toggleSetCompletion,
    editPlannedExercise,
    swapExercise,
    removeExerciseFromSplit,
    finishWorkout,
    updateProfile,
    logWeight,
    deleteWeightEntry,
    logStretchComplete,
    resetTemplatesToDefault,
  } = useFitnessStore();

  const isOnline = useOnlineStatus();
  const [activeTab, setActiveTab] = useState<NavTab>('today');
  const [selectedSplit, setSelectedSplit] = useState<SplitId>(
    () => data.activeSession?.splitId ?? getDefaultSplitForToday(data.weeklySchedule)
  );
  const [stretchRoutineId, setStretchRoutineId] = useState<string | null>(null);

  const handleLaunchStretch = (routineId: string) => {
    setStretchRoutineId(routineId);
    setActiveTab('stretch');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartSplit = (splitId: SplitId) => {
    setSelectedSplit(splitId);
    setActiveTab('today');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-dvh text-[var(--text-primary)] flex justify-center relative overflow-x-hidden">
      {/* Dynamic Black-Box & Traveling Light-String Background */}
      <DynamicBoxBackground />

      {/* Vertical Portrait-Only Guard for Rotated Mobile Devices (No Rotate Toggle) */}
      <div className="hidden max-h-[480px]:landscape:flex fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex-col items-center justify-center p-6 text-center">
        <Smartphone className="w-10 h-10 text-[var(--accent)] mb-3" />
        <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
          Portrait Mode Only
        </h2>
        <p className="text-xs text-[var(--text-secondary)] mt-1 max-w-xs">
          Hold your phone vertically to use Ballistic.
        </p>
      </div>

      {/* Strict Mobile Vertical App Frame */}
      <div className="w-full max-w-[430px] min-h-dvh flex flex-col sm:border-x sm:border-[var(--border)] bg-transparent relative z-10">
        <Header
          onGoHome={() => {
            setActiveTab('today');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />

        {!isOnline && (
          <div className="px-4 py-2 bg-[var(--surface-solid)] border-b border-[var(--border)] text-[11px] font-medium text-[var(--accent)] flex items-center gap-2">
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span>Offline Mode — Workouts save locally on your device.</span>
          </div>
        )}

        <main className="flex-1 px-4 pt-4 pb-24">
          {activeTab === 'today' && (
            <WorkoutView
              selectedSplit={selectedSplit}
              onSelectSplit={setSelectedSplit}
              templates={data.templates}
              absFinisher={data.absFinisher}
              activeSession={data.activeSession}
              history={data.history}
              onToggleIncludeAbs={toggleIncludeAbs}
              onMarkWarmupDone={markWarmupDone}
              onToggleSet={toggleSetCompletion}
              onEditExercise={editPlannedExercise}
              onSwapExercise={swapExercise}
              onRemoveExercise={removeExerciseFromSplit}
              onFinishWorkout={finishWorkout}
              onLaunchStretch={handleLaunchStretch}
            />
          )}

          {activeTab === 'stretch' && (
            <StretchView
              initialRoutineId={stretchRoutineId}
              stretchCompletedDates={data.stretchCompletedDates}
              activeSplitId={selectedSplit}
              onRoutineCompleted={logStretchComplete}
            />
          )}

          {activeTab === 'library' && <LibraryView />}

          {activeTab === 'progress' && (
            <ProgressView
              history={data.history}
              templates={data.templates}
              stretchCompletedDates={data.stretchCompletedDates}
              onStartSplit={handleStartSplit}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              theme={data.theme}
              profile={data.profile}
              weightHistory={data.weightHistory}
              user={user}
              authLoading={authLoading}
              authError={authError}
              onSignIn={signIn}
              onSignOut={signOut}
              onSelectTheme={setTheme}
              onUpdateProfile={updateProfile}
              onLogWeight={logWeight}
              onDeleteWeightEntry={deleteWeightEntry}
              onResetTemplates={resetTemplatesToDefault}
            />
          )}
        </main>

        <BottomNav
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setActiveTab(tab);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      </div>
    </div>
  );
}
