window.Tejedora = window.Tejedora || {};

Tejedora.Trees = {
  SPECIES: {
    manzano: { id: 'manzano', name: 'Manzano', fruitId: 'manzana', yieldMin: 1, yieldMax: 2, xpReward: 8 },
    peral:   { id: 'peral',   name: 'Peral',   fruitId: 'pera',    yieldMin: 1, yieldMax: 2, xpReward: 9 },
    ciruelo: { id: 'ciruelo', name: 'Ciruelo', fruitId: 'ciruela', yieldMin: 1, yieldMax: 2, xpReward: 10 }
  },

  createDefaultTrees() {
    const spots = [
      ['tree_1', 'manzano', 17, 7],
      ['tree_2', 'manzano', 19, 12],
      ['tree_3', 'peral',   19, 19],
      ['tree_4', 'manzano', 17, 25],
      ['tree_5', 'peral',   16, 30],
      ['tree_6', 'ciruelo', 13, 31],
      ['tree_7', 'ciruelo', 20, 29],
      // Algunos árboles también embellecen la villa y son recolectables
      ['tree_8', 'manzano', 27, 24],
      ['tree_9', 'ciruelo', 47, 17]
    ];
    return spots.map(([id, species, tx, ty]) => ({
      id,
      species,
      x: tx * 16 + 8,
      y: ty * 16 + 8,
      hasFruits: true,
      regrowProgress: 100,
      shakeTimer: 0
    }));
  },

  update(dtReal, isModalOpen) {
    if (isModalOpen) return;
    const deltaHours = (dtReal * Tejedora.CONFIG.GAME_MINUTES_PER_REAL_SEC) / 60;
    const regrowHours = Tejedora.CONFIG.TREE_REGROW_HOURS;

    for (const t of Tejedora.State.trees) {
      if (t.shakeTimer > 0) {
        t.shakeTimer = Math.max(0, t.shakeTimer - dtReal);
      }
      if (!t.hasFruits) {
        t.regrowProgress += (100 / regrowHours) * deltaHours;
        if (t.regrowProgress >= 100) {
          t.regrowProgress = 100;
          t.hasFruits = true;
        }
      }
    }
  },

  onNewDay() {
    for (const t of Tejedora.State.trees) {
      if (!t.hasFruits) {
        t.regrowProgress = Math.min(100, t.regrowProgress + 75);
        if (t.regrowProgress >= 100) t.hasFruits = true;
      }
    }
  },

  interactTree(tree) {
    const spec = this.SPECIES[tree.species] || this.SPECIES.manzano;
    if (!tree.hasFruits) {
      tree.shakeTimer = 0.25;
      Tejedora.Audio.playSfx('shake');
      Tejedora.HUD.notify(`Este ${spec.name.toLowerCase()} aún no tiene frutos maduros (${Math.floor(tree.regrowProgress)}%).`, 'warn');
      return false;
    }

    const cost = Tejedora.CONFIG.ENERGY_COSTS.shakeTree;
    if (!Tejedora.Needs.canSpendEnergy(cost)) return false;

    Tejedora.Needs.spendEnergy(cost);
    tree.hasFruits = false;
    tree.regrowProgress = 0;
    tree.shakeTimer = 0.45;
    Tejedora.Audio.playSfx('shake');

    const count = spec.yieldMin + Math.floor(Math.random() * (spec.yieldMax - spec.yieldMin + 1));
    for (let i = 0; i < count; i++) {
      const offsetX = (i === 0 ? -12 : 12) + (Math.random() * 8 - 4);
      const offsetY = 10 + Math.random() * 6;
      Tejedora.State.groundDrops.push({
        id: `drop_${Date.now()}_${i}_${Math.floor(Math.random() * 999)}`,
        itemId: spec.fruitId,
        qty: 1,
        x: tree.x + offsetX,
        y: tree.y + offsetY
      });
    }

    Tejedora.Main.spawnLeafBurst(tree.x, tree.y - 16);
    Tejedora.HUD.notify(`Sacudiste el ${spec.name}: cayeron ${count} frutos al suelo. ¡Haz clic en ellos para recogerlos!`, 'success');
    Tejedora.Save.markDirty();
    return true;
  },

  pickupDrop(drop) {
    const idx = Tejedora.State.groundDrops.findIndex((d) => d.id === drop.id);
    if (idx === -1) return false;
    Tejedora.State.groundDrops.splice(idx, 1);

    const item = Tejedora.ITEMS[drop.itemId];
    Tejedora.Inventory.add(drop.itemId, drop.qty);
    Tejedora.Crafting.addXp(8);
    Tejedora.Audio.playSfx('pickup');
    Tejedora.Main.spawnFloatingText(drop.x, drop.y - 10, `+${drop.qty} ${item ? item.name : drop.itemId}`, '#ffe98a');
    Tejedora.HUD.notify(`Recogiste ${drop.qty} × ${item ? item.name : drop.itemId}.`, 'success');
    Tejedora.Save.markDirty();
    return true;
  }
};
