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
    target: 40,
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
    estimatedMinutes: 35,
    recommendedStretchId: 'push-cooldown',
    coachingTip:
      'Once 3×12 Normal Push-ups feel crisp, wrap a light resistance band across your upper back or bump reps to 3×14 via Edit.',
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
    estimatedMinutes: 38,
    recommendedStretchId: 'pull-cooldown',
    coachingTip:
      'Take full 2-minute rests between pull-up sets. If grip or elbows tire early, tap Swap to use Band-Assisted Pull-ups or Band Face Pulls.',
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
    estimatedMinutes: 35,
    recommendedStretchId: 'legs-cooldown',
    coachingTip:
      'Includes Single-Leg Glute Bridges and Sliding Hamstring Curls to balance your quad-heavy squats. Swap to Banded Squats or Banded Good Mornings for easy overload.',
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
    estimatedMinutes: 35,
    recommendedStretchId: 'pull-cooldown',
    coachingTip:
      'Built to hit muscles pure Push/Pull can miss—using your pull-up bar and resistance bands for rear delts, side delts, and direct bicep/tricep overload.',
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

export const STRETCH_ROUTINES: StretchRoutine[] = [
  {
    id: 'pre-warmup',
    name: 'Pre-Workout Warm-up',
    category: 'Warm-up',
    recommendedFor: 'all',
    estimatedMinutes: 5,
    description:
      'Dynamic prep for wrists, rotator cuffs, scapulae, and hips before your first set.',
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
        cue: 'Hold a light band or towel wide with straight arms; sweep overhead to behind hips and back.',
        safetyTip: 'Widen your grip if elbows want to bend.',
      },
      {
        id: 'wu-3',
        name: 'Scapular Wall Slides',
        durationSeconds: 45,
        targetArea: 'Upper Back & Scapulae',
        cue: 'Stand back against a wall, press forearms lightly against wall, and slide arms overhead.',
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
    id: 'push-cooldown',
    name: 'Push Recovery',
    category: 'Cool-down',
    recommendedFor: 'push',
    estimatedMinutes: 6,
    description:
      'Releases chest, front delts, triceps, and wrists after push-ups and dips.',
    steps: [
      {
        id: 'pc-1',
        name: 'Doorway Pec Stretch',
        durationSeconds: 60,
        targetArea: 'Chest & Front Delts',
        perSide: true,
        cue: 'Place forearm vertically against a doorway at 90° and lean gently forward (30s each side).',
        safetyTip: 'Feel a broad chest stretch, never a sharp shoulder joint pinch.',
      },
      {
        id: 'pc-2',
        name: 'Overhead Tricep Stretch',
        durationSeconds: 60,
        targetArea: 'Triceps & Lats',
        perSide: true,
        cue: 'Reach one hand down between shoulder blades and guide the elbow gently (30s each side).',
        safetyTip: 'Keep head neutral without pushing your chin forward.',
      },
      {
        id: 'pc-3',
        name: 'Wrist Flexor Stretch',
        durationSeconds: 45,
        targetArea: 'Wrists & Forearms',
        cue: 'Kneel with palms flat and fingers pointing toward knees; lean back mildly.',
        safetyTip: 'Keep stretch moderate—never force wrist extension.',
      },
      {
        id: 'pc-4',
        name: 'Extended Child’s Pose',
        durationSeconds: 60,
        targetArea: 'Shoulders, Lats & Spine',
        cue: 'Sit hips back toward heels, reach arms long overhead, and walk hands slightly left then right.',
        safetyTip: 'Take slow deep breaths to drop heart rate.',
      },
    ],
  },
  {
    id: 'pull-cooldown',
    name: 'Pull Recovery',
    category: 'Cool-down',
    recommendedFor: 'pull',
    estimatedMinutes: 6,
    description:
      'Decompresses lats, biceps, elbows, and forearms after pull-up bar training.',
    steps: [
      {
        id: 'pl-1',
        name: 'Elevated Lat Stretch',
        durationSeconds: 60,
        targetArea: 'Lats & Thoracic Spine',
        cue: 'Rest hands on a chair back or wall, step back, and let chest sink gently between straight arms.',
        safetyTip: 'Soften knees slightly so your upper back lengthens.',
      },
      {
        id: 'pl-2',
        name: 'Wall Bicep Opener',
        durationSeconds: 60,
        targetArea: 'Biceps & Front Shoulder',
        perSide: true,
        cue: 'Press one palm flat on a wall behind you at shoulder height and gently rotate away (30s/side).',
        safetyTip: 'Lower hand slightly if you feel any nerve tingling.',
      },
      {
        id: 'pl-3',
        name: 'Forearm Extensor Release',
        durationSeconds: 50,
        targetArea: 'Forearms & Elbows',
        perSide: true,
        cue: 'Extend arm forward palm-down; gently draw fingers down toward you (25s/side).',
        safetyTip: 'Prevents elbow tendonitis from heavy pull-up gripping.',
      },
      {
        id: 'pl-4',
        name: 'Thread the Needle Twist',
        durationSeconds: 60,
        targetArea: 'Upper Back & Rear Delts',
        perSide: true,
        cue: 'From tabletop, slide one arm beneath chest until shoulder rests on floor (30s/side).',
        safetyTip: 'Breathe out gently into the twist without forcing your neck.',
      },
    ],
  },
  {
    id: 'legs-cooldown',
    name: 'Legs & Hips',
    category: 'Cool-down',
    recommendedFor: 'legs',
    estimatedMinutes: 6,
    description:
      'Protects knees after sissy squats and lunges while opening hips, hamstrings, and calves.',
    steps: [
      {
        id: 'lg-1',
        name: 'Half-Kneeling Couch / Quad Stretch',
        durationSeconds: 70,
        targetArea: 'Quads & Hip Flexors',
        perSide: true,
        cue: 'Kneel with back knee cushioned, squeeze glute, and shift hips forward (35s/side).',
        safetyTip: 'Essential after Sissy Squats to keep kneecaps comfortable.',
      },
      {
        id: 'lg-2',
        name: 'Seated Hamstring Fold',
        durationSeconds: 60,
        targetArea: 'Hamstrings',
        perSide: true,
        cue: 'Sit with one leg extended and hinge from hips with a flat back (30s/side).',
        safetyTip: 'Micro-bend knee slightly if you feel pulling right behind the knee.',
      },
      {
        id: 'lg-3',
        name: 'Figure-4 Glute Stretch',
        durationSeconds: 60,
        targetArea: 'Glutes & Outer Hips',
        perSide: true,
        cue: 'Lie on your back, cross ankle over opposite knee, and draw thighs toward chest (30s/side).',
        safetyTip: 'Keep head and upper back relaxed on the floor.',
      },
      {
        id: 'lg-4',
        name: 'Wall Calf Stretch',
        durationSeconds: 60,
        targetArea: 'Calves & Ankles',
        perSide: true,
        cue: 'Press hands into a wall, step one leg straight back with heel glued down (30s/side).',
        safetyTip: 'Bend back knee gently for the last 10s to hit the lower soleus.',
      },
    ],
  },
  {
    id: 'full-body-reset',
    name: 'Full-Body Reset',
    category: 'Mobility',
    recommendedFor: 'all',
    estimatedMinutes: 7,
    description:
      'Rest-day recovery sequence to keep shoulders, spine, hips, and knees supple.',
    steps: [
      {
        id: 'fb-1',
        name: 'World’s Greatest Stretch',
        durationSeconds: 70,
        targetArea: 'Hips, Spine & Hamstrings',
        perSide: true,
        cue: 'Step into a deep lunge, drop inside elbow toward ankle, then rotate that arm skyward (35s/side).',
        safetyTip: 'Exhale calmly as your chest opens.',
      },
      {
        id: 'fb-2',
        name: 'Deep Squat Hold',
        durationSeconds: 60,
        targetArea: 'Ankles, Knees & Hips',
        cue: 'Sink into a relaxed deep squat (hold a doorframe if heels lift) and rock gently.',
        safetyTip: 'Builds natural lower-body joint durability.',
      },
      {
        id: 'fb-3',
        name: 'Supine Spinal Twist',
        durationSeconds: 60,
        targetArea: 'Lower Back & Obliques',
        perSide: true,
        cue: 'Lie on your back and let one knee drape across your body while keeping opposite shoulder down (30s/side).',
        safetyTip: 'Let gravity do the work—zero yanking.',
      },
      {
        id: 'fb-4',
        name: 'Floor Cobra Ab Stretch',
        durationSeconds: 45,
        targetArea: 'Abs & Hip Flexors',
        cue: 'Prop onto forearms or palms face-down and lengthen your abs after core work.',
        safetyTip: 'Keep shoulders dropped away from ears.',
      },
    ],
  },
];

export const OVERLOAD_GUIDE_TIPS = [
  {
    title: 'Double Progression Rule',
    body: 'Keep your sets locked until you hit every target rep cleanly (e.g. 3×12 push-ups or 3×5 pull-ups). Next week, tap Edit to add +1 rep per set—or step up to a harder variation or thicker band.',
  },
  {
    title: 'Pull-Up Bar + Resistance Bands',
    body: 'Use a thick band looped over the bar for Band-Assisted Pull-ups when fatigued, wrap a light/medium band around your back for Banded Push-ups, and anchor bands to the bar for Face Pulls and Tricep Pushdowns.',
  },
  {
    title: 'Tempo Overload (Zero Extra Gear)',
    body: 'Slow the lowering phase to a 3-second count and add a 1-second pause at the hardest point. 8 slow tempo reps build more muscle than 15 fast, bouncy reps.',
  },
  {
    title: 'Abs Every Workout',
    body: 'Your 3-move Abs Finisher stays attached to Push, Pull, Legs, and Upper. Swap one floor move for Hanging Knee Raises on Pull or Upper days to build lower-ab and grip strength.',
  },
];
