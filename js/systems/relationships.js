window.Tejedora = window.Tejedora || {};

Tejedora.Relationships = {
  STAGE_LABELS: {
    desconocido: 'Por conocer',
    conocido: 'Conocido/a',
    amistad: 'Amistad',
    interes_romantico: 'Interés romántico',
    noviazgo: 'Noviazgo',
    compromiso: 'Comprometidos',
    matrimonio: 'Matrimonio 💍'
  },

  ensureNpcRel(npcId) {
    const rels = Tejedora.State.relationships;
    if (!rels[npcId]) {
      rels[npcId] = {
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
    return rels[npcId];
  },

  getHearts(affinity) {
    return Math.floor(Math.max(0, Math.min(100, affinity)) / 20);
  },

  changeAffinity(npcId, delta) {
    const rel = this.ensureNpcRel(npcId);
    rel.affinity = Math.max(0, Math.min(100, rel.affinity + delta));
    if (rel.stage === 'desconocido' && delta > 0) {
      rel.stage = 'conocido';
    }
    if (rel.stage === 'conocido' && rel.affinity >= 25) {
      rel.stage = 'amistad';
    }
    Tejedora.Save.markDirty();
    return rel.affinity;
  },

  markTalked(npcId, topicId, memoryFlag) {
    const rel = this.ensureNpcRel(npcId);
    if (rel.stage === 'desconocido') rel.stage = 'conocido';
    if (topicId && !rel.talkedTopics.includes(topicId)) {
      rel.talkedTopics.push(topicId);
    }
    if (memoryFlag && !rel.memory.includes(memoryFlag)) {
      rel.memory.push(memoryFlag);
    }
    Tejedora.Save.markDirty();
  },

  giveGift(npcId, itemId) {
    const npc = Tejedora.NPCS[npcId];
    const item = Tejedora.ITEMS[itemId];
    if (!npc || !item || !item.giftable) return { ok: false, msg: 'No puedes regalar ese objeto.' };
    const rel = this.ensureNpcRel(npcId);

    if (rel.giftedToday) {
      return { ok: false, msg: `${npc.name} ya recibió un regalo hoy. Prueba mañana.` };
    }
    if (!Tejedora.Inventory.remove(itemId, 1)) {
      return { ok: false, msg: 'No tienes ese objeto en tu mochila.' };
    }

    rel.giftedToday = true;
    rel.giftsReceived += 1;

    let tier = 'neutral';
    let gain = 5;
    if (npc.preferences.loved.includes(itemId)) {
      tier = 'loved';
      gain = 15;
    } else if (npc.preferences.liked.includes(itemId)) {
      tier = 'liked';
      gain = 9;
    }
    this.changeAffinity(npcId, gain);

    const reaction = tier === 'loved'
      ? `¡Oh, ${item.name}! Es justo lo que más me gusta, Lina. ¡Muchísimas gracias!`
      : tier === 'liked'
        ? `¡Qué detalle tan lindo! Me encanta ${item.name}. Gracias, Lina.`
        : `Gracias por pensar en mí y traerme ${item.name}, Lina.`;

    Tejedora.Audio.playSfx('pickup');
    Tejedora.HUD.notify(`🎁 Regalaste ${item.name} a ${npc.name} (+${gain} afinidad).`, 'love');
    Tejedora.Save.saveNow();
    return { ok: true, tier, gain, reaction };
  },

  canFlirt(npcId) {
    const npc = Tejedora.NPCS[npcId];
    if (!npc || !npc.romanceable) return false;
    if (Tejedora.State.spouseId && Tejedora.State.spouseId !== npcId) return false;
    const rel = this.ensureNpcRel(npcId);
    return rel.affinity >= 25;
  },

  flirt(npcId) {
    const npc = Tejedora.NPCS[npcId];
    const rel = this.ensureNpcRel(npcId);
    if (!this.canFlirt(npcId)) {
      return { ok: false, text: 'Aún están construyendo su amistad. Conversa y comparte tiempo primero.' };
    }
    if (rel.flirtedToday) {
      return { ok: false, text: `${npc.name} sonríe con ternura; ya compartieron un momento especial hoy.` };
    }

    rel.flirtedToday = true;
    this.changeAffinity(npcId, 7);
    if (rel.stage === 'amistad' && rel.affinity >= 40) {
      rel.stage = 'interes_romantico';
    }

    const lines = {
      mateo: 'Mateo se ruboriza suavemente mientras guarda las manos en el delantal: "Eres muy amable, Lina... siempre logras alegrarme el taller."',
      julian: 'Julián esboza una sonrisa serena: "Tu compañía tiene algo tan cálido como una tarde de primavera junto al río, Lina."',
      clara: 'Clara ríe con dulzura: "¡Ay, Lina! Contigo hasta el día más atareado en la panadería se vuelve ligero."',
      sofia: 'Sofía te mira con brillo en los ojos: "Ningún color de mi paleta captura lo bien que se siente estar cerca de ti."'
    };

    Tejedora.Audio.playSfx('pickup');
    Tejedora.HUD.notify(`💗 Momento romántico con ${npc.name} (+7 afinidad).`, 'love');
    Tejedora.Save.saveNow();
    return { ok: true, text: lines[npcId] || `${npc.name} agradece tus palabras con una sonrisa.` };
  },

  startDating(npcId) {
    const npc = Tejedora.NPCS[npcId];
    const rel = this.ensureNpcRel(npcId);
    if (!npc || !npc.romanceable || rel.affinity < 50) return false;
    if (Tejedora.State.spouseId) return false;

    rel.stage = 'noviazgo';
    rel.datedOnce = true;
    this.changeAffinity(npcId, 8);
    Tejedora.Audio.playSfx('levelup');
    Tejedora.HUD.notify(`💕 ¡Tú y ${npc.name} han iniciado un noviazgo!`, 'love');
    Tejedora.Save.saveNow();
    return true;
  },

  haveDate(npcId) {
    const npc = Tejedora.NPCS[npcId];
    const rel = this.ensureNpcRel(npcId);
    if (!npc || rel.affinity < 45) return null;
    this.changeAffinity(npcId, 8);
    rel.datedOnce = true;
    Tejedora.Save.saveNow();

    const scenes = {
      mateo: 'Tú y Mateo caminaron por el puente de madera al atardecer, compartiendo manzanas y planes sobre el futuro de la granja.',
      julian: 'Julián te preparó té aromático de hierbas del valle y juntos observaron el reflejo dorado del río desde la orilla.',
      clara: 'Clara horneó bollos dulces para ambos y pasaron una tarde acogedora charlando frente a la plaza iluminada.',
      sofia: 'Sofía pintó un pequeño boceto del valle contigo a su lado mientras conversaban sobre colores, hilos y sueños.'
    };
    return scenes[npcId] || `Compartiste una cita inolvidable junto a ${npc.name}.`;
  },

  proposeMarriage(npcId) {
    const npc = Tejedora.NPCS[npcId];
    const rel = this.ensureNpcRel(npcId);
    if (!npc || !npc.romanceable) return { ok: false, msg: 'No es un candidato romántico.' };
    if (Tejedora.State.spouseId) return { ok: false, msg: 'Ya estás casada.' };
    if (rel.affinity < 75 || rel.stage !== 'noviazgo') {
      return { ok: false, msg: 'Necesitan estar en noviazgo y tener al menos 75 de afinidad.' };
    }
    if (!Tejedora.Inventory.remove('anillo_compromiso', 1)) {
      return { ok: false, msg: 'Necesitas una Alianza de Plata (se vende en "La Espiga Dorada").' };
    }

    rel.stage = 'compromiso';
    this.changeAffinity(npcId, 10);
    Tejedora.Audio.playSfx('levelup');
    Tejedora.HUD.notify(`💍 ¡${npc.name} aceptó tu compromiso! Ya pueden celebrar la boda.`, 'love');
    Tejedora.Save.saveNow();
    return { ok: true, msg: `¡${npc.name} tomó tu mano emocionado/a y aceptó la Alianza de Plata!` };
  },

  celebrateWedding(npcId) {
    const npc = Tejedora.NPCS[npcId];
    const rel = this.ensureNpcRel(npcId);
    if (!npc || rel.stage !== 'compromiso') return false;

    rel.stage = 'matrimonio';
    rel.affinity = 100;
    Tejedora.State.spouseId = npcId;
    Tejedora.State.marriageDay = Tejedora.State.day;
    Tejedora.Audio.playSfx('levelup');
    Tejedora.HUD.notify(`🎊 ¡Felicidades! Celebraste tu boda con ${npc.name}. Ahora vive contigo en la granja.`, 'love');
    Tejedora.Save.saveNow();
    return true;
  },

  canHaveChild() {
    const st = Tejedora.State;
    return Boolean(st.spouseId) && !st.child;
  },

  adoptOrHaveChild(childName = 'Lirio') {
    const st = Tejedora.State;
    if (!this.canHaveChild()) return false;
    st.child = {
      name: childName.trim() || 'Lirio',
      stage: 'bebe', // bebe -> pequeno -> nino
      ageDays: 0
    };
    Tejedora.Audio.playSfx('levelup');
    Tejedora.HUD.notify(`👶 ¡Bienvenida/o ${st.child.name}! Una nueva alegría ha llegado a tu hogar.`, 'love');
    Tejedora.Save.saveNow();
    return true;
  },

  onNewDay() {
    for (const rel of Object.values(Tejedora.State.relationships)) {
      rel.giftedToday = false;
      rel.flirtedToday = false;
    }
    const child = Tejedora.State.child;
    if (child) {
      child.ageDays += 1;
      if (child.stage === 'bebe' && child.ageDays >= 3) {
        child.stage = 'pequeno';
        Tejedora.HUD.notify(`🌟 ¡${child.name} creció y ya da sus primeros pasitos en casa!`, 'love');
      } else if (child.stage === 'pequeno' && child.ageDays >= 7) {
        child.stage = 'nino';
        Tejedora.HUD.notify(`🌟 ¡${child.name} ya es un niño alegre que admira tu telar!`, 'love');
      }
    }
  },

  _npcActors: {},

  _getTargetRoutineSlot(npcId) {
    if (Tejedora.State.spouseId === npcId && Tejedora.State.currentMap === 'cottage') {
      return { map: 'cottage', tileX: 7, tileY: 5, place: 'Tu Hogar' };
    }
    const npc = Tejedora.NPCS[npcId];
    const hour = Math.floor(Tejedora.State.timeMinutes / 60);
    const slot = npc.routine.find((r) => hour >= r.fromHour && hour < r.toHour) || npc.routine[npc.routine.length - 1];
    return { map: slot.map || 'world', tileX: slot.tileX, tileY: slot.tileY, place: slot.place };
  },

  _ensureNpcActor(npcId) {
    if (this._npcActors[npcId]) return this._npcActors[npcId];
    const slot = this._getTargetRoutineSlot(npcId);
    const actor = {
      map: slot.map,
      x: slot.tileX * 16 + 8,
      y: slot.tileY * 16 + 8,
      dir: 'down',
      frame: 0,
      state: 'idle',
      vx: 0,
      vy: 0,
      stateTimer: 1 + Math.random() * 2,
      animTimer: 0,
      place: slot.place
    };
    this._npcActors[npcId] = actor;
    return actor;
  },

  updateNpcs(dtReal, isModalOpen) {
    if (isModalOpen) return;
    for (const npcId of Object.keys(Tejedora.NPCS)) {
      const actor = this._ensureNpcActor(npcId);
      const slot = this._getTargetRoutineSlot(npcId);
      actor.place = slot.place;

      // Move between exterior & interiors when schedule changes
      if (actor.map !== slot.map) {
        actor.map = slot.map;
        actor.x = slot.tileX * 16 + 8;
        actor.y = slot.tileY * 16 + 8;
        actor.state = 'idle';
        actor.dir = 'down';
        actor.frame = 0;
        actor.stateTimer = 1.5;
      }

      actor.animTimer += dtReal;
      actor.stateTimer -= dtReal;

      if (actor.stateTimer <= 0) {
        if (Math.random() < 0.56) {
          actor.state = 'walk';
          const dirs = [
            [1, 0, 'right'],
            [-1, 0, 'left'],
            [0, 1, 'down'],
            [0, -1, 'up'],
            [0.7, 0.7, 'down'],
            [-0.7, 0.7, 'down'],
            [0.7, -0.7, 'up'],
            [-0.7, -0.7, 'up']
          ];
          const pick = dirs[Math.floor(Math.random() * dirs.length)];
          actor.vx = pick[0];
          actor.vy = pick[1];
          actor.dir = pick[2];
          actor.stateTimer = 1.4 + Math.random() * 2.4;
        } else {
          actor.state = 'idle';
          actor.vx = 0;
          actor.vy = 0;
          actor.frame = 0;
          if (actor.map === 'shop_interior') actor.dir = 'down';
          actor.stateTimer = 1.4 + Math.random() * 2.4;
        }
      }

      if (actor.state === 'walk') {
        const speed = 22;
        const stepX = actor.vx * speed * dtReal;
        const stepY = actor.vy * speed * dtReal;
        let moved = false;

        // Keep shopkeeper Elena behind the shop counter while attending store
        const keepBehindCounter = (nx, ny) =>
          !(actor.map === 'shop_interior' && npcId === 'elena' && (ny > 3.6 * 16 || nx < 4.5 * 16 || nx > 8.5 * 16));

        if (keepBehindCounter(actor.x + stepX, actor.y) && !Tejedora.Maps.isSolid(actor.map, actor.x + stepX, actor.y, 5, 4)) {
          actor.x += stepX;
          moved = true;
        }
        if (keepBehindCounter(actor.x, actor.y + stepY) && !Tejedora.Maps.isSolid(actor.map, actor.x, actor.y + stepY, 5, 4)) {
          actor.y += stepY;
          moved = true;
        }

        if (!moved) {
          actor.vx *= -1;
          actor.vy *= -1;
          actor.dir = actor.vx > 0 ? 'right' : actor.vx < 0 ? 'left' : actor.vy > 0 ? 'down' : 'up';
          actor.stateTimer = Math.min(actor.stateTimer, 0.6);
        }
        actor.frame = (Math.floor(actor.animTimer * 5) % 2) + 1;
      } else {
        actor.frame = 0;
      }
    }
  },

  getNpcPosition(npcId) {
    const actor = this._ensureNpcActor(npcId);
    return {
      map: actor.map,
      x: actor.x,
      y: actor.y,
      dir: actor.dir,
      frame: actor.frame,
      place: actor.place
    };
  }
};
