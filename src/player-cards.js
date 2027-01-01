// VORTEX FC - V-CARD SYSTEM
// Card identity is independent from V-RATING.

export const VORTEX_CARD_TYPES = Object.freeze({
  PROSPECT: 'PROSPECT',
  PROFESSIONAL: 'PROFESSIONAL',
  ELITE: 'ELITE',
  WORLD_CLASS: 'WORLD CLASS',
  LEGENDARY: 'LEGENDARY',
  VORTEX_ICON: 'VORTEX ICON'
});

export const VORTEX_CARD_DEFINITIONS = Object.freeze([
  {
    id: 'prospect',
    name: VORTEX_CARD_TYPES.PROSPECT,
    tier: 1,
    adaptationRank: 1,
    adaptationMultiplier: 0.80
  },
  {
    id: 'professional',
    name: VORTEX_CARD_TYPES.PROFESSIONAL,
    tier: 2,
    adaptationRank: 2,
    adaptationMultiplier: 0.90
  },
  {
    id: 'elite',
    name: VORTEX_CARD_TYPES.ELITE,
    tier: 3,
    adaptationRank: 3,
    adaptationMultiplier: 1.00
  },
  {
    id: 'world-class',
    name: VORTEX_CARD_TYPES.WORLD_CLASS,
    tier: 4,
    adaptationRank: 4,
    adaptationMultiplier: 1.10
  },
  {
    id: 'legendary',
    name: VORTEX_CARD_TYPES.LEGENDARY,
    tier: 5,
    adaptationRank: 5,
    adaptationMultiplier: 1.20
  },
  {
    id: 'vortex-icon',
    name: VORTEX_CARD_TYPES.VORTEX_ICON,
    tier: 6,
    adaptationRank: 6,
    adaptationMultiplier: 1.30
  }
]);

export function getCardDefinition(cardId) {
  return VORTEX_CARD_DEFINITIONS.find(card => card.id === cardId) ?? null;
}

export function createPlayerCardProfile(player, cardId) {
  if (!player || typeof player.id !== 'string' || !player.id) {
    throw new Error('A valid player is required.');
  }

  const definition = getCardDefinition(cardId);

  if (!definition) {
    throw new Error(`Unknown V-CARD type: ${cardId}`);
  }

  return {
    playerId: player.id,
    cardId: definition.id,
    cardType: definition.name,
    cardTier: definition.tier
  };
}

export function validatePlayerCardProfile(profile) {
  if (
    !profile ||
    typeof profile.playerId !== 'string' ||
    !profile.playerId
  ) {
    return false;
  }

  const definition = getCardDefinition(profile.cardId);

  return Boolean(
    definition &&
    profile.cardType === definition.name &&
    profile.cardTier === definition.tier
  );
}
