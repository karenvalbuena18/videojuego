window.Tejedora = window.Tejedora || {};

Tejedora.Dialogue = {
  getGreeting(npcId) {
    const dlg = Tejedora.DIALOGUES[npcId];
    const rel = Tejedora.Relationships.ensureNpcRel(npcId);
    if (!dlg) return '¡Hola, Lina!';
    if (rel.stage === 'matrimonio' && dlg.greetings.spouse) {
      return dlg.greetings.spouse;
    }
    const period = Tejedora.Needs.getDayPeriod();
    return dlg.greetings[period] || dlg.greetings.morning;
  },

  getAvailableTopics(npcId) {
    const dlg = Tejedora.DIALOGUES[npcId];
    const npc = Tejedora.NPCS[npcId];
    const rel = Tejedora.Relationships.ensureNpcRel(npcId);
    if (!dlg || !npc) return [];

    return dlg.topics.filter((t) => {
      if (rel.affinity < (t.minAffinity || 0)) return false;
      if (t.requiresRomanceUnlock && !Tejedora.Relationships.canFlirt(npcId)) return false;
      return true;
    });
  },

  selectTopic(npcId, topicNode) {
    const rel = Tejedora.Relationships.ensureNpcRel(npcId);
    const ctx = {
      npc: Tejedora.NPCS[npcId],
      rel,
      state: rel,
      day: Tejedora.State.day,
      period: Tejedora.Needs.getDayPeriod()
    };

    const text = typeof topicNode.response === 'function'
      ? topicNode.response(ctx)
      : topicNode.response;

    const alreadyTalked = rel.talkedTopics.includes(topicNode.id);
    if (!alreadyTalked && topicNode.affinityGain) {
      Tejedora.Relationships.changeAffinity(npcId, topicNode.affinityGain);
    }
    Tejedora.Relationships.markTalked(npcId, topicNode.id, topicNode.memoryFlag);
    Tejedora.Audio.playSfx('talk');

    return {
      text,
      followUps: topicNode.followUps || []
    };
  },

  getPendingOrderForNpc(npcId) {
    return Tejedora.State.orders.find((o) => o.npcId === npcId && o.status === 'accepted') || null;
  }
};
