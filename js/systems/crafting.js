window.Tejedora = window.Tejedora || {};

Tejedora.Crafting = {
  getXpForNextLevel(level) {
    const curve = Tejedora.CONFIG.LEVEL_XP_CURVE;
    if (level < curve.length) return curve[level];
    return curve[curve.length - 1] + (level - curve.length + 1) * 400;
  },

  addXp(amount) {
    const st = Tejedora.State;
    st.xp += amount;
    let leveledUp = false;
    while (st.xp >= this.getXpForNextLevel(st.level)) {
      st.xp -= this.getXpForNextLevel(st.level);
      st.level += 1;
      leveledUp = true;
    }
    if (leveledUp) {
      Tejedora.Audio.playSfx('levelup');
      Tejedora.HUD.notify(`🎉 ¡Subiste al Nivel ${st.level}! Revisa nuevas recetas y mejoras desbloqueadas.`, 'success');
      // Refresh available orders to include newly unlocked crafts
      Tejedora.Economy.ensureAvailableOrders();
    }
    Tejedora.Save.markDirty();
  },

  isRecipeUnlocked(recipe) {
    return Tejedora.State.level >= recipe.unlockLevel;
  },

  getMaxCraftable(recipe) {
    if (!this.isRecipeUnlocked(recipe)) return 0;
    let maxQty = Infinity;
    for (const [ingId, reqQty] of Object.entries(recipe.ingredients)) {
      const have = Tejedora.Inventory.getCount(ingId);
      maxQty = Math.min(maxQty, Math.floor(have / reqQty));
    }
    return maxQty === Infinity ? 0 : maxQty;
  },

  craft(recipeId, count = 1) {
    const recipe = Tejedora.RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return false;

    if (!this.isRecipeUnlocked(recipe)) {
      Tejedora.Audio.playSfx('error');
      Tejedora.HUD.notify(`Necesitas Nivel ${recipe.unlockLevel} para tejer ${recipe.name}.`, 'error');
      return false;
    }

    const max = this.getMaxCraftable(recipe);
    if (max < count || count <= 0) {
      Tejedora.Audio.playSfx('error');
      Tejedora.HUD.notify('No tienes suficientes materiales para fabricar eso.', 'error');
      return false;
    }

    const energyPer = Tejedora.State.upgrades.includes('loom_pro')
      ? Math.max(1, Math.floor(recipe.energyCost / 2))
      : recipe.energyCost;
    const totalEnergy = energyPer * count;
    if (!Tejedora.Needs.canSpendEnergy(totalEnergy)) return false;

    Tejedora.Needs.spendEnergy(totalEnergy);
    for (const [ingId, reqQty] of Object.entries(recipe.ingredients)) {
      Tejedora.Inventory.remove(ingId, reqQty * count);
    }

    const qtyProduced = recipe.outputQty * count;
    Tejedora.Inventory.add(recipe.outputId, qtyProduced);

    const bonusXp = Tejedora.State.upgrades.includes('loom_pro') ? 5 : 0;
    this.addXp((recipe.xpReward + bonusXp) * count);

    Tejedora.Audio.playSfx('craft');
    Tejedora.HUD.notify(`🧶 Tejiste ${qtyProduced} × ${recipe.name}!`, 'success');
    Tejedora.Save.saveNow();
    return true;
  },

  canBuyUpgrade(upg) {
    const st = Tejedora.State;
    if (st.upgrades.includes(upg.id)) return { ok: false, reason: 'Ya adquirida' };
    if (st.level < upg.minLevel) return { ok: false, reason: `Requiere Nivel ${upg.minLevel}` };
    if (upg.requires && !st.upgrades.includes(upg.requires)) return { ok: false, reason: 'Requiere mejora previa' };
    if (st.coins < upg.price) return { ok: false, reason: `Faltan ${upg.price - st.coins} monedas` };
    return { ok: true, reason: '' };
  },

  buyUpgrade(upgradeId) {
    const upg = Tejedora.UPGRADES.find((u) => u.id === upgradeId);
    if (!upg) return false;
    const check = this.canBuyUpgrade(upg);
    if (!check.ok) {
      Tejedora.Audio.playSfx('error');
      Tejedora.HUD.notify(check.reason, 'error');
      return false;
    }

    const st = Tejedora.State;
    st.coins -= upg.price;
    st.upgrades.push(upg.id);

    if (upg.effectType === 'barnCapacity') {
      st.barnCapacity = upg.effectValue;
      st.barnLevel = upg.id === 'barn_lv3' ? 3 : 2;
    } else if (upg.effectType === 'troughCapacity') {
      st.troughMax = upg.effectValue;
    }

    Tejedora.Audio.playSfx('levelup');
    Tejedora.HUD.notify(`🏡 ¡Mejora instalada: ${upg.name}!`, 'success');
    Tejedora.Save.saveNow();
    return true;
  }
};
