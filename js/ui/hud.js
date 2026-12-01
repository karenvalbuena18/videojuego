window.Tejedora = window.Tejedora || {};

Tejedora.HUD = {
  _els: {},

  init() {
    this._els = {
      day: document.getElementById('hud-day'),
      time: document.getElementById('hud-time'),
      zone: document.getElementById('hud-zone'),
      coins: document.getElementById('hud-coins'),
      level: document.getElementById('hud-level'),
      xpFill: document.getElementById('hud-xp-fill'),
      xpText: document.getElementById('hud-xp-text'),
      barEnergy: document.getElementById('bar-energy'),
      valEnergy: document.getElementById('val-energy'),
      barHunger: document.getElementById('bar-hunger'),
      valHunger: document.getElementById('val-hunger'),
      barThirst: document.getElementById('bar-thirst'),
      valThirst: document.getElementById('val-thirst'),
      barSleep: document.getElementById('bar-sleep'),
      valSleep: document.getElementById('val-sleep'),
      waterBucket: document.getElementById('val-water-bucket'),
      ordersBadge: document.getElementById('orders-badge'),
      prompt: document.getElementById('context-prompt'),
      promptText: document.getElementById('context-prompt-text'),
      toastContainer: document.getElementById('toast-container'),
      musicBtn: document.getElementById('btn-music-toggle')
    };

    document.querySelectorAll('.dock-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        Tejedora.Audio.unlockAndStart();
        const panel = btn.dataset.panel;
        Tejedora.Modals.open(panel);
      });
    });

    this._els.musicBtn.addEventListener('click', () => {
      Tejedora.Audio.unlockAndStart();
      const on = Tejedora.Audio.toggleMusic();
      this._els.musicBtn.textContent = on ? '🎵 Música: ON' : '🔇 Música: OFF';
    });
  },

  refresh() {
    const st = Tejedora.State;
    if (!st) return;

    this._els.day.textContent = `Día ${st.day}`;
    this._els.time.textContent = Tejedora.Needs.formatClock(st.timeMinutes);
    this._els.zone.textContent = Tejedora.Maps.getZoneName(st.currentMap, Math.floor(st.player.x / 16));
    this._els.coins.textContent = st.coins;

    const nextXp = Tejedora.Crafting.getXpForNextLevel(st.level);
    this._els.level.textContent = `Niv. ${st.level}`;
    this._els.xpFill.style.width = `${Math.min(100, (st.xp / nextXp) * 100)}%`;
    this._els.xpText.textContent = `${st.xp}/${nextXp}`;

    const setNeed = (barEl, valEl, val) => {
      const r = Math.round(val);
      barEl.style.width = `${r}%`;
      valEl.textContent = r;
      barEl.classList.toggle('low', r <= 20);
    };
    setNeed(this._els.barEnergy, this._els.valEnergy, st.needs.energy);
    setNeed(this._els.barHunger, this._els.valHunger, st.needs.hunger);
    setNeed(this._els.barThirst, this._els.valThirst, st.needs.thirst);
    setNeed(this._els.barSleep, this._els.valSleep, st.needs.sleep);

    this._els.waterBucket.textContent = `${st.waterBucket}/${st.waterBucketMax}`;

    const activeOrders = st.orders.filter((o) => o.status === 'accepted').length;
    if (activeOrders > 0) {
      this._els.ordersBadge.textContent = activeOrders;
      this._els.ordersBadge.classList.remove('hidden');
    } else {
      this._els.ordersBadge.classList.add('hidden');
    }
  },

  setPrompt(text) {
    if (!text) {
      this._els.prompt.classList.add('hidden');
    } else {
      this._els.promptText.textContent = text;
      this._els.prompt.classList.remove('hidden');
    }
  },

  notify(msg, type = 'success') {
    if (!this._els.toastContainer) return;
    const div = document.createElement('div');
    div.className = `toast ${type}`;
    div.textContent = msg;
    this._els.toastContainer.appendChild(div);
    // Keep stack tidy
    while (this._els.toastContainer.children.length > 4) {
      this._els.toastContainer.removeChild(this._els.toastContainer.firstChild);
    }
    setTimeout(() => {
      if (div.parentNode) div.parentNode.removeChild(div);
    }, 3600);
  }
};
