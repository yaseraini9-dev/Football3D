import { V_RATING_POSITION_WEIGHTS } from './player-rating.js';

// VORTEX FC - POSITION MASTERY

export const VORTEX_POSITION_MASTERY_CONFIG = Object.freeze({
  minimum: 0,
  maximum: 99,
  originalPositionMastery: 99
});

const VALID_POSITIONS = Object.keys(V_RATING_POSITION_WEIGHTS);

export function createPositionMasteryProfile(player, initialMastery = {}) {
  if (!player || typeof player.id !== 'string' || !player.id) {
    throw new Error('A valid player is required.');
  }

  const originalPosition = player.originalPosition ?? player.position;

  if (!VALID_POSITIONS.includes(originalPosition)) {
    throw new Error('Invalid original player position.');
  }

  if (!initialMastery || typeof initialMastery !== 'object' ||
      Array.isArray(initialMastery)) {
    throw new Error('Initial position mastery must be an object.');
  }

  for (const [position, value] of Object.entries(initialMastery)) {
    if (!VALID_POSITIONS.includes(position) ||
        !Number.isInteger(value) || value < 0 || value > 99) {
      throw new Error('Invalid initial position mastery.');
    }
  }

  if (initialMastery[originalPosition] !== undefined &&
      initialMastery[originalPosition] !== 99) {
    throw new Error('Original position mastery must be 99.');
  }

  const mastery = Object.fromEntries(
    VALID_POSITIONS.map(position => [
      position,
      position === originalPosition
        ? 99
        : (initialMastery[position] ?? 0)
    ])
  );

  return {
    playerId: player.id,
    originalPosition,
    mastery
  };
}

export function validatePositionMasteryProfile(profile) {
  if (!profile || typeof profile.playerId !== 'string' ||
      !VALID_POSITIONS.includes(profile.originalPosition) ||
      !profile.mastery || typeof profile.mastery !== 'object') {
    return false;
  }

  return VALID_POSITIONS.every(position =>
    Number.isInteger(profile.mastery[position]) &&
    profile.mastery[position] >= 0 &&
    profile.mastery[position] <= 99 &&
    (position !== profile.originalPosition ||
      profile.mastery[position] === 99)
  );
}

export function trainPositionMastery(profile, position, gain) {
  if (!validatePositionMasteryProfile(profile)) {
    throw new Error('Invalid position mastery profile.');
  }

  if (!VALID_POSITIONS.includes(position)) {
    throw new Error('Unknown position.');
  }

  if (!Number.isInteger(gain) || gain <= 0) {
    throw new Error('Training gain must be a positive integer.');
  }

  const current = profile.mastery[position];
  const actualGain = Math.min(
    gain,
    VORTEX_POSITION_MASTERY_CONFIG.maximum - current
  );

  if (actualGain === 0) {
    throw new Error('Position mastery is already at maximum.');
  }

  return {
    profile: {
      ...profile,
      mastery: {
        ...profile.mastery,
        [position]: current + actualGain
      }
    },
    actualGain
  };
}
