window.Tejedora = window.Tejedora || {};

Tejedora.Modals = {
  isOpen: false,
  currentType: null,
  _data: null,
  _invCategory: 'all',
  _ordersTab: 'available',

  init() {
    this.overlay = document.getElementById('modal-overlay');
    this.title = document.getElementById('modal-title');
    this.icon = document.getElementById('modal-icon');
    this.body = document.getElementById('modal-body');

    document.getElementById('modal-close').addEventListener('click', () => this.close());
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) this.close();
    });
  },

  open(type, data = null) {
    this.isOpen = true;
    this.currentType = type;
    this._data = data;
    this.overlay.classList.remove('hidden');
    this.render();
  },

  close() {
    this.isOpen = false;
    this.currentType = null;
    this._data = null;
    this.overlay.classList.add('hidden');
    this.body.innerHTML = '';
    Tejedora.HUD.refresh();
  },

  render() {
    if (!this.isOpen) return;
    this.body.innerHTML = '';
    switch (this.currentType) {
      case 'inventory': this._renderInventory(); break;
      case 'crafting':  this._renderCrafting(); break;
      case 'shop':      this._renderShop(); break;
      case 'sell':      this._renderSell(); break;
      case 'orders':    this._renderOrders(); break;
      case 'upgrades':  this._renderUpgrades(); break;
      case 'relations': this._renderRelations(); break;
      case 'dialogue':  this._renderDialogue(); break;
      case 'well':      this._renderWell(); break;
      case 'bed':       this._renderBed(); break;
      case 'animal':    this._renderAnimal(); break;
      case 'child':     this._renderChild(); break;
      case 'options':   this._renderOptions(); break;
    }
    Tejedora.HUD.refresh();
  },

  _el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  },

  _btn(text, cls, onClick, disabled = false) {
    const b = this._el('button', `pixel-btn ${cls || ''}`, text);
    b.disabled = disabled;
    b.addEventListener('click', onClick);
    return b;
  },

  _renderInventory() {
    this.icon.textContent = '🎒';
    this.title.textContent = 'Mochila e Inventario';

    const cats = [
      ['all', 'Todos'],
      ['tejido', 'Tejidos'],
      ['material', 'Materiales'],
      ['fruto', 'Frutos'],
      ['alimento', 'Alimentos'],
      ['animal', 'Animales']
    ];
    const tabs = this._el('div', 'section-tabs');
    cats.forEach(([cid, label]) => {
      const b = this._btn(label, `tab-btn ${this._invCategory === cid ? 'active' : ''}`, () => {
        this._invCategory = cid;
        this.render();
      });
      tabs.appendChild(b);
    });
    this.body.appendChild(tabs);

    const list = Tejedora.Inventory.listAll(this._invCategory);
    if (list.length === 0) {
      this.body.appendChild(this._el('p', 'item-meta', 'No tienes objetos en esta categoría todavía.'));
      return;
    }

    const grid = this._el('div', 'card-grid');
    list.forEach((item) => {
      const card = this._el('div', 'item-card');
      const head = this._el('div', 'item-card-head');
      head.appendChild(Tejedora.PixelRenderer.createItemIconElement(item.id, 32));
      const tw = this._el('div');
      tw.appendChild(this._el('div', 'item-card-title', item.name));
      tw.appendChild(this._el('span', 'qty-badge', `x${item.qty}`));
      head.appendChild(tw);
      card.appendChild(head);

      card.appendChild(this._el('div', 'item-meta', item.description));
      card.appendChild(this._el('div', 'item-meta', `Valor venta: ${item.sellPrice || 0} monedas`));

      const actions = this._el('div', 'item-actions');
      if (item.hungerRestore) {
        actions.appendChild(this._btn(`Comer (+${item.hungerRestore} hambre)`, 'primary-btn small-btn', () => {
          Tejedora.Inventory.consumeFood(item.id);
          this.render();
        }));
      }
      card.appendChild(actions);
      grid.appendChild(card);
    });
    this.body.appendChild(grid);
  },

  _renderCrafting() {
    this.icon.textContent = '🧶';
    this.title.textContent = 'Telar Artesanal — Fabricación';

    const info = this._el('p', 'item-meta', 'Transforma tu lana y frutos del valle en prendas tejidas. La lana se obtiene esquilando tus ovejas.');
    this.body.appendChild(info);

    const grid = this._el('div', 'card-grid');
    Tejedora.RECIPES.forEach((rec) => {
      const unlocked = Tejedora.Crafting.isRecipeUnlocked(rec);
      const maxQty = Tejedora.Crafting.getMaxCraftable(rec);
      const outItem = Tejedora.ITEMS[rec.outputId];
      const energyCost = Tejedora.State.upgrades.includes('loom_pro') ? Math.max(1, Math.floor(rec.energyCost / 2)) : rec.energyCost;

      const card = this._el('div', 'item-card');
      const head = this._el('div', 'item-card-head');
      head.appendChild(Tejedora.PixelRenderer.createItemIconElement(rec.outputId, 32));
      const tw = this._el('div');
      tw.appendChild(this._el('div', 'item-card-title', rec.name));
      tw.appendChild(this._el('div', 'item-meta', unlocked ? `Tienes: ${Tejedora.Inventory.getCount(rec.outputId)} | Venta: ${outItem.sellPrice}m` : `🔒 Desbloquea al Nivel ${rec.unlockLevel}`));
      head.appendChild(tw);
      card.appendChild(head);

      card.appendChild(this._el('div', 'item-meta', rec.description));

      const ingWrap = this._el('div', 'item-meta');
      const ingParts = Object.entries(rec.ingredients).map(([id, req]) => {
        const have = Tejedora.Inventory.getCount(id);
        return `${Tejedora.ITEMS[id].name}: ${have}/${req}`;
      });
      ingWrap.textContent = `Requiere: ${ingParts.join(' · ')} | ⚡-${energyCost} | +${rec.xpReward} XP`;
      card.appendChild(ingWrap);

      const actions = this._el('div', 'item-actions');
      if (!unlocked) {
        actions.appendChild(this._el('span', 'qty-badge', `Nivel ${rec.unlockLevel}`));
      } else if (maxQty <= 0) {
        actions.appendChild(this._el('span', 'item-meta', '⚠️ Materiales insuficientes'));
      } else {
        actions.appendChild(this._el('span', 'item-meta', `Máx: ${maxQty}`));
        actions.appendChild(this._btn('Tejer ×1', 'primary-btn small-btn', () => {
          Tejedora.Crafting.craft(rec.id, 1);
          this.render();
        }));
        if (maxQty > 1) {
          actions.appendChild(this._btn(`×${maxQty}`, 'small-btn', () => {
            Tejedora.Crafting.craft(rec.id, maxQty);
            this.render();
          }));
        }
      }
      card.appendChild(actions);
      grid.appendChild(card);
    });
    this.body.appendChild(grid);
  },

  _renderShop() {
    this.icon.textContent = '🏪';
    this.title.textContent = 'Tienda Rural "La Espiga Dorada"';

    this.body.appendChild(this._el('p', 'item-meta', `Atendida por Doña Elena. Monedas disponibles: ${Tejedora.State.coins}`));

    const grid = this._el('div', 'card-grid');
    Tejedora.SHOP_CATALOG.forEach((itemId) => {
      const item = Tejedora.ITEMS[itemId];
      if (!item) return;
      const card = this._el('div', 'item-card');
      const head = this._el('div', 'item-card-head');
      head.appendChild(Tejedora.PixelRenderer.createItemIconElement(item.id, 32));
      const tw = this._el('div');
      tw.appendChild(this._el('div', 'item-card-title', item.name));
      tw.appendChild(this._el('div', 'item-meta', `Precio: ${item.buyPrice} monedas | En mochila: ${Tejedora.Inventory.getCount(item.id)}`));
      head.appendChild(tw);
      card.appendChild(head);

      card.appendChild(this._el('div', 'item-meta', item.description));

      const actions = this._el('div', 'item-actions');
      actions.appendChild(this._btn('Comprar ×1', 'primary-btn small-btn', () => {
        Tejedora.Economy.buyItem(item.id, 1);
        this.render();
      }, Tejedora.State.coins < item.buyPrice));
      if (item.id !== 'anillo_compromiso') {
        actions.appendChild(this._btn('×3', 'small-btn', () => {
          Tejedora.Economy.buyItem(item.id, 3);
          this.render();
        }, Tejedora.State.coins < item.buyPrice * 3));
        actions.appendChild(this._btn('×5', 'small-btn', () => {
          Tejedora.Economy.buyItem(item.id, 5);
          this.render();
        }, Tejedora.State.coins < item.buyPrice * 5));
      }
      card.appendChild(actions);
      grid.appendChild(card);
    });
    this.body.appendChild(grid);
  },

  _renderSell() {
    this.icon.textContent = '🧺';
    this.title.textContent = 'Puesto de Venta Libre';

    this.body.appendChild(this._el('p', 'item-meta', 'Vende tus tejidos, lana o frutos directamente sin depender de pedidos.'));

    const sellable = Tejedora.Inventory.listAll('all').filter((i) => i.sellPrice > 0 && i.id !== 'anillo_compromiso');
    if (sellable.length === 0) {
      this.body.appendChild(this._el('p', 'item-meta', 'No tienes productos para vender en tu mochila ahora mismo.'));
      return;
    }

    const grid = this._el('div', 'card-grid');
    sellable.forEach((item) => {
      const card = this._el('div', 'item-card');
      const head = this._el('div', 'item-card-head');
      head.appendChild(Tejedora.PixelRenderer.createItemIconElement(item.id, 32));
      const tw = this._el('div');
      tw.appendChild(this._el('div', 'item-card-title', item.name));
      tw.appendChild(this._el('div', 'item-meta', `Tienes: ${item.qty} | ${item.sellPrice}m c/u`));
      head.appendChild(tw);
      card.appendChild(head);

      const actions = this._el('div', 'item-actions');
      actions.appendChild(this._btn(`Vender ×1 (+${item.sellPrice}m)`, 'primary-btn small-btn', () => {
        Tejedora.Economy.sellItem(item.id, 1);
        this.render();
      }));
      if (item.qty > 1) {
        actions.appendChild(this._btn(`Todo (+${item.sellPrice * item.qty}m)`, 'small-btn', () => {
          Tejedora.Economy.sellItem(item.id, item.qty);
          this.render();
        }));
      }
      card.appendChild(actions);
      grid.appendChild(card);
    });
    this.body.appendChild(grid);
  },

  _renderOrders() {
    this.icon.textContent = '📜';
    this.title.textContent = 'Pedidos de Vecinos';

    const tabs = this._el('div', 'section-tabs');
    [
      ['available', 'Disponibles'],
      ['accepted', 'Activos'],
      ['completed', `Completados (${Tejedora.State.completedOrdersCount})`]
    ].forEach(([id, lbl]) => {
      tabs.appendChild(this._btn(lbl, `tab-btn ${this._ordersTab === id ? 'active' : ''}`, () => {
        this._ordersTab = id;
        this.render();
      }));
    });
    this.body.appendChild(tabs);

    const list = Tejedora.State.orders.filter((o) => o.status === this._ordersTab);
    if (list.length === 0) {
      this.body.appendChild(this._el('p', 'item-meta', 'No hay pedidos en esta sección por el momento.'));
      return;
    }

    const grid = this._el('div', 'card-grid');
    list.forEach((ord) => {
      const item = Tejedora.ITEMS[ord.itemId];
      const have = Tejedora.Inventory.getCount(ord.itemId);
      const card = this._el('div', 'item-card');
      const head = this._el('div', 'item-card-head');
      head.appendChild(Tejedora.PixelRenderer.createItemIconElement(ord.itemId, 32));
      const tw = this._el('div');
      tw.appendChild(this._el('div', 'item-card-title', `${ord.npcName} solicita:`));
      tw.appendChild(this._el('div', 'item-meta', `${ord.qty} × ${item.name} (Tienes ${have})`));
      head.appendChild(tw);
      card.appendChild(head);

      card.appendChild(this._el('div', 'item-meta', `Recompensa: ${ord.rewardCoins} monedas · +${ord.rewardXp} XP · +10 afinidad`));
      if (ord.status !== 'completed') {
        card.appendChild(this._el('div', 'item-meta', `Plazo: hasta el Día ${ord.deadlineDay}`));
      }

      const actions = this._el('div', 'item-actions');
      if (ord.status === 'available') {
        actions.appendChild(this._btn('Aceptar', 'primary-btn small-btn', () => {
          Tejedora.Economy.acceptOrder(ord.id);
          this._ordersTab = 'accepted';
          this.render();
        }));
        actions.appendChild(this._btn('Rechazar', 'small-btn', () => {
          Tejedora.Economy.rejectOrder(ord.id);
          this.render();
        }));
      } else if (ord.status === 'accepted') {
        actions.appendChild(this._btn('Entregar Pedido', 'primary-btn small-btn', () => {
          Tejedora.Economy.deliverOrder(ord.id);
          this.render();
        }, have < ord.qty));
      } else {
        actions.appendChild(this._el('span', 'qty-badge', 'Entregado ✓'));
      }
      card.appendChild(actions);
      grid.appendChild(card);
    });
    this.body.appendChild(grid);
  },

  _renderUpgrades() {
    this.icon.textContent = '🏡';
    this.title.textContent = 'Granero, Animales y Mejoras';

    const st = Tejedora.State;
    this.body.appendChild(this._el('div', 'item-card', undefined));
    const statusBox = this.body.lastChild;
    statusBox.appendChild(this._el('div', 'item-card-title', `Estado del Granero (Nivel ${st.barnLevel}) — Capacidad: ${st.animals.length}/${st.barnCapacity} animales`));
    statusBox.appendChild(this._el('div', 'item-meta', `Reservas del corral → Comedero: ${st.corralFeed}/${st.troughMax} | Bebedero: ${st.corralWater}/${st.troughMax}`));

    // List current animals
    const animGrid = this._el('div', 'card-grid');
    st.animals.forEach((a) => {
      const card = this._el('div', 'item-card');
      card.appendChild(this._el('div', 'item-card-title', `🐑 ${a.name} (Oveja)`));
      card.appendChild(this._el('div', 'item-meta', `Hambre satisfecha: ${Math.round(a.hunger)}% · Sed satisfecha: ${Math.round(a.thirst)}%`));
      card.appendChild(this._el('div', 'item-meta', `Bienestar: ${a.wellbeing}% · Lana: ${a.hasWool ? 'Lista para esquilar ✓' : `${Math.floor(a.woolProgress)}%`}`));
      animGrid.appendChild(card);
    });
    this.body.appendChild(animGrid);

    // Buy Sheep
    this.body.appendChild(this._el('h3', '', 'Comprar Animales'));
    const buySheepCard = this._el('div', 'item-card');
    buySheepCard.appendChild(this._el('div', 'item-card-title', '🐑 Comprar Nueva Oveja Lanuda — 110 monedas'));
    buySheepCard.appendChild(this._el('div', 'item-meta', 'Añade otra oveja al corral para producir más lana diariamente.'));
    const sheepFull = st.animals.length >= st.barnCapacity;
    const sheepActions = this._el('div', 'item-actions');
    sheepActions.appendChild(this._btn(
      sheepFull ? 'Granero lleno (Amplía primero)' : 'Comprar Oveja (110m)',
      'primary-btn small-btn',
      () => {
        Tejedora.Animals.buySheep();
        this.render();
      },
      sheepFull || st.coins < 110
    ));
    buySheepCard.appendChild(sheepActions);
    this.body.appendChild(buySheepCard);

    // Farm Upgrades
    this.body.appendChild(this._el('h3', '', 'Mejoras de la Granja'));
    const upgGrid = this._el('div', 'card-grid');
    Tejedora.UPGRADES.forEach((upg) => {
      const owned = st.upgrades.includes(upg.id);
      const check = Tejedora.Crafting.canBuyUpgrade(upg);
      const card = this._el('div', 'item-card');
      card.appendChild(this._el('div', 'item-card-title', upg.name));
      card.appendChild(this._el('div', 'item-meta', upg.description));
      card.appendChild(this._el('div', 'item-meta', `Precio: ${upg.price} monedas · Nivel mín.: ${upg.minLevel}`));

      const actions = this._el('div', 'item-actions');
      if (owned) {
        actions.appendChild(this._el('span', 'qty-badge', 'Instalada ✓'));
      } else {
        actions.appendChild(this._btn(check.ok ? `Comprar (${upg.price}m)` : check.reason, 'primary-btn small-btn', () => {
          if (confirm(`¿Confirmas comprar "${upg.name}" por ${upg.price} monedas?`)) {
            Tejedora.Crafting.buyUpgrade(upg.id);
            this.render();
          }
        }, !check.ok));
      }
      card.appendChild(actions);
      upgGrid.appendChild(card);
    });
    this.body.appendChild(upgGrid);
  },

  _renderRelations() {
    this.icon.textContent = '💛';
    this.title.textContent = 'Habitantes de Villa Brisaverde';

    if (Tejedora.State.spouseId) {
      const sp = Tejedora.NPCS[Tejedora.State.spouseId];
      const homeCard = this._el('div', 'item-card');
      homeCard.appendChild(this._el('div', 'item-card-title', `💍 Casada con ${sp.name} (desde el Día ${Tejedora.State.marriageDay})`));
      if (Tejedora.State.child) {
        const c = Tejedora.State.child;
        const stLbl = c.stage === 'bebe' ? 'Bebé' : c.stage === 'pequeno' ? 'Niño pequeño' : 'Niño/a';
        homeCard.appendChild(this._el('div', 'item-meta', `👶 Hijo/a en casa: ${c.name} (${stLbl}, ${c.ageDays} días)`));
      } else {
        homeCard.appendChild(this._el('div', 'item-meta', 'Pueden formar una familia cuando tú lo decidas conversando con tu pareja en casa.'));
      }
      this.body.appendChild(homeCard);
    }

    const grid = this._el('div', 'card-grid');
    Object.values(Tejedora.NPCS).forEach((npc) => {
      const rel = Tejedora.Relationships.ensureNpcRel(npc.id);
      const hearts = Tejedora.Relationships.getHearts(rel.affinity);
      const pos = Tejedora.Relationships.getNpcPosition(npc.id);

      const card = this._el('div', 'item-card');
      const head = this._el('div', 'item-card-head');
      const pCanvas = document.createElement('canvas');
      pCanvas.width = 48;
      pCanvas.height = 48;
      pCanvas.style.imageRendering = 'pixelated';
      Tejedora.Sprites.drawNpcPortrait(pCanvas, npc.id, npc.appearance);
      head.appendChild(pCanvas);

      const tw = this._el('div');
      tw.appendChild(this._el('div', 'item-card-title', `${npc.name} (${npc.age})`));
      tw.appendChild(this._el('div', 'item-meta', npc.role));
      tw.appendChild(this._el('div', 'hearts-row', `${'♥'.repeat(hearts)}${'♡'.repeat(5 - hearts)} (${rel.affinity})`));
      head.appendChild(tw);
      card.appendChild(head);

      // Family ties consistently shown
      const famParts = [];
      if (npc.family.mother) famParts.push(`Madre: ${Tejedora.NPCS[npc.family.mother].name}`);
      if (npc.family.father) famParts.push(`Padre: ${Tejedora.NPCS[npc.family.father].name}`);
      if (npc.family.motherName) famParts.push(`Madre: ${npc.family.motherName}`);
      if (npc.family.spouse) famParts.push(`Cónyuge: ${Tejedora.NPCS[npc.family.spouse].name}`);
      if (npc.family.spouseStatus === 'viuda') famParts.push('Estado: Viuda');
      if (npc.family.spouseStatus === 'de_viaje') famParts.push(`Esposa: ${npc.family.spouseName} (de viaje)`);
      if (npc.family.children && npc.family.children.length > 0) {
        famParts.push(`Hijo: ${npc.family.children.map((cid) => Tejedora.NPCS[cid].name).join(', ')}`);
      }
      if (famParts.length > 0) {
        card.appendChild(this._el('div', 'item-meta', `Familia: ${famParts.join(' · ')}`));
      }
      card.appendChild(this._el('div', 'item-meta', `Estado: ${Tejedora.Relationships.STAGE_LABELS[rel.stage]} · Ubicación actual: ${pos.place}`));
      grid.appendChild(card);
    });
    this.body.appendChild(grid);
  },

  _renderDialogue() {
    const npcId = this._data.npcId;
    const npc = Tejedora.NPCS[npcId];
    const rel = Tejedora.Relationships.ensureNpcRel(npcId);
    const hearts = Tejedora.Relationships.getHearts(rel.affinity);

    this.icon.textContent = '💬';
    this.title.textContent = `Conversando con ${npc.name}`;

    const layout = this._el('div', 'dialogue-layout');

    // Banner with pixel portrait & status
    const banner = this._el('div', 'dialogue-npc-banner');
    const portWrap = this._el('div', 'npc-portrait-box');
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 48;
    pCanvas.height = 48;
    Tejedora.Sprites.drawNpcPortrait(pCanvas, npc.id, npc.appearance);
    portWrap.appendChild(pCanvas);
    banner.appendChild(portWrap);

    const info = this._el('div');
    info.appendChild(this._el('div', 'item-card-title', `${npc.name} — ${npc.role}`));
    info.appendChild(this._el('div', 'item-meta', npc.personality));
    info.appendChild(this._el('div', 'hearts-row', `${'♥'.repeat(hearts)}${'♡'.repeat(5 - hearts)} ${rel.affinity}/100 · ${Tejedora.Relationships.STAGE_LABELS[rel.stage]}${npc.romanceable ? ' · Candidato/a romántico' : ''}`));
    banner.appendChild(info);
    layout.appendChild(banner);

    // Speech box
    const speechText = this._data.speech || Tejedora.Dialogue.getGreeting(npcId);
    const speechBox = this._el('div', 'dialogue-speech-box', speechText);
    layout.appendChild(speechBox);

    // Gift selector subview if toggled
    if (this._data.showGiftPicker) {
      const giftBox = this._el('div', 'item-card');
      giftBox.appendChild(this._el('div', 'item-card-title', `Elige un regalo para ${npc.name}:`));
      const giftables = Tejedora.Inventory.listAll('all').filter((i) => i.giftable);
      if (giftables.length === 0) {
        giftBox.appendChild(this._el('p', 'item-meta', 'No tienes objetos para regalar (flores, frutos, alimentos o tejidos).'));
      } else {
        const gRow = this._el('div', 'section-tabs');
        giftables.forEach((it) => {
          gRow.appendChild(this._btn(`${it.name} (x${it.qty})`, 'small-btn', () => {
            const res = Tejedora.Relationships.giveGift(npcId, it.id);
            this._data.showGiftPicker = false;
            this._data.speech = res.ok ? res.reaction : res.msg;
            this.render();
          }));
        });
        giftBox.appendChild(gRow);
      }
      giftBox.appendChild(this._btn('Volver a opciones', 'small-btn', () => {
        this._data.showGiftPicker = false;
        this.render();
      }));
      layout.appendChild(giftBox);
      this.body.appendChild(layout);
      return;
    }

    // Topic options (follow-ups OR main coherent questions)
    const optsWrap = this._el('div', 'dialogue-options');

    // Active Order Delivery right inside NPC dialogue
    const pendingOrd = Tejedora.Dialogue.getPendingOrderForNpc(npcId);
    if (pendingOrd) {
      const item = Tejedora.ITEMS[pendingOrd.itemId];
      const have = Tejedora.Inventory.getCount(pendingOrd.itemId);
      optsWrap.appendChild(this._btn(
        `📦 Entregar pedido: ${pendingOrd.qty} × ${item.name} (Tienes ${have})`,
        'primary-btn dialogue-option-btn',
        () => {
          if (Tejedora.Economy.deliverOrder(pendingOrd.id)) {
            this._data.speech = `¡Muchísimas gracias por traer mi ${item.name}, Lina! Tu trabajo en el telar es impecable.`;
          }
          this.render();
        },
        have < pendingOrd.qty
      ));
    }

    if (this._data.followUps && this._data.followUps.length > 0) {
      this._data.followUps.forEach((fu) => {
        optsWrap.appendChild(this._btn(`↳ ${fu.question}`, 'dialogue-option-btn', () => {
          const res = Tejedora.Dialogue.selectTopic(npcId, fu);
          this._data.speech = res.text;
          this._data.followUps = [];
          this.render();
        }));
      });
    } else {
      const topics = Tejedora.Dialogue.getAvailableTopics(npcId);
      topics.forEach((t) => {
        const asked = rel.talkedTopics.includes(t.id);
        optsWrap.appendChild(this._btn(
          `${asked ? '✓ ' : '💬 '}${t.question}`,
          'dialogue-option-btn',
          () => {
            const res = Tejedora.Dialogue.selectTopic(npcId, t);
            this._data.speech = res.text;
            this._data.followUps = res.followUps;
            this.render();
          }
        ));
      });
    }

    // Social / Romance / Family action row
    const actionRow = this._el('div', 'section-tabs');
    actionRow.appendChild(this._btn('🎁 Regalar objeto', 'small-btn', () => {
      this._data.showGiftPicker = true;
      this.render();
    }, rel.giftedToday));

    if (npc.romanceable) {
      if (Tejedora.Relationships.canFlirt(npcId)) {
        actionRow.appendChild(this._btn('💗 Coquetear', 'rose-btn small-btn', () => {
          const res = Tejedora.Relationships.flirt(npcId);
          this._data.speech = res.text;
          this._data.followUps = [];
          this.render();
        }));
      }
      if (rel.affinity >= 45 && rel.stage !== 'matrimonio') {
        actionRow.appendChild(this._btn('🌅 Tener una Cita', 'rose-btn small-btn', () => {
          const scene = Tejedora.Relationships.haveDate(npcId);
          if (scene) {
            this._data.speech = scene;
            this._data.followUps = [];
            this.render();
          }
        }));
      }
      if (rel.affinity >= 50 && (rel.stage === 'amistad' || rel.stage === 'interes_romantico') && !Tejedora.State.spouseId) {
        actionRow.appendChild(this._btn('💕 Proponer Noviazgo', 'rose-btn small-btn', () => {
          if (Tejedora.Relationships.startDating(npcId)) {
            this._data.speech = `¡Sí, Lina! Me hace muy feliz empezar un noviazgo contigo.`;
            this.render();
          }
        }));
      }
      if (rel.stage === 'noviazgo' && rel.affinity >= 75 && !Tejedora.State.spouseId) {
        const hasRing = Tejedora.Inventory.has('anillo_compromiso', 1);
        actionRow.appendChild(this._btn(
          hasRing ? '💍 Entregar Alianza de Plata' : '💍 Compromiso (Necesitas Alianza)',
          'rose-btn small-btn',
          () => {
            const res = Tejedora.Relationships.proposeMarriage(npcId);
            this._data.speech = res.msg;
            this.render();
          },
          !hasRing
        ));
      }
      if (rel.stage === 'compromiso') {
        actionRow.appendChild(this._btn('🎊 Celebrar Boda', 'primary-btn small-btn', () => {
          if (Tejedora.Relationships.celebrateWedding(npcId)) {
            this._data.speech = `🎊 ¡Hoy celebramos nuestra boda junto a toda Villa Brisaverde! ${npc.name} vivirá contigo en la granja.`;
            this.render();
          }
        }));
      }
      if (rel.stage === 'matrimonio' && Tejedora.Relationships.canHaveChild()) {
        actionRow.appendChild(this._btn('👶 Formar Familia (Tener Hijo/a)', 'rose-btn small-btn', () => {
          const name = prompt(`¿Cómo te gustaría llamar a tu bebé junto a ${npc.name}?`, 'Lirio');
          if (name !== null && Tejedora.Relationships.adoptOrHaveChild(name)) {
            this._data.speech = `¡${name || 'Lirio'} ya está en casa! Qué felicidad compartir esta nueva etapa contigo.`;
            this.render();
          }
        }));
      }
    }

    actionRow.appendChild(this._btn('Despedirse', 'small-btn', () => this.close()));
    layout.appendChild(optsWrap);
    layout.appendChild(actionRow);
    this.body.appendChild(layout);
  },

  _renderWell() {
    this.icon.textContent = '🪣';
    this.title.textContent = 'Pozo de la Granja';
    this.body.appendChild(this._el('p', '', 'El agua del pozo es fresca, cristalina y completamente gratuita para ti y tus animales.'));
    this.body.appendChild(this._el('p', 'item-meta', `Tu sed actual: ${Math.round(Tejedora.State.needs.thirst)}/100 · Cubo: ${Tejedora.State.waterBucket}/${Tejedora.State.waterBucketMax}`));

    const row = this._el('div', 'section-tabs');
    row.appendChild(this._btn('💧 Beber agua y llenar cubo (Gratis)', 'primary-btn', () => {
      Tejedora.Needs.drinkFromWell();
      this.close();
    }));
    row.appendChild(this._btn('🪣 Solo llenar cubo', '', () => {
      Tejedora.Needs.fillBucketFromWell();
      this.close();
    }));
    this.body.appendChild(row);
  },

  _renderBed() {
    this.icon.textContent = '🛏️';
    this.title.textContent = 'Descansar en la Cama';
    this.body.appendChild(this._el('p', '', `¿Quieres dormir hasta las 07:00 del Día ${Tejedora.State.day + 1}? Recuperarás toda tu energía y sueño, tus árboles y ovejas avanzarán su producción y se guardará tu partida.`));

    const row = this._el('div', 'section-tabs');
    row.appendChild(this._btn('🌙 Dormir hasta mañana', 'primary-btn', () => {
      Tejedora.Needs.sleepToNextDay();
      this.close();
    }));
    row.appendChild(this._btn('Seguir despierta', '', () => this.close()));
    this.body.appendChild(row);
  },

  _renderAnimal() {
    const animal = Tejedora.State.animals.find((a) => a.id === (this._data && this._data.animalId));
    if (!animal) { this.close(); return; }
    const spec = Tejedora.Animals.SPECIES_REGISTRY[animal.species] || Tejedora.Animals.SPECIES_REGISTRY.sheep;

    this.icon.textContent = '🐑';
    this.title.textContent = `${animal.name} (${spec.label})`;

    const infoCard = this._el('div', 'item-card');
    infoCard.appendChild(this._el('div', 'item-card-title', `Estado de ${animal.name}`));
    infoCard.appendChild(this._el('div', 'item-meta', `🍞 Hambre satisfecha: ${Math.round(animal.hunger)}% · 💧 Sed satisfecha: ${Math.round(animal.thirst)}%`));
    infoCard.appendChild(this._el('div', 'item-meta', `💖 Bienestar: ${animal.wellbeing}% · 🧶 Lana: ${animal.hasWool ? 'Lista para esquilar ✓' : `Creciendo (${Math.floor(animal.woolProgress)}%)`}`));
    this.body.appendChild(infoCard);

    const row = this._el('div', 'section-tabs');
    row.appendChild(this._btn('🤍 Acariciar', 'rose-btn', () => {
      Tejedora.Animals.petAnimal(animal);
      this.render();
    }));
    row.appendChild(this._btn(
      animal.hasWool ? '✂️ Esquilar lana' : `✂️ Sin lana (${Math.floor(animal.woolProgress)}%)`,
      'primary-btn',
      () => {
        Tejedora.Animals.shearAnimal(animal);
        this.render();
      },
      !animal.hasWool
    ));
    const henoQty = Tejedora.Inventory.getCount('heno');
    row.appendChild(this._btn(`🌾 Dar heno (${henoQty})`, '', () => {
      Tejedora.Animals.feedAnimalDirect(animal);
      this.render();
    }, henoQty <= 0));
    row.appendChild(this._btn('Cerrar', '', () => this.close()));
    this.body.appendChild(row);
  },

  _renderChild() {
    const c = Tejedora.State.child;
    if (!c) { this.close(); return; }
    const stageLbl = c.stage === 'bebe' ? 'Bebé en cuna' : c.stage === 'pequeno' ? 'Niño/a pequeño' : 'Niño/a curioso';
    this.icon.textContent = '👶';
    this.title.textContent = `${c.name} (${stageLbl})`;
    this.body.appendChild(this._el('p', '', c.stage === 'bebe'
      ? `${c.name} sonríe suavemente desde su mantita tejida a mano.`
      : c.stage === 'pequeno'
        ? `${c.name} juega con un ovillo de lana de colores junto a la chimenea.`
        : `${c.name} observa atento cómo funciona el telar: "¡Cuando crezca quiero tejer una bufanda como tú, mamá!"`));
    this.body.appendChild(this._btn('Dar un abrazo ❤️', 'rose-btn', () => {
      Tejedora.HUD.notify(`Abrazaste con cariño a ${c.name}.`, 'love');
      this.close();
    }));
  },

  _renderOptions() {
    this.icon.textContent = '⚙️';
    this.title.textContent = 'Opciones y Guardado';

    this.body.appendChild(this._el('p', 'item-meta', 'Tu progreso se guarda automáticamente en el navegador (localStorage) al dormir, comprar, vender, fabricar o conversar.'));

    const audioCard = this._el('div', 'item-card');
    audioCard.appendChild(this._el('div', 'item-card-title', '🎵 Música Pastoral y Sonidos'));
    const volRow = this._el('div', 'item-actions');
    volRow.appendChild(this._btn(Tejedora.Audio.enabled ? 'Silenciar Audio' : 'Activar Audio', '', () => {
      Tejedora.Audio.toggleMusic();
      document.getElementById('btn-music-toggle').textContent = Tejedora.Audio.enabled ? '🎵 Música: ON' : '🔇 Música: OFF';
      this.render();
    }));
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = '0.7';
    slider.step = '0.05';
    slider.value = String(Tejedora.Audio.musicVolume);
    slider.addEventListener('input', (e) => Tejedora.Audio.setMusicVolume(parseFloat(e.target.value)));
    volRow.appendChild(slider);
    audioCard.appendChild(volRow);
    this.body.appendChild(audioCard);

    const saveCard = this._el('div', 'item-card');
    saveCard.appendChild(this._el('div', 'item-card-title', '💾 Gestión de Partida'));
    const saveRow = this._el('div', 'item-actions');
    saveRow.appendChild(this._btn('Guardar Partida Ahora', 'primary-btn', () => {
      Tejedora.Save.saveNow();
      Tejedora.HUD.notify('Partida guardada correctamente.', 'success');
    }));
    saveRow.appendChild(this._btn('Reiniciar Partida', 'danger-btn', () => {
      if (confirm('¿Seguro que deseas borrar todo tu progreso y reiniciar desde el Día 1? Esta acción no se puede deshacer.')) {
        Tejedora.Save.resetConfirmed();
        this.close();
      }
    }));
    saveCard.appendChild(saveRow);
    this.body.appendChild(saveCard);
  }
};
