// VORTEX FC - VORTEX EVOLUTION
// Player progression engine with individual attribute potential.

import { V_RATING_ATTRIBUTE_KEYS } from './player-rating.js';
import {
  getCardDefinition,
  validatePlayerCardProfile
} from './player-cards.js';

import {
  validatePlayerPersonality
} from './player-personality.js';
import {
  consumeDevelopmentItems
} from './development-items.js';
import {
  validatePlayerSkills
} from './player-skills.js';
import {
  validatePlayerPotentialProfile,
  improvePotentialAttribute
} from './player-potential.js';
import {
  createPositionMasteryProfile,
  validatePositionMasteryProfile,
  trainPositionMastery
} from './player-position-mastery.js';

export const VORTEX_DEVELOPMENT_CONFIG = Object.freeze({
  maxLevel: 50,
  baseXpPerLevel: 100,
  xpStepPerLevel: 25,
  developmentPointsPerLevel: 1
});

function clonePositionMasteryProfile(profile) {
  if (!profile) return null;

  return {
    ...profile,
    mastery: { ...profile.mastery }
  };
}

function clonePlayerPersonality(personality) {
  if (!personality) return null;

  return {
    ...personality,
    traits: [...(personality.traits ?? [])],
    developmentPriorities: {
      ...(personality.developmentPriorities ?? {})
    }
  };
}

function isValidAttributeSet(attributes) {
  return !!attributes &&
    V_RATING_ATTRIBUTE_KEYS.every(key =>
      Number.isInteger(attributes[key]) &&
      attributes[key] >= 1 &&
      attributes[key] <= 99
    );
}

export function getXpForNextLevel(level) {
  if (!Number.isInteger(level) || level < 1 ||
      level > VORTEX_DEVELOPMENT_CONFIG.maxLevel) {
    throw new Error('Invalid player level.');
  }

  return VORTEX_DEVELOPMENT_CONFIG.baseXpPerLevel +
    (level - 1) * VORTEX_DEVELOPMENT_CONFIG.xpStepPerLevel;
}

export function createPlayerDevelopmentProfile(
  player,
  potentialProfile,
  options = {}
) {
  if (!player || typeof player.id !== 'string' || !player.id) {
    throw new Error('A valid player is required.');
  }

  validatePlayerPotentialProfile(potentialProfile);

  if (potentialProfile.playerId !== player.id) {
    throw new Error('Player ID does not match potential profile.');
  }

  const level = options.level ?? 1;
  const experience = options.experience ?? 0;
  const developmentPoints = options.developmentPoints ?? 0;
  const positionMasteryProfile = createPositionMasteryProfile(
    { id: player.id, originalPosition: potentialProfile.originalPosition },
    options.positionMastery ?? {}
  );

  if (!Number.isInteger(level) || level < 1 ||
      level > VORTEX_DEVELOPMENT_CONFIG.maxLevel) {
    throw new Error('Invalid player level.');
  }

  if (!Number.isInteger(experience) || experience < 0 ||
      !Number.isInteger(developmentPoints) || developmentPoints < 0) {
    throw new Error('Invalid progression values.');
  }

  const personality = options.personality ?? null;
  const skills = options.skills ?? [];
  validatePlayerSkills(skills);

  if (personality) {
    validatePlayerPersonality(personality);

    if (personality.playerId !== player.id ||
        personality.originalPosition !== potentialProfile.originalPosition) {
      throw new Error('Player personality does not match the original player profile.');
    }
  }

  return {
    playerId: player.id,
    originalPosition: potentialProfile.originalPosition,
    personality: personality ? {
      ...personality,
      traits: [...personality.traits],
      developmentPriorities: {
        ...personality.developmentPriorities
      }
    } : null,
    developmentPriorities: {
      ...(personality?.developmentPriorities ??
        potentialProfile.developmentPriorities)
    },
    level,
    experience,
    developmentPoints,
    baseAttributes: { ...potentialProfile.baseAttributes },
    attributes: { ...potentialProfile.currentAttributes },
    potentialAttributes: { ...potentialProfile.potentialAttributes },
    developmentStyle: potentialProfile.developmentStyle ?? 'BALANCED',
    skills: skills.map(skill => ({ ...skill })),
    positionMastery: positionMasteryProfile
  };
}

function validateDevelopmentProfile(profile) {
  if (!profile ||
      typeof profile.playerId !== 'string' ||
      !Number.isInteger(profile.level) ||
      profile.level < 1 ||
      profile.level > VORTEX_DEVELOPMENT_CONFIG.maxLevel ||
      !Number.isInteger(profile.experience) ||
      profile.experience < 0 ||
      !Number.isInteger(profile.developmentPoints) ||
      profile.developmentPoints < 0 ||
      !isValidAttributeSet(profile.attributes) ||
      !validatePositionMasteryProfile(profile.positionMastery) ||
      profile.positionMastery.playerId !== profile.playerId ||
      profile.positionMastery.originalPosition !== profile.originalPosition) {
    throw new Error('Invalid development profile.');
  }

  validatePlayerPotentialProfile({
    playerId: profile.playerId,
    originalPosition: profile.originalPosition,
    developmentPriorities: profile.developmentPriorities,
    baseAttributes: profile.baseAttributes,
    currentAttributes: profile.attributes,
    potentialAttributes: profile.potentialAttributes
  });

  if (profile.personality) {
    validatePlayerPersonality(profile.personality);

    if (profile.personality.playerId !== profile.playerId ||
        profile.personality.originalPosition !== profile.originalPosition) {
      throw new Error('Development personality does not match player profile.');
    }

    const personalityPriorities =
      profile.personality.developmentPriorities;
    const profilePriorities = profile.developmentPriorities ?? {};

    const keys = Object.keys(personalityPriorities);

    if (keys.length !== Object.keys(profilePriorities).length ||
        !keys.every(key =>
          profilePriorities[key] === personalityPriorities[key]
        )) {
      throw new Error('Development priorities do not match player personality.');
    }
  }

  return true;
}

export function addPlayerExperience(profile, amount) {
  validateDevelopmentProfile(profile);

  if (!Number.isInteger(amount) || amount < 0) {
    throw new Error('Experience must be a non-negative integer.');
  }

  const updated = {
    ...profile,
    personality: clonePlayerPersonality(profile.personality),
    baseAttributes: { ...profile.baseAttributes },
    attributes: { ...profile.attributes },
    potentialAttributes: { ...profile.potentialAttributes },
    skills: (profile.skills ?? []).map(skill => ({ ...skill })),
    positionMastery: clonePositionMasteryProfile(profile.positionMastery)
  };

  updated.experience += amount;
  let levelsGained = 0;

  while (updated.level < VORTEX_DEVELOPMENT_CONFIG.maxLevel) {
    const requiredXp = getXpForNextLevel(updated.level);

    if (updated.experience < requiredXp) break;

    updated.experience -= requiredXp;
    updated.level += 1;
    updated.developmentPoints +=
      VORTEX_DEVELOPMENT_CONFIG.developmentPointsPerLevel;
    levelsGained += 1;
  }

  if (updated.level === VORTEX_DEVELOPMENT_CONFIG.maxLevel) {
    updated.experience = 0;
  }

  return { profile: updated, levelsGained };
}

// Manual development: every attribute respects its individual potential.
export function upgradePlayerAttribute(profile, attribute, amount = 1) {
  validateDevelopmentProfile(profile);

  if (!V_RATING_ATTRIBUTE_KEYS.includes(attribute)) {
    throw new Error('Unknown player attribute.');
  }

  if (!Number.isInteger(amount) || amount < 1) {
    throw new Error('Upgrade amount must be positive.');
  }

  if (profile.developmentPoints < 1) {
    throw new Error('Not enough development points.');
  }

  const potentialProfile = {
    playerId: profile.playerId,
    originalPosition: profile.originalPosition,
    baseAttributes: profile.baseAttributes,
    currentAttributes: profile.attributes,
    developmentPriorities: { ...profile.developmentPriorities },
    potentialAttributes: profile.potentialAttributes
  };

  const improved = improvePotentialAttribute(
    potentialProfile,
    attribute,
    Math.min(amount, profile.developmentPoints)
  );

  return {
    ...profile,
    personality: clonePlayerPersonality(profile.personality),
    baseAttributes: { ...profile.baseAttributes },
    attributes: { ...improved.currentAttributes },
    potentialAttributes: { ...profile.potentialAttributes },
    skills: (profile.skills ?? []).map(skill => ({ ...skill })),
    positionMastery: clonePositionMasteryProfile(profile.positionMastery),
    developmentPoints: profile.developmentPoints - improved.actualGain,
    actualGain: improved.actualGain
  };
}

// Club inventory training: XP items increase level, not attributes directly.
export function trainPlayerWithItems(profile, inventory, selections) {
  validateDevelopmentProfile(profile);

  if (profile.level >= VORTEX_DEVELOPMENT_CONFIG.maxLevel) {
    throw new Error('Player has reached the maximum level.');
  }

  const consumed = consumeDevelopmentItems(inventory, selections);
  const progression = addPlayerExperience(
    profile,
    consumed.experienceGained
  );

  return {
    profile: progression.profile,
    inventory: consumed.inventory,
    experienceGained: consumed.experienceGained,
    levelsGained: progression.levelsGained
  };
}

// Automatic development: player-specific priorities, with individual potential caps.
export function autoDevelopPlayer(profile, priorityWeights = null) {
  validateDevelopmentProfile(profile);

  const effectivePriorities =
    priorityWeights ??
    profile.personality?.developmentPriorities ??
    profile.developmentPriorities ??
    {};

  if (!effectivePriorities || typeof effectivePriorities !== 'object' ||
      Array.isArray(effectivePriorities)) {
    throw new Error('Invalid automatic development priorities.');
  }

  for (const [attribute, weight] of Object.entries(effectivePriorities)) {
    if (!V_RATING_ATTRIBUTE_KEYS.includes(attribute) ||
        !Number.isFinite(weight) || weight < 0) {
      throw new Error('Invalid attribute priority.');
    }
  }

  const updated = {
    ...profile,
    personality: clonePlayerPersonality(profile.personality),
    baseAttributes: { ...profile.baseAttributes },
    attributes: { ...profile.attributes },
    potentialAttributes: { ...profile.potentialAttributes },
    skills: (profile.skills ?? []).map(skill => ({ ...skill })),
    positionMastery: clonePositionMasteryProfile(profile.positionMastery)
  };

  let pointsSpent = 0;
  const developmentLog = [];
  const gains = Object.fromEntries(
    V_RATING_ATTRIBUTE_KEYS.map(attribute => [attribute, 0])
  );

  while (updated.developmentPoints > 0) {
    const candidates = V_RATING_ATTRIBUTE_KEYS
      .filter(attribute =>
        updated.attributes[attribute] < updated.potentialAttributes[attribute]
      )
      .map(attribute => {
        const priority = effectivePriorities[attribute] ?? 1;
        const remaining =
          updated.potentialAttributes[attribute] -
          updated.attributes[attribute];

        return {
          attribute,
          score: priority * (1 + remaining / 20) /
            (1 + gains[attribute] * 0.75)
        };
      })
      .filter(item => item.score > 0)
      .sort((a, b) =>
        b.score - a.score ||
        a.attribute.localeCompare(b.attribute)
      );

    if (candidates.length === 0) break;

    const selected = candidates[0];
    const attribute = selected.attribute;

    updated.attributes[attribute] += 1;
    updated.developmentPoints -= 1;
    gains[attribute] += 1;
    pointsSpent += 1;

    developmentLog.push({
      attribute,
      newValue: updated.attributes[attribute]
    });
  }

  validateDevelopmentProfile(updated);

  return {
    profile: updated,
    pointsSpent,
    unusedPoints: updated.developmentPoints,
    developmentLog
  };
}


// Position adaptation training: V-CARD affects mastery gain only.
export function trainPlayerPosition(
  profile,
  position,
  baseGain,
  cardProfile
) {
  validateDevelopmentProfile(profile);

  if (!validatePlayerCardProfile(cardProfile)) {
    throw new Error('Invalid V-CARD profile.');
  }

  if (cardProfile.playerId !== profile.playerId) {
    throw new Error('V-CARD does not belong to this player.');
  }

  if (!Number.isInteger(baseGain) || baseGain <= 0) {
    throw new Error('Base training gain must be a positive integer.');
  }

  const cardDefinition = getCardDefinition(cardProfile.cardId);
  const adjustedGain = Math.max(
    1,
    Math.round(baseGain * cardDefinition.adaptationMultiplier)
  );

  const trained = trainPositionMastery(
    profile.positionMastery,
    position,
    adjustedGain
  );

  return {
    profile: {
      ...profile,
      personality: clonePlayerPersonality(profile.personality),
      developmentPriorities: { ...(profile.developmentPriorities ?? {}) },
      baseAttributes: { ...profile.baseAttributes },
      attributes: { ...profile.attributes },
      potentialAttributes: { ...profile.potentialAttributes },
      skills: (profile.skills ?? []).map(skill => ({ ...skill })),
      positionMastery: trained.profile
    },
    actualGain: trained.actualGain,
    adjustedGain
  };
}
