import {
  PlannedExercise,
  SplitId,
  StretchRoutine,
  WorkoutTemplate,
} from '../types/fitness';

export const DEFAULT_ABS_FINISHER: PlannedExercise[] = [
  {
    uid: 'abs-1',
    exerciseId: 'superman-hollow-crunches',
    sets: 3,
    target: 25,
    restSeconds: 60,
  },
  {
    uid: 'abs-2',
    exerciseId: 'bicycle-kicks',
    sets: 3,
    target: 30,
    restSeconds: 60,
  },
  {
    uid: 'abs-3',
    exerciseId: 'hollow-body-hold',
    sets: 3,
    target: 30,
    restSeconds: 60,
  },
];

export const DEFAULT_WORKOUT_TEMPLATES: Record<SplitId, WorkoutTemplate> = {
  push: {
    id: 'push',
    name: 'Push Day',
    shortName: 'Push',
    subtitle: 'Chest, shoulders, and triceps pressing angles',
    focusAreas: 'Chest · Shoulders · Triceps',
    recommendedStretchId: 'post-workout',
    coachingTip:
      'Tap any exercise to reveal its locked sets. Once 3×12 push-ups feel crisp, tap Edit to bump reps or Swap to Resistance Band Push-ups.',
    exercises: [
      { uid: 'push-1', exerciseId: 'normal-pushups', sets: 3, target: 12, restSeconds: 90 },
      { uid: 'push-2', exerciseId: 'diamond-pushups', sets: 3, target: 8, restSeconds: 90 },
      { uid: 'push-3', exerciseId: 'pike-pushups', sets: 3, target: 8, restSeconds: 90 },
      { uid: 'push-4', exerciseId: 'incline-pushups', sets: 3, target: 10, restSeconds: 75 },
      { uid: 'push-5', exerciseId: 'decline-pushups', sets: 3, target: 10, restSeconds: 90 },
      { uid: 'push-6', exerciseId: 'chair-dips', sets: 3, target: 8, restSeconds: 90 },
    ],
  },
  pull: {
    id: 'pull',
    name: 'Pull Day',
    shortName: 'Pull',
    subtitle: 'Vertical pull-up grips, biceps, upper back, and grip',
    focusAreas: 'Lats · Upper Back · Biceps · Grip',
    recommendedStretchId: 'post-workout',
    coachingTip:
      'Take full 2-minute rests between strict pull-up sets. If grip or elbows tire early, tap Swap for Band-Assisted Pull-ups or Band Face Pulls.',
    exercises: [
      { uid: 'pull-1', exerciseId: 'normal-pullups', sets: 3, target: 5, restSeconds: 120 },
      { uid: 'pull-2', exerciseId: 'wide-pullups', sets: 3, target: 5, restSeconds: 120 },
      { uid: 'pull-3', exerciseId: 'negative-pullups', sets: 3, target: 5, restSeconds: 120 },
      { uid: 'pull-4', exerciseId: 'narrow-pullups', sets: 3, target: 5, restSeconds: 120 },
      { uid: 'pull-5', exerciseId: 'chin-ups', sets: 3, target: 5, restSeconds: 120 },
      { uid: 'pull-6', exerciseId: 'active-dead-hang', sets: 3, target: 30, restSeconds: 75 },
    ],
  },
  legs: {
    id: 'legs',
    name: 'Legs Day',
    shortName: 'Legs',
    subtitle: 'Complete lower body: quads, hamstrings, glutes, and calves',
    focusAreas: 'Quads · Hamstrings · Glutes · Calves',
    recommendedStretchId: 'post-workout',
    coachingTip:
      'Pairs quad-focused squats and sissy squats with Single-Leg Glute Bridges and Sliding Hamstring Curls for balanced knee safety.',
    exercises: [
      { uid: 'legs-1', exerciseId: 'bodyweight-squats', sets: 3, target: 12, restSeconds: 75 },
      { uid: 'legs-2', exerciseId: 'lunges', sets: 3, target: 12, restSeconds: 75 },
      { uid: 'legs-3', exerciseId: 'sissy-squats', sets: 3, target: 8, restSeconds: 90 },
      { uid: 'legs-4', exerciseId: 'single-leg-glute-bridge', sets: 3, target: 12, restSeconds: 75 },
      { uid: 'legs-5', exerciseId: 'sliding-hamstring-curls', sets: 3, target: 10, restSeconds: 90 },
      { uid: 'legs-6', exerciseId: 'single-leg-calf-raise', sets: 3, target: 12, restSeconds: 60 },
    ],
  },
  upper: {
    id: 'upper',
    name: 'Upper Body',
    shortName: 'Upper',
    subtitle: 'Distinct rear-delt, side-delt, arm isolation & unilateral day',
    focusAreas: 'Rear Delts · Side Delts · Arms · Balance',
    recommendedStretchId: 'post-workout',
    coachingTip:
      'Built to hit muscles pure Push/Pull can miss—using your pull-up bar and resistance bands for rear delts, side delts, and direct arm work.',
    exercises: [
      { uid: 'upper-1', exerciseId: 'archer-pushups', sets: 3, target: 8, restSeconds: 105 },
      { uid: 'upper-2', exerciseId: 'commando-pullups', sets: 3, target: 6, restSeconds: 105 },
      { uid: 'upper-3', exerciseId: 'banded-face-pulls', sets: 3, target: 15, restSeconds: 60, bandTension: 'Light Band' },
      { uid: 'upper-4', exerciseId: 'banded-lateral-raises', sets: 3, target: 15, restSeconds: 60, bandTension: 'Light Band' },
      { uid: 'upper-5', exerciseId: 'banded-tricep-pushdowns', sets: 3, target: 15, restSeconds: 60, bandTension: 'Medium Band' },
      { uid: 'upper-6', exerciseId: 'banded-bicep-curls', sets: 3, target: 15, restSeconds: 60, bandTension: 'Medium Band' },
    ],
  },
};

// 0 = Sun, 1 = Mon, 2 = Tue, 3 = Wed, 4 = Thu, 5 = Fri, 6 = Sat
export const DEFAULT_WEEKLY_SCHEDULE: Record<number, SplitId | 'rest'> = {
  1: 'push',
  2: 'pull',
  3: 'rest',
  4: 'legs',
  5: 'upper',
  6: 'rest',
  0: 'rest',
};

export const SPLIT_ORDER: SplitId[] = ['push', 'pull', 'legs', 'upper'];

// Exactly 3 focused non-scrolling stretch routines: Pre-Workout, Post-Workout, Joint Reset
export const STRETCH_ROUTINES: StretchRoutine[] = [
  {
    id: 'pre-warmup',
    name: 'Pre-Workout Warm-up',
    shortLabel: 'Pre-Workout',
    category: 'Warm-up',
    recommendedFor: 'all',
    description:
      'Dynamic joint prep for wrists, rotator cuffs, scapulae, spine, and hips before your first working set.',
    steps: [
      {
        id: 'wu-1',
        name: 'Wrist Circles & Tabletop Rocks',
        durationSeconds: 45,
        targetArea: 'Wrists & Forearms',
        cue: 'On hands and knees, rock gently over fingers, side to side, and circle wrists slowly.',
        safetyTip: 'Never skip wrist prep before push-ups, pike work, or dips.',
      },
      {
        id: 'wu-2',
        name: 'Band / Towel Shoulder Dislocates',
        durationSeconds: 45,
        targetArea: 'Shoulders & Chest',
        cue: 'Hold a light band or towel wide with straight arms; sweep overhead behind hips and back.',
        safetyTip: 'Widen your grip if elbows want to bend.',
      },
      {
        id: 'wu-3',
        name: 'Scapular Wall Slides',
        durationSeconds: 45,
        targetArea: 'Upper Back & Scapulae',
        cue: 'Stand back against a wall, press forearms lightly against the wall, and slide arms overhead.',
        safetyTip: 'Keep ribs from flaring off the wall.',
      },
      {
        id: 'wu-4',
        name: 'Cat-Cow Thoracic Mobility',
        durationSeconds: 45,
        targetArea: 'Spine & Core',
        cue: 'Alternate rounding upper back skyward and extending chest forward with slow breaths.',
        safetyTip: 'Move through the mid-back rather than only hinging the lower back.',
      },
      {
        id: 'wu-5',
        name: 'Leg Swings & Deep Squat Pry',
        durationSeconds: 60,
        targetArea: 'Hips, Hamstrings & Ankles',
        cue: 'Do 10 controlled leg swings per side, then hold a deep squat pushing knees gently out with elbows.',
        safetyTip: 'Keep swings controlled—do not kick violently into cold hamstrings.',
      },
    ],
  },
  {
    id: 'post-workout',
    name: 'Post-Workout Cool-down',
    shortLabel: 'Post-Workout',
    category: 'Cool-down',
    recommendedFor: 'all',
    description:
      'Full static recovery releasing chest, lats, forearms, quads, hamstrings, and calves after Push, Pull, Legs, or Upper.',
    steps: [
      {
        id: 'pw-1',
        name: 'Doorway Pec & Front Delt Stretch',
        durationSeconds: 60,
        targetArea: 'Chest & Front Delts',
        perSide: true,
        cue: 'Place forearm vertically against a doorway at 90° and lean gently forward (30s each side).',
        safetyTip: 'Feel a broad chest stretch, never a sharp shoulder joint pinch.',
      },
      {
        id: 'pw-2',
        name: 'Elevated Lat & Thoracic Opener',
        durationSeconds: 60,
        targetArea: 'Lats & Upper Back',
        cue: 'Rest hands on a chair back or wall, step back, and let chest sink gently between straight arms.',
        safetyTip: 'Soften knees slightly so your upper back lengthens comfortably.',
      },
      {
        id: 'pw-3',
        name: 'Wrist Flexor & Forearm Release',
        durationSeconds: 50,
        targetArea: 'Wrists, Forearms & Elbows',
        perSide: true,
        cue: 'Extend arm forward palm-down and gently guide fingers back, then flip palm-up (25s/side).',
        safetyTip: 'Protects elbow tendons after heavy pull-up gripping and floor pressing.',
      },
      {
        id: 'pw-4',
        name: 'Half-Kneeling Quad & Hip Flexor',
        durationSeconds: 60,
        targetArea: 'Quads & Hip Flexors',
        perSide: true,
        cue: 'Kneel with back knee cushioned, squeeze glute, and shift hips gently forward (30s/side).',
        safetyTip: 'Essential after squats and sissy squats to keep kneecaps comfortable.',
      },
      {
        id: 'pw-5',
        name: 'Seated Hamstring & Calf Fold',
        durationSeconds: 60,
        targetArea: 'Hamstrings & Calves',
        perSide: true,
        cue: 'Sit with one leg extended, pull toes toward shin, and hinge from hips with a flat back (30s/side).',
        safetyTip: 'Micro-bend knee slightly if you feel pulling right behind the knee.',
      },
    ],
  },
  {
    id: 'joint-reset',
    name: 'Joint & Mobility Reset',
    shortLabel: 'Joint Reset',
    category: 'Mobility',
    recommendedFor: 'all',
    description:
      'Rest-day recovery flow to keep hips, spine, ankles, and shoulders supple between hard calisthenics days.',
    steps: [
      {
        id: 'jr-1',
        name: 'World’s Greatest Stretch',
        durationSeconds: 70,
        targetArea: 'Hips, Spine & Hamstrings',
        perSide: true,
        cue: 'Step into a deep lunge, drop inside elbow toward ankle, then rotate that arm skyward (35s/side).',
        safetyTip: 'Exhale calmly as your chest opens.',
      },
      {
        id: 'jr-2',
        name: 'Deep Squat Hold',
        durationSeconds: 60,
        targetArea: 'Ankles, Knees & Hips',
        cue: 'Sink into a relaxed deep squat (hold a doorframe if heels lift) and shift gently side to side.',
        safetyTip: 'Builds natural lower-body joint durability.',
      },
      {
        id: 'jr-3',
        name: 'Thread the Needle Thoracic Twist',
        durationSeconds: 60,
        targetArea: 'Upper Back & Rear Delts',
        perSide: true,
        cue: 'From tabletop, slide one arm beneath chest until shoulder rests on floor (30s/side).',
        safetyTip: 'Breathe gently into the twist without straining your neck.',
      },
      {
        id: 'jr-4',
        name: 'Supine Spinal Twist',
        durationSeconds: 60,
        targetArea: 'Lower Back & Obliques',
        perSide: true,
        cue: 'Lie on your back and let one knee drape across your body while keeping opposite shoulder down (30s/side).',
        safetyTip: 'Let gravity do the work—zero yanking.',
      },
      {
        id: 'jr-5',
        name: 'Floor Cobra Ab Lengthener',
        durationSeconds: 45,
        targetArea: 'Abs & Hip Flexors',
        cue: 'Prop onto forearms or palms face-down and lengthen your abs after core sessions.',
        safetyTip: 'Keep shoulders dropped away from ears.',
      },
    ],
  },
];
