window.Tejedora = window.Tejedora || {};

Tejedora.Sprites = {
  _charCache: {},
  _sheepCache: {},
  _treeCache: {},

  PLAYER_APPEARANCE: {
    feminine: true,
    skin: '#f9d4b8',
    skinShade: '#e3ac8a',
    hair: '#87432a',
    hairLight: '#ba6845',
    hairShade: '#592616',
    hairStyle: 'long_weaver',
    eyeColor: '#3f7d6e',
    shirt: '#fff3e0',
    dress: '#c95367',
    dressShade: '#943344',
    pants: '#943344',
    accessory: 'weaver_shawl'
  },

  getCharacterFrame(id, appearance, dir = 'down', frame = 0) {
    const key = `${id}_${dir}_${frame}`;
    if (this._charCache[key]) return this._charCache[key];

    const { canvas, ctx } = Tejedora.PixelRenderer.createCanvas(16, 28);
    this._drawCharacter16x28(ctx, appearance, dir, frame);
    this._charCache[key] = canvas;
    return canvas;
  },

  drawNpcPortrait(canvasEl, id, appearance) {
    const ctx = canvasEl.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
    const frame = this.getCharacterFrame(id, appearance, 'down', 0);
    ctx.drawImage(frame, 0, 1, 16, 19, 0, 0, canvasEl.width, canvasEl.height);
  },

  _shadeHex(hex, factor) {
    const clean = hex.replace('#', '');
    if (clean.length !== 6) return hex;
    const r = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
    const g = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
    const b = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
    return `rgb(${r},${g},${b})`;
  },

  _drawCharacter16x28(ctx, app, dir, frame) {
    const px = (x, y, c, w = 1, h = 1) => {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, w, h);
    };
    const out = '#291710';
    const bob = frame === 1 || frame === 2 ? -1 : 0;
    const skinShade = app.skinShade || this._shadeHex(app.skin, 0.87);
    const hairLight = app.hairLight || this._shadeHex(app.hair, 1.24);
    const hairShade = app.hairShade || this._shadeHex(app.hair, 0.72);
    const shirtShade = this._shadeHex(app.shirt, 0.8);
    const eyeCol = app.eyeColor || '#2f293b';
    const isFem = Boolean(app.feminine);

    // Soft Ground Shadow
    px(3, 25, 'rgba(18, 12, 8, 0.34)', 10, 2);
    px(4, 24, 'rgba(18, 12, 8, 0.22)', 8, 1);

    // Legs & Cute Boots (walk cycle)
    const leftLegY = frame === 1 ? 21 : 22;
    const rightLegY = frame === 2 ? 21 : 22;
    const bootCol = isFem ? '#7d4430' : '#4f311c';
    const bootHi = isFem ? '#a65d43' : '#70472b';

    if (dir === 'left' || dir === 'right') {
      const lx = frame === 1 ? 5 : frame === 2 ? 8 : 6;
      const rx = frame === 2 ? 5 : frame === 1 ? 8 : 7;
      px(lx, 21, out, 3, 5);
      px(lx + 1, 21, isFem ? app.skin : app.pants, 1, 2);
      px(lx + 1, 23, bootCol, 1, 2);
      px(rx, 21, out, 3, 5);
      px(rx + 1, 21, isFem ? app.skin : app.pants, 1, 2);
      px(rx + 1, 23, bootCol, 1, 2);
    } else {
      px(4, leftLegY, out, 4, 4);
      px(5, leftLegY, isFem ? app.skin : app.pants, 2, 2);
      px(5, leftLegY + 1, bootCol, 2, 2);
      px(5, leftLegY + 1, bootHi, 1, 1);
      px(8, rightLegY, out, 4, 4);
      px(9, rightLegY, isFem ? app.skin : app.pants, 2, 2);
      px(9, rightLegY + 1, bootCol, 2, 2);
      px(9, rightLegY + 1, bootHi, 1, 1);
    }

    // Torso / Dress / Flared Skirt
    const ty = 14 + bob;
    if (isFem && app.dress) {
      const dSh = app.dressShade || this._shadeHex(app.dress, 0.78);
      const dHi = this._shadeHex(app.dress, 1.15);
      // Blouse top + collar
      px(4, ty, out, 8, 5);
      px(5, ty + 1, app.shirt, 6, 3);
      px(6, ty + 1, '#fffaf0', 4, 1);
      // Flared skirt / pinafore
      px(3, ty + 4, out, 10, 5);
      px(4, ty + 4, app.dress, 8, 4);
      px(5, ty + 4, dHi, 6, 1);
      px(4, ty + 7, dSh, 8, 1);
      // Straps if pinafore
      px(5, ty + 2, app.dress, 1, 2);
      px(10, ty + 2, app.dress, 1, 2);
      // Pleat shading
      px(6, ty + 5, dSh, 1, 3);
      px(9, ty + 5, dSh, 1, 3);
    } else {
      px(3, ty, out, 10, 8);
      px(4, ty + 1, app.shirt, 8, 6);
      px(4, ty + 5, shirtShade, 8, 2);
      // Collar detail
      if (dir !== 'up') {
        px(6, ty + 1, '#f5ebd6', 4, 1);
      }
      // Belt
      px(4, ty + 6, '#3b2416', 8, 1);
      px(7, ty + 6, '#e8bc4a', 2, 1);
    }

    // Arms with gentle swing
    const armShiftL = frame === 1 ? 1 : frame === 2 ? -1 : 0;
    const armShiftR = -armShiftL;
    if (dir === 'down' || dir === 'up') {
      px(2, ty + 1 + armShiftL, out, 2, 5);
      px(3, ty + 2 + armShiftL, app.shirt, 1, 2);
      px(3, ty + 4 + armShiftL, app.skin, 1, 1);
      px(12, ty + 1 + armShiftR, out, 2, 5);
      px(12, ty + 2 + armShiftR, app.shirt, 1, 2);
      px(12, ty + 4 + armShiftR, app.skin, 1, 1);
    } else {
      px(6, ty + 2 + armShiftL, out, 3, 5);
      px(7, ty + 2 + armShiftL, app.shirt, 1, 3);
      px(7, ty + 5 + armShiftL, app.skin, 1, 1);
    }

    // Accessories on Torso
    if (app.accessory === 'apron' || app.accessory === 'baker_apron' || app.accessory === 'shop_apron') {
      const apCol = app.accessory === 'apron' ? '#966b43' : app.accessory === 'baker_apron' ? '#fff6e3' : '#ebd9bd';
      if (dir !== 'up') {
        px(5, ty + 2, apCol, 6, 5);
        px(6, ty + 6, this._shadeHex(apCol, 0.85), 4, 1);
      }
    } else if (app.accessory === 'weaver_shawl' || app.accessory === 'shawl') {
      const shCol = app.accessory === 'weaver_shawl' ? '#f5cb5c' : '#e0a4c8';
      const shSh = app.accessory === 'weaver_shawl' ? '#d49d2a' : '#ba7ca1';
      px(4, ty + 1, shCol, 8, 2);
      px(5, ty + 2, shSh, 6, 1);
      if (dir === 'down') px(6, ty + 3, shCol, 4, 1);
    } else if (app.accessory === 'scarf') {
      px(4, ty, '#a84444', 8, 2);
      if (dir === 'down') px(9, ty + 2, '#a84444', 2, 4);
    } else if (app.accessory === 'satchel') {
      px(5, ty + 1, '#5e3820', 6, 1);
      px(9, ty + 3, '#784829', 3, 3);
    } else if (app.accessory === 'cane' && dir !== 'up') {
      px(13, ty + 3, '#6e3d21', 1, 8);
      px(12, ty + 3, '#e3bf66', 2, 1);
    }

    // Head (rounded expressive pixel-art silhouette)
    const hy = 3 + bob;
    px(3, hy, out, 10, 1);
    px(2, hy + 1, out, 12, 9);
    px(3, hy + 10, out, 10, 1);
    px(3, hy + 1, app.skin, 10, 8);
    px(4, hy + 9, app.skin, 8, 1);
    // Chin & side face soft shading
    px(4, hy + 9, skinShade, 8, 1);

    // Eyes, Lashes & Rosy Cheeks
    if (dir === 'down') {
      // Left eye
      px(4, hy + 5, '#ffffff', 2, 2);
      px(5, hy + 5, eyeCol, 1, 2);
      px(5, hy + 5, '#1c120d', 1, 1);
      if (isFem) px(4, hy + 4, '#291710', 2, 1);
      // Right eye
      px(10, hy + 5, '#ffffff', 2, 2);
      px(10, hy + 5, eyeCol, 1, 2);
      px(10, hy + 5, '#1c120d', 1, 1);
      if (isFem) px(10, hy + 4, '#291710', 2, 1);
      // Soft cheek blush
      px(4, hy + 7, isFem ? '#f09595' : '#e6a087', 2, 1);
      px(10, hy + 7, isFem ? '#f09595' : '#e6a087', 2, 1);
      // Cute subtle smile
      px(7, hy + 8, '#c97b6b', 2, 1);
    } else if (dir === 'left') {
      px(4, hy + 5, '#ffffff', 2, 2);
      px(4, hy + 5, eyeCol, 1, 2);
      if (isFem) px(4, hy + 4, '#291710', 2, 1);
      px(4, hy + 7, '#f09595', 1, 1);
    } else if (dir === 'right') {
      px(10, hy + 5, '#ffffff', 2, 2);
      px(11, hy + 5, eyeCol, 1, 2);
      if (isFem) px(10, hy + 4, '#291710', 2, 1);
      px(11, hy + 7, '#f09595', 1, 1);
    }

    // Hair Crown & Highlights
    const h = app.hair;
    px(3, hy - 1, out, 10, 2);
    px(2, hy, out, 12, 3);
    px(3, hy, h, 10, 3);
    px(4, hy, hairLight, 7, 1);
    px(5, hy + 1, hairLight, 2, 1);

    if (dir === 'up') {
      px(3, hy + 1, h, 10, 9);
      px(4, hy + 2, hairLight, 8, 2);
      px(4, hy + 8, hairShade, 8, 2);
    } else {
      // Framing bangs
      px(3, hy + 2, h, 2, 3);
      px(11, hy + 2, h, 2, 3);
      px(5, hy + 2, h, 2, 1);
      px(9, hy + 2, h, 2, 1);
    }

    // Detailed Hair Styles
    if (app.hairStyle === 'long_weaver') {
      // Flowing wavy locks past shoulders + cute ribbon bow!
      px(2, hy + 3, out, 2, 9);
      px(2, hy + 3, h, 2, 8);
      px(3, hy + 4, hairLight, 1, 4);
      px(12, hy + 3, out, 2, 9);
      px(12, hy + 3, h, 2, 8);
      px(12, hy + 4, hairLight, 1, 4);
      if (dir === 'up') {
        px(3, hy + 9, h, 10, 4);
        px(4, hy + 12, hairShade, 8, 1);
      }
      // Cute rose-gold bow on top-left of hair
      px(4, hy - 1, '#e86885', 3, 2);
      px(5, hy - 1, '#ffd466', 1, 1);
    } else if (app.hairStyle === 'braid') {
      px(2, hy + 3, h, 1, 5);
      px(11, hy + 3, out, 3, 9);
      px(12, hy + 4, h, 2, 7);
      px(12, hy + 5, hairLight, 1, 2);
      px(12, hy + 10, '#e36459', 2, 1);
    } else if (app.hairStyle === 'bob') {
      px(2, hy + 3, out, 2, 6);
      px(2, hy + 3, h, 2, 5);
      px(12, hy + 3, out, 2, 6);
      px(12, hy + 3, h, 2, 5);
    } else if (app.hairStyle === 'tousled' || app.hairStyle === 'wavy') {
      px(4, hy - 1, h, 7, 2);
      px(6, hy - 2, hairLight, 3, 1);
    } else if (app.hairStyle === 'bun' || app.hairStyle === 'tidy_bun') {
      px(5, hy - 3, out, 6, 3);
      px(6, hy - 2, h, 4, 2);
      px(7, hy - 2, hairLight, 2, 1);
      if (isFem) {
        px(2, hy + 3, h, 1, 4);
        px(13, hy + 3, h, 1, 4);
      }
    } else if (app.hairStyle === 'elder_beard' && dir !== 'up') {
      px(4, hy + 8, h, 8, 2);
      px(5, hy + 10, hairShade, 6, 1);
    } else if (app.hairStyle === 'cap') {
      px(2, hy - 1, '#26323d', 12, 3);
      px(3, hy, '#45596b', 10, 2);
      px(4, hy + 2, '#1f2830', 8, 1);
    }

    if (app.accessory === 'beret') {
      px(3, hy - 2, '#9e354a', 10, 3);
      px(4, hy - 2, '#cf5970', 7, 2);
      px(6, hy - 3, '#cf5970', 3, 1);
    }
  },

  drawChildSprite(ctx, stage, dx, dy) {
    const px = (x, y, c, w = 1, h = 1) => {
      ctx.fillStyle = c;
      ctx.fillRect(dx + x, dy + y, w, h);
    };
    if (stage === 'bebe') {
      // Cozy wooden cradle with baby
      px(2, 12, 'rgba(0,0,0,0.25)', 12, 3);
      px(2, 4, '#3b2114', 12, 9);
      px(3, 5, '#8c522d', 10, 7);
      px(4, 6, '#f5cca8', 4, 4);
      px(8, 6, '#7cb8de', 4, 5);
    } else {
      const h = stage === 'pequeno' ? 14 : 17;
      px(4, h - 1, 'rgba(0,0,0,0.25)', 8, 2);
      px(4, 2, '#23160f', 8, 7);
      px(5, 3, '#f5cca8', 6, 5);
      px(5, 2, '#6b3a24', 6, 2);
      px(6, 5, '#23160f', 1, 1);
      px(9, 5, '#23160f', 1, 1);
      px(4, 9, '#23160f', 8, 5);
      px(5, 10, '#629c44', 6, 3);
    }
  },

  getSheepSprite(hasWool, facing = 'right', frame = 0, state = 'idle') {
    const key = `${hasWool ? 'w' : 's'}_${facing}_${frame}_${state}`;
    if (this._sheepCache[key]) return this._sheepCache[key];

    const { canvas, ctx } = Tejedora.PixelRenderer.createCanvas(24, 24);
    const px = (x, y, c, w = 1, h = 1) => {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, w, h);
    };
    const out = '#2b1e16';
    const bob = state === 'walk' && frame === 1 ? -1 : 0;

    // Shadow
    px(4, 19, 'rgba(15, 25, 10, 0.35)', 16, 3);

    // Legs
    const step = state === 'walk' && frame === 1 ? 1 : 0;
    px(6, 16 + step, out, 3, 4);
    px(7, 16 + step, '#3e3028', 1, 3);
    px(14, 16 - step, out, 3, 4);
    px(15, 16 - step, '#3e3028', 1, 3);

    // Body
    const by = (state === 'rest' ? 9 : 7) + bob;
    if (hasWool) {
      // Fluffy multi-shade wool coat
      px(4, by, out, 16, 11);
      px(5, by - 1, out, 14, 1);
      px(5, by + 1, '#faf5eb', 14, 9);
      px(6, by, '#ffffff', 12, 3);
      px(6, by + 7, '#ded5c3', 12, 3);
      // Fluffy bumps
      px(7, by + 3, '#e8e0cf', 2, 2);
      px(13, by + 4, '#e8e0cf', 2, 2);
    } else {
      // Sheared slender body
      px(5, by + 2, out, 14, 8);
      px(6, by + 3, '#e3d5c3', 12, 6);
      px(7, by + 4, '#cbbba6', 10, 2);
    }

    // Head (right or left)
    const headDown = state === 'eat' ? 3 : 0;
    const hx = facing === 'right' ? 15 : 2;
    const hy = by + 2 + headDown;
    px(hx, hy, out, 7, 7);
    px(hx + 1, hy + 1, '#4a3a32', 5, 5);
    // Cute ear & eye
    const earX = facing === 'right' ? hx : hx + 5;
    px(earX, hy + 1, '#785f52', 2, 2);
    const eyeX = facing === 'right' ? hx + 4 : hx + 2;
    px(eyeX, hy + 3, '#ffffff', 1, 1);
    px(eyeX, hy + 4, '#f29ea8', 1, 1);

    this._sheepCache[key] = canvas;
    return canvas;
  },

  getTreeSprite(species, hasFruits) {
    const key = `${species}_${hasFruits ? 'fruit' : 'bare'}`;
    if (this._treeCache[key]) return this._treeCache[key];

    const { canvas, ctx } = Tejedora.PixelRenderer.createCanvas(32, 48);
    const px = (x, y, c, w = 1, h = 1) => {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, w, h);
    };

    // Ground drop shadow
    px(4, 41, 'rgba(15, 25, 10, 0.38)', 24, 5);

    // Textured Trunk with roots
    px(12, 27, '#2e1a0e', 8, 17);
    px(10, 40, '#2e1a0e', 12, 4);
    px(13, 28, '#7a4a2a', 6, 15);
    px(14, 29, '#945d38', 2, 13);
    px(11, 41, '#693d20', 10, 2);

    // Rich pixel canopy (different tone per species)
    const pal = species === 'manzano'
      ? { o: '#1f3b19', d: '#2f5e24', m: '#468734', l: '#65ad47', h: '#8fd164', f: '#e03c36', fh: '#ff948f' }
      : species === 'peral'
        ? { o: '#1f3b19', d: '#356125', m: '#538f38', l: '#75b54c', h: '#a2d96c', f: '#d9df45', fh: '#fbffad' }
        : { o: '#213326', d: '#2e573b', m: '#437a53', l: '#62a36c', h: '#8bc98a', f: '#8d48b0', fh: '#d199ed' };

    const canopy = [
      '..........oooooooooooo..........',
      '.......ooolllllllllllloo........',
      '.....oollllhhhhhhhhhlllloo......',
      '....ollhhhllllllllllllllggo.....',
      '...ollhhllllllllmmmmmmllgggo....',
      '..oolllllllllmmmmmmmmmmmmgggo...',
      '.oolllllllmmmmmmmmmmmmmmmmgggo..',
      '.olllllmmmmmmmmmmmmmmmmdddgggo..',
      'oolllmmmmmmmmmmmmmmmmddddddgggo.',
      'olllmmmmmmmmmmmmmmdddddddddgggo.',
      'olmmmmmmmmmmmmmddddddddddddgggo.',
      'olmmmmmmmmmmdddddddddddddddgggo.',
      'odmmmmmmmmddddddddddddddddggggo.',
      '.odddmmddddddddddddddddddggggo..',
      '.oodddddddddddddddddddddggggoo..',
      '..oodddddddddddddddddggggggoo...',
      '...oooodddddddddddddggggoooo....',
      '.....ooooooddddddgggooooo.......',
      '..........ooooooooooo...........'
    ];
    Tejedora.PixelRenderer.drawMatrix(ctx, canopy, {
      o: pal.o, d: pal.d, m: pal.m, l: pal.l, h: pal.h, g: pal.d
    }, 0, 8);

    // Leaf cluster texture dots
    [[9, 13], [20, 14], [14, 18], [7, 20], [22, 21]].forEach(([lx, ly]) => {
      px(lx, ly, pal.h, 2, 1);
      px(lx + 1, ly + 1, pal.l, 2, 1);
    });

    // Visible ripe pixel fruits when ready!
    if (hasFruits) {
      const fruitCoords = [[8, 16], [19, 13], [14, 21], [23, 20], [10, 24]];
      fruitCoords.forEach(([fx, fy]) => {
        px(fx - 1, fy - 1, '#26140c', 5, 5);
        px(fx, fy, pal.f, 3, 3);
        px(fx, fy, pal.fh, 1, 1);
      });
    }

    this._treeCache[key] = canvas;
    return canvas;
  }
};
