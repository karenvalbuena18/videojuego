window.Tejedora = window.Tejedora || {};

Tejedora.Economy = {
  buyItem(itemId, qty = 1) {
    const item = Tejedora.ITEMS[itemId];
    if (!item || !item.buyPrice || qty <= 0) return false;
    const total = item.buyPrice * qty;
    if (Tejedora.State.coins < total) {
      Tejedora.Audio.playSfx('error');
      Tejedora.HUD.notify(`No tienes suficientes monedas (cuesta ${total}).`, 'error');
      return false;
    }
    Tejedora.State.coins -= total;
    Tejedora.Inventory.add(itemId, qty);
    Tejedora.Audio.playSfx('coin');
    Tejedora.HUD.notify(`Compraste ${qty} × ${item.name} por ${total} monedas.`, 'success');
    Tejedora.Save.saveNow();
    return true;
  },

  sellItem(itemId, qty = 1) {
    const item = Tejedora.ITEMS[itemId];
    if (!item || !item.sellPrice || qty <= 0) return false;
    if (!Tejedora.Inventory.has(itemId, qty)) {
      Tejedora.Audio.playSfx('error');
      Tejedora.HUD.notify('No tienes esa cantidad disponible en tu mochila.', 'error');
      return false;
    }
    const total = item.sellPrice * qty;
    Tejedora.Inventory.remove(itemId, qty);
    Tejedora.State.coins += total;
    Tejedora.Audio.playSfx('coin');
    Tejedora.HUD.notify(`Vendiste ${qty} × ${item.name} por +${total} monedas.`, 'success');
    Tejedora.Save.saveNow();
    return true;
  },

  ensureAvailableOrders() {
    const st = Tejedora.State;
    const pendingOrActive = st.orders.filter((o) => o.status === 'available' || o.status === 'accepted');
    if (pendingOrActive.length >= 3) return;

    const unlockedCrafts = Tejedora.RECIPES
      .filter((r) => Tejedora.Crafting.isRecipeUnlocked(r) && r.outputId !== 'ovillo')
      .map((r) => r.outputId);
    const pool = unlockedCrafts.length > 0 ? unlockedCrafts : ['bufanda', 'gorro'];
    const npcIds = Object.keys(Tejedora.NPCS);

    while (st.orders.filter((o) => o.status === 'available' || o.status === 'accepted').length < 3) {
      const itemId = pool[Math.floor(Math.random() * pool.length)];
      const npcId = npcIds[Math.floor(Math.random() * npcIds.length)];
      const npc = Tejedora.NPCS[npcId];
      const item = Tejedora.ITEMS[itemId];
      const qty = Math.random() < 0.72 ? 1 : 2;
      const rewardCoins = Math.round(item.sellPrice * qty * 1.32) + 12;
      const rewardXp = 22 * qty + (Tejedora.RECIPES.find((r) => r.outputId === itemId)?.unlockLevel || 1) * 8;

      st.orders.push({
        id: `ord_${Date.now()}_${Math.floor(Math.random() * 9999)}`,
        npcId,
        npcName: npc.name,
        itemId,
        qty,
        rewardCoins,
        rewardXp,
        createdDay: st.day,
        deadlineDay: st.day + 4,
        status: 'available' // available | accepted | completed | rejected
      });
    }
    Tejedora.Save.markDirty();
  },

  onNewDay() {
    // Expire overdue available orders gently and replenish board
    const st = Tejedora.State;
    st.orders = st.orders.filter((o) => o.status === 'accepted' || (o.status === 'available' && o.deadlineDay >= st.day));
    this.ensureAvailableOrders();
  },

  acceptOrder(orderId) {
    const ord = Tejedora.State.orders.find((o) => o.id === orderId && o.status === 'available');
    if (!ord) return false;
    ord.status = 'accepted';
    Tejedora.Audio.playSfx('pickup');
    Tejedora.HUD.notify(`Aceptaste el pedido de ${ord.npcName}: ${ord.qty} × ${Tejedora.ITEMS[ord.itemId].name}.`, 'success');
    Tejedora.Save.saveNow();
    return true;
  },

  rejectOrder(orderId) {
    const idx = Tejedora.State.orders.findIndex((o) => o.id === orderId && o.status === 'available');
    if (idx === -1) return false;
    Tejedora.State.orders.splice(idx, 1);
    this.ensureAvailableOrders();
    Tejedora.HUD.notify('Pedido descartado. Se publicó una nueva solicitud en el tablón.', 'warn');
    Tejedora.Save.saveNow();
    return true;
  },

  deliverOrder(orderId) {
    const ord = Tejedora.State.orders.find((o) => o.id === orderId && o.status === 'accepted');
    if (!ord) return false;
    const item = Tejedora.ITEMS[ord.itemId];
    if (!Tejedora.Inventory.has(ord.itemId, ord.qty)) {
      Tejedora.Audio.playSfx('error');
      Tejedora.HUD.notify(`Aún te falta ${ord.qty} × ${item.name} para entregar este pedido.`, 'error');
      return false;
    }

    Tejedora.Inventory.remove(ord.itemId, ord.qty);
    Tejedora.State.coins += ord.rewardCoins;
    ord.status = 'completed';
    Tejedora.State.completedOrdersCount += 1;

    Tejedora.Relationships.changeAffinity(ord.npcId, 10);
    Tejedora.Crafting.addXp(ord.rewardXp);
    this.ensureAvailableOrders();

    Tejedora.Audio.playSfx('coin');
    Tejedora.HUD.notify(`📦 ¡Entregaste el pedido a ${ord.npcName}! +${ord.rewardCoins} monedas y +${ord.rewardXp} XP.`, 'success');
    Tejedora.Save.saveNow();
    return true;
  }
};
