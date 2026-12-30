import { VORTEX_DATABASE } from './player-database.js';

export function createTeamSquad(clubId) {
  const club = VORTEX_DATABASE.clubs.find(item => item.id === clubId);

  if (!club) {
    throw new Error(`Unknown club: ${clubId}`);
  }

  const available = VORTEX_DATABASE.players.filter(
    player => player.club === clubId
  );

  const usedIds = new Set();

  function pick(position) {
    const player = available.find(
      item => item.position === position && !usedIds.has(item.id)
    );

    if (!player) {
      throw new Error(`Missing ${position} player for ${club.name}`);
    }

    usedIds.add(player.id);
    return player;
  }

  const starters = [
    pick('GK'),
    pick('CB'),
    pick('CB'),
    pick('RB'),
    pick('LB'),
    pick('CDM'),
    pick('CM'),
    pick('CAM'),
    pick('LW'),
    pick('RW'),
    pick('ST')
  ];

  const substitutes = available.filter(
    player => !usedIds.has(player.id)
  ).slice(0, 12);

  if (starters.length !== 11 || substitutes.length !== 12) {
    throw new Error(`Invalid squad size for ${club.name}`);
  }

  return {
    clubId: club.id,
    clubName: club.name,
    coach: club.coach ?? 'VORTEX COACH',
    formation: '4-3-3',
    starters,
    substitutes
  };
}
