window.Tejedora = window.Tejedora || {};

Tejedora.Needs = {
  _warnCooldown: 0,

  update(dtReal, isModalOpen) {
    if (isModalOpen) return;
    const cfg = Tejedora.CONFIG;
    const st = Tejedora.State;

    const deltaMin = dtReal * cfg.GAME_MINUTES_PER_REAL_SEC;
    st.timeMinutes += deltaMin;

    // Gentle late-night wrap if player stays awake past 24:00 (doesn't punish harshly, just prompts)
    if (st.timeMinutes >= 24 * 60) {
      st.timeMinutes = 23 * 60 + 59;
    }

    const deltaHours = deltaMin / 60;
    const n = st.needs;
    n.hunger = Math.max(0, n.hunger - cfg.NEED_DECAY_PER_HOUR.hunger * deltaHours);
    n.thirst = Math.max(0, n.thirst - cfg.NEED_DECAY_PER_HOUR.thirst * deltaHours);
    n.sleep = Math.max(0, n.sleep - cfg.NEED_DECAY_PER_HOUR.sleep * deltaHours);

    // Subtle secondary effect if hunger/thirst/sleep critically low
    if (n.hunger < 12 || n.thirst < 12 || n.sleep < 12) {
      n.energy = Math.max(0, n.energy - 1.2 * deltaHours);
    }

    this._warnCooldown -= dtReal;
    if (this._warnCooldown <= 0) {
      if (n.hunger <= 20) {
        Tejedora.HUD.notify('Tienes hambre. Come alguna fruta o pan de tu mochila.', 'warn');
        this._warnCooldown = 28;
      } else if (n.thirst <= 20) {
        Tejedora.HUD.notify('Tienes sed. Acércate al pozo de la granja para beber agua gratis.', 'warn');
        this._warnCooldown = 28;
      } else if (n.sleep <= 20) {
        Tejedora.HUD.notify('Tienes sueño. Descansa en tu cama dentro de la casa.', 'warn');
        this._warnCooldown = 28;
      }
    }
  },

  canSpendEnergy(cost) {
    if (Tejedora.State.needs.energy >= cost) return true;
    Tejedora.Audio.playSfx('error');
    Tejedora.HUD.notify('Estás demasiado cansada para esta tarea. Come algo o descansa en tu cama.', 'warn');
    return false;
  },

  spendEnergy(cost) {
    Tejedora.State.needs.energy = Math.max(0, Tejedora.State.needs.energy - cost);
  },

  drinkFromWell() {
    Tejedora.State.needs.thirst = 100;
    Tejedora.State.waterBucket = Tejedora.State.waterBucketMax;
    Tejedora.Audio.playSfx('water');
    Tejedora.HUD.notify('Bebiste agua fresca del pozo y llenaste tu cubo (gratis).', 'success');
    Tejedora.Save.markDirty();
  },

  fillBucketFromWell() {
    Tejedora.State.waterBucket = Tejedora.State.waterBucketMax;
    Tejedora.Audio.playSfx('water');
    Tejedora.HUD.notify(`Cubo lleno (${Tejedora.State.waterBucket}/${Tejedora.State.waterBucketMax}). Úsalo en el bebedero de las ovejas.`, 'success');
    Tejedora.Save.markDirty();
  },

  sleepToNextDay() {
    const st = Tejedora.State;
    st.day += 1;
    st.timeMinutes = Tejedora.CONFIG.DAY_START_MINUTES;
    st.needs.sleep = 100;
    st.needs.energy = 100;
    // Slight overnight hunger/thirst normalization without harsh penalty
    st.needs.hunger = Math.max(65, st.needs.hunger);
    st.needs.thirst = Math.max(65, st.needs.thirst);

    // Advance trees, animals, orders, and family growth overnight
    Tejedora.Trees.onNewDay();
    Tejedora.Animals.onNewDay();
    Tejedora.Economy.onNewDay();
    Tejedora.Relationships.onNewDay();

    Tejedora.Audio.playSfx('sleep');
    Tejedora.Save.saveNow();
    Tejedora.HUD.notify(`☀️ ¡Amaneció el Día ${st.day}! Energía y sueño recuperados.`, 'success');
  },

  formatClock(minutes) {
    const m = Math.floor(minutes);
    const hh = Math.floor(m / 60) % 24;
    const mm = Math.floor((m % 60) / 5) * 5;
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  },

  getDayPeriod() {
    const h = Math.floor(Tejedora.State.timeMinutes / 60);
    if (h < 12) return 'morning';
    if (h < 18) return 'afternoon';
    return 'evening';
  },

  getSpeedMultiplier() {
    const n = Tejedora.State.needs;
    return (n.energy <= 5 || n.sleep <= 10) ? 0.8 : 1.0;
  }
};
