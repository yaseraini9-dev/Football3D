import assert from 'node:assert/strict';
import { V_RATING_ATTRIBUTE_KEYS } from './src/player-rating.js';
import { createPlayerPersonality } from './src/player-personality.js';
import { createPlayerPotentialProfile } from './src/player-potential.js';
import {
  createPlayerDevelopmentProfile,
  addPlayerExperience,
  upgradePlayerAttribute,
  autoDevelopPlayer
} from './src/player-development.js';

const player = { id: 'TEST_VORTEX_001', position: 'LW' };
const base = Object.fromEntries(V_RATING_ATTRIBUTE_KEYS.map(key => [key, 60]));
const potential = Object.fromEntries(V_RATING_ATTRIBUTE_KEYS.map(key => [key, 80]));
const priorities = { dribbling: 5, ballControl: 4, vision: 3 };

const personality = createPlayerPersonality(
  player,
  { style: 'CREATIVE_WINGER', traits: ['Dribbling', 'Creativity'] },
  priorities
);

const potentialProfile = createPlayerPotentialProfile(player, base, potential, priorities);
const profile = createPlayerDevelopmentProfile(
  player,
  potentialProfile,
  { personality, developmentPoints: 3 }
);

function checkIndependent(label, result) {
  assert.notEqual(result.personality, profile.personality);
  assert.notEqual(result.personality.traits, profile.personality.traits);
  assert.notEqual(result.personality.developmentPriorities, profile.personality.developmentPriorities);

  result.personality.traits.push('TEST_ONLY');
  result.personality.developmentPriorities.dribbling = 99;

  assert.equal(profile.personality.traits.includes('TEST_ONLY'), false);
  assert.equal(profile.personality.developmentPriorities.dribbling, 5);
  console.log(`PASS: ${label}`);
}

checkIndependent('Experience progression', addPlayerExperience(profile, 10).profile);
checkIndependent('Manual attribute upgrade', upgradePlayerAttribute(profile, 'dribbling', 1));
checkIndependent('Automatic development', autoDevelopPlayer(profile).profile);

console.log('SUCCESS: All personality clone tests passed.');
