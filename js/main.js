window.Tejedora = window.Tejedora || {};

Tejedora.Main = {
  canvas: null,
  ctx: null,
  keys: {},
  mouseScreen: { x: 0, y: 0 },
  camera: { x: 0, y: 0 },
  animTime: 0,
  walkPhase: 0,
  isMoving: false,
  floatingTexts: [],
  particles: [],
  _lastClickTime: 0,
  _hoveredTarget: null,
  _welcomeOpen: true,

  init() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this._resizeCanvas();
    window.addEventListener('resize', () => this._resizeCanvas());

    Tejedora.Tileset.init();
    Tejedora.Maps.init();
    Tejedora.Save.loadOrInit();
    Tejedora.HUD.init();
    Tejedora.Modals.init();
    Tejedora.HUD.refresh();

    this._bindInputs();
    this._setupWelcome();

    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      this.update(dt);
      this.render();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  },

  _setupWelcome() {
    const banner = document.getElementById('welcome-banner');
    const btn = document.getElementById('btn-start-play');
    btn.addEventListener('click', () => {
      banner.classList.add('hidden');
      this._welcomeOpen = false;
      Tejedora.Audio.unlockAndStart();
      Tejedora.HUD.notify('¡Bienvenida a Granja Dinemelly! Usa las flechas para caminar y clic izquierdo para interactuar.', 'success');
    });
  },

  _resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.ctx.imageSmoothingEnabled = false;
  },

  _bindInputs() {
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
      this.keys[e.key] = true;

      if (e.key === 'Escape' && Tejedora.Modals.isOpen) {
        Tejedora.Modals.close();
        return;
      }
      if (this._welcomeOpen) return;

      // Shortcuts when no text input focused
      if (document.activeElement && document.activeElement.tagName === 'INPUT') return;

      const lower = e.key.toLowerCase();
      if (!Tejedora.Modals.isOpen) {
        if (lower === 'i') Tejedora.Modals.open('inventory');
        else if (lower === 'c') Tejedora.Modals.open('crafting');
        else if (lower === 'p') Tejedora.Modals.open('orders');
        else if (lower === 'u') Tejedora.Modals.open('upgrades');
        else if (lower === 'r') Tejedora.Modals.open('relations');
        else if (lower === 'o') Tejedora.Modals.open('options');
        else if (lower === 'e') this._interactNearest();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.key] = false;
    });

    window.addEventListener('blur', () => {
      this.keys = {};
    });

    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouseScreen.x = e.clientX - rect.left;
      this.mouseScreen.y = e.clientY - rect.top;
    });

    this.canvas.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      if (this._welcomeOpen || Tejedora.Modals.isOpen) return;
      Tejedora.Audio.unlockAndStart();

      // Debounce accidental double triggers
      const now = performance.now();
      if (now - this._lastClickTime < 180) return;
      this._lastClickTime = now;

      const worldPt = this._screenToWorld(e.clientX, e.clientY);
      const target = this._findTargetAt(worldPt.x, worldPt.y);
      if (target) {
        this._tryInteract(target);
      }
    });
  },

  _screenToWorld(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const scale = Tejedora.CONFIG.PIXEL_SCALE;
    return {
      x: (clientX - rect.left) / scale + this.camera.x,
      y: (clientY - rect.top) / scale + this.camera.y
    };
  },

  update(dt) {
    this.animTime += dt;
    const paused = this._welcomeOpen || Tejedora.Modals.isOpen;

    if (!paused) {
      this._updatePlayer(dt);
      Tejedora.Needs.update(dt, false);
      Tejedora.Animals.update(dt, false);
      Tejedora.Trees.update(dt, false);
      Tejedora.Relationships.updateNpcs(dt, false);
      Tejedora.Save.update(dt);
      this._updateParticles(dt);
    }

    this._updateCamera();
    this._updateHoverPrompt();
    Tejedora.HUD.refresh();
  },

  _updatePlayer(dt) {
    const p = Tejedora.State.player;
    let dx = 0;
    let dy = 0;

    // Arrow keys primary (plus WASD convenience)
    if (this.keys['ArrowUp'] || this.keys['w'] || this.keys['W']) dy -= 1;
    if (this.keys['ArrowDown'] || this.keys['s'] || this.keys['S']) dy += 1;
    if (this.keys['ArrowLeft'] || this.keys['a'] || this.keys['A']) dx -= 1;
    if (this.keys['ArrowRight'] || this.keys['d'] || this.keys['D']) dx += 1;

    this.isMoving = dx !== 0 || dy !== 0;
    if (!this.isMoving) {
      this.walkPhase = 0;
      return;
    }

    if (Math.abs(dx) >= Math.abs(dy)) {
      p.dir = dx < 0 ? 'left' : 'right';
    } else {
      p.dir = dy < 0 ? 'up' : 'down';
    }

    const len = Math.hypot(dx, dy);
    dx /= len;
    dy /= len;

    const speedNative = (Tejedora.CONFIG.PLAYER_SPEED / Tejedora.CONFIG.PIXEL_SCALE) * 1.45 * Tejedora.Needs.getSpeedMultiplier();
    const stepX = dx * speedNative * dt;
    const stepY = dy * speedNative * dt;
    const mapId = Tejedora.State.currentMap;

    if (!Tejedora.Maps.isSolid(mapId, p.x + stepX, p.y)) {
      p.x += stepX;
    }
    if (!Tejedora.Maps.isSolid(mapId, p.x, p.y + stepY)) {
      p.y += stepY;
    }

    this.walkPhase += dt * 7;
  },

  _updateCamera() {
    const map = Tejedora.Maps.getMap(Tejedora.State.currentMap);
    const scale = Tejedora.CONFIG.PIXEL_SCALE;
    const viewW = this.canvas.width / scale;
    const viewH = this.canvas.height / scale;
    const mapW = map.cols * 16;
    const mapH = map.rows * 16;
    const p = Tejedora.State.player;

    let cx = p.x - viewW / 2;
    let cy = p.y - viewH / 2;

    if (mapW <= viewW) {
      cx = -(viewW - mapW) / 2;
    } else {
      cx = Math.max(0, Math.min(mapW - viewW, cx));
    }

    if (mapH <= viewH) {
      cy = -(viewH - mapH) / 2;
    } else {
      cy = Math.max(0, Math.min(mapH - viewH, cy));
    }

    this.camera.x = cx;
    this.camera.y = cy;
  },

  _getAllTargetsInCurrentMap() {
    const mapId = Tejedora.State.currentMap;
    const targets = [];

    // 1. Ground drops (exterior)
    if (mapId === 'world') {
      for (const drop of Tejedora.State.groundDrops) {
        const it = Tejedora.ITEMS[drop.itemId];
        targets.push({
          kind: 'drop',
          label: `Recoger ${it ? it.name : drop.itemId}`,
          x: drop.x,
          y: drop.y,
          radius: 12,
          range: 34,
          ref: drop
        });
      }

      // 2. Sheep
      for (const anim of Tejedora.State.animals) {
        targets.push({
          kind: 'animal',
          label: `${anim.name} (Acariciar / ${anim.hasWool ? 'Esquilar lana' : `Lana ${Math.floor(anim.woolProgress)}%`})`,
          x: anim.x,
          y: anim.y,
          radius: 14,
          range: 36,
          ref: anim
        });
      }

      // 3. Trees
      for (const tree of Tejedora.State.trees) {
        const sp = Tejedora.Trees.SPECIES[tree.species];
        targets.push({
          kind: 'tree',
          label: `${sp.name} (${tree.hasFruits ? 'Sacudir para frutos' : `Creciendo ${Math.floor(tree.regrowProgress)}%`})`,
          x: tree.x,
          y: tree.y - 12,
          hitBox: { x1: tree.x - 15, y1: tree.y - 40, x2: tree.x + 15, y2: tree.y + 8 },
          range: 42,
          ref: tree
        });
      }
    }

    // 4. NPCs in current map
    for (const npcId of Object.keys(Tejedora.NPCS)) {
      const pos = Tejedora.Relationships.getNpcPosition(npcId);
      if (pos.map === mapId) {
        const npc = Tejedora.NPCS[npcId];
        targets.push({
          kind: 'npc',
          label: `Hablar con ${npc.name} (${npc.role})`,
          x: pos.x,
          y: pos.y - 6,
          radius: 14,
          range: 38,
          ref: npcId
        });
      }
    }

    // 4b. Child inside cottage
    if (mapId === 'cottage' && Tejedora.State.child) {
      targets.push({
        kind: 'child',
        label: `Hablar con ${Tejedora.State.child.name}`,
        x: 9.5 * 16,
        y: 6 * 16,
        radius: 13,
        range: 36,
        ref: Tejedora.State.child
      });
    }

    // 5. Static WorldObjects
    for (const obj of Tejedora.WorldObjects.getInteractables(mapId)) {
      targets.push({
        kind: 'object',
        label: obj.label,
        x: obj.x,
        y: obj.y,
        hitBox: {
          x1: obj.x - obj.w / 2,
          y1: obj.y - obj.h / 2,
          x2: obj.x + obj.w / 2,
          y2: obj.y + obj.h / 2
        },
        range: Math.max(36, Math.max(obj.w, obj.h) * 0.65),
        ref: obj
      });
    }

    return targets;
  },

  _findTargetAt(wx, wy) {
    const targets = this._getAllTargetsInCurrentMap();
    for (const t of targets) {
      if (t.hitBox) {
        if (wx >= t.hitBox.x1 && wx <= t.hitBox.x2 && wy >= t.hitBox.y1 && wy <= t.hitBox.y2) {
          return t;
        }
      } else if (Math.hypot(wx - t.x, wy - t.y) <= (t.radius || 14)) {
        return t;
      }
    }
    return null;
  },

  _distanceToTarget(target) {
    const p = Tejedora.State.player;
    return Math.hypot(p.x - target.x, p.y - target.y);
  },

  _updateHoverPrompt() {
    if (this._welcomeOpen || Tejedora.Modals.isOpen) {
      Tejedora.HUD.setPrompt(null);
      this._hoveredTarget = null;
      return;
    }

    const scale = Tejedora.CONFIG.PIXEL_SCALE;
    const wx = this.mouseScreen.x / scale + this.camera.x;
    const wy = this.mouseScreen.y / scale + this.camera.y;
    const hover = this._findTargetAt(wx, wy);
    this._hoveredTarget = hover;

    if (hover) {
      const dist = this._distanceToTarget(hover);
      if (dist <= hover.range) {
        Tejedora.HUD.setPrompt(`[Clic Izq.] ${hover.label}`);
      } else {
        Tejedora.HUD.setPrompt(`${hover.label} — ¡Acércate más!`);
      }
      return;
    }

    // Otherwise check nearest interactable within reach for [E] hint
    const nearest = this._findNearestInRange();
    if (nearest) {
      Tejedora.HUD.setPrompt(`[E / Clic] ${nearest.label}`);
    } else {
      Tejedora.HUD.setPrompt(null);
    }
  },

  _findNearestInRange() {
    const targets = this._getAllTargetsInCurrentMap();
    let best = null;
    let bestDist = Infinity;
    for (const t of targets) {
      const d = this._distanceToTarget(t);
      if (d <= t.range && d < bestDist) {
        best = t;
        bestDist = d;
      }
    }
    return best;
  },

  _interactNearest() {
    const nearest = this._findNearestInRange();
    if (nearest) {
      this._tryInteract(nearest);
    } else {
      Tejedora.HUD.notify('Acércate a un objeto, árbol, oveja o vecino para interactuar.', 'warn');
    }
  },

  _tryInteract(target) {
    const dist = this._distanceToTarget(target);
    if (dist > target.range) {
      Tejedora.Audio.playSfx('error');
      Tejedora.HUD.notify(`Estás demasiado lejos de "${target.label}". ¡Acércate un poco más!`, 'warn');
      return;
    }

    switch (target.kind) {
      case 'drop':
        Tejedora.Trees.pickupDrop(target.ref);
        break;
      case 'animal':
        Tejedora.Modals.open('animal', { animalId: target.ref.id });
        break;
      case 'tree':
        Tejedora.Trees.interactTree(target.ref);
        break;
      case 'npc':
        Tejedora.Modals.open('dialogue', { npcId: target.ref });
        break;
      case 'child':
        Tejedora.Modals.open('child');
        break;
      case 'object': {
        const obj = target.ref;
        if (obj.type === 'portal') {
          Tejedora.State.currentMap = obj.targetMap;
          Tejedora.State.player.x = obj.spawnX;
          Tejedora.State.player.y = obj.spawnY;
          Tejedora.Audio.playSfx('pickup');
          Tejedora.Save.markDirty();
        } else if (obj.type === 'loom') {
          Tejedora.Modals.open('crafting');
        } else if (obj.type === 'chest' || obj.type === 'table') {
          Tejedora.Modals.open('inventory');
        } else if (obj.type === 'sell') {
          Tejedora.Modals.open('sell');
        } else if (obj.type === 'well') {
          Tejedora.Modals.open('well');
        } else if (obj.type === 'upgrades') {
          Tejedora.Modals.open('upgrades');
        } else if (obj.type === 'comedero') {
          Tejedora.Animals.fillComedero();
        } else if (obj.type === 'bebedero') {
          Tejedora.Animals.fillBebedero();
        } else if (obj.type === 'shop') {
          Tejedora.Modals.open('shop');
        } else if (obj.type === 'orders') {
          Tejedora.Modals.open('orders');
        } else if (obj.type === 'bed') {
          Tejedora.Modals.open('bed');
        } else if (obj.type === 'info') {
          Tejedora.Audio.playSfx('talk');
          Tejedora.HUD.notify(obj.message, 'success');
        }
        break;
      }
    }
  },

  spawnFloatingText(x, y, text, color = '#ffffff') {
    this.floatingTexts.push({ x, y, text, color, life: 1.25 });
  },

  spawnLeafBurst(x, y) {
    for (let i = 0; i < 9; i++) {
      this.particles.push({
        x: x + (Math.random() * 16 - 8),
        y: y + (Math.random() * 8 - 4),
        vx: Math.random() * 24 - 12,
        vy: 14 + Math.random() * 18,
        color: i % 2 === 0 ? '#5c9c3d' : '#8fd164',
        size: 2,
        life: 0.7 + Math.random() * 0.4
      });
    }
  },

  _updateParticles(dt) {
    // Periodic cozy chimney smoke on world map
    if (Tejedora.State.currentMap === 'world' && Math.random() < dt * 2.5) {
      this.particles.push({
        x: 8 * 16 - 4,
        y: 4 * 16 + 2,
        vx: 3 + Math.random() * 4,
        vy: -10 - Math.random() * 5,
        color: 'rgba(245, 240, 232, 0.7)',
        size: 3,
        life: 1.5
      });
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 14 * dt;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
  },

  render() {
    const ctx = this.ctx;
    const scale = Tejedora.CONFIG.PIXEL_SCALE;
    const map = Tejedora.Maps.getMap(Tejedora.State.currentMap);

    ctx.fillStyle = Tejedora.State.currentMap === 'cottage' ? '#1e130c' : '#2a4a24';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    ctx.save();
    ctx.scale(scale, scale);
    ctx.translate(-Math.floor(this.camera.x), -Math.floor(this.camera.y));

    // 1. Ground Tiles
    const waterFrame = Math.floor(this.animTime * 2) % 2;
    const startCol = Math.max(0, Math.floor(this.camera.x / 16) - 1);
    const endCol = Math.min(map.cols - 1, Math.ceil((this.camera.x + this.canvas.width / scale) / 16) + 1);
    const startRow = Math.max(0, Math.floor(this.camera.y / 16) - 1);
    const endRow = Math.min(map.rows - 1, Math.ceil((this.camera.y + this.canvas.height / scale) / 16) + 1);

    for (let y = startRow; y <= endRow; y++) {
      for (let x = startCol; x <= endCol; x++) {
        let key = map.tiles[y][x];
        if (key === 'water') key = `water_${waterFrame}`;
        const tileImg = Tejedora.Tileset.getTile(key);
        ctx.drawImage(tileImg, x * 16, y * 16);
      }
    }

    // 2. Collect Y-sorted renderables (props, trees, drops, sheep, NPCs, child, player)
    const renderables = [];

    for (const pr of map.props) {
      const key = pr.dynamicKeyFn ? pr.dynamicKeyFn(this.animTime) : pr.key;
      const img = Tejedora.Tileset.getProp(key);
      if (!img) continue;
      const drawX = pr.tx * 16;
      const drawY = pr.ty * 16;
      const sortY = drawY + img.height - 2;
      renderables.push({
        sortY,
        draw: () => ctx.drawImage(img, drawX, drawY)
      });
    }

    if (map.id === 'world') {
      // Fruit Trees
      for (const tree of Tejedora.State.trees) {
        const spr = Tejedora.Sprites.getTreeSprite(tree.species, tree.hasFruits);
        const wobble = tree.shakeTimer > 0 ? Math.sin(tree.shakeTimer * 48) * 2.5 : 0;
        renderables.push({
          sortY: tree.y + 4,
          draw: () => ctx.drawImage(spr, Math.round(tree.x - 16 + wobble), Math.round(tree.y - 40))
        });
      }

      // Ground Fruit Drops
      for (const drop of Tejedora.State.groundDrops) {
        const icon = Tejedora.PixelRenderer.getItemIconCanvas(drop.itemId, 12);
        const bob = Math.sin(this.animTime * 4 + drop.x) * 1.2;
        renderables.push({
          sortY: drop.y,
          draw: () => {
            ctx.fillStyle = 'rgba(0,0,0,0.3)';
            ctx.fillRect(Math.round(drop.x - 4), Math.round(drop.y + 2), 8, 3);
            ctx.drawImage(icon, Math.round(drop.x - 6), Math.round(drop.y - 7 + bob));
          }
        });
      }

      // Sheep
      for (const anim of Tejedora.State.animals) {
        const fIdx = anim.state === 'walk' ? Math.floor(anim.animTimer * 5) % 2 : 0;
        const spr = Tejedora.Sprites.getSheepSprite(anim.hasWool, anim.facing, fIdx, anim.state);
        renderables.push({
          sortY: anim.y + 4,
          draw: () => {
            ctx.drawImage(spr, Math.round(anim.x - 12), Math.round(anim.y - 14));
            if (anim.hunger < 30 || anim.thirst < 30) {
              ctx.fillStyle = '#fff3d6';
              ctx.fillRect(Math.round(anim.x - 4), Math.round(anim.y - 22), 8, 7);
              ctx.fillStyle = anim.hunger < 30 ? '#d97e26' : '#3d8bc9';
              ctx.fillRect(Math.round(anim.x - 2), Math.round(anim.y - 20), 4, 3);
            } else if (anim.hasWool) {
              // Tiny wool sparkle indicator
              ctx.fillStyle = 'rgba(255,255,255,0.85)';
              ctx.fillRect(Math.round(anim.x - 1), Math.round(anim.y - 18 + Math.sin(this.animTime * 3) * 1), 2, 2);
            }
          }
        });
      }
    }

    // NPCs in current map
    for (const npcId of Object.keys(Tejedora.NPCS)) {
      const pos = Tejedora.Relationships.getNpcPosition(npcId);
      if (pos.map !== map.id) continue;
      const npc = Tejedora.NPCS[npcId];
      const spr = Tejedora.Sprites.getCharacterFrame(npcId, npc.appearance, pos.dir || 'down', pos.frame || 0);
      const hasOrder = Tejedora.Dialogue.getPendingOrderForNpc(npcId);
      renderables.push({
        sortY: pos.y + 2,
        draw: () => {
          ctx.drawImage(spr, Math.round(pos.x - 8), Math.round(pos.y - 24));
          // Subtle name tag above NPC
          ctx.font = 'bold 5px monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(25, 15, 8, 0.72)';
          const nw = ctx.measureText(npc.name).width + 4;
          ctx.fillRect(Math.round(pos.x - nw / 2), Math.round(pos.y - 32), nw, 7);
          ctx.fillStyle = '#fff3d6';
          ctx.fillText(npc.name, Math.round(pos.x), Math.round(pos.y - 27));
          if (hasOrder) {
            ctx.fillStyle = '#f2c641';
            ctx.fillRect(Math.round(pos.x - 2), Math.round(pos.y - 38), 4, 4);
          }
        }
      });
    }

    // Child inside cottage
    if (map.id === 'cottage' && Tejedora.State.child) {
      const ch = Tejedora.State.child;
      renderables.push({
        sortY: 6 * 16 + 4,
        draw: () => Tejedora.Sprites.drawChildSprite(ctx, ch.stage, 9.5 * 16 - 8, 6 * 16 - 12)
      });
    }

    // Player (Lina)
    const p = Tejedora.State.player;
    const pFrame = this.isMoving ? (Math.floor(this.walkPhase) % 2) + 1 : 0;
    const pSpr = Tejedora.Sprites.getCharacterFrame('player', Tejedora.Sprites.PLAYER_APPEARANCE, p.dir, pFrame);
    renderables.push({
      sortY: p.y + 2,
      draw: () => ctx.drawImage(pSpr, Math.round(p.x - 8), Math.round(p.y - 24))
    });

    renderables.sort((a, b) => a.sortY - b.sortY);
    for (const r of renderables) r.draw();

    // 3. Particles & Hover Highlight
    if (this._hoveredTarget) {
      const t = this._hoveredTarget;
      const inRange = this._distanceToTarget(t) <= t.range;
      ctx.strokeStyle = inRange ? '#ffe875' : '#e86858';
      ctx.lineWidth = 1;
      ctx.strokeRect(Math.round(t.x - 9), Math.round(t.y - 9), 18, 18);
    }

    for (const pt of this.particles) {
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
    }

    for (const ft of this.floatingTexts) {
      ctx.font = 'bold 6px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#24140a';
      ctx.fillText(ft.text, Math.round(ft.x) + 1, Math.round(ft.y) + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
    }

    // 4. Warm Interior Sunlight & Fireplace Glow OR Dusk Ambient Tint
    if (map.id !== 'world') {
      // Sunny window floor light
      ctx.fillStyle = 'rgba(255, 245, 190, 0.14)';
      ctx.fillRect(2 * 16, 2 * 16, 26, 26);
      if (map.id === 'cottage' || map.id === 'house_elena_mateo' || map.id === 'house_ernesto_julian' || map.id === 'house_elder') {
        const glowAlpha = 0.12 + Math.sin(this.animTime * 8) * 0.03;
        ctx.fillStyle = `rgba(255, 145, 55, ${glowAlpha})`;
        ctx.fillRect(8 * 16, 2 * 16, 48, 42);
      }
    } else {
      const hour = Tejedora.State.timeMinutes / 60;
      if (hour >= 18) {
        const t = Math.min(1, (hour - 18) / 4);
        ctx.fillStyle = `rgba(38, 28, 62, ${0.34 * t})`;
        ctx.fillRect(startCol * 16, startRow * 16, (endCol - startCol + 1) * 16, (endRow - startRow + 1) * 16);
      }
    }

    ctx.restore();
  }
};

window.addEventListener('DOMContentLoaded', () => {
  Tejedora.Main.init();
});
