// VORTEX FC - VORTEX EVOLUTION
// Individual player attribute potential engine.

import { V_RATING_ATTRIBUTE_KEYS } from './player-rating.js';

export const VORTEX_POTENTIAL_CONFIG = Object.freeze({
  maximumAttribute: 99
});

function validateAttributeSet(attributes, label) {
  if (!attributes || typeof attributes !== 'object') {
    throw new Error(`${label} must be an object.`);
  }

  for (const key of V_RATING_ATTRIBUTE_KEYS) {
    const value = attributes[key];

    if (!Number.isInteger(value) || value < 1 ||
        value > VORTEX_POTENTIAL_CONFIG.maximumAttribute) {
      throw new Error(`Invalid ${label}: ${key}`);
    }
  }

  return true;
}

export function createPlayerPotentialProfile(
  player,
  baseAttributes,
  potentialAttributes,
  developmentPriorities = {}
) {
  if (!player || typeof player.id !== 'string' || !player.id) {
    throw new Error('A valid player is required.');
  }

  const validPositions = [
    'ST', 'LW', 'RW', 'CAM', 'CM',
    'CDM', 'CB', 'RB', 'LB', 'GK'
  ];

  const originalPosition = player.originalPosition ?? player.position;

  if (!validPositions.includes(originalPosition)) {
    throw new Error('A valid original player position is required.');
  }

  validateAttributeSet(baseAttributes, 'base attributes');
  validateAttributeSet(potentialAttributes, 'potential attributes');

  for (const key of V_RATING_ATTRIBUTE_KEYS) {
    if (potentialAttributes[key] < baseAttributes[key]) {
      throw new Error(`Potential cannot be below base: ${key}`);
    }
  }

  if (!developmentPriorities ||
      typeof developmentPriorities !== 'object' ||
      Array.isArray(developmentPriorities)) {
    throw new Error('Invalid development priorities.');
  }

  for (const [attribute, weight] of Object.entries(developmentPriorities)) {
    if (!V_RATING_ATTRIBUTE_KEYS.includes(attribute) ||
        !Number.isFinite(weight) || weight < 0) {
      throw new Error('Invalid development priority.');
    }
  }

  return {
    playerId: player.id,
    originalPosition,
    baseAttributes: { ...baseAttributes },
    currentAttributes: { ...baseAttributes },
    potentialAttributes: { ...potentialAttributes },
    developmentStyle: 'BALANCED',
    developmentPriorities: { ...developmentPriorities }
  };
}

export function validatePlayerPotentialProfile(profile) {
  if (!profile || typeof profile.playerId !== 'string' || !profile.playerId) {
    throw new Error('Invalid player potential profile.');
  }

  const validPositions = [
    'ST', 'LW', 'RW', 'CAM', 'CM',
    'CDM', 'CB', 'RB', 'LB', 'GK'
  ];

  if (!validPositions.includes(profile.originalPosition)) {
    throw new Error('Invalid original player position.');
  }

  if (!profile.developmentPriorities ||
      typeof profile.developmentPriorities !== 'object' ||
      Array.isArray(profile.developmentPriorities)) {
    throw new Error('Invalid development priorities.');
  }

  for (const [attribute, weight] of Object.entries(profile.developmentPriorities)) {
    if (!V_RATING_ATTRIBUTE_KEYS.includes(attribute) ||
        !Number.isFinite(weight) || weight < 0) {
      throw new Error('Invalid development priority.');
    }
  }

  validateAttributeSet(profile.baseAttributes, 'base attributes');
  validateAttributeSet(profile.currentAttributes, 'current attributes');
  validateAttributeSet(profile.potentialAttributes, 'potential attributes');

  for (const key of V_RATING_ATTRIBUTE_KEYS) {
    if (profile.currentAttributes[key] < profile.baseAttributes[key] ||
        profile.currentAttributes[key] > profile.potentialAttributes[key] ||
        profile.potentialAttributes[key] < profile.baseAttributes[key]) {
      throw new Error(`Invalid attribute progression: ${key}`);
    }
  }

  return true;
}

export function improvePotentialAttribute(profile, attribute, amount = 1) {
  validatePlayerPotentialProfile(profile);

  if (!V_RATING_ATTRIBUTE_KEYS.includes(attribute)) {
    throw new Error('Unknown player attribute.');
  }

  if (!Number.isInteger(amount) || amount < 1) {
    throw new Error('Upgrade amount must be positive.');
  }

  const current = profile.currentAttributes[attribute];
  const potential = profile.potentialAttributes[attribute];
  const actualGain = Math.min(amount, potential - current);

  if (actualGain <= 0) {
    throw new Error(`Player reached potential for ${attribute}.`);
  }

  return {
    ...profile,
    baseAttributes: { ...profile.baseAttributes },
    currentAttributes: {
      ...profile.currentAttributes,
      [attribute]: current + actualGain
    },
    potentialAttributes: { ...profile.potentialAttributes },
    actualGain
  };
}
