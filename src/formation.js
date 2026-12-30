export const FORMATION_433 = {
  GK:  { x: 0, z: 46 },
  CB1: { x: -9, z: 34 },
  CB2: { x: 9, z: 34 },
  RB:  { x: 23, z: 32 },
  LB:  { x: -23, z: 32 },
  CDM: { x: 0, z: 20 },
  CM1: { x: -12, z: 10 },
  CAM: { x: 12, z: 10 },
  LW:  { x: -20, z: -5 },
  RW:  { x: 20, z: -5 },
  ST:  { x: 0, z: -12 }
};

export function getFormationPosition(index, isAway = false) {
  const position = Object.values(FORMATION_433)[index];

  if (!position) {
    throw new Error(`Invalid formation position: ${index}`);
  }

  return {
    x: position.x,
    z: isAway ? -position.z : position.z
  };
}
