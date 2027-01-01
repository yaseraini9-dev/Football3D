// VORTEX FC - VORTEX EVOLUTION
// Development items inventory.

export const VORTEX_DEVELOPMENT_ITEMS = Object.freeze({
  XP_SMALL: Object.freeze({
    id: 'xp-small',
    name: 'Training Card S',
    experience: 100,
    rarity: 'COMMON'
  }),
  XP_MEDIUM: Object.freeze({
    id: 'xp-medium',
    name: 'Training Card M',
    experience: 500,
    rarity: 'RARE'
  }),
  XP_LARGE: Object.freeze({
    id: 'xp-large',
    name: 'Training Card L',
    experience: 1000,
    rarity: 'EPIC'
  })
});

const ITEMS_BY_ID = Object.freeze(
  Object.fromEntries(
    Object.values(VORTEX_DEVELOPMENT_ITEMS).map(item => [
      item.id,
      item
    ])
  )
);

export function createDevelopmentInventory(initialItems = {}) {
  const inventory = {};

  for (const [itemId, quantity] of Object.entries(initialItems)) {
    if (!ITEMS_BY_ID[itemId]) {
      throw new Error(`Unknown development item: ${itemId}`);
    }

    if (!Number.isInteger(quantity) || quantity < 0) {
      throw new Error('Item quantity must be a non-negative integer.');
    }

    inventory[itemId] = quantity;
  }

  return inventory;
}

export function addDevelopmentItem(inventory, itemId, quantity = 1) {
  if (!inventory || typeof inventory !== 'object') {
    throw new Error('A valid development inventory is required.');
  }

  if (!ITEMS_BY_ID[itemId]) {
    throw new Error(`Unknown development item: ${itemId}`);
  }

  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error('Quantity must be a positive integer.');
  }

  return {
    ...inventory,
    [itemId]: (inventory[itemId] ?? 0) + quantity
  };
}

export function consumeDevelopmentItems(inventory, selections) {
  if (!inventory || typeof inventory !== 'object') {
    throw new Error('A valid development inventory is required.');
  }

  if (!Array.isArray(selections) || selections.length === 0) {
    throw new Error('Select at least one development item.');
  }

  const updatedInventory = { ...inventory };
  let totalExperience = 0;

  for (const selection of selections) {
    const { itemId, quantity } = selection ?? {};
    const item = ITEMS_BY_ID[itemId];

    if (!item) {
      throw new Error(`Unknown development item: ${itemId}`);
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error('Selected quantity must be positive.');
    }

    const available = updatedInventory[itemId] ?? 0;

    if (available < quantity) {
      throw new Error(`Not enough items: ${itemId}`);
    }

    updatedInventory[itemId] = available - quantity;
    totalExperience += item.experience * quantity;
  }

  return {
    inventory: updatedInventory,
    experienceGained: totalExperience
  };
}
