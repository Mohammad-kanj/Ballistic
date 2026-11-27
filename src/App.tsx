import { useState } from 'react';
import { BodyView } from './components/BodyView';
import { BottomNav } from './components/BottomNav';
import { Header } from './components/Header';
import { LibraryView } from './components/LibraryView';
import { ProgressView } from './components/ProgressView';
import { StretchView } from './components/StretchView';
import { WorkoutView } from './components/WorkoutView';
import { useFitnessStore } from './hooks/useFitnessStore';
import { NavTab, SplitId } from './types/fitness';
import { getTodayISO } from './utils/format';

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
    toggleTheme,
    toggleSound,
    toggleIncludeAbs,
    markWarmupDone,
    toggleSetCompletion,
    editPlannedExercise,
    swapExercise,
    addExerciseToSplit,
    removeExerciseFromSplit,
    finishWorkout,
    addWater,
    updateProfile,
    logWeight,
    deleteWeightEntry,
    logStretchComplete,
    resetTemplatesToDefault,
  } = useFitnessStore();

  const [activeTab, setActiveTab] = useState<NavTab>('today');
  const [selectedSplit, setSelectedSplit] = useState<SplitId>(
    () => data.activeSession?.splitId ?? getDefaultSplitForToday(data.weeklySchedule)
  );
  const [stretchRoutineId, setStretchRoutineId] = useState<string | null>(null);

  const todayISO = getTodayISO();
  const todayWaterMl = data.waterByDate[todayISO] ?? 0;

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

  const handleHeaderPrimaryAction = () => {
    if (activeTab !== 'today') {
      setActiveTab('today');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      handleLaunchStretch('pre-warmup');
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F7F9] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <Header
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        theme={data.theme}
        onToggleTheme={toggleTheme}
        onStartPrimaryAction={handleHeaderPrimaryAction}
        primaryActionLabel={activeTab === 'today' ? 'Joint Warm-up' : 'Today’s Workout'}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7 pb-24 lg:pb-12">
        {activeTab === 'today' && (
          <WorkoutView
            selectedSplit={selectedSplit}
            onSelectSplit={setSelectedSplit}
            templates={data.templates}
            absFinisher={data.absFinisher}
            activeSession={data.activeSession}
            history={data.history}
            todayWaterMl={todayWaterMl}
            dailyWaterGoalMl={data.profile.dailyWaterGoalMl}
            unitSystem={data.profile.unitSystem}
            soundEnabled={data.soundEnabled}
            onToggleIncludeAbs={toggleIncludeAbs}
            onMarkWarmupDone={markWarmupDone}
            onToggleSet={toggleSetCompletion}
            onEditExercise={editPlannedExercise}
            onSwapExercise={swapExercise}
            onRemoveExercise={removeExerciseFromSplit}
            onFinishWorkout={finishWorkout}
            onAddWater={addWater}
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
            onToggleSound={toggleSound}
            stretchCompletedDates={data.stretchCompletedDates}
            activeSplitId={selectedSplit}
            onRoutineCompleted={logStretchComplete}
          />
        )}

        {activeTab === 'library' && (
          <LibraryView onAddExerciseToSplit={addExerciseToSplit} />
        )}

        {activeTab === 'progress' && (
          <ProgressView
            history={data.history}
            templates={data.templates}
            stretchCompletedDates={data.stretchCompletedDates}
            onStartSplit={handleStartSplit}
          />
        )}

        {activeTab === 'body' && (
          <BodyView
            profile={data.profile}
            weightHistory={data.weightHistory}
            waterByDate={data.waterByDate}
            theme={data.theme}
            onToggleTheme={toggleTheme}
            onAddWater={addWater}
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
  );
}
