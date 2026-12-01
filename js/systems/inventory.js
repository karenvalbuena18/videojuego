window.Tejedora = window.Tejedora || {};

Tejedora.Inventory = {
  getCount(itemId) {
    return (Tejedora.State.inventory[itemId] || 0);
  },

  has(itemId, qty = 1) {
    return this.getCount(itemId) >= qty;
  },

  add(itemId, qty = 1) {
    if (!Tejedora.ITEMS[itemId] || qty <= 0) return false;
    Tejedora.State.inventory[itemId] = (Tejedora.State.inventory[itemId] || 0) + qty;
    Tejedora.Save.markDirty();
    return true;
  },

  remove(itemId, qty = 1) {
    if (qty <= 0) return true;
    const cur = this.getCount(itemId);
    if (cur < qty) return false;
    const next = cur - qty;
    if (next <= 0) {
      delete Tejedora.State.inventory[itemId];
    } else {
      Tejedora.State.inventory[itemId] = next;
    }
    Tejedora.Save.markDirty();
    return true;
  },

  listAll(category = 'all') {
    const out = [];
    for (const [id, qty] of Object.entries(Tejedora.State.inventory)) {
      if (qty <= 0) continue;
      const meta = Tejedora.ITEMS[id];
      if (!meta) continue;
      if (category === 'all' || meta.category === category) {
        out.push({ ...meta, qty });
      }
    }
    return out;
  },

  consumeFood(itemId) {
    const item = Tejedora.ITEMS[itemId];
    if (!item || !item.hungerRestore) return false;
    if (!this.remove(itemId, 1)) return false;

    const needs = Tejedora.State.needs;
    needs.hunger = Math.min(100, needs.hunger + item.hungerRestore);
    if (item.energyRestore) {
      needs.energy = Math.min(100, needs.energy + item.energyRestore);
    }
    Tejedora.Audio.playSfx('pickup');
    Tejedora.HUD.notify(`Comiste ${item.name} (+${item.hungerRestore} hambre${item.energyRestore ? `, +${item.energyRestore} energía` : ''}).`, 'success');
    Tejedora.HUD.refresh();
    return true;
  }
};
