import { WifiOff } from 'lucide-react';
import { useState } from 'react';
import { BottomNav } from './components/BottomNav';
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
    setTheme,
    cycleTheme,
    toggleSound,
    toggleIncludeAbs,
    markWarmupDone,
    toggleSetCompletion,
    editPlannedExercise,
    swapExercise,
    addExerciseToSplit,
    createCustomExercise,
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
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text-primary)] flex justify-center">
      {/* Strict Mobile-Only App Frame */}
      <div className="w-full max-w-[430px] min-h-dvh flex flex-col sm:border-x sm:border-[var(--border)] bg-[var(--bg)] relative">
        <Header
          theme={data.theme}
          soundEnabled={data.soundEnabled}
          onCycleTheme={cycleTheme}
          onToggleSound={toggleSound}
          onGoHome={() => {
            setActiveTab('today');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />

        {!isOnline && (
          <div className="px-4 py-2 bg-[var(--surface-elevated)] border-b border-[var(--border)] text-[11px] font-medium text-[var(--accent)] flex items-center gap-2">
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span>Offline Mode — All workouts save locally on your device.</span>
          </div>
        )}

        <main className="flex-1 px-4 pt-4 pb-24">
          {activeTab === 'today' && (
            <WorkoutView
              selectedSplit={selectedSplit}
              onSelectSplit={setSelectedSplit}
              templates={data.templates}
              absFinisher={data.absFinisher}
              customExercises={data.customExercises}
              activeSession={data.activeSession}
              history={data.history}
              soundEnabled={data.soundEnabled}
              onToggleIncludeAbs={toggleIncludeAbs}
              onMarkWarmupDone={markWarmupDone}
              onToggleSet={toggleSetCompletion}
              onEditExercise={editPlannedExercise}
              onSwapExercise={swapExercise}
              onRemoveExercise={removeExerciseFromSplit}
              onFinishWorkout={finishWorkout}
              onLaunchStretch={handleLaunchStretch}
              onGoToLibrary={() => {
                setActiveTab('library');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {activeTab === 'stretch' && (
            <StretchView
              initialRoutineId={stretchRoutineId}
              soundEnabled={data.soundEnabled}
              stretchCompletedDates={data.stretchCompletedDates}
              activeSplitId={selectedSplit}
              onRoutineCompleted={logStretchComplete}
            />
          )}

          {activeTab === 'library' && (
            <LibraryView
              customExercises={data.customExercises}
              onAddExerciseToSplit={addExerciseToSplit}
              onCreateCustomExercise={createCustomExercise}
            />
          )}

          {activeTab === 'progress' && (
            <ProgressView
              history={data.history}
              templates={data.templates}
              customExercises={data.customExercises}
              stretchCompletedDates={data.stretchCompletedDates}
              onStartSplit={handleStartSplit}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              theme={data.theme}
              profile={data.profile}
              weightHistory={data.weightHistory}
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
