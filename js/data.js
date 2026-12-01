// Shared app data, exercise catalog, and localStorage helpers for VELOCITY

const STORAGE_KEYS = {
  WORKOUTS: 'velocity_workouts_v1',
  PLANS: 'velocity_plans_v1',
  NUTRITION: 'velocity_nutrition_v1',
  REACTION: 'velocity_reaction_v1',
  CHALLENGES: 'velocity_challenges_v1',
  PROFILE: 'velocity_profile_v1',
  DEMO_FLAG: 'velocity_demo_seeded_v1'
};

// Build relative YYYY-MM-DD dates so demo logs always look recent
function daysAgoISO(daysAgo) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().split('T')[0];
}

// Sample workouts shown on first load (tagged isDemo: true)
const DEMO_WORKOUTS = [
  {
    id: 'demo-w-1',
    date: daysAgoISO(0),
    title: 'Lower Power & Posterior Chain',
    category: 'Legs',
    durationMin: 62,
    sets: 16,
    reps: 84,
    weightKg: 115,
    volumeKg: 115 * 84,
    calories: 540,
    notes: 'Clean bar speed on top sets; 90s rest intervals.',
    isDemo: true
  },
  {
    id: 'demo-w-2',
    date: daysAgoISO(1),
    title: 'Threshold Ergometer Intervals',
    category: 'Cardio',
    durationMin: 42,
    sets: 8,
    reps: 1,
    weightKg: 0,
    volumeKg: 0,
    calories: 495,
    notes: '8 x 500m splits at 1:48/500m target pace.',
    isDemo: true
  },
  {
    id: 'demo-w-3',
    date: daysAgoISO(3),
    title: 'Upper Press & Scapular Control',
    category: 'Chest',
    durationMin: 58,
    sets: 18,
    reps: 132,
    weightKg: 75,
    volumeKg: 75 * 132,
    calories: 460,
    notes: 'Paused bench press + weighted dips.',
    isDemo: true
  },
  {
    id: 'demo-w-4',
    date: daysAgoISO(4),
    title: 'Vertical Pull & Posterior Delts',
    category: 'Back',
    durationMin: 54,
    sets: 15,
    reps: 120,
    weightKg: 70,
    volumeKg: 70 * 120,
    calories: 430,
    notes: 'Controlled eccentric on weighted pull-ups.',
    isDemo: true
  },
  {
    id: 'demo-w-5',
    date: daysAgoISO(6),
    title: 'Core Stability & Sprint Mechanics',
    category: 'Core',
    durationMin: 40,
    sets: 12,
    reps: 140,
    weightKg: 20,
    volumeKg: 20 * 140,
    calories: 370,
    notes: 'Hanging leg raises, Pallof press, and 30m sprints.',
    isDemo: true
  },
  {
    id: 'demo-w-6',
    date: daysAgoISO(9),
    title: 'Olympic Pulls & Overhead Drive',
    category: 'Shoulders',
    durationMin: 60,
    sets: 16,
    reps: 96,
    weightKg: 65,
    volumeKg: 65 * 96,
    calories: 510,
    notes: 'Strict overhead press felt strong.',
    isDemo: true
  },
  {
    id: 'demo-w-7',
    date: daysAgoISO(13),
    title: 'Arm & Grip Superset Block',
    category: 'Arms',
    durationMin: 48,
    sets: 16,
    reps: 160,
    weightKg: 35,
    volumeKg: 35 * 160,
    calories: 365,
    notes: 'Superset curls and skullcrushers.',
    isDemo: true
  }
];

// 21 exercises across 7 categories for the Training Lab
const EXERCISES = [
  {
    id: 'ex-bench-press',
    name: 'Paused Barbell Bench Press',
    muscleGroup: 'Chest',
    difficulty: 'Intermediate',
    equipment: 'Barbell & Flat Bench',
    setsReps: '4 sets × 5–8 reps',
    targetMuscles: 'Pectoralis Major, Anterior Deltoid, Triceps',
    image: 'assets/images/story-discipline.jpg',
    instructions: [
      'Plant feet firmly into the floor and pull shoulder blades together on the bench.',
      'Grip the bar slightly wider than shoulder width with stacked wrists.',
      'Lower slowly for 2 seconds to the lower chest and pause for 1 second.',
      'Press smoothly back up until elbows lock out.'
    ]
  },
  {
    id: 'ex-incline-db',
    name: 'Incline Dumbbell Press',
    muscleGroup: 'Chest',
    difficulty: 'Beginner',
    equipment: 'Dumbbells & Incline Bench',
    setsReps: '3 sets × 8–12 reps',
    targetMuscles: 'Upper Chest, Front Deltoids',
    image: 'assets/images/platform-training.jpg',
    instructions: [
      'Set the bench to around 30 degrees.',
      'Keep elbows angled at roughly 45 degrees from your torso.',
      'Lower until you feel a chest stretch, then press back up.'
    ]
  },
  {
    id: 'ex-weighted-dips',
    name: 'Parallel Bar Athletic Dips',
    muscleGroup: 'Chest',
    difficulty: 'Advanced',
    equipment: 'Dip Bars',
    setsReps: '4 sets × 6–10 reps',
    targetMuscles: 'Lower Chest, Triceps, Front Delts',
    image: 'assets/images/hero-athlete.jpg',
    instructions: [
      'Hold yourself steady on parallel bars with core tight.',
      'Lean torso slightly forward and lower until shoulders dip just below elbows.',
      'Drive back to full lockout without flaring elbows out.'
    ]
  },
  {
    id: 'ex-deadlift',
    name: 'Conventional Barbell Deadlift',
    muscleGroup: 'Back',
    difficulty: 'Advanced',
    equipment: 'Olympic Barbell & Plates',
    setsReps: '4 sets × 3–5 reps',
    targetMuscles: 'Spinal Erectors, Lats, Glutes, Hamstrings',
    image: 'assets/images/story-discipline.jpg',
    instructions: [
      'Stand with mid-foot under the bar and grip just outside your knees.',
      'Take the slack out of the bar by tightening lats and bracing your core.',
      'Push the floor away with your legs, then drive hips through at lockout.'
    ]
  },
  {
    id: 'ex-pullups',
    name: 'Strict Chest-to-Bar Pull-Ups',
    muscleGroup: 'Back',
    difficulty: 'Intermediate',
    equipment: 'Pull-Up Bar',
    setsReps: '4 sets × 6–10 reps',
    targetMuscles: 'Lats, Rhomboids, Biceps',
    image: 'assets/images/story-recovery.jpg',
    instructions: [
      'Hang with an overhand grip slightly wider than shoulders.',
      'Pull shoulder blades down first, then drive elbows toward your sides.',
      'Bring upper chest near the bar and lower under control.'
    ]
  },
  {
    id: 'ex-pendlay-row',
    name: 'Explosive Pendlay Row',
    muscleGroup: 'Back',
    difficulty: 'Intermediate',
    equipment: 'Barbell',
    setsReps: '4 sets × 6–8 reps',
    targetMuscles: 'Mid-Back, Lats, Rear Delts',
    image: 'assets/images/platform-training.jpg',
    instructions: [
      'Hinge at the hips until torso is nearly parallel to the floor.',
      'Row the bar quickly from a dead stop on the floor to your lower chest.',
      'Set the bar back down cleanly between every rep.'
    ]
  },
  {
    id: 'ex-ohp',
    name: 'Standing Strict Overhead Press',
    muscleGroup: 'Shoulders',
    difficulty: 'Intermediate',
    equipment: 'Barbell',
    setsReps: '4 sets × 5–8 reps',
    targetMuscles: 'Front & Side Delts, Triceps, Core',
    image: 'assets/images/hero-athlete.jpg',
    instructions: [
      'Rest the bar across the front shoulders with vertical forearms.',
      'Squeeze glutes and abs, tuck chin slightly, and press straight overhead.',
      'Finish with the bar stacked directly over mid-foot.'
    ]
  },
  {
    id: 'ex-lateral-raise',
    name: 'Controlled Dumbbell Lateral Raise',
    muscleGroup: 'Shoulders',
    difficulty: 'Beginner',
    equipment: 'Dumbbells',
    setsReps: '3 sets × 12–15 reps',
    targetMuscles: 'Lateral Deltoid',
    image: 'assets/images/story-recovery.jpg',
    instructions: [
      'Stand tall holding dumbbells slightly in front of your hips.',
      'Raise arms out to the sides slightly forward up to shoulder height.',
      'Lower slowly over a 3-second count.'
    ]
  },
  {
    id: 'ex-face-pull',
    name: 'Rope External Rotation Face Pull',
    muscleGroup: 'Shoulders',
    difficulty: 'Beginner',
    equipment: 'Cable Machine & Rope',
    setsReps: '3 sets × 15 reps',
    targetMuscles: 'Rear Delts, External Rotators, Upper Back',
    image: 'assets/images/platform-training.jpg',
    instructions: [
      'Set cable pulley around chest height and grip the rope with thumbs back.',
      'Pull toward your forehead while rotating hands outward.',
      'Hold for 1 second before extending arms back.'
    ]
  },
  {
    id: 'ex-barbell-curl',
    name: 'Strict EZ-Bar Standing Curl',
    muscleGroup: 'Arms',
    difficulty: 'Beginner',
    equipment: 'EZ-Curl Bar',
    setsReps: '3 sets × 8–12 reps',
    targetMuscles: 'Biceps, Brachialis',
    image: 'assets/images/story-discipline.jpg',
    instructions: [
      'Keep elbows steady at your sides without swinging your torso.',
      'Curl smoothly up to shoulder level.',
      'Lower all the way down to full extension.'
    ]
  },
  {
    id: 'ex-skullcrusher',
    name: 'Overhead EZ-Bar Triceps Extension',
    muscleGroup: 'Arms',
    difficulty: 'Intermediate',
    equipment: 'EZ-Bar & Bench',
    setsReps: '3 sets × 10–12 reps',
    targetMuscles: 'Triceps',
    image: 'assets/images/platform-training.jpg',
    instructions: [
      'Press the bar overhead and angle upper arms slightly behind vertical.',
      'Bend at the elbows to lower the bar behind your head.',
      'Extend cleanly back to lockout.'
    ]
  },
  {
    id: 'ex-farmers-hold',
    name: 'Heavy Farmer’s Carry',
    muscleGroup: 'Arms',
    difficulty: 'Intermediate',
    equipment: 'Heavy Dumbbells',
    setsReps: '4 sets × 30m walk',
    targetMuscles: 'Forearms, Grip, Traps, Core',
    image: 'assets/images/story-discipline.jpg',
    instructions: [
      'Pick up weights with a flat back and stand tall.',
      'Walk steadily with quick, short steps keeping shoulders level.',
      'Set weights down with control after 30 meters.'
    ]
  },
  {
    id: 'ex-back-squat',
    name: 'High-Bar Olympic Back Squat',
    muscleGroup: 'Legs',
    difficulty: 'Advanced',
    equipment: 'Squat Rack & Barbell',
    setsReps: '4 sets × 5–6 reps',
    targetMuscles: 'Quadriceps, Glutes, Core',
    image: 'assets/images/hero-athlete.jpg',
    instructions: [
      'Place bar across upper traps and take a deep brace.',
      'Sit down between your heels until thighs pass parallel.',
      'Drive straight up through mid-foot keeping chest proud.'
    ]
  },
  {
    id: 'ex-rdl',
    name: 'Barbell Romanian Deadlift',
    muscleGroup: 'Legs',
    difficulty: 'Intermediate',
    equipment: 'Barbell',
    setsReps: '3 sets × 8–10 reps',
    targetMuscles: 'Hamstrings, Glutes',
    image: 'assets/images/platform-training.jpg',
    instructions: [
      'Start standing tall with knees slightly unlocked.',
      'Push hips straight back while keeping the bar close to your legs.',
      'Stop once hamstrings feel stretched and drive hips forward.'
    ]
  },
  {
    id: 'ex-split-squat',
    name: 'Rear-Foot Elevated Split Squat',
    muscleGroup: 'Legs',
    difficulty: 'Intermediate',
    equipment: 'Dumbbells & Bench',
    setsReps: '3 sets × 8 reps / side',
    targetMuscles: 'Quads, Glutes, Hip Stability',
    image: 'assets/images/story-speed.jpg',
    instructions: [
      'Rest back foot on a bench and step forward into a stable stance.',
      'Lower back knee toward the floor keeping front heel planted.',
      'Push through your front foot to stand.'
    ]
  },
  {
    id: 'ex-hanging-raise',
    name: 'Strict Hanging Leg Raise',
    muscleGroup: 'Core',
    difficulty: 'Advanced',
    equipment: 'Pull-Up Bar',
    setsReps: '4 sets × 10–12 reps',
    targetMuscles: 'Abs, Hip Flexors, Grip',
    image: 'assets/images/story-recovery.jpg',
    instructions: [
      'Hang still from the bar without swinging.',
      'Curl pelvis up to lift toes toward the bar.',
      'Lower slowly so body momentum does not build.'
    ]
  },
  {
    id: 'ex-pallof-press',
    name: 'Anti-Rotation Cable Pallof Press',
    muscleGroup: 'Core',
    difficulty: 'Beginner',
    equipment: 'Cable Stack',
    setsReps: '3 sets × 10 reps / side',
    targetMuscles: 'Obliques, Deep Core',
    image: 'assets/images/platform-analytics.jpg',
    instructions: [
      'Stand sideways to the cable stack holding the handle at chest height.',
      'Press arms straight forward without letting your torso twist.',
      'Hold for 2 seconds and return slowly.'
    ]
  },
  {
    id: 'ex-ab-wheel',
    name: 'Controlled Ab-Wheel Rollout',
    muscleGroup: 'Core',
    difficulty: 'Intermediate',
    equipment: 'Ab Wheel',
    setsReps: '3 sets × 8–12 reps',
    targetMuscles: 'Anterior Core, Lats',
    image: 'assets/images/story-discipline.jpg',
    instructions: [
      'Kneel with glutes and abs tucked tight.',
      'Roll wheel forward only as far as your lower back stays flat.',
      'Pull back using abs and lats together.'
    ]
  },
  {
    id: 'ex-sled-push',
    name: 'Heavy Turf Sled Sprint',
    muscleGroup: 'Cardio',
    difficulty: 'Intermediate',
    equipment: 'Pro Sled & Track',
    setsReps: '6 sets × 25m sprint',
    targetMuscles: 'Quads, Calves, Anaerobic Endurance',
    image: 'assets/images/exercise-conditioning.jpg',
    instructions: [
      'Grip sled handles with torso angled at roughly 45 degrees.',
      'Drive fast, powerful steps through the balls of your feet.',
      'Rest 75 seconds between sprints.'
    ]
  },
  {
    id: 'ex-row-intervals',
    name: 'Concept2 500m Threshold Intervals',
    muscleGroup: 'Cardio',
    difficulty: 'Intermediate',
    equipment: 'Rowing Machine',
    setsReps: '6 sets × 500m (90s rest)',
    targetMuscles: 'Cardio Engine, Legs, Back',
    image: 'assets/images/story-speed.jpg',
    instructions: [
      'Strap feet securely and set damper around 5–6.',
      'Drive with legs first, then lean back and finish with the arms.',
      'Keep every 500m split within 2 seconds of your target pace.'
    ]
  },
  {
    id: 'ex-battle-ropes',
    name: 'Alternating Battle Rope Waves',
    muscleGroup: 'Cardio',
    difficulty: 'Beginner',
    equipment: 'Battle Ropes',
    setsReps: '5 sets × 30s on / 30s off',
    targetMuscles: 'Shoulders, Core, Conditioning',
    image: 'assets/images/exercise-conditioning.jpg',
    instructions: [
      'Drop into an athletic half-squat stance.',
      'Alternate arms rapidly so waves travel cleanly to the anchor.',
      'Keep breathing steady for the full 30-second work bout.'
    ]
  }
];

const DEMO_PLANS = [
  {
    id: 'plan-demo-1',
    name: 'Power Foundation A',
    focus: 'Full Body Strength',
    createdAt: daysAgoISO(5),
    isDemo: true,
    exercises: [
      { exerciseId: 'ex-back-squat', name: 'High-Bar Olympic Back Squat', targetSets: 4, targetReps: 5, completedSets: 4 },
      { exerciseId: 'ex-bench-press', name: 'Paused Barbell Bench Press', targetSets: 4, targetReps: 6, completedSets: 4 },
      { exerciseId: 'ex-pendlay-row', name: 'Explosive Pendlay Row', targetSets: 4, targetReps: 8, completedSets: 3 }
    ]
  },
  {
    id: 'plan-demo-2',
    name: 'Track Engine & Core',
    focus: 'Conditioning + Core',
    createdAt: daysAgoISO(2),
    isDemo: true,
    exercises: [
      { exerciseId: 'ex-sled-push', name: 'Heavy Turf Sled Sprint', targetSets: 6, targetReps: 1, completedSets: 6 },
      { exerciseId: 'ex-hanging-raise', name: 'Strict Hanging Leg Raise', targetSets: 4, targetReps: 12, completedSets: 2 },
      { exerciseId: 'ex-pallof-press', name: 'Anti-Rotation Cable Pallof Press', targetSets: 3, targetReps: 10, completedSets: 0 }
    ]
  }
];

const DEMO_NUTRITION = {
  biometrics: {
    age: 20,
    heightCm: 177,
    weightKg: 72,
    sex: 'male',
    activity: 1.55,
    goal: 'maintenance'
  },
  macroSplit: {
    proteinPct: 30,
    carbsPct: 45,
    fatsPct: 25
  },
  waterGoalMl: 3000,
  waterIntakeMl: 1750,
  foods: [
    { id: 'food-demo-1', name: 'Oats, Whey & Berries', calories: 520, protein: 38, carbs: 64, fats: 11, time: '08:15', isDemo: true },
    { id: 'food-demo-2', name: 'Grilled Chicken Rice Bowl', calories: 690, protein: 52, carbs: 78, fats: 16, time: '13:10', isDemo: true },
    { id: 'food-demo-3', name: 'Greek Yogurt & Almonds', calories: 295, protein: 22, carbs: 16, fats: 15, time: '17:00', isDemo: true }
  ]
};

const DEMO_CHALLENGES = [
  {
    id: 'ch-3-workouts',
    title: 'Complete 3 Workouts This Week',
    category: 'Consistency',
    description: 'Log three structured training sessions inside a 7-day window.',
    target: 3,
    unit: 'sessions',
    progress: 2,
    badge: 'Engine Builder',
    points: 150,
    completed: false
  },
  {
    id: 'ch-10k-steps',
    title: 'Complete 10,000 Daily Steps',
    category: 'Movement',
    description: 'Hit 10,000 daily steps outside your main workout.',
    target: 10000,
    unit: 'steps',
    progress: 10000,
    badge: 'Baseline Mover',
    points: 100,
    completed: true
  },
  {
    id: 'ch-5-streak',
    title: 'Maintain a 5-Day Active Streak',
    category: 'Discipline',
    description: 'Train five days in a row without breaking your cadence.',
    target: 5,
    unit: 'days',
    progress: 4,
    badge: 'Iron Cadence',
    points: 200,
    completed: false
  },
  {
    id: 'ch-100-pushups',
    title: 'Complete 100 Push-Ups',
    category: 'Strength Endurance',
    description: 'Finish 100 strict push-ups across your day or session.',
    target: 100,
    unit: 'reps',
    progress: 65,
    badge: 'Chest Volume',
    points: 120,
    completed: false
  },
  {
    id: 'ch-nutrition-7',
    title: 'Log Nutrition for 7 Days',
    category: 'Fueling',
    description: 'Track daily meals and water intake for a full week.',
    target: 7,
    unit: 'days',
    progress: 3,
    badge: 'Precision Fuel',
    points: 175,
    completed: false
  },
  {
    id: 'ch-reaction-sub220',
    title: 'Sub-230ms Reaction Benchmark',
    category: 'Neuro-Speed',
    description: 'Hit under 230ms in the Performance Lab reaction test.',
    target: 1,
    unit: 'test',
    progress: 0,
    badge: 'Apex Reflex',
    points: 180,
    completed: false
  }
];

const DEMO_LEADERBOARD_ATHLETES = [
  { rank: 1, name: 'Rohan Nair (Demo)', discipline: 'Track & Strength', weeklyWorkouts: 6, streakDays: 14, baseScore: 845, isDemo: true },
  { rank: 2, name: 'Sneha Kulkarni (Demo)', discipline: 'Hybrid Endurance', weeklyWorkouts: 5, streakDays: 11, baseScore: 790, isDemo: true },
  { rank: 3, name: 'Arjun Malhotra (Demo)', discipline: 'Olympic Lifting', weeklyWorkouts: 5, streakDays: 9, baseScore: 740, isDemo: true },
  { rank: 4, name: 'Meera Iyer (Demo)', discipline: 'Conditioning', weeklyWorkouts: 4, streakDays: 6, baseScore: 660, isDemo: true }
];

const DEMO_PROFILE = {
  name: 'Devansh Sharma',
  handle: '@devansh.vel',
  age: 20,
  heightCm: 177,
  weightKg: 72,
  sex: 'male',
  fitnessGoal: 'Athletic Hybrid Performance',
  activityLevel: 'Moderate-High (4–5 days/wk)',
  primaryDiscipline: 'Strength & Sprint Mechanics',
  bio: 'B.Tech CSE student working on compound barbell strength, 100m acceleration, and steady daily nutrition.',
  isDemo: true
};

const DEMO_REACTION = {
  attemptsMs: [248, 232, 241]
};

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return JSON.parse(JSON.stringify(fallback));
    return JSON.parse(raw);
  } catch (err) {
    console.warn('Could not read localStorage key:', key, err);
    return JSON.parse(JSON.stringify(fallback));
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn('Could not write localStorage key:', key, err);
  }
}

function ensureSeeded() {
  if (!localStorage.getItem(STORAGE_KEYS.DEMO_FLAG)) {
    writeJSON(STORAGE_KEYS.WORKOUTS, DEMO_WORKOUTS);
    writeJSON(STORAGE_KEYS.PLANS, DEMO_PLANS);
    writeJSON(STORAGE_KEYS.NUTRITION, DEMO_NUTRITION);
    writeJSON(STORAGE_KEYS.REACTION, DEMO_REACTION);
    writeJSON(STORAGE_KEYS.CHALLENGES, DEMO_CHALLENGES);
    writeJSON(STORAGE_KEYS.PROFILE, DEMO_PROFILE);
    localStorage.setItem(STORAGE_KEYS.DEMO_FLAG, 'true');
  }
}

function resetAllDemoData() {
  writeJSON(STORAGE_KEYS.WORKOUTS, DEMO_WORKOUTS);
  writeJSON(STORAGE_KEYS.PLANS, DEMO_PLANS);
  writeJSON(STORAGE_KEYS.NUTRITION, DEMO_NUTRITION);
  writeJSON(STORAGE_KEYS.REACTION, DEMO_REACTION);
  writeJSON(STORAGE_KEYS.CHALLENGES, DEMO_CHALLENGES);
  writeJSON(STORAGE_KEYS.PROFILE, DEMO_PROFILE);
  localStorage.setItem(STORAGE_KEYS.DEMO_FLAG, 'true');
}

function computeWorkoutStreak(workouts) {
  if (!workouts || workouts.length === 0) return 0;
  const dateSet = new Set(workouts.map(w => w.date));
  let streak = 0;
  const cursor = new Date();

  // Start from yesterday if user hasn't logged a session today yet
  const todayStr = cursor.toISOString().split('T')[0];
  if (!dateSet.has(todayStr)) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (dateSet.has(cursor.toISOString().split('T')[0])) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

// Simple rule-based activity score (0-1000), not a medical index
function computePerformanceScore() {
  const workouts = readJSON(STORAGE_KEYS.WORKOUTS, []);
  const challenges = readJSON(STORAGE_KEYS.CHALLENGES, []);
  const nutrition = readJSON(STORAGE_KEYS.NUTRITION, DEMO_NUTRITION);
  const reaction = readJSON(STORAGE_KEYS.REACTION, DEMO_REACTION);

  const completedChallenges = challenges.filter(c => c.completed).length;
  const streak = computeWorkoutStreak(workouts);

  const activityPoints = Math.min(workouts.length * 45, 450);
  const consistencyPoints = Math.min(streak * 35, 210);
  const challengePoints = Math.min(completedChallenges * 40, 240);
  const nutritionBonus = nutrition.foods && nutrition.foods.length > 0 ? 50 : 0;
  const reactionBonus = reaction.attemptsMs && Math.min(...reaction.attemptsMs) < 250 ? 50 : 25;

  const total = Math.min(
    activityPoints + consistencyPoints + challengePoints + nutritionBonus + reactionBonus,
    1000
  );

  return {
    total,
    breakdown: {
      activityPoints,
      consistencyPoints,
      challengePoints,
      nutritionBonus,
      reactionBonus,
      streak,
      completedChallenges,
      workoutCount: workouts.length
    }
  };
}

ensureSeeded();

window.VelocityData = {
  STORAGE_KEYS,
  EXERCISES,
  DEMO_WORKOUTS,
  DEMO_PLANS,
  DEMO_NUTRITION,
  DEMO_CHALLENGES,
  DEMO_LEADERBOARD_ATHLETES,
  DEMO_PROFILE,
  readJSON,
  writeJSON,
  resetAllDemoData,
  computePerformanceScore,
  computeWorkoutStreak,
  daysAgoISO
};