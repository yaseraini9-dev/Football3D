// VORTEX FC - SKILL FORGE
// Original player skill system.

export const VORTEX_SKILL_RARITY = Object.freeze({
  COMMON: 'COMMON',
  RARE: 'RARE',
  EPIC: 'EPIC',
  LEGENDARY: 'LEGENDARY',
  SIGNATURE: 'SIGNATURE'
});

export const VORTEX_SKILL_CATEGORIES = Object.freeze({
  TECHNICAL: 'TECHNICAL',
  ATTACKING: 'ATTACKING',
  PLAYMAKING: 'PLAYMAKING',
  DEFENSIVE: 'DEFENSIVE',
  GOALKEEPING: 'GOALKEEPING',
  SPECIAL: 'SPECIAL'
});

export const VORTEX_SKILL_RATING_CLASSES = Object.freeze([
  'PROSPECT',
  'PRO',
  'ELITE',
  'WORLD CLASS',
  'LEGENDARY',
  'EXCEPTIONAL'
]);

export const VORTEX_SKILL_LIBRARY = [];

export function validatePlayerSkills(skills) {
  if (!Array.isArray(skills)) {
    throw new Error('Player skills must be an array.');
  }

  const skillIds = new Set();

  for (const item of skills) {
    if (!item || typeof item.skillId !== 'string' ||
        !Number.isInteger(item.mastery) ||
        item.mastery < 1 || item.mastery > 100 ||
        skillIds.has(item.skillId) ||
        !VORTEX_SKILL_LIBRARY.some(skill => skill.id === item.skillId)) {
      throw new Error('Invalid player skill data.');
    }

    skillIds.add(item.skillId);
  }

  return true;
}

export function registerVortexSkill(skill) {
  if (!skill || typeof skill !== 'object') {
    throw new Error('A valid skill definition is required.');
  }

  const { id, name, category, rarity, positions } = skill;

  if (typeof id !== 'string' || !/^[a-z0-9-]+$/.test(id)) {
    throw new Error('Invalid skill id.');
  }

  if (typeof name !== 'string' || !name.trim()) {
    throw new Error('Skill name is required.');
  }

  if (!Object.values(VORTEX_SKILL_CATEGORIES).includes(category)) {
    throw new Error('Invalid skill category.');
  }

  if (!Object.values(VORTEX_SKILL_RARITY).includes(rarity)) {
    throw new Error('Invalid skill rarity.');
  }

  if (!Array.isArray(positions) || positions.length === 0 ||
      positions.some(position => typeof position !== 'string' || !position.trim())) {
    throw new Error('Invalid skill positions.');
  }

  const eligibleRatingClasses = skill.eligibleRatingClasses ?? null;

  if (eligibleRatingClasses !== null &&
      (!Array.isArray(eligibleRatingClasses) ||
       eligibleRatingClasses.length === 0 ||
       eligibleRatingClasses.some(
         ratingClass => !VORTEX_SKILL_RATING_CLASSES.includes(ratingClass)
       ))) {
    throw new Error('Invalid eligible rating classes.');
  }

  if (VORTEX_SKILL_LIBRARY.some(existing => existing.id === id)) {
    throw new Error(`Skill already exists: ${id}`);
  }

  const registeredSkill = Object.freeze({
    id,
    name: name.trim(),
    category,
    rarity,
    positions: [...new Set(positions)],
    eligibleRatingClasses: eligibleRatingClasses === null
      ? null
      : [...new Set(eligibleRatingClasses)],
    description: skill.description ?? ''
  });

  VORTEX_SKILL_LIBRARY.push(registeredSkill);

  return registeredSkill;
}

// Assign an individual skill to a player.
export function assignPlayerSkill(profile, skillId, playerRatingClass, playerPosition, mastery) {
  if (!profile || typeof profile.playerId !== 'string') {
    throw new Error('A valid player profile is required.');
  }

  if (!Number.isInteger(mastery) || mastery < 1 || mastery > 100) {
    throw new Error('Skill mastery must be between 1 and 100.');
  }

  const skill = VORTEX_SKILL_LIBRARY.find(item => item.id === skillId);

  if (!skill) {
    throw new Error(`Unknown skill: ${skillId}`);
  }

  if (!VORTEX_SKILL_RATING_CLASSES.includes(playerRatingClass)) {
    throw new Error('Invalid player rating class.');
  }

  if (typeof profile.originalPosition !== 'string' ||
      !skill.positions.includes(profile.originalPosition)) {
    throw new Error('Player original position is not eligible for this skill.');
  }

  if (skill.eligibleRatingClasses !== null &&
      !skill.eligibleRatingClasses.includes(playerRatingClass)) {
    throw new Error('Player rating class is not eligible for this skill.');
  }

  const currentSkills = profile.skills ?? [];

  if (currentSkills.some(item => item.skillId === skillId)) {
    throw new Error('Player already has this skill.');
  }

  return {
    ...profile,
    skills: [
      ...currentSkills,
      { skillId, mastery }
    ]
  };
}

// Improve an existing player skill through training.
export function trainPlayerSkill(profile, skillId, gain) {
  if (!profile || typeof profile.playerId !== 'string' ||
      !profile.playerId || !Array.isArray(profile.skills)) {
    throw new Error('A valid player skill profile is required.');
  }

  const skillIds = new Set();

  for (const item of profile.skills) {
    if (!item || typeof item.skillId !== 'string' ||
        !Number.isInteger(item.mastery) ||
        item.mastery < 1 || item.mastery > 100 ||
        skillIds.has(item.skillId) ||
        !VORTEX_SKILL_LIBRARY.some(skill => skill.id === item.skillId)) {
      throw new Error('Invalid player skill data.');
    }

    skillIds.add(item.skillId);
  }

  if (!Number.isInteger(gain) || gain < 1) {
    throw new Error('Training gain must be a positive integer.');
  }

  const skillIndex = profile.skills.findIndex(
    item => item.skillId === skillId
  );

  if (skillIndex === -1) {
    throw new Error('Player does not have this skill.');
  }

  const currentMastery = profile.skills[skillIndex].mastery;

  if (!Number.isInteger(currentMastery) ||
      currentMastery < 1 || currentMastery > 100) {
    throw new Error('Invalid current skill mastery.');
  }

  const updatedSkills = profile.skills.map((item, index) =>
    index === skillIndex
      ? { ...item, mastery: Math.min(100, currentMastery + gain) }
      : { ...item }
  );

  return {
    ...profile,
    skills: updatedSkills
  };
}

// Register the initial VORTEX FC skill collection.
export function initializeVortexSkillLibrary() {
  const skills = [
    {
      id: 'advanced-dribbling',
      name: 'Advanced Dribbling',
      category: VORTEX_SKILL_CATEGORIES.TECHNICAL,
      rarity: VORTEX_SKILL_RARITY.RARE,
      positions: ['LW', 'RW', 'CAM'],
      description: 'Advanced close-control dribbling.'
    },
    {
      id: 'close-ball-control',
      name: 'Close Ball Control',
      category: VORTEX_SKILL_CATEGORIES.TECHNICAL,
      rarity: VORTEX_SKILL_RARITY.COMMON,
      positions: ['LW', 'RW', 'CAM', 'CM', 'ST'],
      description: 'Maintains close control under pressure.'
    },
    {
      id: 'explosive-acceleration',
      name: 'Explosive Acceleration',
      category: VORTEX_SKILL_CATEGORIES.ATTACKING,
      rarity: VORTEX_SKILL_RARITY.RARE,
      positions: ['LW', 'RW', 'ST'],
      description: 'Creates separation with explosive movement.'
    },
    {
      id: 'precision-finishing',
      name: 'Precision Finishing',
      category: VORTEX_SKILL_CATEGORIES.ATTACKING,
      rarity: VORTEX_SKILL_RARITY.EPIC,
      positions: ['ST', 'LW', 'RW'],
      description: 'Finishes chances with exceptional precision.'
    },
    {
      id: 'through-pass-mastery',
      name: 'Through Pass Mastery',
      category: VORTEX_SKILL_CATEGORIES.PLAYMAKING,
      rarity: VORTEX_SKILL_RARITY.RARE,
      positions: ['CAM', 'CM', 'CDM'],
      description: 'Delivers precise passes into open space.'
    },
    {
      id: 'tactical-interception',
      name: 'Tactical Interception',
      category: VORTEX_SKILL_CATEGORIES.DEFENSIVE,
      rarity: VORTEX_SKILL_RARITY.RARE,
      positions: ['CB', 'CDM', 'RB', 'LB', 'CM'],
      description: 'Anticipates and intercepts opposition passes.'
    }
  ];

  const added = [];

  for (const skill of skills) {
    if (VORTEX_SKILL_LIBRARY.some(item => item.id === skill.id)) {
      continue;
    }

    added.push(registerVortexSkill(skill));
  }

  return added;
}

// Initialize the default skill library on module load.
initializeVortexSkillLibrary();
