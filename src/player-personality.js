// VORTEX FC - VORTEX PERSONALITY
// Individual football identity and development priorities.

import { V_RATING_ATTRIBUTE_KEYS } from './player-rating.js';

const VALID_ORIGINAL_POSITIONS = Object.freeze([
  'ST', 'LW', 'RW', 'CAM', 'CM',
  'CDM', 'CB', 'RB', 'LB', 'GK'
]);


export function createPlayerPersonality(
  player,
  identity,
  developmentPriorities = {}
) {
  if (!player || typeof player.id !== 'string' || !player.id) {
    throw new Error('A valid player is required.');
  }

  const originalPosition = player.originalPosition ?? player.position;

  if (!VALID_ORIGINAL_POSITIONS.includes(originalPosition)) {
    throw new Error('A valid original player position is required.');
  }

  if (!identity || typeof identity !== 'object' ||
      Array.isArray(identity)) {
    throw new Error('A valid player identity is required.');
  }

  if (!identity.style || typeof identity.style !== 'string') {
    throw new Error('A player style is required.');
  }

  if (!developmentPriorities ||
      typeof developmentPriorities !== 'object' ||
      Array.isArray(developmentPriorities)) {
    throw new Error('Invalid development priorities.');
  }

  for (const [attribute, weight] of Object.entries(developmentPriorities)) {
    if (!V_RATING_ATTRIBUTE_KEYS.includes(attribute) ||
        !Number.isFinite(weight) || weight < 0) {
      throw new Error('Invalid player development priority.');
    }
  }

  return {
    playerId: player.id,
    originalPosition,
    style: identity.style,
    traits: Array.isArray(identity.traits)
      ? [...identity.traits]
      : [],
    developmentPriorities: { ...developmentPriorities }
  };
}

export function validatePlayerPersonality(personality) {
  if (!personality ||
      typeof personality.playerId !== 'string' ||
      !personality.playerId ||
      typeof personality.style !== 'string' ||
      !personality.style ||
      !Array.isArray(personality.traits) ||
      !personality.developmentPriorities ||
      typeof personality.developmentPriorities !== 'object' ||
      Array.isArray(personality.developmentPriorities)) {
    throw new Error('Invalid player personality.');
  }

  if (!VALID_ORIGINAL_POSITIONS.includes(personality.originalPosition)) {
    throw new Error('Invalid original player position.');
  }

  for (const [attribute, weight] of Object.entries(
    personality.developmentPriorities
  )) {
    if (!V_RATING_ATTRIBUTE_KEYS.includes(attribute) ||
        !Number.isFinite(weight) || weight < 0) {
      throw new Error('Invalid player development priority.');
    }
  }

  return true;
}
