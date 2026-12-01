window.Tejedora = window.Tejedora || {};

Tejedora.Animals = {
  // Arquitectura modular de especies: fácil de ampliar con conejos u otros animales
  SPECIES_REGISTRY: {
    sheep: {
      id: 'sheep',
      label: 'Oveja',
      productId: 'lana',
      productQty: 2,
      regrowHours: Tejedora.CONFIG.WOOL_REGROW_HOURS,
      feedItem: 'heno',
      xpReward: 12
    },
    rabbit: {
      id: 'rabbit',
      label: 'Conejo Angora',
      productId: 'lana',
      productQty: 1,
      regrowHours: 8,
      feedItem: 'heno',
      xpReward: 10
    }
  },

  createDefaultAnimals() {
    return [
      this.createAnimal('sheep', 'Copito', 8 * 16, 24 * 16, true)
    ];
  },

  createAnimal(species, name, x, y, hasWool = true) {
    return {
      id: `anim_${Date.now()}_${Math.floor(Math.random() * 9999)}`,
      species,
      name,
      x,
      y,
      hunger: 88,
      thirst: 88,
      wellbeing: 95,
      hasWool,
      woolProgress: hasWool ? 100 : 0,
      pettedToday: false,
      state: 'idle',
      facing: 'right',
      dirX: 0,
      dirY: 0,
      stateTimer: 1.5,
      animTimer: 0
    };
  },

  update(dtReal, isModalOpen) {
    if (isModalOpen) return;
    const st = Tejedora.State;
    const cfg = Tejedora.CONFIG;
    const deltaHours = (dtReal * cfg.GAME_MINUTES_PER_REAL_SEC) / 60;
    const map = Tejedora.Maps.getMap('world');
    const bounds = map.corralBounds;

    for (const a of st.animals) {
      const spec = this.SPECIES_REGISTRY[a.species] || this.SPECIES_REGISTRY.sheep;

      // Decay hunger & thirst
      a.hunger = Math.max(0, a.hunger - cfg.ANIMAL_DECAY_PER_HOUR.hunger * deltaHours);
      a.thirst = Math.max(0, a.thirst - cfg.ANIMAL_DECAY_PER_HOUR.thirst * deltaHours);

      // Consume from corral troughs if hungry or thirsty
      if (a.hunger < 65 && st.corralFeed > 0) {
        st.corralFeed = Math.max(0, st.corralFeed - 1);
        a.hunger = Math.min(100, a.hunger + 45);
        a.state = 'eat';
        a.stateTimer = 2.0;
        Tejedora.Save.markDirty();
      }
      if (a.thirst < 65 && st.corralWater > 0) {
        st.corralWater = Math.max(0, st.corralWater - 1);
        a.thirst = Math.min(100, a.thirst + 45);
        a.state = 'drink';
        a.stateTimer = 2.0;
        Tejedora.Save.markDirty();
      }

      // Wellbeing depends on hunger & thirst
      a.wellbeing = Math.round((a.hunger + a.thirst) / 2);

      // Wool regrowth when reasonably cared for
      if (!a.hasWool) {
        const rateMul = a.wellbeing >= 40 ? 1.0 : 0.45;
        a.woolProgress += (100 / spec.regrowHours) * deltaHours * rateMul;
        if (a.woolProgress >= 100) {
          a.woolProgress = 100;
          a.hasWool = true;
        }
      }

      // AI Movement inside corral (avoiding troughs at y~22.5)
      a.animTimer += dtReal;
      a.stateTimer -= dtReal;
      if (a.stateTimer <= 0) {
        const roll = Math.random();
        if (roll < 0.48) {
          a.state = 'walk';
          const angle = Math.random() * Math.PI * 2;
          a.dirX = Math.cos(angle);
          a.dirY = Math.sin(angle);
          a.facing = a.dirX >= 0 ? 'right' : 'left';
          a.stateTimer = 1.4 + Math.random() * 1.8;
        } else if (roll < 0.8) {
          a.state = 'idle';
          a.dirX = 0;
          a.dirY = 0;
          a.stateTimer = 1.5 + Math.random() * 2.2;
        } else {
          a.state = 'rest';
          a.dirX = 0;
          a.dirY = 0;
          a.stateTimer = 2.0 + Math.random() * 2.5;
        }
      }

      if (a.state === 'walk') {
        const speed = 18;
        const nx = Math.max(bounds.minX, Math.min(bounds.maxX, a.x + a.dirX * speed * dtReal));
        const ny = Math.max(bounds.minY, Math.min(bounds.maxY, a.y + a.dirY * speed * dtReal));
        // Avoid walking over troughs
        const nearComedero = Math.abs(nx - 6 * 16) < 20 && Math.abs(ny - 22.5 * 16) < 12;
        const nearBebedero = Math.abs(nx - 13 * 16) < 20 && Math.abs(ny - 22.5 * 16) < 12;
        if (!nearComedero && !nearBebedero) {
          a.x = nx;
          a.y = ny;
        } else {
          a.dirX *= -1;
          a.dirY *= -1;
        }
      }
    }
  },

  onNewDay() {
    for (const a of Tejedora.State.animals) {
      a.pettedToday = false;
      if (!a.hasWool && a.wellbeing >= 35) {
        a.woolProgress = Math.min(100, a.woolProgress + 60);
        if (a.woolProgress >= 100) a.hasWool = true;
      }
    }
  },

  petAnimal(animal) {
    if (!animal) return false;
    animal.state = 'idle';
    animal.stateTimer = 2.0;
    Tejedora.Audio.playSfx('pickup');
    Tejedora.Main.spawnFloatingText(animal.x, animal.y - 16, '❤️', '#ff7597');
    if (!animal.pettedToday) {
      animal.pettedToday = true;
      animal.wellbeing = Math.min(100, animal.wellbeing + 15);
      animal.hunger = Math.min(100, animal.hunger + 5);
      if (!animal.hasWool) {
        animal.woolProgress = Math.min(100, animal.woolProgress + 10);
        if (animal.woolProgress >= 100) animal.hasWool = true;
      }
      Tejedora.Crafting.addXp(6);
      Tejedora.HUD.notify(`Acariciaste con cariño a ${animal.name} (+15 bienestar, +6 XP).`, 'love');
    } else {
      Tejedora.HUD.notify(`${animal.name} mueve la colita feliz mientras la acaricias.`, 'love');
    }
    Tejedora.Save.markDirty();
    return true;
  },

  feedAnimalDirect(animal) {
    if (!animal) return false;
    if (animal.hunger >= 95) {
      Tejedora.HUD.notify(`${animal.name} ya está completamente satisfecha.`, 'warn');
      return false;
    }
    if (!Tejedora.Inventory.remove('heno', 1)) {
      Tejedora.Audio.playSfx('error');
      Tejedora.HUD.notify('No tienes forraje de heno en tu mochila.', 'error');
      return false;
    }
    animal.hunger = Math.min(100, animal.hunger + 45);
    animal.wellbeing = Math.round((animal.hunger + animal.thirst) / 2);
    animal.state = 'eat';
    animal.stateTimer = 2.0;
    Tejedora.Audio.playSfx('pickup');
    Tejedora.Main.spawnFloatingText(animal.x, animal.y - 14, '+Heno', '#f5cb5c');
    Tejedora.HUD.notify(`Alimentaste directamente a ${animal.name}.`, 'success');
    Tejedora.Save.markDirty();
    return true;
  },

  fillComedero() {
    const st = Tejedora.State;
    if (st.corralFeed >= st.troughMax) {
      Tejedora.HUD.notify('El comedero ya está lleno de heno.', 'warn');
      return;
    }
    if (!Tejedora.Inventory.has('heno', 1)) {
      Tejedora.Audio.playSfx('error');
      Tejedora.HUD.notify('No tienes forraje de heno. Cómpralo en "La Espiga Dorada" en la villa.', 'error');
      return;
    }
    Tejedora.Inventory.remove('heno', 1);
    st.corralFeed = Math.min(st.troughMax, st.corralFeed + 2);
    Tejedora.Audio.playSfx('pickup');
    Tejedora.HUD.notify(`Llenaste el comedero con heno (${st.corralFeed}/${st.troughMax} raciones).`, 'success');
    Tejedora.Save.markDirty();
  },

  fillBebedero() {
    const st = Tejedora.State;
    if (st.corralWater >= st.troughMax) {
      Tejedora.HUD.notify('El bebedero ya tiene suficiente agua limpia.', 'warn');
      return;
    }
    if (st.waterBucket <= 0) {
      Tejedora.Audio.playSfx('error');
      Tejedora.HUD.notify('Tu cubo está vacío. Acércate al pozo de la granja para llenarlo gratis.', 'warn');
      return;
    }
    st.waterBucket -= 1;
    st.corralWater = Math.min(st.troughMax, st.corralWater + 2);
    Tejedora.Audio.playSfx('water');
    Tejedora.HUD.notify(`Abasteciste el bebedero (${st.corralWater}/${st.troughMax} agua).`, 'success');
    Tejedora.Save.markDirty();
  },

  shearAnimal(animal) {
    const spec = this.SPECIES_REGISTRY[animal.species] || this.SPECIES_REGISTRY.sheep;
    if (!animal.hasWool) {
      Tejedora.Audio.playSfx('error');
      Tejedora.HUD.notify(`${animal.name} aún está recuperando su lana (${Math.floor(animal.woolProgress)}%).`, 'warn');
      return false;
    }
    const cost = Tejedora.CONFIG.ENERGY_COSTS.shear;
    if (!Tejedora.Needs.canSpendEnergy(cost)) return false;

    Tejedora.Needs.spendEnergy(cost);
    animal.hasWool = false;
    animal.woolProgress = 0;
    const qty = animal.wellbeing >= 70 ? spec.productQty : 1;
    Tejedora.Inventory.add(spec.productId, qty);
    Tejedora.Crafting.addXp(spec.xpReward);
    Tejedora.Audio.playSfx('shear');
    Tejedora.Main.spawnFloatingText(animal.x, animal.y - 14, `+${qty} Lana`, '#fff7d1');
    Tejedora.HUD.notify(`Esquilaste a ${animal.name} y obtuviste +${qty} de Lana.`, 'success');
    Tejedora.Save.markDirty();
    return true;
  },

  buySheep() {
    const st = Tejedora.State;
    const cost = 110;
    if (st.animals.length >= st.barnCapacity) {
      Tejedora.Audio.playSfx('error');
      Tejedora.HUD.notify(`Tu granero está al máximo (${st.barnCapacity}). Amplíalo primero.`, 'error');
      return false;
    }
    if (st.coins < cost) {
      Tejedora.Audio.playSfx('error');
      Tejedora.HUD.notify(`Necesitas ${cost} monedas para comprar una oveja.`, 'error');
      return false;
    }
    st.coins -= cost;
    const namePool = Tejedora.SHEEP_NAMES;
    const used = new Set(st.animals.map((a) => a.name));
    const chosen = namePool.find((n) => !used.has(n)) || `Oveja ${st.animals.length + 1}`;
    const offset = (st.animals.length % 4) * 20;
    const sheep = this.createAnimal('sheep', chosen, 7 * 16 + offset, 25 * 16, true);
    st.animals.push(sheep);
    Tejedora.Audio.playSfx('coin');
    Tejedora.HUD.notify(`¡${chosen} se unió a tu corral!`, 'success');
    Tejedora.Save.saveNow();
    return true;
  }
};
