// VORTEX FC - V-RATING 28
// Individual attribute weighting by playing position.

export const V_RATING_ATTRIBUTES = {
  attack: [
    'finishing', 'shotPower', 'longShots',
    'attackingPositioning', 'volleys'
  ],
  playmaking: [
    'shortPassing', 'longPassing', 'vision',
    'crossing', 'curve'
  ],
  technical: [
    'dribbling', 'ballControl', 'agility',
    'balance', 'weakFoot'
  ],
  defending: [
    'tackling', 'interceptions', 'defensiveAwareness',
    'strength', 'stamina'
  ],
  pace: ['sprintSpeed', 'acceleration'],
  goalkeeping: ['reflexes', 'diving', 'handling'],
  mental: ['leadership', 'composure', 'offBallMovement']
};

export const V_RATING_POSITION_WEIGHTS = {
  ST:  { attack: 38, playmaking: 12, technical: 18, defending: 2, pace: 8, goalkeeping: 0, mental: 22 },
  LW:  { attack: 25, playmaking: 15, technical: 25, defending: 3, pace: 17, goalkeeping: 0, mental: 15 },
  RW:  { attack: 25, playmaking: 15, technical: 25, defending: 3, pace: 17, goalkeeping: 0, mental: 15 },
  CAM: { attack: 18, playmaking: 27, technical: 20, defending: 5, pace: 8, goalkeeping: 0, mental: 22 },
  CM:  { attack: 10, playmaking: 25, technical: 15, defending: 15, pace: 10, goalkeeping: 0, mental: 25 },
  CDM: { attack: 3, playmaking: 17, technical: 10, defending: 35, pace: 8, goalkeeping: 0, mental: 27 },
  CB:  { attack: 2, playmaking: 8, technical: 8, defending: 50, pace: 10, goalkeeping: 0, mental: 22 },
  RB:  { attack: 8, playmaking: 15, technical: 12, defending: 30, pace: 18, goalkeeping: 0, mental: 17 },
  LB:  { attack: 8, playmaking: 15, technical: 12, defending: 30, pace: 18, goalkeeping: 0, mental: 17 },
  GK:  { attack: 0, playmaking: 5, technical: 5, defending: 15, pace: 5, goalkeeping: 45, mental: 25 }
};

// Relative importance of each attribute inside its category.
// These multipliers are normalized within each category.
export const V_RATING_ATTRIBUTE_WEIGHTS = {
  attack: {
    finishing: 1.8,
    shotPower: 1.3,
    longShots: 0.9,
    attackingPositioning: 1.5,
    volleys: 0.7
  },
  playmaking: {
    shortPassing: 1.5,
    longPassing: 1.0,
    vision: 1.6,
    crossing: 0.9,
    curve: 0.7
  },
  technical: {
    dribbling: 1.4,
    ballControl: 1.5,
    agility: 1.1,
    balance: 0.9,
    weakFoot: 1.1
  },
  defending: {
    tackling: 1.3,
    interceptions: 1.3,
    defensiveAwareness: 1.5,
    strength: 1.0,
    stamina: 0.9
  },
  pace: {
    sprintSpeed: 1.0,
    acceleration: 1.2
  },
  goalkeeping: {
    reflexes: 1.5,
    diving: 1.2,
    handling: 1.0
  },
  mental: {
    leadership: 0.8,
    composure: 1.4,
    offBallMovement: 1.3
  }
};

export const V_RATING_ATTRIBUTE_KEYS =
  Object.values(V_RATING_ATTRIBUTES).flat();

function getCategoryAttributeWeights(category) {
  const attributes = V_RATING_ATTRIBUTES[category];
  const multipliers = V_RATING_ATTRIBUTE_WEIGHTS[category];
  const total = attributes.reduce(
    (sum, key) => sum + multipliers[key], 0
  );

  return Object.fromEntries(
    attributes.map(key => [key, multipliers[key] / total])
  );
}

export function getIndividualPositionWeights(position) {
  const categoryWeights = V_RATING_POSITION_WEIGHTS[position];

  if (!categoryWeights) {
    throw new Error(`Unknown V-RATING position: ${position}`);
  }

  const result = {};

  for (const [category, categoryWeight] of Object.entries(categoryWeights)) {
    const individual = getCategoryAttributeWeights(category);

    for (const [attribute, share] of Object.entries(individual)) {
      result[attribute] = categoryWeight * share;
    }
  }

  return result;
}

export function validateVRatingAttributes(attributes) {
  if (!attributes || typeof attributes !== 'object') return false;

  return V_RATING_ATTRIBUTE_KEYS.every(key =>
    Number.isFinite(attributes[key]) &&
    attributes[key] >= 1 &&
    attributes[key] <= 100
  );
}

export function calculatePositionRating(attributes, position) {
  if (!V_RATING_POSITION_WEIGHTS[position]) {
    throw new Error(`Unknown V-RATING position: ${position}`);
  }

  if (!validateVRatingAttributes(attributes)) return null;

  const weights = getIndividualPositionWeights(position);

  const rating = V_RATING_ATTRIBUTE_KEYS.reduce(
    (sum, key) => sum + attributes[key] * weights[key] / 100,
    0
  );

  return Math.round(rating);
}

export function getPlayerPositionRatings(player) {
  if (!player?.attributes) return null;

  return Object.fromEntries(
    Object.keys(V_RATING_POSITION_WEIGHTS).map(position => [
      position,
      calculatePositionRating(player.attributes, position)
    ])
  );
}

export function getPositionFit(player, position) {
  const rating = calculatePositionRating(
    player?.attributes, position
  );

  if (rating === null) return null;

  const naturalRating = calculatePositionRating(
    player.attributes, player.position
  );

  if (naturalRating === null) return null;

  return {
    naturalPosition: player.position,
    playedPosition: position,
    naturalRating,
    positionRating: rating,
    difference: rating - naturalRating
  };
}


// Calculate the player's overall rating from individual attributes.
export function calculatePlayerOverall(attributes, position) {
  const rating = calculatePositionRating(attributes, position);

  if (rating === null) return null;

  return Math.max(60, Math.min(99, rating));
}

// Validate the official VORTEX FC overall rating range.
export function validatePlayerOverall(rating) {
  return Number.isInteger(rating) && rating >= 60 && rating <= 99;
}
