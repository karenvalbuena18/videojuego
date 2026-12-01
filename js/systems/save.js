window.Tejedora = window.Tejedora || {};

Tejedora.Save = {
  _dirty: false,
  _autoTimer: 0,

  createInitialState() {
    const rels = {};
    for (const id of Object.keys(Tejedora.NPCS)) {
      rels[id] = {
        affinity: 0,
        stage: 'desconocido',
        giftedToday: false,
        flirtedToday: false,
        datedOnce: false,
        giftsReceived: 0,
        memory: [],
        talkedTopics: []
      };
    }

    return {
      version: 1,
      day: 1,
      timeMinutes: Tejedora.CONFIG.DAY_START_MINUTES,
      coins: Tejedora.CONFIG.STARTING_COINS,
      level: 1,
      xp: 0,
      currentMap: 'world',
      player: {
        x: 6.5 * 16,
        y: 9.2 * 16,
        dir: 'down'
      },
      needs: {
        energy: 100,
        hunger: 100,
        thirst: 100,
        sleep: 100
      },
      waterBucket: 2,
      waterBucketMax: 3,
      corralFeed: 2,
      corralWater: 2,
      troughMax: 4,
      barnLevel: 1,
      barnCapacity: 2,
      upgrades: [],
      inventory: { ...Tejedora.STARTING_INVENTORY },
      animals: Tejedora.Animals.createDefaultAnimals(),
      trees: Tejedora.Trees.createDefaultTrees(),
      groundDrops: [],
      orders: [],
      completedOrdersCount: 0,
      relationships: rels,
      spouseId: null,
      marriageDay: null,
      child: null
    };
  },

  loadOrInit() {
    try {
      const raw = localStorage.getItem(Tejedora.CONFIG.SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const base = this.createInitialState();
        // Safe merge to preserve forward compatibility
        const merged = {
          ...base,
          ...parsed,
          player: { ...base.player, ...(parsed.player || {}) },
          needs: { ...base.needs, ...(parsed.needs || {}) },
          relationships: { ...base.relationships, ...(parsed.relationships || {}) }
        };
        Tejedora.State = merged;
        Tejedora.Economy.ensureAvailableOrders();
        return true;
      }
    } catch (e) {
      console.warn('No se pudo leer la partida guardada, iniciando nueva partida:', e);
    }
    Tejedora.State = this.createInitialState();
    Tejedora.Economy.ensureAvailableOrders();
    this.saveNow();
    return false;
  },

  markDirty() {
    this._dirty = true;
  },

  update(dtReal) {
    this._autoTimer += dtReal;
    if (this._autoTimer >= 6) {
      this._autoTimer = 0;
      if (this._dirty) this.saveNow();
    }
  },

  saveNow() {
    try {
      localStorage.setItem(Tejedora.CONFIG.SAVE_KEY, JSON.stringify(Tejedora.State));
      this._dirty = false;
      return true;
    } catch (e) {
      console.error('Error al guardar en localStorage:', e);
      return false;
    }
  },

  resetConfirmed() {
    localStorage.removeItem(Tejedora.CONFIG.SAVE_KEY);
    Tejedora.State = this.createInitialState();
    Tejedora.Economy.ensureAvailableOrders();
    this.saveNow();
    Tejedora.HUD.notify('Partida reiniciada desde el Día 1.', 'warn');
    Tejedora.HUD.refresh();
  }
};
